export const SITE = {
  name: 'Jugal Sheth',
  brand: 'The Data Factory',
  title: 'Jugal Sheth — I Build Production AI Systems. Not Demos.',
  description:
    'Jugal Sheth — Senior AI Data Engineer in New York City. I build production AI systems, not demos: Snowflake, Cortex, AWS, and production CDC, with the 5-metrics framework that tells you when an AI feature is actually ready to ship.',
  ogDescription:
    'Senior AI Data Engineer in New York City. Production AI systems, the 5-metrics readiness framework, and the silent failures that taught me how to build them.',
  url: 'https://jugalsheth.com',
  ogImage: 'https://jugalsheth.com/og-image.png',
  gaId: 'G-2JJMGW6K9W',
  jobTitle: 'Senior AI Data Engineer',
  company: 'VaynerX',
  location: 'New York City',
  email: 'jugal.sheth63@gmail.com',
  handles: {
    github: 'jugalsheth',
    linkedin: 'jugal-sheth',
    instagramBuilds: 'jugal.builds',
    medium: '@jugalshethpro',
  },
  links: {
    github: 'https://github.com/jugalsheth',
    linkedin: 'https://www.linkedin.com/in/jugal-sheth/',
    medium: 'https://medium.com/@jugalshethpro',
    mediumCdc:
      'https://medium.com/@jugalshethpro/building-a-production-cdc-pipeline-from-erp-to-snowflake-architecture-trade-offs-and-what-8ada5609eeba',
    instagramBuilds: 'https://www.instagram.com/jugal.builds/',
    instagramPersonal: 'https://www.instagram.com/jugalsheth/',
    tiktok: 'https://www.tiktok.com/@jugalsheth03',
    deltaArchive: 'https://the-delta.mailerpage.io/',
    deltaSubscribe: 'https://jugal-7xotct.subscribepage.io/',
    pressTradingView: 'https://ru.tradingview.com/news/oninvest:561f5654367b8:0/',
    productionAiLab: 'https://github.com/jugalsheth/production-ai-lab',
    agencyInABox: 'https://github.com/jugalsheth/agency-in-a-box',
  },
  sameAs: [
    'https://www.linkedin.com/in/jugal-sheth/',
    'https://github.com/jugalsheth',
    'https://medium.com/@jugalshethpro',
    'https://www.instagram.com/jugal.builds/',
    'https://www.instagram.com/jugalsheth/',
    'https://www.tiktok.com/@jugalsheth03',
  ],
  knowsAbout: [
    'Production AI Systems',
    'Data Engineering',
    'Snowflake',
    'Snowflake Cortex',
    'AWS',
    'Change Data Capture',
    'dbt',
    'AI Evals',
    'AI Agents',
  ],
  speaking: {
    status: 'Active NYC speaker',
    summary:
      'Speaking in New York City on silent data failures and production evals. Core talks: "Green Jobs Lie — and Public Data Lies the Same Way" and "The Test Your dbt Project Is Missing." Open to meetups, podcasts, and engineering summits.',
    talks: [
      {
        title: 'Green Jobs Lie — and Public Data Lies the Same Way',
        angle:
          'Why green pipelines silently hide broken joins, truncated pagination, and duplicate writes — and how parity checks catch what job monitoring misses.',
      },
      {
        title: 'The Test Your dbt Project Is Missing',
        angle:
          'Schema and not-null tests pass while cross-system joins drop 15% of rows. How to write reconciliation and match-rate assertions that audit the result, not the run.',
      },
    ],
  },
} as const;

export function personSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE.name,
    url: `${SITE.url}/`,
    jobTitle: SITE.jobTitle,
    worksFor: {
      '@type': 'Organization',
      name: SITE.company,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.location,
      addressRegion: 'NY',
      addressCountry: 'US',
    },
    sameAs: SITE.sameAs,
    knowsAbout: SITE.knowsAbout,
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${SITE.name} — ${SITE.brand}`,
    url: `${SITE.url}/`,
    author: {
      '@type': 'Person',
      name: SITE.name,
      url: `${SITE.url}/`,
    },
  };
}

export function profilePageSchema(dateModified = '2026-12-26') {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    dateModified,
    url: `${SITE.url}/`,
    name: SITE.title,
    mainEntity: {
      '@type': 'Person',
      name: SITE.name,
      url: `${SITE.url}/`,
      image: SITE.ogImage,
      jobTitle: SITE.jobTitle,
      worksFor: {
        '@type': 'Organization',
        name: SITE.company,
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE.location,
        addressRegion: 'NY',
        addressCountry: 'US',
      },
      sameAs: SITE.sameAs,
      knowsAbout: SITE.knowsAbout,
    },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: new URL(item.path, SITE.url).toString(),
    })),
  };
}
