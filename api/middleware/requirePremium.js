// Lets the request through only for a Premium account; guests and free
// accounts get 403 premium_required (the app and site show the Premium offer).
const { isPremium } = require('../services/premium');

module.exports = async function requirePremium(req, res, next) {
  try {
    if (await isPremium(req.user?._id)) return next();
    return res.status(403).json({ error: 'premium_required' });
  } catch (err) {
    console.error('requirePremium error:', err.message);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
};
