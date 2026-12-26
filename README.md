# Word Genie

<img src=".github/solver.webp" alt="The Gartic solver with c__tle typed in. It found two words: castle and cattle" width="100%" />

**[wordgenie.lucashdo.com](https://wordgenie.lucashdo.com)** · Finds the word in Gartic and in Guess The Build while the round is still running. Type the letters you can see, with `_` for the ones you cannot, and click a word to copy it. Free, with no account.

- **[Gartic](https://wordgenie.lucashdo.com/games/gartic/):** for Gartic.io and Gartic Phone, with lists of drawing words in English, Portuguese, Spanish, French and Italian
- **[Guess The Build](https://wordgenie.lucashdo.com/games/guess-build/):** the themes of the Minecraft game on Hypixel, in English. Themes of more than one word keep their spaces: `air h___`

The site is in the same five languages.

## Running it

With Node 22 or newer:

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # types
```

## How it was made

[Astro](https://astro.build) pages with the solver in React, on Cloudflare Pages. The word lists come with the page, so the search happens in your browser.

| Folder in `src` | What is in it |
| --- | --- |
| `data/words/` | the word lists |
| `components/SimpleSolver.tsx` | the solver |
| `i18n/` | the text in each language |
| `pages/` | the addresses of the site |

A word is missing? [Open an issue](https://github.com/LucasHenriqueDiniz/word-genie/issues) with the word and its language.

Word Genie has no connection with Gartic, Hypixel or Minecraft.

## License

[MIT](LICENSE)
