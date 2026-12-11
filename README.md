# Adi Memeti Portfolio

A multilingual static portfolio for Adi Memeti, focused on data science, AI, software engineering, and selected projects. The site keeps its existing English, Albanian, and Chinese content, language switcher, contact links, and Netlify chatbot function.

## Structure

- `index.html` — page structure, sections, navigation, and chatbot markup
- `css/style.css` — theme tokens, responsive layout, cards, grid, and pipeline styles
- `js/main.js` — translations, existing content rendering, navigation, and chatbot client
- `js/dot-grid.js` — fixed interactive canvas background
- `js/pipeline-data.js` — data-only architecture, delivery stages, and stats
- `js/pipeline.js` — reusable pipeline renderer, SVG connectors, particles, and counters
- `locales/` — English, Albanian, and Chinese translations
- `netlify/functions/chat.js` — server-side chatbot function
- `assets/` — images, documents, and downloadable CVs

## Run locally

Serve the project root over HTTP so locale JSON and the Netlify function paths behave like a deployed site:

```powershell
npx --yes http-server . -p 4173
```

Then open `http://127.0.0.1:4173/`. The chatbot requires the Netlify function runtime and a server-side `GROQ_API_KEY` or existing `groq_api_key`; never put that value in client-side files.

## Edit the pipeline

Edit `js/pipeline-data.js` to add or change nodes, connections, delivery stages, or stats. Each visible node uses `en`, `sq`, and `zh` values. The layout and animation code in `js/pipeline.js` reads that data, so new node content does not require layout changes.

Stats currently carry explicit `todo: true` markers in the data file. Replace those placeholder values with verified numbers before publishing them as final portfolio metrics.

## Tune the visual system

- Change the global palette in `css/style.css` under `:root` (`--bg`, `--surface`, `--panel`, `--accent`, `--accent-2`, `--accent-3`, and `--accent-4`).
- Tune dot spacing, pointer radius, ripple duration, and scroll response in `DOT_GRID_CONFIG` at the top of `js/dot-grid.js`.
- Tune connector and delivery speeds in `js/pipeline-data.js` (`speed`) and the delivery loop duration in `js/pipeline.js` (`3600` milliseconds).
- Respect `prefers-reduced-motion`; it disables the moving dots and keeps the architecture readable as static lines.

## Deploy

The repository is compatible with Netlify using the included `netlify.toml`. Deploy the repository root, configure the chatbot environment variable in Netlify Functions scope, and keep `.env` files out of git.
