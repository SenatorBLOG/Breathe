// Premium lives on the account (User.premium). Anyone who asks gets a plain
// boolean; the purchase details never leave the server.
const mongoose = require('mongoose');

function premiumFlag(userDoc) {
  return !!userDoc?.premium?.active;
}

async function isPremium(userId) {
  if (!userId || !mongoose.isValidObjectId(userId)) return false;
  const User = require('../models/User');
  const user = await User.findById(userId).select('premium.active').lean();
  return premiumFlag(user);
}

/** A user document as the owner sees it: premium becomes true/false. */
function publicUser(userDoc) {
  if (!userDoc) return userDoc;
  const plain = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  return { ...plain, premium: premiumFlag(plain) };
}

module.exports = { isPremium, premiumFlag, publicUser };
