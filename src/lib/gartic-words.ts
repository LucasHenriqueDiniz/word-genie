// Pure word-list functions: no JSON imports, so they run in the build, in the browser and in tests.

export interface Fixes {
  fix?: Readonly<Record<string, string>>;
  drop?: readonly string[];
  dropFrom?: Readonly<Record<string, readonly string[]>>;
}

export type RawThemes = Readonly<Record<string, { words: readonly string[] }>>;

export interface LetterGroup {
  letters: number;
  words: string[];
}

/** One spelling convention: straight apostrophes and none at the start, tight hyphens, single spaces, lowercase. */
export function tidy(word: string): string {
  return word
    .normalize('NFC')
    .replace(/[\u00b4`’‘]/g, "'")
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^[' ]+/, '')
    .trim()
    .toLowerCase();
}

/** Lowercase without accents. */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Two spellings with the same key are the same word. */
const keyOf = (word: string) => fold(word).replace(/[^\p{L}\p{N}]+/gu, '');

/** Rejects empty, overlong and punctuation-only entries (expects a tidied word). */
function isUsable(word: string): boolean {
  if (!word || word.length > 40 || !/\p{L}|\p{N}/u.test(word)) return false;
  if (/[()[\]{}<>_=*#@|\\/;:"!?]/.test(word) && !/\p{L}/u.test(word)) return false;
  return keyOf(word) !== '';
}

/** The higher score is the better spelling: accents first, then word breaks; quoted junk loses. */
function score(word: string): number {
  return (
    (word.match(/[^\x00-\x7f]/g)?.length ?? 0) * 2 +
    (/[- ]/.test(word) ? 1 : 0) -
    (/'/.test(word) && /'\S*'/.test(word) ? 3 : 0)
  );
}

/** Removes repeats, keeping the best spelling of each word, sorted for the language. */
export function unite(lists: Iterable<readonly string[]>, lang: string): string[] {
  const best = new Map<string, string>();
  for (const list of lists) {
    for (const word of list) {
      const key = keyOf(word);
      const current = best.get(key);
      if (current === undefined || score(word) > score(current)) best.set(key, word);
    }
  }
  return [...best.values()].sort((a, b) => a.localeCompare(b, lang));
}

function clean(themes: RawThemes, fixes: Fixes, lang: string) {
  const drop = new Set(fixes.drop);
  const fix = new Map(Object.entries(fixes.fix ?? {}));
  const spellings = new Set<string>();
  const cleaned: Record<string, string[]> = {};

  for (const [theme, { words }] of Object.entries(themes)) {
    // Old list with words glued together.
    if (theme === 'existing') continue;
    const dropHere = new Set(fixes.dropFrom?.[theme]);
    const kept: string[] = [];
    for (const raw of words) {
      const word = tidy(raw);
      if (!isUsable(word) || dropHere.has(word) || drop.has(word)) continue;
      spellings.add(word);
      kept.push(fix.get(word) ?? word);
    }
    cleaned[theme] = unite([kept], lang);
  }
  return { cleaned, spellings };
}

/** The words of each theme, as the pages show them. */
export function cleanThemes(themes: RawThemes, fixes: Fixes, lang: string): Record<string, string[]> {
  return clean(themes, fixes, lang).cleaned;
}

/** The words the solver searches: every theme, plus the game's other spellings of them, but for accents. */
export function solverWords(themes: RawThemes, fixes: Fixes, lang: string): string[] {
  const { cleaned, spellings } = clean(themes, fixes, lang);
  const words = new Map(unite(Object.values(cleaned), lang).map((word) => [fold(word), word]));
  for (const spelling of spellings) {
    if (!words.has(fold(spelling))) words.set(fold(spelling), spelling);
  }
  return [...words.values()].sort((a, b) => a.localeCompare(b, lang));
}

/** Letters and digits only: what the game draws as blanks. */
export function lettersOf(word: string): number {
  return word.normalize('NFC').match(/[\p{L}\p{N}]/gu)?.length ?? 0;
}

export function groupByLetters(words: readonly string[]): LetterGroup[] {
  const groups = new Map<number, string[]>();
  for (const word of words) {
    const letters = lettersOf(word);
    const group = groups.get(letters);
    if (group) group.push(word);
    else groups.set(letters, [word]);
  }
  return [...groups].sort(([a], [b]) => a - b).map(([letters, list]) => ({ letters, words: list }));
}

/** Shortest, longest and most common length. Ties: first in list order, then the smaller length. */
export function factsOf(groups: readonly LetterGroup[]) {
  const common = groups.reduce((top, group) => (group.words.length > top.words.length ? group : top));
  return {
    shortest: groups[0].words[0],
    longest: groups[groups.length - 1].words[0],
    commonLength: common.letters,
    commonCount: common.words.length,
  };
}

/** Folded, with the straight apostrophe of the lists: phones type the curly one. */
const plain = (typed: string) => fold(typed.replace(/[\u00b4`’‘]/g, "'"));

/** What the visitor typed, ready to compare with folded words. */
export function foldTyped(typed: string): string {
  return plain(typed).replace(/\s+/g, ' ').trim();
}

/**
 * Both arguments already folded. With `_` the typed text is a whole pattern; without it, a piece of
 * the word. A typed space also matches a hyphen.
 */
export function matchesFolded(typed: string, word: string): boolean {
  if (!typed.includes('_')) {
    return (typed.includes(' ') ? word.replace(/-/g, ' ') : word).includes(typed);
  }
  if (typed.length !== word.length) return false;
  for (let i = 0; i < typed.length; i++) {
    const t = typed[i];
    if (t !== '_' && t !== word[i] && !(t === ' ' && word[i] === '-')) return false;
  }
  return true;
}

export function matches(typed: string, word: string): boolean {
  return matchesFolded(foldTyped(typed), fold(word));
}

/**
 * The solver's rule: where the words that fit the pattern are in a list already folded. A pattern has as
 * many characters as the word, and `_` and a space stand for any of them.
 */
export function solverMatches(pattern: string, words: readonly string[]): number[] {
  const typed = plain(pattern);
  const found: number[] = [];
  words.forEach((word, index) => {
    if (word.length !== typed.length) return;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] !== '_' && typed[i] !== ' ' && typed[i] !== word[i]) return;
    }
    found.push(index);
  });
  return found;
}
