import assert from 'node:assert/strict';
import test from 'node:test';
import { assess } from './lighthouse-matrix.mjs';

const profiles = ['mobile', 'desktop'];
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const conditions = {
  origin: 'https://portfolio.example',
  browser: 'Chrome/158.0.8127.91',
  lighthouse: '13.6.0',
  profiles: { mobile: { formFactor: 'mobile' }, desktop: { formFactor: 'desktop' } },
};

function matrix() {
  return profiles.flatMap((profile) => ['en', 'es'].flatMap((locale) =>
    ['light', 'dark'].flatMap((theme) => [1, 2, 3].map((attempt) => ({
      profile, locale, theme, attempt,
      url: `${conditions.origin}/${locale}`,
      renderedTheme: theme,
      renderedLocale: locale,
      browser: conditions.browser,
      lighthouse: conditions.lighthouse,
      settings: conditions.profiles[profile],
      scores: Object.fromEntries(categories.map((category) => [category, 95])),
      ...(profile === 'mobile' && { lcpMs: 1800 }),
    }))),
  ));
}

test('requires all eight combinations and three distinct valid attempts each', () => {
  const runs = matrix();
  assert.equal(assess(runs, conditions).passed, true);
  assert.equal(assess(runs, conditions).variants.length, 8);
  assert.equal(assess(runs.slice(0, -3), conditions).passed, false);
  assert.equal(assess([...runs.slice(0, -1), runs.at(-2)], conditions).passed, false);
  assert.equal(assess([...runs, { ...runs[0], theme: 'auto' }], conditions).passed, false);
});

for (const category of categories) {
  test(`takes the independent median for ${category} and rejects 94`, () => {
    const runs = matrix();
    [runs[0].scores[category], runs[1].scores[category], runs[2].scores[category]] = [20, 100, 95];
    assert.equal(assess(runs, conditions).variants[0].medians[category], 95);
    assert.equal(assess(runs, conditions).passed, true);
    runs[2].scores[category] = 94;
    assert.equal(assess(runs, conditions).passed, false);
  });
}

test('rejects invalid runs without mixing their scores or mobile LCP into the evidence', () => {
  const runs = matrix();
  const invalid = { ...runs[0], error: 'NO_FCP', lcpMs: 10000, scores: { performance: 1 } };
  const result = assess([invalid, ...runs.slice(1), { ...runs[0], attempt: 4 }], conditions);
  assert.equal(result.passed, true);
  assert.equal(result.invalid.length, 1);
  assert.deepEqual(result.variants[0].mobileLcpSamplesMs, [1800, 1800, 1800]);
});

test('requires a fixed stable version, settings, origin, and verified rendered variants', () => {
  const runs = matrix();
  for (const change of [
    { lighthouse: '13.6.1' }, { browser: 'Chrome/159' }, { settings: {} },
    { url: 'http://localhost/en' }, { renderedLocale: 'es' },
    { renderedTheme: 'dark' }, { lcpMs: null }, { scores: {} },
  ]) {
    const result = assess([{ ...runs[0], ...change }, ...runs.slice(1)], conditions);
    assert.equal(result.invalid.length, 1, JSON.stringify(change));
    assert.equal(result.passed, false, JSON.stringify(change));
  }
  assert.equal(assess(runs, { ...conditions, lighthouse: '13.6.0-beta.0' }).passed, false);
});

test('accepts a mobile LCP median of exactly 2500 ms and rejects a higher median', () => {
  const runs = matrix();
  [runs[0].lcpMs, runs[1].lcpMs, runs[2].lcpMs] = [2600, 1700, 2500];
  assert.equal(assess(runs, conditions).variants[0].mobileLcpMedianMs, 2500);
  assert.equal(assess(runs, conditions).mobileLcpPassed, true);

  runs[2].lcpMs += 1;
  assert.equal(assess(runs, conditions).variants[0].mobileLcpMedianMs, 2501);
  assert.equal(assess(runs, conditions).mobileLcpPassed, false);
});

test('computes mobile LCP from exactly the three valid category runs per mobile variant', () => {
  const runs = matrix();
  runs[0].lcpMs = 2600;
  const invalid = { ...runs[1], lcpMs: null };
  const incomplete = assess([invalid, runs[0], ...runs.slice(2)], conditions);
  assert.equal(incomplete.mobileLcpPassed, false);
  assert.equal(incomplete.variants[0].mobileLcpMedianMs, null);

  const replacement = { ...runs[1], attempt: 4, lcpMs: 2000 };
  const complete = assess([invalid, runs[0], ...runs.slice(2), replacement], conditions);
  assert.equal(complete.passed, true);
  assert.equal(complete.mobileLcpPassed, true);
  assert.equal(complete.variants[0].mobileLcpMedianMs, 2000);
  assert.equal(complete.variants[4].mobileLcpMedianMs, undefined);
});
