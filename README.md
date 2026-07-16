# Word Genie

Word Helper for Gartic and Guess The Build games.

## 🌟 Features

- Solve Gartic drawing-game rounds by matching hidden-letter patterns (e.g. `c__`, `ele____`)
- Solve Guess The Build (Hypixel) themes, including multi-word clues
- 4,187 curated Gartic words + 1,876 curated Guess The Build words
- Copy words with one click
- Mobile-responsive design
- 100% free, no ads, no subscriptions
- Instant word suggestions with helpful tips

## 🚀 Quick Start

### Development

```bash
npm install
npm run dev
```

Astro prints the local URL in the terminal (usually http://localhost:4321, or the next free port).

### Building

```bash
npm run build
npm run preview
```

## 📦 Tech Stack

- **Framework:** Astro 5.0
- **UI Library:** React 19 (islands only where needed)
- **Styling:** Tailwind CSS
- **Hosting:** Cloudflare Pages
- **Data:** Local JSON word lists (sourced from public Gartic/Hypixel community word lists)

## 🎮 Games Supported

### Gartic
- 4,187 curated drawing-game words
- Pattern-matching solver (underscore = unknown letter)

### Guess The Build
- 1,876 curated Minecraft build themes
- Pattern-matching solver with multi-word support

## 📁 Project Structure

```
word-helper/
├── src/
│   ├── pages/           # Astro pages (routing)
│   ├── components/      # Reusable components
│   ├── data/           # Word data and game definitions
│   ├── lib/            # Utilities and types
│   └── styles/         # Global CSS
├── public/             # Static assets
├── astro.config.mjs    # Astro configuration
├── tailwind.config.ts  # Tailwind configuration
├── tsconfig.json       # TypeScript configuration
└── wrangler.toml       # Cloudflare Pages config
```

## 🔗 Pages

- `/` - Homepage
- `/games` - Game selection
- `/games/gartic` - Gartic word helper
- `/games/guess-build` - Guess The Build word helper
- `/about` - About Word Genie
- `/contact` - Contact form
- `/privacy-policy` - Privacy policy
- `/terms` - Terms of service
- `/disclaimer` - Legal disclaimer

## 🚀 Deployment

### Cloudflare Pages

1. Connect your GitHub repository to Cloudflare Pages
2. Set build command: `npm run build`
3. Set build output directory: `dist`
4. Add custom domain pointing to wordgenie.app
5. Deploy

```bash
npm run deploy
```

## 📝 License

This project is provided as-is for educational and personal use.

## ⚖️ Disclaimer

Word Genie is not affiliated with Gartic Inc., Minecraft, Hypixel, Mojang Studios, or any game companies. Gartic and Minecraft are registered trademarks of their respective owners.

## 🤝 Contributing

We love suggestions! Have ideas for new words or features? [Contact us](mailto:suggest@wordgenie.app)

## 📧 Support

Questions? Reach out: [support@wordgenie.app](mailto:support@wordgenie.app)

---

Made with ✨ for gaming communities
