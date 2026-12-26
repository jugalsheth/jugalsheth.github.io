import { SITE } from '../data/site';
import lab from '../data/lab.json';

export async function GET() {
  const card = `
╭───────────────────────────────────────────────────────────────╮
│  JUGAL SHETH — Senior AI Data Engineer · New York City        │
│  "I build production AI systems. Not demos."                  │
├───────────────────────────────────────────────────────────────┤
│  Web       : ${SITE.url}                            │
│  Lab       : ${SITE.url}/lab/                        │
│  Resume    : ${SITE.url}/resume/                     │
│  GitHub    : ${SITE.links.github}                 │
│  LinkedIn  : ${SITE.links.linkedin}      │
│  Newsletter: THE DELTA (${SITE.links.deltaSubscribe}) │
│  Email     : ${SITE.email}                        │
├───────────────────────────────────────────────────────────────┤
│  Try $0 zero-clone demo (MIT, ${lab.agencyInABox.tests} tests):                     │
│  ${lab.agencyInABox.zeroCloneCmd} │
╰───────────────────────────────────────────────────────────────╯
`;

  return new Response(card.trimStart(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
