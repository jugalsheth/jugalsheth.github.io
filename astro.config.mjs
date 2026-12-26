import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const labData = JSON.parse(fs.readFileSync(path.resolve('src/data/lab.json'), 'utf8'));
const labDate = (labData.syncedAt || '2026-12-26T00:00:00Z').slice(0, 10);

const LASTMOD_MAP = {
  'https://jugalsheth.com/': labDate,
  'https://jugalsheth.com/featured/': labDate,
  'https://jugalsheth.com/lab/': labDate,
  'https://jugalsheth.com/blog/': '2026-12-26',
  'https://jugalsheth.com/blog/approval-queue-lying/': '2026-12-26',
  'https://jugalsheth.com/blog/one-approval-two-writes/': '2026-12-26',
  'https://jugalsheth.com/green-jobs-lie/': '2026-12-26',
  'https://jugalsheth.com/resume/': labDate,
  'https://jugalsheth.com/factory/': labDate,
};

export default defineConfig({
  site: 'https://jugalsheth.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.endsWith('/404/'),
      serialize(item) {
        const lastmod = LASTMOD_MAP[item.url] || labDate;
        return { ...item, lastmod };
      },
    }),
  ],
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
});
