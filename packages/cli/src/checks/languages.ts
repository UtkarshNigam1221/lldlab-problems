import type { Language } from 'lldlab-runner';
import type { Issue } from '../issues';
import type { ProblemSource } from '../load';

export function checkLanguages(src: ProblemSource, required: Language[]): Issue[] {
  if (src.meta.unlisted) return [];
  return required
    .filter((lang) => !src.meta.languages.includes(lang))
    .map((lang) => ({ problem: src.slug, message: `listed problems must offer ${lang}; add it to languages` }));
}
