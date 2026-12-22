// services/newsWriter.js
//
// The news bot. For each configured RSS feed it reads the freshest entries,
// skips anything already written about, and asks Gemini to write an ORIGINAL
// short take in Breathe's voice (facts/ideas are free to use; the source's
// specific wording is not — so we never copy it). Items are saved as NewsItem.
//
// Pure module: no Express, no scheduling. Call generateFromSources() from the
// /api/news/refresh route or a cron job. Designed to be safe to run on a timer:
// every source is wrapped in its own try/catch and a bad feed is skipped.

const axios  = require('axios');
const Parser = require('rss-parser');
const NewsItem = require('../models/NewsItem');
const SOURCES  = require('../config/newsSources');

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent';

const parser = new Parser({ timeout: 15000 });

// ── helpers ──────────────────────────────────────────────────────────────────
function slugify(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')  // strip accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70) || 'news';
}

function stripHtml(html = '') {
  return String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function uniqueSlug(base) {
  let slug = base;
  for (let i = 0; i < 6; i++) {
    const exists = await NewsItem.exists({ slug });
    if (!exists) return slug;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

// ── the LLM rewrite ──────────────────────────────────────────────────────────
// Returns { title, excerpt, body, tags } written in our own words, or null if
// no API key / the call fails. The prompt forbids copying the source wording.
async function rewriteWithGemini({ sourceTitle, sourceSummary, sourceName, category, apiKey }) {
  if (!apiKey) return null;

  const prompt = `You write short, original blog posts for Breathe (breatheonline.app), a free
guided breathing and meditation web app.

You are given the headline and summary of a THIRD-PARTY article below. Do NOT copy its wording.
Read it, understand the idea, and write a completely ORIGINAL short post in Breathe's own voice
about the topic. Rephrase everything in your own words.

Voice: calm, clear, encouraging, grounded, plain English. Never hype. Never diagnose or give
medical advice — speak generally and, where natural, tie back to a simple breathing/mindfulness
takeaway the reader can try.

Return STRICT JSON with:
- "title": an original headline, max ~85 characters, NOT the source headline.
- "excerpt": one original sentence teaser, max ~155 characters.
- "body": 2-4 short paragraphs, 90-160 words total, original wording. At most ONE short quoted
  phrase (<=12 words) if truly useful, otherwise none. Plain text with blank lines between
  paragraphs. Do not include the title inside the body.
- "tags": 2-3 short lowercase topic tags (e.g. ["sleep","breathing"]).

Topic category: ${category}
Source publication: ${sourceName}

SOURCE HEADLINE: ${sourceTitle}
SOURCE SUMMARY: ${sourceSummary}`;

  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 900,
      topP: 0.9,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          title:   { type: 'STRING' },
          excerpt: { type: 'STRING' },
          body:    { type: 'STRING' },
          tags:    { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: ['title', 'excerpt', 'body', 'tags'],
      },
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT',        threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
    ],
  };

  let data;
  try {
    const res = await axios.post(`${GEMINI_URL}?key=${apiKey}`, body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });
    data = res.data;
  } catch (err) {
    // Log server-side only; never leak which provider/endpoint failed.
    console.error('newsWriter Gemini error:', err.response?.data?.error?.message ?? err.message);
    return null;
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  let parsed;
  try {
    // responseMimeType json gives clean JSON, but strip fences just in case.
    parsed = JSON.parse(text.replace(/^```json\s*|\s*```$/g, '').trim());
  } catch {
    console.error('newsWriter: could not parse Gemini JSON');
    return null;
  }

  const title   = String(parsed.title   || '').trim().slice(0, 155);
  const excerpt = String(parsed.excerpt || '').trim().slice(0, 295);
  const bodyTxt = String(parsed.body    || '').trim().slice(0, 3900);
  const tags    = Array.isArray(parsed.tags)
    ? parsed.tags.map(t => String(t).toLowerCase().trim().slice(0, 30)).filter(Boolean).slice(0, 3)
    : [];

  if (!title || !bodyTxt) return null;
  return { title, excerpt: excerpt || `${title}.`, body: bodyTxt, tags };
}

// ── main entry ───────────────────────────────────────────────────────────────
// Options:
//   max           — max NEW items to create this run (default NEWS_MAX_PER_RUN or 4)
//   requireReview — if true, published=false even when AI-written (default from env)
//   perFeed       — how many newest entries to consider per feed (default 4)
async function generateFromSources(opts = {}) {
  const apiKey = process.env.GEMINI_API_KEY || '';
  const max =
    Number.isFinite(opts.max) ? opts.max
    : Number(process.env.NEWS_MAX_PER_RUN) || 4;
  const requireReview =
    typeof opts.requireReview === 'boolean'
      ? opts.requireReview
      : String(process.env.NEWS_REQUIRE_REVIEW || '').toLowerCase() === 'true';
  const perFeed = Number.isFinite(opts.perFeed) ? opts.perFeed : 4;

  const summary = {
    created: 0, published: 0, drafts: 0, skipped: 0,
    feedsOk: 0, feedsFailed: 0, hadKey: !!apiKey, errors: [],
  };

  // 1) Collect fresh candidate entries across all feeds.
  const candidates = [];
  for (const source of SOURCES) {
    try {
      const feed = await parser.parseURL(source.url);
      summary.feedsOk++;
      const items = (feed.items || []).slice(0, perFeed);
      for (const it of items) {
        const guid = String(it.guid || it.link || it.title || '').trim();
        if (!guid) continue;
        candidates.push({
          source,
          guid,
          link: it.link || '',
          title: stripHtml(it.title || '').slice(0, 300),
          summary: stripHtml(it.contentSnippet || it.content || it.summary || '').slice(0, 1200),
          isoDate: it.isoDate || it.pubDate || null,
        });
      }
    } catch (err) {
      summary.feedsFailed++;
      summary.errors.push(`${source.name}: ${err.message}`);
      console.warn(`newsWriter: feed failed ${source.name} — ${err.message}`);
    }
  }

  // Newest first, so a capped run picks the freshest across all feeds.
  candidates.sort((a, b) => new Date(b.isoDate || 0) - new Date(a.isoDate || 0));

  // 2) For each candidate (until `max` created), dedup then write.
  for (const c of candidates) {
    if (summary.created >= max) break;
    if (!c.title) { summary.skipped++; continue; }

    const already = await NewsItem.exists({ sourceGuid: c.guid });
    if (already) { summary.skipped++; continue; }

    const written = await rewriteWithGemini({
      sourceTitle: c.title,
      sourceSummary: c.summary,
      sourceName: c.source.name,
      category: c.source.category,
      apiKey,
    });

    let doc;
    if (written) {
      const slug = await uniqueSlug(slugify(written.title));
      const publish = !requireReview;
      doc = {
        title: written.title,
        slug,
        excerpt: written.excerpt,
        body: written.body,
        category: c.source.category,
        tags: written.tags.length ? written.tags : [c.source.tag].filter(Boolean),
        sourceName: c.source.name,
        sourceUrl: c.link,
        sourceGuid: c.guid,
        aiWritten: true,
        status: publish ? 'published' : 'draft',
        publishedAt: publish ? new Date() : null,
      };
    } else {
      // No key or LLM failed → minimal DRAFT for the owner to finish. We do NOT
      // store the source's full text; only a short factual teaser + a note.
      const fallbackTitle = c.title.slice(0, 150);
      const slug = await uniqueSlug(slugify(fallbackTitle));
      doc = {
        title: fallbackTitle,
        slug,
        excerpt: c.summary.slice(0, 200) || fallbackTitle,
        body: `_Draft — add Breathe's original take on this topic before publishing._\n\nInspired by coverage from ${c.source.name}.`,
        category: c.source.category,
        tags: [c.source.tag].filter(Boolean),
        sourceName: c.source.name,
        sourceUrl: c.link,
        sourceGuid: c.guid,
        aiWritten: false,
        status: 'draft',
        publishedAt: null,
      };
    }

    try {
      await NewsItem.create(doc);
      summary.created++;
      if (doc.status === 'published') summary.published++; else summary.drafts++;
    } catch (err) {
      // Likely a slug/guid race; count as skipped rather than failing the run.
      summary.skipped++;
      summary.errors.push(`save: ${err.message}`);
    }
  }

  console.log('newsWriter run:', JSON.stringify(summary));
  return summary;
}

module.exports = { generateFromSources, rewriteWithGemini, slugify, stripHtml };
