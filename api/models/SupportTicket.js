// models/SupportTicket.js
const mongoose = require('mongoose');

// 'android' = sent from the app's support form
const CATEGORIES = ['bug', 'question', 'feedback', 'account', 'android', 'other'];

const SupportTicketSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true, maxlength: 100 },
  email:    { type: String, required: true, trim: true, maxlength: 200 },
  category: { type: String, enum: CATEGORIES, default: 'other' },
  message:  { type: String, required: true, trim: true, maxlength: 5000 },   // same cap as the route
  resolved: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('SupportTicket', SupportTicketSchema);
module.exports.CATEGORIES = CATEGORIES;