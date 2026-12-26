# jugalsheth.com — The Data Factory

Portfolio, production engineering blog, and Compounding Lab for **Jugal Sheth** (Senior AI Data Engineer, NYC).

Built with **Astro** (100% static output on GitHub Pages) with lazy-loaded Three.js for the 3D Data Factory, MDX blog posts, automated weekly open-source lab syncing, a global `⌘K` command palette, AI-native endpoints (`/llms.txt`, `/feed.xml`, `/card.txt`), and a build-time parity self-audit (`/status.json`).

## Local Development

```bash
npm install
npm run dev
```

## Build & Self-Audit

```bash
npm run sync:lab   # Optional: refresh src/data/lab.json from production-ai-lab & agency-in-a-box
npm run build      # Builds dist/ and runs scripts/self-audit.mjs -> dist/status.json
npm run preview    # Preview built static site locally
```

## Writing a New Blog Post

Create a new `.mdx` file in `src/content/blog/<slug>.mdx` with frontmatter:

```yaml
---
title: "Post Title"
description: "Meta description"
kicker: "Production lessons"
publishedAt: "2026-12-26"
readingTime: "6 min read"
summary: "Short summary shown on /blog/"
---
```

Astro automatically generates the route `/blog/<slug>/`, updates `/blog/`, `/feed.xml`, `/llms.txt`, and `/sitemap-index.xml`, and `scripts/self-audit.mjs` verifies SEO, OG tags, and JSON-LD before deploy.

## Deployment

Pushes to `main` (and a weekly Monday cron) trigger `.github/workflows/deploy.yml`, which syncs lab metadata, builds the static site, runs parity checks, and deploys `dist/` to GitHub Pages (`jugalsheth.com`).