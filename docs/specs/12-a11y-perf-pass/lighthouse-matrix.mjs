import { isDeepStrictEqual } from 'node:util';

const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const VARIANTS = ['mobile', 'desktop'].flatMap((profile) => ['en', 'es'].flatMap((locale) =>
  ['light', 'dark'].map((theme) => ({ profile, locale, theme })),
));

function key({ profile, locale, theme }) {
  return `${profile}/${locale}/${theme}`;
}

function medianOfThree(values) {
  return values.length === 3 ? values.toSorted((a, b) => a - b)[1] : null;
}

function invalidReason(run, conditions) {
  if (run.error) return run.error;
  if (!VARIANTS.some((variant) => key(variant) === key(run))) return 'Unknown variant';
  if (!/^\d+\.\d+\.\d+$/.test(conditions.lighthouse) || run.lighthouse !== conditions.lighthouse) {
    return 'Unexpected Lighthouse version';
  }
  if (run.browser !== conditions.browser || !isDeepStrictEqual(run.settings, conditions.profiles[run.profile])) {
    return 'Unexpected browser or profile settings';
  }
  if (run.url !== `${conditions.origin}/${run.locale}` ||
    run.renderedLocale !== run.locale || run.renderedTheme !== run.theme) return 'Wrong URL, locale or theme';
  if (!Number.isInteger(run.attempt) || run.attempt < 1) return 'Invalid attempt number';
  if (!CATEGORIES.every((category) => {
    const score = run.scores?.[category];
    return Number.isInteger(score) && score >= 0 && score <= 100;
  })) return 'Missing or invalid category scores';
  if (run.profile === 'mobile' && !(Number.isFinite(run.lcpMs) && run.lcpMs > 0)) return 'Missing mobile LCP';
}

export function assess(runs, conditions) {
  const valid = new Map(VARIANTS.map((variant) => [key(variant), new Map()]));
  const invalid = [];
  let duplicate = false;
  for (const run of runs) {
    const reason = invalidReason(run, conditions);
    if (reason) {
      invalid.push({ ...run, reason });
    } else {
      const attempts = valid.get(key(run));
      if (attempts.has(run.attempt)) duplicate = true;
      attempts.set(run.attempt, run);
    }
  }
  const variants = VARIANTS.map((variant) => {
    const samples = [...valid.get(key(variant)).values()];
    const medians = samples.length === 3 ? Object.fromEntries(CATEGORIES.map((category) => [
      category,
      medianOfThree(samples.map((run) => run.scores[category])),
    ])) : null;
    const mobileLcpSamplesMs = samples.map((run) => run.lcpMs);
    return {
      ...variant,
      validRuns: samples.length,
      medians,
      passed: !!medians && Object.values(medians).every((median) => median >= 95),
      ...(variant.profile === 'mobile' && {
        mobileLcpSamplesMs,
        mobileLcpMedianMs: medianOfThree(mobileLcpSamplesMs),
      }),
    };
  });
  const consistent = !duplicate && !invalid.some((run) => !valid.has(key(run)));
  return {
    passed: consistent && variants.every((variant) => variant.passed),
    mobileLcpPassed: consistent && variants
      .filter(({ profile }) => profile === 'mobile')
      .every(({ mobileLcpMedianMs }) => mobileLcpMedianMs !== null && mobileLcpMedianMs <= 2500),
    variants,
    invalid,
  };
}
