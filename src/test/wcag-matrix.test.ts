import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const MATRIX_PATH = 'docs/specs/12-a11y-perf-pass/wcag-matrix.md';
// WCAG 2.2 Recommendation: criterion 4.1.1 was removed; AAA is out of scope.
const CRITERIA_BY_LEVEL = {
  A: '1.1.1 1.2.1 1.2.2 1.2.3 1.3.1 1.3.2 1.3.3 1.4.1 1.4.2 2.1.1 2.1.2 2.1.4 2.2.1 2.2.2 2.3.1 2.4.1 2.4.2 2.4.3 2.4.4 2.5.1 2.5.2 2.5.3 2.5.4 3.1.1 3.2.1 3.2.2 3.2.6 3.3.1 3.3.2 3.3.7 4.1.2',
  AA: '1.2.4 1.2.5 1.3.4 1.3.5 1.4.3 1.4.4 1.4.5 1.4.10 1.4.11 1.4.12 1.4.13 2.4.5 2.4.6 2.4.7 2.4.11 2.5.7 2.5.8 3.1.2 3.2.3 3.2.4 3.3.3 3.3.4 3.3.8 4.1.3',
};
const VARIANTS = [
  'mobile-en-light', 'mobile-en-dark', 'mobile-es-light', 'mobile-es-dark',
  'desktop-en-light', 'desktop-en-dark', 'desktop-es-light', 'desktop-es-dark',
];

function tableRows(markdown: string, firstColumn: string) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith(`| ${firstColumn} |`));
  if (start === -1) throw new Error(`Missing table: ${firstColumn}`);

  const end = lines.findIndex((line, index) => index > start && !line.startsWith('|'));
  return lines.slice(start, end === -1 ? undefined : end)
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
}

describe('WCAG audit evidence index', () => {
  let applicability: string[][];
  let checks: string[][];
  let variantHeaders: string[];

  beforeAll(() => {
    const markdown = readFileSync(resolve(MATRIX_PATH), 'utf8');
    [, , ...applicability] = tableRows(markdown, 'Criterion');
    [variantHeaders, , ...checks] = tableRows(markdown, 'Audit task');
  });

  it('lists every WCAG 2.2 A and AA criterion exactly once at its published level', () => {
    const expected = Object.entries(CRITERIA_BY_LEVEL)
      .flatMap(([level, ids]) => ids.split(' ').map((id) => `${id} ${level}`));

    expect(applicability.map(([id, level]) => `${id} ${level}`).sort()).toEqual(expected.sort());
    expect(applicability.filter(([, , title]) => !title)).toEqual([]);
  });

  it('gives each applicable criterion all eight variants and justifies every exclusion', () => {
    expect(variantHeaders).toEqual(['Audit task', 'ID', 'Check and evidence to collect', ...VARIANTS]);
    const applicableIds = applicability.filter(([, , , status]) => status === 'applicable')
      .map(([id]) => id);
    const invalidExclusions = applicability.filter(([, , , status, reason]) =>
      status !== 'applicable' && (status !== 'not-applicable' || !/[a-z]/i.test(reason ?? '')),
    );

    expect(invalidExclusions).toEqual([]);
    expect(checks.map(([, id]) => id).sort()).toEqual(applicableIds.sort());
    expect(checks.filter((row) => row.length !== variantHeaders.length)).toEqual([]);
  });

  it('requires a defined evidence check and a status with an evidence destination in each cell', () => {
    const undefinedChecks = checks.filter(([task, , procedure]) =>
      !/^T[2-8]$/.test(task) || !/[a-z]/i.test(procedure ?? ''),
    );
    // Pending cells inherit the procedure and evidence destination; completed cells cite evidence.
    const invalidCells = checks.flatMap(([task, id, , ...cells]) =>
      cells.map((cell, index) => ({ destination: `${task}/${id}/${VARIANTS[index]}`, cell }))
        .filter(({ cell }) => cell !== 'pending' && !/^(?:pass|fail|not-applicable) .*\w/.test(cell)),
    );

    expect(undefinedChecks).toEqual([]);
    expect(invalidCells).toEqual([]);
  });

  it('leaves no variant failed or without a linked result in the final audit', () => {
    const unresolved = checks.flatMap(([, id, , ...cells]) =>
      VARIANTS.flatMap((variant, index) => {
        const cell = cells[index] ?? '';
        return /^(?:pass|not-applicable) \[[^\]]+\](?:\[[^\]]+\]|\([^)]+\))$/.test(cell)
          ? []
          : [`${id}/${variant}: ${cell || 'missing evidence'}`];
      }),
    );

    expect(unresolved).toEqual([]);
  });
});
