# Poboking PR Dashboard

A live GitHub PR activity dashboard for [@Poboking](https://github.com/Poboking) — real GitHub REST API calls with a kawaii Material 3 UI.

**Live:** <https://37ryfwocnex75ybue1a.traesite.cn>

![Poboking PR Dashboard](docs/preview.png)

## Features

- Live GitHub REST API: profile and pull requests
- PR stats, merge rate, and a 20-week activity heatmap
- Status filters, search, sorting, and PR detail dialogs
- Anime-style Material 3 UI with light/dark themes and smooth motion
- Local cache and baked snapshot fallback when rate-limited
- Optional read-only token, stored only in `localStorage`

## Run locally

No build step — open `index.html`, or serve the folder:

```bash
npx serve .
```
