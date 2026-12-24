// Premium purchases. The app buys with Google Play and sends the token here;
// only what Google confirms counts.
const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const authenticate = require('../middleware/auth');
const User = require('../models/User');
const googlePlay = require('../services/googlePlay');

const PRODUCTS = new Set(['premium_lifetime']);

const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Too many requests. Please slow down.' },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

router.post('/google-play/verify', authenticate, verifyLimiter, async (req, res) => {
  const { productId, purchaseToken } = req.body || {};
  if (!PRODUCTS.has(productId)) return res.status(400).json({ error: 'unknown_product' });
  if (typeof purchaseToken !== 'string' || !purchaseToken || purchaseToken.length > 1000) {
    return res.status(400).json({ error: 'invalid_token' });
  }
  try {
    const owner = await User.findOne({ 'premium.purchaseToken': purchaseToken }).select('_id').lean();
    if (owner && String(owner._id) !== String(req.user._id)) {
      return res.status(409).json({ error: 'purchase_owned_by_other_account' });
    }

    const purchase = await googlePlay.getProductPurchase(productId, purchaseToken);

    if (purchase.purchaseState === 2) return res.json({ premium: false, pending: true });

    if (purchase.purchaseState !== 0) {
      // Cancelled or refunded: take Premium back if it came from this purchase
      if (owner) {
        await User.updateOne({ _id: req.user._id }, { $set: { 'premium.active': false } });
      }
      return res.json({ premium: false });
    }

    if (purchase.acknowledgementState !== 1) {
      await googlePlay.acknowledge(productId, purchaseToken);
    }
    await User.updateOne({ _id: req.user._id }, {
      $set: {
        'premium.active': true,
        'premium.since': new Date(),
        'premium.source': 'google_play',
        'premium.productId': productId,
        'premium.purchaseToken': purchaseToken,
        'premium.orderId': purchase.orderId || '',
      },
    });
    res.json({ premium: true });
  } catch (err) {
    if (err.code === 'billing_unavailable') {
      console.error('billing verify:', err.message);
      return res.status(503).json({ error: 'billing_unavailable' });
    }
    if (err.code === 11000) return res.status(409).json({ error: 'purchase_owned_by_other_account' });
    console.error('billing verify error:', err.message);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

module.exports = router;
