import { test } from 'node:test';
import assert from 'node:assert/strict';
import { switchLangPath } from './utils.ts';

test('a theme page goes to the same theme in the other language', () => {
  assert.equal(switchLangPath('/games/gartic/animals/', 'pt'), '/pt/games/gartic/animais/');
  assert.equal(switchLangPath('/pt/games/gartic/profissoes/', 'it'), '/it/games/gartic/mestieri/');
  assert.equal(switchLangPath('/fr/games/gartic/animaux/', 'en'), '/games/gartic/animals/');
  assert.equal(switchLangPath('/pt/games/gartic/animais/', 'pt'), '/pt/games/gartic/animais/');
});

test('a theme the language lacks goes to its Gartic solver', () => {
  assert.equal(switchLangPath('/pt/games/gartic/futebol/', 'en'), '/games/gartic/');
  assert.equal(switchLangPath('/games/gartic/minecraft/', 'es'), '/es/games/gartic/');
});

test('the English-only word list goes to the solver elsewhere', () => {
  assert.equal(switchLangPath('/games/guess-build/words/', 'pt'), '/pt/games/guess-build/');
  assert.equal(switchLangPath('/games/guess-build/words/', 'en'), '/games/guess-build/words/');
});

test('other pages switch as before', () => {
  assert.equal(switchLangPath('/games/gartic/', 'es'), '/es/games/gartic/');
  assert.equal(switchLangPath('/pt/about/', 'en'), '/about/');
  assert.equal(switchLangPath('/terms/', 'fr'), '/fr/');
});
