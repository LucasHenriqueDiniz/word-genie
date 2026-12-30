#!/usr/bin/env node
/**
 * Gera um JSON agregado do Gartic compatível com o Word Genie.
 *
 * Requisitos: Node.js 18+ (fetch nativo).
 *
 * Uso básico, a partir da raiz do repositório:
 *   node tools/build-gartic-json.mjs \
 *     --manifest=tools/gartic-word-sources.json \
 *     --merge-existing=src/data/words/gartic-real.json \
 *     --output=src/data/words/gartic-expanded.json
 *
 * Filtros opcionais:
 *   --languages=pt,en,es
 *   --themes=general,animals,objects,foods
 *   --concurrency=6
 */

import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

function parseArgs(argv) {
  const result = {};
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (!item.startsWith("--")) continue;

    const raw = item.slice(2);
    const separator = raw.indexOf("=");
    if (separator >= 0) {
      result[raw.slice(0, separator)] = raw.slice(separator + 1);
      continue;
    }

    const next = argv[index + 1];
    if (next && !next.startsWith("--")) {
      result[raw] = next;
      index += 1;
    } else {
      result[raw] = true;
    }
  }
  return result;
}

function csvSet(value) {
  if (!value || value === true) return null;
  const values = String(value)
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  return values.length ? new Set(values) : null;
}

function localeFor(code) {
  const map = {
    "zh-CN": "zh-CN",
    "zh-TW": "zh-TW",
    yue: "zh-HK",
  };
  return map[code] ?? code;
}

function normalizeWord(value, languageCode) {
  if (typeof value !== "string") return null;

  const normalized = value
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ")
    .toLocaleLowerCase(localeFor(languageCode));

  return normalized || null;
}

function sortedWords(values, languageCode) {
  return [...values].sort((left, right) =>
    left.localeCompare(right, localeFor(languageCode), {
      sensitivity: "base",
      numeric: true,
    }),
  );
}

async function readJson(filePath) {
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw);
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function fetchJson(url, attempts = 3) {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    try {
      const response = await fetch(url, {
        headers: {
          accept: "application/json",
          "user-agent": "word-genie-gartic-importer/1.0",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }

      const body = await response.json();
      if (!Array.isArray(body)) {
        throw new TypeError("A origem não retornou um array JSON.");
      }

      return body;
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 750));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError;
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function run() {
    while (true) {
      const current = nextIndex;
      nextIndex += 1;
      if (current >= items.length) return;
      results[current] = await worker(items[current], current);
    }
  }

  const workers = Array.from(
    { length: Math.min(limit, Math.max(items.length, 1)) },
    () => run(),
  );
  await Promise.all(workers);
  return results;
}

const args = parseArgs(process.argv.slice(2));
const manifestPath = path.resolve(
  String(args.manifest ?? "gartic-word-sources.json"),
);
const outputPath = path.resolve(
  String(args.output ?? "gartic-expanded.json"),
);
const requestedLanguages = csvSet(args.languages);
const requestedThemes = csvSet(args.themes);
const concurrency = Math.max(
  1,
  Math.min(20, Number.parseInt(String(args.concurrency ?? "6"), 10) || 6),
);

const manifest = await readJson(manifestPath);
if (manifest.game !== "gartic" || !manifest.languages) {
  throw new TypeError("Manifesto inválido: game/languages ausentes.");
}

let existing = null;
const explicitExisting = args["merge-existing"];
const defaultExisting = path.resolve("src/data/words/gartic-real.json");
const existingPath = explicitExisting
  ? path.resolve(String(explicitExisting))
  : (await fileExists(defaultExisting))
    ? defaultExisting
    : null;

if (existingPath) {
  existing = await readJson(existingPath);
}

const output = {
  game: "gartic",
  generatedAt: new Date().toISOString(),
  generatedBy: "build-gartic-json.mjs",
  sources: [
    {
      repository: manifest.source?.repository ?? null,
      branch: manifest.source?.branch ?? null,
      notice: manifest.source?.upstreamNotice ?? null,
    },
  ],
  languages: {},
  importErrors: [],
};

for (const [languageCode, language] of Object.entries(manifest.languages)) {
  if (requestedLanguages && !requestedLanguages.has(languageCode)) continue;

  const themeEntries = Object.entries(language.themes ?? {}).filter(
    ([theme]) => !requestedThemes || requestedThemes.has(theme),
  );

  const downloaded = await mapLimit(
    themeEntries,
    concurrency,
    async ([theme, themeData]) => {
      try {
        const rawWords = await fetchJson(themeData.sourceUrl);
        const unique = new Set();

        for (const rawWord of rawWords) {
          const word = normalizeWord(rawWord, languageCode);
          if (word) unique.add(word);
        }

        return {
          theme,
          source: themeData.sourceUrl,
          words: sortedWords(unique, languageCode),
          error: null,
        };
      } catch (error) {
        return {
          theme,
          source: themeData.sourceUrl,
          words: [],
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  );

  const aggregate = new Set();
  const themes = {};

  const existingLanguage = existing?.languages?.[languageCode];
  if (Array.isArray(existingLanguage?.words)) {
    const existingWords = new Set();
    for (const rawWord of existingLanguage.words) {
      const word = normalizeWord(rawWord, languageCode);
      if (!word) continue;
      existingWords.add(word);
      aggregate.add(word);
    }

    themes.existing = {
      source: existingLanguage.source ?? existingPath,
      totalWords: existingWords.size,
      words: sortedWords(existingWords, languageCode),
    };
  }

  for (const item of downloaded) {
    if (item.error) {
      output.importErrors.push({
        language: languageCode,
        theme: item.theme,
        source: item.source,
        error: item.error,
      });
      continue;
    }

    for (const word of item.words) aggregate.add(word);
    themes[item.theme] = {
      source: item.source,
      totalWords: item.words.length,
      words: item.words,
    };
  }

  output.languages[languageCode] = {
    label: language.label,
    estimatedSourceWords: language.estimatedWordCount ?? null,
    totalWords: aggregate.size,
    themes,
    words: sortedWords(aggregate, languageCode),
  };

  console.log(
    `${languageCode}: ${aggregate.size.toLocaleString("en-US")} palavras, ` +
      `${Object.keys(themes).length} temas`,
  );
}

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(
  outputPath,
  `${JSON.stringify(output, null, 2)}\n`,
  "utf8",
);

console.log(`\nArquivo criado: ${outputPath}`);
if (output.importErrors.length) {
  console.error(
    `${output.importErrors.length} origem(ns) falharam; consulte importErrors no JSON.`,
  );
  process.exitCode = 2;
}
