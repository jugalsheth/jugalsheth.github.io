#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const LAB_PATH = path.resolve('src/data/lab.json');
const existing = JSON.parse(fs.readFileSync(LAB_PATH, 'utf8'));

const headers = {
  'User-Agent': 'jugalsheth-portfolio-sync',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.text();
}

function parseLabWeeks(readme) {
  const rows = [];
  const rowRegex = /^\|\s*(20\d{2}-W\d{2})\s*\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|\s*(.+?)\s*\|$/gm;
  let m;
  while ((m = rowRegex.exec(readme)) !== null) {
    const [, week, title, relPath, proofRaw] = m;
    const slug = relPath.replace(/\/$/, '');
    const parityMatch = proofRaw.match(/Parity\s+(\d+\/\d+)/i);
    rows.push({
      week,
      title: title.trim(),
      slug,
      url: `https://github.com/jugalsheth/production-ai-lab/tree/main/${slug}`,
      parity: parityMatch ? parityMatch[1] : 'verified',
      proof: proofRaw.replace(/\s*Parity\s+\d+\/\d+\.?/i, '').trim(),
    });
  }
  return rows.sort((a, b) => b.week.localeCompare(a.week));
}

async function main() {
  const next = structuredClone(existing);
  next.syncedAt = new Date().toISOString();

  try {
    const user = await fetchJson('https://api.github.com/users/jugalsheth');
    if (typeof user.public_repos === 'number') {
      next.github.publicRepos = user.public_repos;
    }
  } catch (err) {
    console.warn('[sync-lab] GitHub user fetch skipped:', err.message);
  }

  try {
    const labReadme = await fetchText(
      'https://raw.githubusercontent.com/jugalsheth/production-ai-lab/main/README.md'
    );
    const weeks = parseLabWeeks(labReadme);
    if (weeks.length > 0) {
      next.productionAiLab.weeks = weeks;
    }
    const nextMatch = labReadme.match(/^Next:\s*(.+)$/m);
    if (nextMatch) {
      next.productionAiLab.nextUp = nextMatch[1].trim();
    }
  } catch (err) {
    console.warn('[sync-lab] production-ai-lab sync skipped:', err.message);
  }

  try {
    const aibReadme = await fetchText(
      'https://raw.githubusercontent.com/jugalsheth/agency-in-a-box/main/README.md'
    );
    const relMatch = aibReadme.match(/release-(v[\d.]+)/i);
    if (relMatch) next.agencyInABox.release = relMatch[1];
    const testsMatch = aibReadme.match(/tests-(\d+)-brightgreen/i);
    if (testsMatch) next.agencyInABox.tests = Number(testsMatch[1]);
  } catch (err) {
    console.warn('[sync-lab] agency-in-a-box sync skipped:', err.message);
  }

  fs.writeFileSync(LAB_PATH, JSON.stringify(next, null, 2) + '\n', 'utf8');
  console.log(
    `[sync-lab] Updated ${LAB_PATH} (${next.github.publicRepos} repos, ${next.productionAiLab.weeks.length} weekly proofs)`
  );
}

main();
