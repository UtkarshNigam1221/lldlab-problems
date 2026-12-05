import { describe, expect, it } from 'vitest';
import { fileURLToPath } from 'node:url';
import { loadProblem, type ProblemSource } from '../load';
import { checkLanguages } from './languages';

const good = () => structuredClone(loadProblem(fileURLToPath(new URL('../../fixtures/good/hello', import.meta.url))).source!) as ProblemSource;
const messages = (issues: { message: string }[]) => issues.map((i) => i.message);

describe('checkLanguages', () => {
  it('flags a listed problem missing a required language', () => {
    expect(messages(checkLanguages(good(), ['javascript', 'go']))).toEqual(['listed problems must offer go; add it to languages']);
  });

  it('skips unlisted problems', () => {
    const src = good();
    src.meta.unlisted = true;
    expect(checkLanguages(src, ['go'])).toEqual([]);
  });
});
