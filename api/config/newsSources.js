// config/newsSources.js
//
// The RSS feeds the news bot reads for FRESH material. The bot never republishes
// these articles — it reads each entry's headline + summary and writes an
// ORIGINAL short take in Breathe's own voice, with a small attribution link
// back to the source.
//
// Edit this list freely: add a feed, remove one, change its category/tag.
// `category` MUST be one of the NewsItem enum values:
//   breathing | meditation | sleep | science | stress | wellness
//
// If a feed URL ever 404s or changes, the bot just skips it for that run and
// logs a warning — one bad feed never breaks the others.
//
// The URLs below were each verified live + parseable on 2026-12-21. When adding
// a feed, prefer on-topic ones (stress / sleep / mindfulness / mind-brain
// science) so the rewritten posts stay relevant to Breathe.

module.exports = [
  {
    name: 'ScienceDaily — Mind & Brain',
    url: 'https://www.sciencedaily.com/rss/mind_brain.xml',
    category: 'science',
    tag: 'research',
  },
  {
    name: 'ScienceDaily — Stress',
    url: 'https://www.sciencedaily.com/rss/mind_brain/stress.xml',
    category: 'stress',
    tag: 'stress',
  },
  {
    name: 'ScienceDaily — Sleep',
    url: 'https://www.sciencedaily.com/rss/health_medicine/sleep_disorders.xml',
    category: 'sleep',
    tag: 'sleep',
  },
  {
    name: 'Mindful.org',
    url: 'https://www.mindful.org/feed/',
    category: 'meditation',
    tag: 'mindfulness',
  },
];
