import { getCollection } from 'astro:content';
import { SITE } from '../data/site';

function escapeXml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const posts = (await getCollection('blog')).sort((a, b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt)
  );

  const items = [
    {
      title: 'Green Jobs Lie',
      link: `${SITE.url}/green-jobs-lie/`,
      pubDate: new Date('2026-11-17T12:00:00Z').toUTCString(),
      description:
        'A job can succeed while the data is wrong. Every dashboard green, every check passed — and the numbers still wrong.',
    },
    ...posts.map((p) => ({
      title: p.data.title,
      link: `${SITE.url}/blog/${p.id}/`,
      pubDate: new Date(`${p.data.publishedAt}T12:00:00Z`).toUTCString(),
      description: p.data.description,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${SITE.name} — ${SITE.brand}`)}</title>
    <link>${SITE.url}/</link>
    <description>${escapeXml('Practical lessons from production data and AI systems — what breaks, why it breaks, and how to check your own.')}</description>
    <language>en-us</language>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${item.link}</link>
      <guid>${item.link}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <description>${escapeXml(item.description)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
