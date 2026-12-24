// services/emailService.js
const { Resend } = require('resend');
const { welcomeHtml } = require('../emails/welcome');
const { reminderHtml } = require('../emails/reminder');
const { weeklyHtml }   = require('../emails/weekly');
const { passwordResetHtml, passwordResetSubject, googleAccountHtml, googleAccountSubject } = require('../emails/passwordReset');

const FROM = 'Breathe <hello@breatheonline.app>';

// Lazy init — avoids throwing at boot when key is absent (local dev)
let _resend = null;
function getResend() {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY not set');
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

// The Resend SDK reports API errors in the result instead of throwing: turn them into errors
async function send(payload) {
  const { data, error } = (await getResend().emails.send(payload)) ?? {};
  if (error) throw new Error(`Resend: ${error.message ?? error.name ?? 'send failed'}`);
  return data;
}

async function sendWelcome(email, name) {
  await send({
    from:    FROM,
    to:      email,
    subject: 'Welcome to Breathe — your practice starts now',
    html:    welcomeHtml({ name, email }),
  });
}

async function sendReminder(email, name) {
  await send({
    from:    FROM,
    to:      email,
    subject: `You haven't meditated today — 2 minutes will change your evening`,
    html:    reminderHtml({ name, email }),
  });
}

async function sendWeekly(email, name, stats) {
  await send({
    from:    FROM,
    to:      email,
    subject: '📊 Your weekly Breathe summary',
    html:    weeklyHtml({ name, email, stats }),
  });
}

async function sendPasswordReset(email, { link, code, name, language }) {
  await send({
    from:    FROM,
    to:      email,
    subject: passwordResetSubject({ code, language }),
    html:    passwordResetHtml({ name, link, code, language }),
  });
}

async function sendGoogleAccountNotice(email, name, language) {
  await send({
    from:    FROM,
    to:      email,
    subject: googleAccountSubject({ language }),
    html:    googleAccountHtml({ name, language }),
  });
}

const escapeHtml = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// A new message from the support form, to the team inbox; "reply" goes to the user
async function sendSupportNotice(to, ticket) {
  await send({
    from:     FROM,
    to,
    replyTo:  ticket.email,
    subject:  `[Breathe support] ${ticket.category} from ${ticket.name}`,
    html:     `<p><b>${escapeHtml(ticket.name)}</b> &lt;${escapeHtml(ticket.email)}&gt; · ${escapeHtml(ticket.category)}</p>`
            + `<p style="white-space:pre-wrap">${escapeHtml(ticket.message)}</p>`,
    text:     `${ticket.name} <${ticket.email}> · ${ticket.category}\n\n${ticket.message}`,
  });
}

module.exports = { sendSupportNotice, sendWelcome, sendReminder, sendWeekly, sendPasswordReset, sendGoogleAccountNotice };
