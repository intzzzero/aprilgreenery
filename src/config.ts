// src/config.ts: the single entry point for site settings and every word the site prints.
// Nothing site-specific is hardcoded in components.
import logo from './assets/brand/aprilgreenery-logo.png';

export type Locale = 'en';

interface PublicContact {
  kind: 'general' | 'press' | 'support';
  email: string;
  // Flip to true only after a message sent from outside the domain has been received
  // and answered from this address. Unverified addresses are never printed.
  verified: boolean;
}

export const site = {
  // Always lower case and written as one word, everywhere it appears.
  name: 'aprilgreenery',
  canonicalOrigin: 'https://aprilgreenery.com',
  defaultLocale: 'en' as Locale,
  description: 'aprilgreenery is an independent game studio exploring the possibilities of play.',
  logo: { src: logo, alt: 'aprilgreenery' },
  defaultOgImage: '/og-default.png',
  publicContacts: [
    { kind: 'general', email: 'hello@aprilgreenery.com', verified: false },
  ] as PublicContact[],
  // Optional, added once they exist and are verified.
  steamCreatorUrl: undefined as string | undefined,
  // Profiles listed in the Organization structured data. Official, verified URLs only.
  sameAs: [] as string[],
};

/** The contact addresses that may be printed: verified ones only. */
export const verifiedContacts = (kind?: PublicContact['kind']) =>
  site.publicContacts.filter((c) => c.verified && (!kind || c.kind === kind));

export const nav = {
  header: [
    { label: 'Games', href: '/games/' },
    { label: 'Studio', href: '/studio/' },
    { label: 'Contact', href: '/contact/' },
  ],
  // Footer links appear once the page they point to is published (Press, Journal).
  footer: [] as { label: string; href: string }[],
};

export const seo = {
  titleTemplate: '%s | aprilgreenery',
  homeTitle: 'aprilgreenery | Independent Game Studio',
  twitterHandle: '',
};

export const features = {
  // The 1px rule grid around game cards. Off falls back to a plain spaced grid.
  plate: true,
};

export const analytics = {
  // Cloudflare Web Analytics beacon token. Empty means no analytics script.
  cloudflareToken: '',
};

export type GameStatus = 'in-development' | 'coming-soon' | 'released';

// Every word the site prints. A Korean edition (/ko) gets its own copy of this object.
export const ui = {
  skipToContent: 'Skip to content',
  mainNav: 'Main',
  menu: {
    label: 'Menu',
    open: 'Open menu',
    close: 'Close menu',
    home: 'Home',
  },
  footerNav: 'Site',
  status: {
    'in-development': 'In development',
    'coming-soon': 'Coming soon',
    released: 'Out now',
  } satisfies Record<GameStatus, string>,
  home: {
    slogan: 'Where curiosity sprouts.',
    intro:
      'Named after the tender green of new growth in April, we are an independent game studio exploring the possibilities of play.',
    nowHeading: 'Our first game',
    featuredHeading: 'Featured game',
    more: 'Get to know the studio',
    studioLink: 'About the studio',
    contactLink: 'Get in touch',
  },
  // The first game's public status line. Update only after checking the real state.
  firstGame: {
    status: 'in-development' as GameStatus,
    text: 'Something is growing. Our first game is taking shape.',
  },
  games: {
    title: 'Games',
    description: 'Games by aprilgreenery, an independent game studio.',
    heading: 'Games',
    details: 'Details',
    releaseDate: 'Release',
    status: 'Status',
    screenshots: 'Screenshots',
    trailer: 'Watch the trailer',
    all: '← All games',
  },
  steam: {
    wishlist: 'Wishlist on Steam',
    buy: 'Buy on Steam',
    play: 'Play on Steam',
  },
  studio: {
    title: 'Studio',
    description:
      'aprilgreenery is an independent game development and publishing studio, named after the color of new growth in April.',
    heading: 'Studio',
    nameHeading: 'The name',
    name: 'The name comes from the tender green of new shoots in April. A small idea meets curiosity and becomes play, then grows into something different for every player through their own choices and readings.',
    aboutHeading: 'About',
    about: [
      'aprilgreenery is an independent game development and publishing studio, named after the color of new growth in April.',
      'We believe that small ideas can grow into extraordinary experiences. Driven by curiosity, we explore new possibilities through games.',
    ],
    valuesHeading: 'What we hold to',
    values: [
      {
        term: 'Curiosity',
        text: 'We ask a small “what if?” of familiar things, and turn the question into play.',
      },
      {
        term: 'Possibility',
        text: 'We start from small ideas and try new experiences across many genres and forms.',
      },
      {
        term: 'Vitality',
        text: 'Each player’s choices and readings give a game a life of its own.',
      },
    ],
    contactPrompt: 'Want to work with us or write about us?',
    contactLink: 'Contact the studio',
  },
  contact: {
    title: 'Contact',
    description: 'How to reach aprilgreenery for general enquiries and collaboration.',
    heading: 'Contact',
    intro: 'For general enquiries and collaboration, write to us.',
    kinds: {
      general: 'General & collaboration',
      press: 'Press',
      support: 'Support',
    },
    pending:
      'Our contact address is being set up and will be published here once it is ready to receive and answer mail.',
  },
  footer: {
    tagline: 'Independent by nature.',
  },
  notFound: {
    title: 'Page not found',
    text: 'The page you asked for is not here.',
    home: 'Back to the home page',
    games: 'See our games',
  },
};
