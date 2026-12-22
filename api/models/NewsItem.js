// models/NewsItem.js
//
// A single auto-written news/blog item. The bot reads a fresh third-party
// article (via RSS), then writes an ORIGINAL short take in Breathe's voice —
// title, excerpt and body are our own words, never the source's verbatim text.
// `sourceName`/`sourceUrl` are kept only as a small attribution link.
const mongoose = require('mongoose');

const NewsItemSchema = new mongoose.Schema({
  // Our original title (not the source headline).
  title:   { type: String, required: true, maxlength: 160, trim: true },

  // URL-safe unique slug derived from the title. Used for /news/:slug.
  slug:    { type: String, required: true, unique: true, index: true, trim: true },

  // Our original one-line teaser for the feed cards.
  excerpt: { type: String, required: true, maxlength: 300, trim: true },

  // Our original body (short commentary, markdown-ish plain text).
  body:    { type: String, required: true, maxlength: 4000, trim: true },

  category: {
    type: String,
    enum: ['breathing', 'meditation', 'sleep', 'science', 'stress', 'wellness'],
    default: 'wellness',
    index: true,
  },

  tags: [{ type: String, maxlength: 30, trim: true }],

  // Attribution to the article that inspired the post.
  sourceName: { type: String, maxlength: 120, trim: true, default: '' },
  sourceUrl:  { type: String, maxlength: 800, trim: true, default: '' },

  // RSS guid (or link) of the source entry — the dedup key so we never write
  // about the same article twice.
  sourceGuid: { type: String, index: true, trim: true, default: '' },

  // 'draft' items are hidden from the public feed. The bot publishes directly
  // unless NEWS_REQUIRE_REVIEW is set, or when no LLM key was available.
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft',
    index: true,
  },

  // Set when status flips to 'published'. Drives feed ordering and sitemap.
  publishedAt: { type: Date, default: null, index: true },

  // True when the body was written by Gemini; false when it is a raw fallback
  // (no API key) that must be reviewed before publishing.
  aiWritten: { type: Boolean, default: false },
}, { timestamps: true });

// Fast "latest published" feed query.
NewsItemSchema.index({ status: 1, publishedAt: -1 });

module.exports = mongoose.model('NewsItem', NewsItemSchema);
