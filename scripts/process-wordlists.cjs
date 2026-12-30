#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const TMP_DIR = path.join(__dirname, '../data/raw');
const OUT_DIR = path.join(__dirname, '../src/data/words');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

console.log('Processing word lists...\n');

// 1. Process Gartic (source list is Portuguese)
const garticPath = path.join(TMP_DIR, 'gartic.txt');
const garticRaw = fs.readFileSync(garticPath, 'utf-8');
const garticWords = garticRaw.split('\n').map(w => w.trim().toLowerCase()).filter(w => w.length > 0 && w.length < 50).filter((w, i, arr) => arr.indexOf(w) === i);
console.log(`Gartic (pt): ${garticWords.length} words`);

// 2. Process GTB (source list is English)
function extractWordsFromJS(jsPath) {
  const content = fs.readFileSync(jsPath, 'utf-8');
  const match = content.match(/(?:var|const)\s+\w+\s*=\s*\[([\s\S]*?)\];/);
  if (!match) return [];
  try {
    return JSON.parse(`[${match[1]}]`);
  } catch (e) {
    return [];
  }
}

const gtbRawWords = extractWordsFromJS(path.join(TMP_DIR, 'gtb.js'));

const gtbWordsSet = new Set();
gtbRawWords.forEach(w => {
  if (typeof w === 'string') {
    const clean = w.trim().toLowerCase();
    if (clean.length > 0 && clean.length < 50) gtbWordsSet.add(clean);
  }
});
const gtbWords = Array.from(gtbWordsSet);
console.log(`Guess The Build (en): ${gtbWords.length} words\n`);

// 3. Save, organized by language so future language additions just add a key
// under `languages`. To add e.g. an English Gartic list later, add a
// `languages.en` entry here (own source + words) without touching `pt`.
const garticJson = {
  game: 'gartic',
  languages: {
    pt: {
      label: 'Português',
      source: 'github.com/pscamposs/GarticGuess',
      totalWords: garticWords.length,
      words: garticWords.sort(),
    },
  },
};

const gtbJson = {
  game: 'guess-the-build',
  languages: {
    en: {
      label: 'English',
      sources: ['github.com/noowz/buildguessr', 'github.com/oycyc/GTB-Solver'],
      totalWords: gtbWords.length,
      words: gtbWords.sort(),
    },
  },
};

fs.writeFileSync(path.join(OUT_DIR, 'gartic-real.json'), JSON.stringify(garticJson, null, 2) + '\n', 'utf-8');
fs.writeFileSync(path.join(OUT_DIR, 'guess-build-real.json'), JSON.stringify(gtbJson, null, 2) + '\n', 'utf-8');

console.log(`Saved: gartic-real.json (${garticWords.length} pt words)`);
console.log(`Saved: guess-build-real.json (${gtbWords.length} en words)`);
console.log(`\nTotal: ${garticWords.length + gtbWords.length} words ready for solver.`);
