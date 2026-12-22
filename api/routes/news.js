// routes/news.js
const express = require('express');
const router  = express.Router();
const NewsItem = require('../models/NewsItem');
const { generateFromSources } = require('../services/newsWriter');

const SITE = 'https://breatheonline.app';

// Public fields for the feed (no internal flags; body only on the detail route).
const LIST_FIELDS = 'title slug excerpt category tags sourceName sourceUrl publishedAt';

// ── auth guards ───────────────────────────────────────────────────────────────
function requireCron(req, res, next) {
  const secret = req.headers['x-cron-secret'];
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET)
    return res.status(401).json({ error: 'Unauthorized' });
  next();
}
function requireAdmin(req, res, next) {
  const secret = req.headers['x-admin-secret'];
  if (!process.env.ADMIN_SECRET || secret !== process.env.ADMIN_SECRET)
    return res.status(401).json({ error: 'Unauthorized' });
  next();
}

// ── GET /api/news ─────────────────────────────────────────────────────────────
// Public feed: newest published first. ?page=1&limit=12&category=sleep&tag=stress
router.get('/', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const q = { status: 'published' };
    if (req.query.category) q.category = String(req.query.category);
    if (req.query.tag)      q.tags     = String(req.query.tag);

    const [items, total] = await Promise.all([
      NewsItem.find(q).select(LIST_FIELDS)
        .sort({ publishedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      NewsItem.countDocuments(q),
    ]);

    res.json({ items, page, limit, total, hasMore: page * limit < total });
  } catch (err) {
    console.error('GET /news error:', err.message);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

// ── GET /api/news/sitemap.xml ─────────────────────────────────────────────────
// Dynamic sitemap of published items so crawlers find them even though the SPA
// renders client-side. Referenced from /robots.txt.
router.get('/sitemap.xml', async (req, res) => {
  try {
    const items = await NewsItem.find({ status: 'published' })
      .select('slug publishedAt updatedAt')
      .sort({ publishedAt: -1 })
      .limit(5000)
      .lean();

    const urls = items.map(it => {
      const lastmod = (it.updatedAt || it.publishedAt || new Date()).toISOString();
      return `  <url><loc>${SITE}/news/${it.slug}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq></url>`;
    }).join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/news</loc><changefreq>daily</changefreq></url>
${urls}
</urlset>`;

    res.set('Content-Type', 'application/xml').send(xml);
  } catch (err) {
    console.error('GET /news/sitemap.xml error:', err.message);
    res.status(500).send('error');
  }
});

// ── GET /api/news/admin/all ───────────────────────────────────────────────────
// Owner moderation view: every item incl. drafts.
router.get('/admin/all', requireAdmin, async (req, res) => {
  try {
    const items = await NewsItem.find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    res.json({ items });
  } catch (err) {
    console.error('GET /news/admin/all error:', err.message);
    res.status(500).json({ error: 'Failed to fetch' });
  }
});

// ── POST /api/news/refresh ────────────────────────────────────────────────────
// Runs the bot. Triggered by the scheduled GitHub Action (x-cron-secret).
router.post('/refresh', requireCron, async (req, res) => {
  try {
    const result = await generateFromSources({
      max: req.body?.max,
      requireReview: req.body?.requireReview,
    });
    res.json({ ok: true, ...result });
  } catch (err) {
    console.error('POST /news/refresh error:', err.message);
    res.status(500).json({ error: 'Generation failed' });
  }
});

// ── Admin moderation: publish / unpublish / delete ────────────────────────────
router.post('/:id/publish', requireAdmin, async (req, res) => {
  try {
    const item = await NewsItem.findByIdAndUpdate(
      req.params.id,
      { status: 'published', publishedAt: new Date() },
      { new: true },
    );
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, item });
  } catch (err) {
    res.status(500).json({ error: 'Failed' });
  }
});

router.post('/:id/unpublish', requireAdmin, async (req, res) => {
  try {
    const item = await NewsItem.findByIdAndUpdate(
      req.params.id,
      { status: 'draft' },
      { new: true },
    );
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, item });
  } catch (err) {
    res.status(500).json({ error: 'Failed' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const item = await NewsItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed' });
  }
});

// ── GET /api/news/:slug ───────────────────────────────────────────────────────
// Must stay LAST — it is the catch-all single-segment GET.
router.get('/:slug', async (req, res) => {
  try {
    const item = await NewsItem.findOne({ slug: req.params.slug, status: 'published' }).lean();
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json({ item });
  } catch (err) {
    console.error('GET /news/:slug error:', err.message);
    res.status(500).json({ error: 'Failed to fetch' });
  }
});

module.exports = router;
