import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { garticThemes } from './gartic-themes.ts';
import { cleanThemes, fold, solverWords, tidy } from '../lib/gartic-words.ts';
import type { Lang } from '../i18n/utils.ts';

const json = (name: string) => JSON.parse(readFileSync(new URL(`./words/${name}`, import.meta.url), 'utf8'));
const { languages } = json('gartic-real.json');
const fixes = json('gartic-fixes.json');

test('every cleaned theme has words, a slug and a name, and there are 71 pages', () => {
  let pages = 0;
  for (const [lang, { themes }] of Object.entries<any>(languages)) {
    const cleaned = cleanThemes(themes, fixes[lang] ?? {}, lang);
    const named = garticThemes[lang as Lang];
    assert.deepEqual(Object.keys(named).sort(), Object.keys(cleaned).sort(), lang);
    for (const [key, words] of Object.entries(cleaned)) {
      assert.ok(words.length > 0, `${lang} ${key}`);
      assert.match(named[key].slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.ok(named[key].name);
    }
    const slugs = Object.values(named).map((theme) => theme.slug);
    assert.equal(new Set(slugs).size, slugs.length, `repeated slug in ${lang}`);
    pages += slugs.length;
  }
  assert.equal(pages, 71);
});

test('the solver finds every spelling of the game that was not thrown away', () => {
  for (const [lang, { themes }] of Object.entries<any>(languages)) {
    const { drop = [], dropFrom = {} } = fixes[lang] ?? {};
    const known = new Set(solverWords(themes, fixes[lang] ?? {}, lang).map(fold));
    const lost: string[] = [];
    for (const [theme, { words }] of Object.entries<any>(themes)) {
      if (theme === 'existing') continue;
      const thrown = new Set([...drop, ...(dropFrom[theme] ?? [])]);
      for (const word of words.map(tidy)) {
        if (/\p{L}/u.test(word) && !thrown.has(word) && !known.has(fold(word))) lost.push(word);
      }
    }
    assert.deepEqual(lost, [], lang);
  }
});
