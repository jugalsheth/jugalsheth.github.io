import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import lab from '../data/lab.json';

export async function GET() {
  const posts = (await getCollection('blog')).sort((a, b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt)
  );

  const lines = [
    `# ${SITE.name} — ${SITE.brand}`,
    '',
    `> ${SITE.jobTitle} at ${SITE.company} (${SITE.location}). I build production AI and data systems — not demos. Core thesis: "Green jobs lie" — test the output with parity checks, not just the job status.`,
    '',
    '## Core Pages',
    `- Portfolio (3D Data Factory + List View): ${SITE.url}/`,
    `- Featured Work: ${SITE.url}/featured/`,
    `- Compounding Lab (Open Source): ${SITE.url}/lab/`,
    `- Blog: ${SITE.url}/blog/`,
    `- Green Jobs Lie (Thesis Essay): ${SITE.url}/green-jobs-lie/`,
    `- Printable Resume: ${SITE.url}/resume/`,
    `- Live Site Self-Audit Telemetry: ${SITE.url}/status.json`,
    `- RSS Feed: ${SITE.url}/feed.xml`,
    '',
    '## Production Systems Owned',
    '- Internal Procurement Platform: 53,400+ lines solo build, 77 API routes, 7+ integrations, $0 variance vs ERP across 8 subsidiaries.',
    '- Real-Time ERP -> Snowflake CDC Pipeline: sub-minute freshness, 0 errors across ~20k invocations, under $15/month.',
    '- HR Data Platform: 3.5M-row daily grain bi-temporal headcount model; 6-min query rewritten to <30s; 16/16 domains & 17/17 migration jobs parity-validated.',
    '- AI-Assisted Engineering: Team-wide Cursor rollout with 1.96x measured speed multiplier; 5-Metrics Production AI Readiness Framework.',
    '',
    '## Open-Source Proofs',
    `- agency-in-a-box (${lab.agencyInABox.license}, ${lab.agencyInABox.release}, ${lab.agencyInABox.tests} tests): ${lab.agencyInABox.repoUrl}`,
    `  Zero-clone $0 demo: \`${lab.agencyInABox.zeroCloneCmd}\``,
    `- production-ai-lab (${lab.productionAiLab.weeks.length} weekly proofs): ${lab.productionAiLab.repoUrl}`,
    ...lab.productionAiLab.weeks.map(
      (w) => `  - ${w.week} ${w.title} (Parity ${w.parity}): ${w.proof} (${w.url})`
    ),
    '',
    '## Writing',
    `- Green Jobs Lie: ${SITE.url}/green-jobs-lie/`,
    ...posts.map((p) => `- ${p.data.title} (${p.data.publishedAt}): ${SITE.url}/blog/${p.id}/`),
    `- Building a Production CDC Pipeline from ERP to Snowflake (Medium): ${SITE.links.mediumCdc}`,
    `- THE DELTA (Daily Newsletter): ${SITE.links.deltaSubscribe}`,
    '',
    '## Connect',
    `- LinkedIn: ${SITE.links.linkedin}`,
    `- GitHub: ${SITE.links.github}`,
    `- Instagram (@jugal.builds): ${SITE.links.instagramBuilds}`,
    `- Email: ${SITE.email}`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
