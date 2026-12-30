import raw from './words/guess-build-real.json';
import fixesJson from './words/guess-build-fixes.json';
import { cleanThemes, solverWords, type Fixes } from '../lib/gartic-words';

let cache: { label: string; words: string[]; solver: string[] } | undefined;

/** The Guess the Build themes, cleaned once per build. */
export function guessBuildData() {
  if (cache) return cache;
  const { label, words } = raw.languages.en;
  const lists = { all: { words } };
  const fixes: Fixes = fixesJson;
  return (cache = {
    label,
    words: cleanThemes(lists, fixes, 'en').all,
    solver: solverWords(lists, fixes, 'en'),
  });
}
