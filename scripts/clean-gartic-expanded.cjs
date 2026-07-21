#!/usr/bin/env node
// Post-processing quality pass on top of tools/build-gartic-json.mjs output.
// Removes instructional/placeholder entries (parentheses), pure-punctuation
// junk, and strips stray leading punctuation/diacritics that aren't part of
// a real word (e.g. a lone acute accent glued onto the next entry).
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '../src/data/words/gartic-expanded.json');
const data = JSON.parse(fs.readFileSync(SRC, 'utf-8'));

function cleanWord(word) {
  if (word.includes('(') || word.includes(')')) return null;
  // Strip leading characters that aren't a letter or digit (stray accents/punctuation)
  const stripped = word.replace(/^[^\p{L}\p{N}]+/u, '');
  if (!stripped) return null;
  if (!/[\p{L}\p{N}]/u.test(stripped)) return null;
  return stripped;
}

let removed = 0;
let stripped = 0;

for (const [code, lang] of Object.entries(data.languages)) {
  const cleaned = [];
  const seen = new Set();

  for (const word of lang.words) {
    const result = cleanWord(word);
    if (result === null) {
      removed++;
      continue;
    }
    if (result !== word) stripped++;
    if (!seen.has(result)) {
      seen.add(result);
      cleaned.push(result);
    }
  }

  cleaned.sort((a, b) => a.localeCompare(b, code));
  lang.words = cleaned;
  lang.totalWords = cleaned.length;
  console.log(`${code}: ${cleaned.length.toLocaleString()} words after cleanup`);
}

console.log(`\nRemoved: ${removed}, stripped leading junk: ${stripped}`);
fs.writeFileSync(SRC, JSON.stringify(data, null, 2) + '\n', 'utf-8');
console.log(`Saved: ${SRC}`);
