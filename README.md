# Adi Memeti Portfolio

A multilingual static portfolio for Adi Memeti, focused on data science, AI, and selected projects. The site keeps its existing English, Albanian, and Chinese content, language switcher, contact links, and Groq-powered portfolio guide.

## Structure

- `index.html` — page structure, sections, navigation, and chatbot markup
- `css/style.css` — theme tokens, responsive layout, cards, grid, and pipeline styles
- `js/main.js` — translations, existing content rendering, navigation, and chatbot client
- `js/dot-grid.js` — fixed interactive canvas background
- `js/pipeline-data.js` — data-only architecture, delivery stages, and stats
- `js/pipeline.js` — reusable pipeline renderer, SVG connectors, particles, and counters
- `locales/` — English, Albanian, and Chinese translations
- `api/chat.js` — Vercel serverless chatbot endpoint
- `netlify/functions/chat.js` — server-side chatbot function
- `netlify/functions/chat-data.json` — the single generated chatbot knowledge file with portfolio facts, links, and search chunks
- `tools/test_chatbot.js` — chatbot grounding, language, streaming, rate-limit, navigation, and mobile-CSS checks
- `assets/` — images, documents, and downloadable CVs

## Run locally

Serve the project root over HTTP for the static portfolio:

```powershell
npx --yes http-server . -p 4173
```

Then open `http://127.0.0.1:4173/`. The chatbot requires a deployed Vercel/Netlify serverless function and the server-only `GROQ_API_KEY` variable (fallback names are accepted); never put that value in client-side files.

Chat tuning is environment-driven: the assistant is locked to `openai/gpt-oss-120b` with the existing temperature, completion-token cap, and reasoning settings. It answers only from the generated knowledge file. `MS_GROQ_MAX_TOKENS` controls the response cap (default `400`), `MS_CHAT_HISTORY_LENGTH` controls retained messages (default `6`), `MS_CHAT_RATE_LIMIT_MAX` controls requests per client window (default `20` per minute), and `MS_CHAT_RATE_LIMIT_WINDOW_MS` controls that window. Set `MS_CHAT_DEBUG=1` for temporary server timing logs; leave it unset in production.

## Edit the pipeline

Edit `js/pipeline-data.js` to add or change nodes, connections, delivery stages, or stats. Each visible node uses `en`, `sq`, and `zh` values. The layout and animation code in `js/pipeline.js` reads that data, so new node content does not require layout changes.

Stats currently carry explicit `todo: true` markers in the data file. Replace those placeholder values with verified numbers before publishing them as final portfolio metrics.

## Tune the visual system

- Change the global palette in `css/style.css` under `:root` (`--bg`, `--surface`, `--panel`, `--accent`, `--accent-2`, `--accent-3`, and `--accent-4`).
- Tune dot spacing, pointer radius, ripple duration, and scroll response in `DOT_GRID_CONFIG` at the top of `js/dot-grid.js`.
- Tune connector and delivery speeds in `js/pipeline-data.js` (`speed`) and the delivery loop duration in `js/pipeline.js` (`3600` milliseconds).
- Respect `prefers-reduced-motion`; it disables the moving dots and keeps the architecture readable as static lines.

## Deploy

The repository is compatible with Vercel using `vercel.json` and with Netlify using `netlify.toml`. Deploy the repository root and configure `GROQ_API_KEY` in the serverless-function environment scope. Keep `.env` files out of git.
