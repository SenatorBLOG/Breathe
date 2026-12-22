// models/BetaTester.js
//
// Someone who signed up via the "become a tester" announcement. Kept separate
// from NewsletterSubscriber: testers opt in to try the product and send
// feedback, which is a different relationship (and a different consent) than
// the weekly tips email.
const mongoose = require('mongoose');

const BetaTesterSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  // Optional free-text: what they want to test / platform / a note.
  note: { type: String, maxlength: 500, trim: true, default: '' },

  // Where they signed up from (e.g. 'home-banner') — useful later to see what
  // converts, and never personal data.
  source: { type: String, maxlength: 60, trim: true, default: 'site' },

  // Preferred language at signup, for follow-up in the right language.
  language: { type: String, maxlength: 5, trim: true, default: 'en' },

  // Owner flips this once they've actually been onboarded / contacted.
  contacted: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('BetaTester', BetaTesterSchema);
