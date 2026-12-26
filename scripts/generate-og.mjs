#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const OUT_DIR = path.resolve('public/og');
fs.mkdirSync(OUT_DIR, { recursive: true });

function loadFirstFont(candidates) {
  for (const p of candidates) {
    if (fs.existsSync(p)) return fs.readFileSync(p);
  }
  throw new Error(`No font found among: ${candidates.join(', ')}`);
}

const serifBold = loadFirstFont([
  '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',
]);
const sansReg = loadFirstFont([
  '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
]);
const sansBold = loadFirstFont([
  '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
]);
const monoBold = loadFirstFont([
  '/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',
]);

const lab = JSON.parse(fs.readFileSync(path.resolve('src/data/lab.json'), 'utf8'));

const CARDS = [
  {
    file: 'blog.png',
    kicker: 'PRODUCTION LESSONS · BLOG',
    title: 'What breaks, why it breaks, and how to check your own.',
    subtitle: 'Post-mortems from real data & AI systems — silent joins, duplicate writes, and parity checks.',
    badge: 'jugalsheth.com/blog/',
    stat: '3 essays & post-mortems',
  },
  {
    file: 'blog-approval-queue-lying.png',
    kicker: 'PRODUCTION POST-MORTEM · 6 MIN READ',
    title: 'The Approval Queue Was Lying',
    subtitle: 'Every job was green while 15% of purchase orders vanished behind a cross-system INNER JOIN.',
    badge: 'jugalsheth.com/blog/approval-queue-lying/',
    stat: 'Visibility: 85% -> 100%',
  },
  {
    file: 'blog-one-approval-two-writes.png',
    kicker: 'PRODUCTION POST-MORTEM · 6 MIN READ',
    title: 'One Approval, Two Writes',
    subtitle: 'A deduplication ID built from Date.now() deduplicates nothing. Fix: business-key ID + atomic claim.',
    badge: 'jugalsheth.com/blog/one-approval-two-writes/',
    stat: '1 in 4 dupes -> gated',
  },
  {
    file: 'green-jobs-lie.png',
    kicker: 'THE IDEA · CORE THESIS',
    title: 'Green Jobs Lie.',
    subtitle: 'A job can succeed while the data is wrong. Test the output with parity checks, not just the job status.',
    badge: 'jugalsheth.com/green-jobs-lie/',
    stat: '4 real production failures',
  },
  {
    file: 'featured.png',
    kicker: 'FEATURED WORK · PUBLIC PROOF',
    title: 'The work that proves the point.',
    subtitle: 'Green Jobs Lie, production-ai-lab, agency-in-a-box, CDC on Snowflake, THE DELTA, and press.',
    badge: 'jugalsheth.com/featured/',
    stat: 'Every claim tied to proof',
  },
  {
    file: 'lab.png',
    kicker: 'OPEN SOURCE · WEEKLY PROOF',
    title: 'The Compounding Lab',
    subtitle: `${lab.productionAiLab.weeks.length} weekly proofs in production-ai-lab (Snowflake mapper + AI evals) and agency-in-a-box (${lab.agencyInABox.tests} tests, MIT).`,
    badge: 'jugalsheth.com/lab/',
    stat: `${lab.productionAiLab.weeks.length} weeks · $0 demo`,
  },
  {
    file: 'resume.png',
    kicker: 'SENIOR AI DATA ENGINEER · NYC',
    title: 'Jugal Sheth — Resume',
    subtitle: 'Snowflake · Cortex · AWS · Production CDC · AI Evals · 53,400+ line solo platform · $0 ERP variance.',
    badge: 'jugalsheth.com/resume/',
    stat: 'Printable editorial PDF',
  },
  {
    file: 'factory.png',
    kicker: 'SPATIAL 3D MODE · WEBGL',
    title: 'The Data Factory (3D)',
    subtitle: 'Interactive 3D spatial walkthrough of production pipelines, ERP reconciliation, and silent failure beacons.',
    badge: 'jugalsheth.com/factory/',
    stat: '10 interactive zones',
  },
];

function cardElement(card) {
  return {
    type: 'div',
    props: {
      style: {
        width: '1200px',
        height: '630px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#F6F1E7',
        backgroundImage:
          'linear-gradient(to right, rgba(231,223,206,0.7) 1px, transparent 1px), linear-gradient(to bottom, rgba(231,223,206,0.7) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
        padding: '0',
        fontFamily: 'Inter',
        color: '#1C1917',
      },
      children: [
        // Top terracotta accent bar
        {
          type: 'div',
          props: {
            style: { width: '1200px', height: '14px', backgroundColor: '#C96F4A' },
          },
        },
        // Main content area
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              flex: 1,
              padding: '48px 68px 52px 68px',
            },
            children: [
              // Brand + kicker row
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: { display: 'flex', alignItems: 'center', gap: '14px' },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: {
                                width: '18px',
                                height: '18px',
                                backgroundColor: '#C96F4A',
                                borderRadius: '3px',
                              },
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: {
                                fontFamily: 'Mono',
                                fontSize: '20px',
                                letterSpacing: '0.14em',
                                color: '#1C1917',
                              },
                              children: 'JUGAL SHETH · THE DATA FACTORY',
                            },
                          },
                        ],
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontFamily: 'Mono',
                          fontSize: '16px',
                          color: '#5F8575',
                          backgroundColor: 'rgba(95,133,117,0.13)',
                          border: '1px solid rgba(95,133,117,0.4)',
                          borderRadius: '999px',
                          padding: '8px 16px',
                        },
                        children: card.stat,
                      },
                    },
                  ],
                },
              },
              // Center editorial block
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: '#FFFDF8',
                    border: '1px solid #D9CDB2',
                    borderLeft: '6px solid #C96F4A',
                    borderRadius: '18px',
                    padding: '38px 42px',
                    boxShadow: '0 12px 32px rgba(60,45,25,0.08)',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontFamily: 'Mono',
                          fontSize: '17px',
                          letterSpacing: '0.14em',
                          color: '#C96F4A',
                          marginBottom: '16px',
                        },
                        children: card.kicker,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontFamily: 'Serif',
                          fontSize: card.title.length > 36 ? '50px' : '60px',
                          lineHeight: 1.08,
                          color: '#1C1917',
                          marginBottom: '18px',
                        },
                        children: card.title,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontFamily: 'Inter',
                          fontSize: '24px',
                          lineHeight: 1.45,
                          color: '#6E675C',
                        },
                        children: card.subtitle,
                      },
                    },
                  ],
                },
              },
              // Footer row
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontFamily: 'Inter',
                          fontWeight: 700,
                          fontSize: '22px',
                          color: '#1C1917',
                        },
                        children: card.badge,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontFamily: 'Mono',
                          fontSize: '17px',
                          color: '#6E675C',
                        },
                        children: 'Production AI systems. Not demos.',
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
  };
}

async function main() {
  for (const card of CARDS) {
    const svg = await satori(cardElement(card), {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Serif', data: serifBold, weight: 700, style: 'normal' },
        { name: 'Inter', data: sansReg, weight: 400, style: 'normal' },
        { name: 'Inter', data: sansBold, weight: 700, style: 'normal' },
        { name: 'Mono', data: monoBold, weight: 700, style: 'normal' },
      ],
    });
    const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
    fs.writeFileSync(path.join(OUT_DIR, card.file), png);
  }
  console.log(`[generate-og] Generated ${CARDS.length} editorial OG PNGs in public/og/`);
}

main();
