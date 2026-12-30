import raw from './words/gartic-real.json';
import fixesJson from './words/gartic-fixes.json';
import { cleanThemes, solverWords, unite, type Fixes } from '../lib/gartic-words';
import type { Lang } from '../i18n/utils';

export interface GarticLanguage {
  code: Lang;
  label: string;
  /** Cleaned words of each theme. */
  themes: Record<string, string[]>;
  /** Every word of the language once: the number the site shows. */
  words: string[];
  /** What the solver searches: `words` plus the game spellings the fixes replaced. */
  solver: string[];
}

let cache: Record<Lang, GarticLanguage> | undefined;

/** The Gartic lists, cleaned once per build. */
export function garticData(): Record<Lang, GarticLanguage> {
  if (cache) return cache;
  const fixes: Partial<Record<string, Fixes>> = fixesJson;
  const result = {} as Record<Lang, GarticLanguage>;
  for (const [code, { label, themes }] of Object.entries(raw.languages)) {
    const lang = code as Lang;
    const cleaned = cleanThemes(themes, fixes[code] ?? {}, code);
    result[lang] = {
      code: lang,
      label,
      themes: cleaned,
      words: unite(Object.values(cleaned), code),
      solver: solverWords(themes, fixes[code] ?? {}, code),
    };
  }
  return (cache = result);
}
