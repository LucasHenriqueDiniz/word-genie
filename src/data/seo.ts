// SEO Configuration for Word Genie
// This file centralizes all SEO metadata and strategies

export const siteConfig = {
  siteName: 'Word Genie',
  siteUrl: 'https://wordgenie.lucashdo.com',
  description: 'Fast word solver for Gartic and Guess The Build games with hidden-letter pattern matching.',
  author: 'Word Genie Team',
  email: 'support@wordgenie.app',
  language: 'en-US',
  socialProfiles: {
    twitter: '@wordgenie',
    github: 'wordgenie',
  },
};

export const seoPages = {
  home: {
    title: 'Word Genie - Word Helper for Gartic & Guess The Build',
    description: 'Get instant word matches for Gartic and Guess The Build games. Type the visible pattern and find likely answers fast.',
    keywords: ['gartic words', 'guess the build', 'drawing game', 'word helper', 'minecraft building'],
  },
  games: {
    title: 'Game Solvers - Gartic & Guess The Build | Word Genie',
    description: 'Choose your game and solve hidden-letter clues for Gartic or Guess The Build with focused pattern-matching tools.',
    keywords: ['game words', 'word lists', 'gartic', 'guess the build'],
  },
  gartic: {
    title: 'Gartic Solver - Fast Drawing Game Matches | Word Genie',
    description: 'Find Gartic words by hidden-letter pattern using a focused solver built for fast drawing-game rounds.',
    keywords: ['gartic', 'drawing words', 'drawing game', 'word list'],
  },
  guessTheBuild: {
    title: 'Guess The Build Solver - Minecraft Theme Helper | Word Genie',
    description: 'Solve Guess The Build themes with hidden-letter matching and curated Minecraft build vocabulary.',
    keywords: ['guess the build', 'minecraft building', 'building words', 'minecraft ideas'],
  },
  blog: {
    title: 'Game Strategies & Tips Blog | Word Genie',
    description: 'Tips, strategies, and guides for mastering Gartic and Guess The Build games. Improve your drawing and building skills.',
    keywords: ['game tips', 'strategies', 'drawing tips', 'building tips', 'game guides'],
  },
  about: {
    title: 'About Word Genie | Our Mission & Story',
    description: 'Learn about Word Genie, our mission to enhance gaming communities, and why we created this word helper tool.',
    keywords: ['about word genie', 'mission', 'game community'],
  },
  contact: {
    title: 'Contact Word Genie | Get in Touch',
    description: 'Have questions or suggestions? Contact us. We love hearing from our gaming community!',
    keywords: ['contact', 'feedback', 'suggestions', 'support'],
  },
};

export const schemaConfig = {
  organization: {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Word Genie',
    url: 'https://wordgenie.lucashdo.com',
    logo: 'https://wordgenie.lucashdo.com/og-image.png',
    description: 'Word Helper for Gartic and Guess The Build games',
    sameAs: ['https://twitter.com/wordgenie'],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Support',
      email: 'support@wordgenie.app',
    },
  },

  webApplication: {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Word Genie',
    description: 'Word Helper for Drawing and Building Games',
    url: 'https://wordgenie.lucashdo.com',
    applicationCategory: 'UtilityApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'Search curated game words by pattern',
      'Match hidden letters in real time',
      'Support multi-word clues',
      'Copy words to clipboard',
      'Drawing and building tips',
    ],
  },

  localBusiness: {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Word Genie',
    description: 'Online Game Word Helper Tool',
    url: 'https://wordgenie.lucashdo.com',
    email: 'support@wordgenie.app',
  },
};

export const analyticsConfig = {
  // Replace with actual Google Analytics ID
  googleAnalyticsId: 'G-XXXXXXXXXX',
  // Track these events
  events: {
    gameSelected: 'game_selected',
    solverViewed: 'solver_viewed',
    wordCopied: 'word_copied',
    searchPerformed: 'search_performed',
    blogPostViewed: 'blog_post_viewed',
  },
};

export const keywords = {
  primary: [
    'gartic word helper',
    'guess the build words',
    'drawing game words',
    'minecraft building ideas',
  ],
  secondary: [
    'easy drawing words',
    'hard gartic words',
    'minecraft structures',
    'game strategies',
    'drawing tips',
    'building tips',
  ],
  long_tail: [
    'easy animal words to draw',
    'hard gartic words list',
    'guess the build building ideas',
    'how to win gartic',
    'minecraft building word ideas',
  ],
};

export const contentStrategy = {
  targetAudience: [
    'Casual gamers playing drawing games',
    'Gartic players (all skill levels)',
    'Minecraft players doing Guess The Build',
    'Game night organizers',
    'Online gaming communities',
  ],
  contentTypes: [
    'Focused solver pages',
    'Strategy guides',
    'Tips and tricks',
    'Game tutorials',
    'Community resources',
  ],
  internalLinkStrategy: {
    description: 'Cross-link focused game solver pages with blog posts. Blog posts should point users to the most relevant solver.',
    examples: [
      'Easy Words blog -> Gartic solver',
      'Hard Words blog -> Gartic solver',
      'Gartic Tips -> Gartic solver',
      'Guess Build Ideas -> Guess The Build solver',
    ],
  },
};

export const searchConsoleGoals = {
  indexing: {
    target: '16+ pages indexed',
    pages: [
      'Homepage',
      '2 focused game solver pages',
      '6 blog pages (index + 5 posts)',
      '8 legal/core pages',
    ],
  },
  ranking: {
    keywordTargets: [
      'gartic word helper - Top 10',
      'guess the build words - Top 10',
      'drawing game words - Top 20',
      'minecraft building ideas - Top 20',
    ],
  },
  traffic: {
    target: '100+ visits/month within 3 months',
    organic: '70% from organic search',
    direct: '20% from direct traffic',
    referral: '10% from referrals',
  },
};


