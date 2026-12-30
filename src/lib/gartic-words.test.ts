import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanThemes,
  factsOf,
  fold,
  groupByLetters,
  lettersOf,
  matches,
  solverMatches,
  solverWords,
  tidy,
  type Fixes,
} from './gartic-words.ts';

const themes = {
  existing: { words: ['abóborajacarezinho'] },
  foods: { words: ['yakissoba', 'arroz', 'manga', 'Feijao', 'feijão', 'xxx'] },
  objects: { words: ['manga', 'peixe - boi', 'peixe boi', '!!', '   '] },
};
const fixes: Fixes = {
  fix: { yakissoba: 'yakisoba', feijao: 'feijão' },
  drop: ['xxx'],
  dropFrom: { foods: ['manga'] },
};

test('tidy unifies quotes, hyphens, spaces and case', () => {
  assert.equal(tidy('  Pau D’Água '), "pau d'água");
  assert.equal(tidy('Guarda  -  Chuva'), 'guarda-chuva');
  assert.equal(tidy('cafe\u0301'), 'café');
  assert.equal(tidy("'Jacaré"), 'jacaré');
});

test('cleanThemes drops the old list and applies the fixes', () => {
  const cleaned = cleanThemes(themes, fixes, 'pt');
  assert.deepEqual(Object.keys(cleaned), ['foods', 'objects']);
  assert.deepEqual(cleaned.foods, ['arroz', 'feijão', 'yakisoba']);
});

test('dropFrom removes a word from that theme only', () => {
  const cleaned = cleanThemes(themes, fixes, 'pt');
  assert.ok(!cleaned.foods.includes('manga'));
  assert.ok(cleaned.objects.includes('manga'));
});

test('repeats differing in accent, space or hyphen keep the best spelling', () => {
  const { objects } = cleanThemes(themes, fixes, 'pt');
  assert.deepEqual(objects, ['manga', 'peixe-boi']);
});

test('the solver also knows the other spellings of the game, unless only the accent changed', () => {
  const words = solverWords(themes, fixes, 'pt');
  assert.ok(words.includes('yakisoba'));
  assert.ok(words.includes('yakissoba'));
  assert.ok(words.includes('peixe-boi'));
  assert.ok(words.includes('peixe boi'));
  assert.ok(!words.includes('feijao'));
  assert.ok(!words.includes('xxx'));
});

const solves = (pattern: string, word: string) => solverMatches(pattern, [fold(word)]).length === 1;

test('the solver compares the whole word and ignores accents', () => {
  assert.ok(solves('austria', 'áustria'));
  assert.ok(solves('au_____', 'áustria'));
  assert.ok(solves('ÁUSTRIA', 'áustria'));
  assert.ok(solves('pau d’_gua', "pau d'água"));
  assert.ok(!solves('ustria', 'áustria'));
  assert.ok(!solves('au______', 'áustria'));
});

test('the solver says where in the list the words are', () => {
  assert.deepEqual(solverMatches('_ato', ['gato', 'rio', 'pato', 'gatos']), [0, 2]);
});

test('in the solver a space is any one character', () => {
  assert.ok(solves('mr   ean', 'mr. bean'));
  assert.ok(solves('peixe boi', 'peixe-boi'));
  assert.ok(!solves('g o', 'gato'));
});

test('letters exclude spaces, hyphens, apostrophes and dots', () => {
  assert.equal(lettersOf('peixe-boi'), 8);
  assert.equal(lettersOf("pau d'água"), 8);
  assert.equal(lettersOf('mr. bean'), 6);
  assert.equal(lettersOf('dota 2'), 5);
});

test('groups go from short to long, and facts break ties by order', () => {
  const groups = groupByLetters(['abacate', 'boi', 'cavalo', 'gato', 'rato', 'uva', 'zebu']);
  assert.deepEqual(groups.map((g) => g.letters), [3, 4, 6, 7]);
  assert.deepEqual(factsOf(groups), { shortest: 'boi', longest: 'abacate', commonLength: 4, commonCount: 3 });
});

test('a pattern with _ compares the whole word', () => {
  assert.ok(matches('g_to', 'gato'));
  assert.ok(!matches('g_to', 'grito'));
  assert.ok(matches('g_ to', 'go to'));
  assert.ok(matches('g_ to', 'go-to'));
  assert.ok(!matches('g_ to', 'gosto'));
});

test('text without _ is a piece of the word', () => {
  assert.ok(matches('at', 'gato'));
  assert.ok(matches('peixe boi', 'peixe-boi'));
  assert.ok(!matches('peixe-boi', 'peixe boi'));
  assert.ok(matches('', 'gato'));
});

test('matching ignores accents and capitals', () => {
  assert.ok(matches('FEIJAO', 'feijão'));
  assert.ok(matches('á_vore', 'Árvore'));
  assert.ok(matches('d’ag', "pau d'água"));
});
