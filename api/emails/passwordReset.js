// emails/passwordReset.js
const escape = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function passwordResetHtml({ name, link }) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Reset your password</title></head>
<body style="margin:0;padding:0;background:#010814;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#010814;padding:40px 0;"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
      <tr><td align="center" style="padding-bottom:32px;"><span style="font-size:28px;letter-spacing:0.08em;color:#B8D9FF;font-weight:300;">BREATHE</span></td></tr>
      <tr><td style="background:#0B1628;border-radius:20px;border:1px solid rgba(30,51,88,0.7);padding:40px 36px;">
        <p style="margin:0 0 12px;font-size:22px;font-weight:600;color:#B8D9FF;">Hi ${escape(name) || 'there'}, reset your password</p>
        <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#8BA8CC;">Someone asked to reset the password of your Breathe account. The link works for one hour, once.</p>
        <a href="${escape(link)}" style="display:inline-block;background:#3A82F7;color:#fff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 28px;border-radius:12px;">Choose a new password</a>
        <p style="margin:28px 0 0;font-size:13px;line-height:1.6;color:#5C7499;">If it wasn't you, ignore this email: your password stays the same.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;
}

module.exports = { passwordResetHtml };
