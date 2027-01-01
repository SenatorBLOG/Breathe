// models/InstagramToken.js
//
// Instagram access tokens live 60 days and each refresh returns a new string,
// so the current one is kept here. `seed` is a hash of the token from the
// environment: when the owner sets a new one there, it replaces this one.
const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  _id:         { type: String, default: 'main' },
  token:       { type: String, required: true },
  seed:        { type: String, required: true },
  refreshedAt: { type: Date, required: true },
});

module.exports = mongoose.model('InstagramToken', schema);
