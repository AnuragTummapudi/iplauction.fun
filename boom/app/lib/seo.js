export const SITE_URL = 'https://www.iplauction.fun';
export const SITE_NAME = 'iplauction.fun';
export const DEFAULT_OG_IMAGE = '/assets/Hero_players.jpg';

export const primaryKeywords = [
  'IPL Auction Simulator',
  'IPL Auction Game',
  'Mock IPL Auction',
  'IPL Auction With Friends',
  'IPL Auction Online',
  'IPL Bidding Simulator',
  'IPL Mega Auction Simulator',
];

export function absoluteUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${cleanPath}`;
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function createMetadata({
  title,
  description,
  path = '/',
  canonicalPath,
  keywords = [],
  index = true,
  type = 'website',
}) {
  if (!title.includes(SITE_NAME)) title = `${title} | ${SITE_NAME}`;
  const canonicalUrl = absoluteUrl(canonicalPath || path);

  return {
    title,
    description,
    keywords: [...primaryKeywords, ...keywords],
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index,
      follow: true,
      googleBot: {
        index,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 669,
          alt: 'IPL Auction Simulator multiplayer auction table and player cards',
        },
      ],
      locale: 'en_IN',
      type,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export function jsonLd(data) {
  return {
    __html: JSON.stringify(data).replace(/</g, '\\u003c'),
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl('/assets/favicon.png'),
    sameAs: ['https://github.com/AnuragTummapudi/iplauction.fun'],
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'en-IN',
    description: 'Free IPL auction simulator for mock IPL auctions, multiplayer auction rooms, real-time bidding, purse strategy, and fantasy team building.',
  };
}

export function webApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript and a modern web browser',
    url: SITE_URL,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    description: 'Play a free IPL auction simulator online with friends. Create rooms, bid in real time, manage purse strategy, and build a fantasy IPL squad.',
    keywords: primaryKeywords.join(', '),
  };
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export const coreFaqs = [
  {
    question: 'Where can I play an IPL auction with friends for free?',
    answer: 'On iplauction.fun, create a private room, choose a display name and share the invite link. Each friend picks a different franchise. The host starts the auction once everyone is ready.',
  },
  {
    question: 'Do I need an account or a download?',
    answer: 'No. Open the game in a phone or desktop browser and enter a display name. Keep the same browser open so you can reconnect to your team.',
  },
  {
    question: 'Can I play without a group?',
    answer: 'Open Live Rooms to find a public lobby. If a game is underway, you can watch or take an available franchise when the room allows it.',
  },
  {
    question: 'Does the purse use real money?',
    answer: 'No. The purse is a virtual budget for the game. Winning a player reduces the amount your team can spend on the remaining squad.',
  },
];
