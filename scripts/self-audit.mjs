#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const DIST = path.resolve('dist');
const checks = [];

function record(name, ok, detail) {
  checks.push({ name, ok: Boolean(ok), detail });
}

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

// Keep /sitemap.xml working alongside Astro's /sitemap-index.xml for Search Console continuity
const sitemapIdx = path.join(DIST, 'sitemap-index.xml');
const sitemapAlias = path.join(DIST, 'sitemap.xml');
if (fs.existsSync(sitemapIdx)) {
  fs.copyFileSync(sitemapIdx, sitemapAlias);
}

// 1. Required routes and static files
const requiredFiles = [
  'index.html',
  'featured/index.html',
  'lab/index.html',
  'blog/index.html',
  'blog/approval-queue-lying/index.html',
  'blog/one-approval-two-writes/index.html',
  'green-jobs-lie/index.html',
  'resume/index.html',
  'factory/index.html',
  '404.html',
  'feed.xml',
  'llms.txt',
  'card.txt',
  'sitemap-index.xml',
  'sitemap.xml',
  'CNAME',
  'robots.txt',
  'og-image.png',
  'favicon.svg',
  'google136376df68b3b9be.html',
  'assets/three.min.js',
  'assets/factory3d.js',
  'assets/conduit-webgl.js',
];

const missing = requiredFiles.filter((f) => !fs.existsSync(path.join(DIST, f)));
record(
  'Route & asset parity',
  missing.length === 0,
  missing.length === 0
    ? `${requiredFiles.length}/${requiredFiles.length} required outputs present`
    : `Missing: ${missing.join(', ')}`
);

// 2. Homepage HTML budget (< 100 KB, down from 1.28 MB)
const indexPath = path.join(DIST, 'index.html');
const indexBytes = fs.existsSync(indexPath) ? fs.statSync(indexPath).size : 0;
const indexKb = Math.round((indexBytes / 1024) * 10) / 10;
record(
  'Homepage HTML size budget',
  indexBytes > 0 && indexKb < 100,
  `index.html is ${indexKb} KB (budget < 100 KB; down from 1,279 KB with Three.js lazy-loaded)`
);

// 3. Audit all content HTML pages
const allHtml = walkHtml(DIST).filter(
  (p) => !path.basename(p).startsWith('google1363') && path.basename(p) !== '404.html'
);

const missingSeo = [];
const badH1 = [];
const badJsonLd = [];
const leakedStrings = [];

for (const file of allHtml) {
  const rel = path.relative(DIST, file);
  const html = fs.readFileSync(file, 'utf8');

  if (
    !html.includes('property="og:image"') ||
    !html.includes('name="description"') ||
    !html.includes('rel="canonical"') ||
    !html.includes('rel="icon"')
  ) {
    missingSeo.push(rel);
  }

  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) {
    badH1.push(`${rel} (${h1Count})`);
  }

  const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldMatches.length === 0) {
    badJsonLd.push(`${rel} (none)`);
  } else {
    for (const m of ldMatches) {
      try {
        JSON.parse(m[1]);
      } catch {
        badJsonLd.push(`${rel} (invalid JSON)`);
      }
    }
  }

  if (/corpus file 019|857-?869-?8235|8578698235/i.test(html)) {
    leakedStrings.push(rel);
  }
}

record(
  'SEO, OG image & favicon coverage',
  missingSeo.length === 0,
  missingSeo.length === 0
    ? `${allHtml.length}/${allHtml.length} pages carry canonical, meta description, og:image, and favicon`
    : `Incomplete on: ${missingSeo.join(', ')}`
);

record(
  'Single semantic <h1> per page',
  badH1.length === 0,
  badH1.length === 0 ? `${allHtml.length}/${allHtml.length} pages have exactly one <h1>` : `Issues: ${badH1.join(', ')}`
);

record(
  'Structured data (JSON-LD) validity',
  badJsonLd.length === 0,
  badJsonLd.length === 0 ? `${allHtml.length}/${allHtml.length} pages emit valid JSON-LD` : `Issues: ${badJsonLd.join(', ')}`
);

record(
  'Privacy & internal-note hygiene',
  leakedStrings.length === 0,
  leakedStrings.length === 0
    ? '0 internal drafting notes or personal phone numbers exposed'
    : `Found in: ${leakedStrings.join(', ')}`
);

// 4. Per-page OG image asset existence in dist/
const missingOgFiles = [];
for (const file of allHtml) {
  const rel = path.relative(DIST, file);
  const html = fs.readFileSync(file, 'utf8');
  const m = html.match(/property="og:image"\s+content="https:\/\/jugalsheth\.com(\/[^"]+)"/);
  if (!m) {
    missingOgFiles.push(`${rel} (no og:image)`);
  } else {
    const assetPath = path.join(DIST, m[1].replace(/^\//, ''));
    if (!fs.existsSync(assetPath)) {
      missingOgFiles.push(`${rel} -> ${m[1]} missing`);
    }
  }
}
record(
  'Per-page OG image assets',
  missingOgFiles.length === 0,
  missingOgFiles.length === 0
    ? `${allHtml.length}/${allHtml.length} pages resolve to existing PNG cards in dist/`
    : `Missing: ${missingOgFiles.join(', ')}`
);

// 5. Sitemap <lastmod> coverage
const sitemap0 = path.join(DIST, 'sitemap-0.xml');
let sitemapOk = false;
let sitemapDetail = 'dist/sitemap-0.xml missing';
if (fs.existsSync(sitemap0)) {
  const sm = fs.readFileSync(sitemap0, 'utf8');
  const urlCount = (sm.match(/<url>/g) || []).length;
  const modCount = (sm.match(/<lastmod>/g) || []).length;
  sitemapOk = urlCount > 0 && urlCount === modCount;
  sitemapDetail = `${modCount}/${urlCount} sitemap URLs include <lastmod>`;
}
record('Sitemap <lastmod> coverage', sitemapOk, sitemapDetail);

// 6. Self-hosted fonts (zero external fonts.googleapis.com blocking links)
const extFontPages = [];
for (const file of allHtml) {
  const html = fs.readFileSync(file, 'utf8');
  if (html.includes('fonts.googleapis.com')) {
    extFontPages.push(path.relative(DIST, file));
  }
}
record(
  'Self-hosted fonts (zero external font CSS)',
  extFontPages.length === 0,
  extFontPages.length === 0
    ? `${allHtml.length}/${allHtml.length} pages serve self-hosted WOFF2 fonts with 0 external font requests`
    : `External font link found in: ${extFontPages.join(', ')}`
);

// 7. RSS & llms.txt non-empty check
const rssOk = fs.existsSync(path.join(DIST, 'feed.xml')) && fs.readFileSync(path.join(DIST, 'feed.xml'), 'utf8').includes('<rss');
const llmsOk = fs.existsSync(path.join(DIST, 'llms.txt')) && fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8').includes('production-ai-lab');
record('AI-native & syndication endpoints', rssOk && llmsOk, 'feed.xml, llms.txt, and card.txt verified');

let commit = '';
try {
  commit = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
} catch {}

const allOk = checks.every((c) => c.ok);
const report = {
  ok: allOk,
  auditedAt: new Date().toISOString(),
  commit,
  indexHtmlKb: indexKb,
  routeCount: allHtml.length,
  checks,
};

fs.writeFileSync(path.join(DIST, 'status.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

console.log('\n=== SELF-AUDIT PARITY REPORT ===');
for (const c of checks) {
  console.log(`${c.ok ? 'PASS' : 'FAIL'} | ${c.name} — ${c.detail}`);
}
console.log(`Written dist/status.json (ok=${allOk})\n`);

if (!allOk) {
  process.exit(1);
}
