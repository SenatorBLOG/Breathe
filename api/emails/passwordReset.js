// emails/passwordReset.js — the reset code (typed in the app) and link (opened on the site),
// plus a notice for accounts that sign in with Google and have no password.
const escape = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const TEXT = {
  en: {
    subject: (code) => `${code} is your Breathe password reset code`,
    hello: (name) => `Hi ${name || 'there'}, reset your password`,
    intro: 'Enter this code in the Breathe app to choose a new password. It works for 30 minutes.',
    orLink: 'On the website? Use the button instead:',
    button: 'Choose a new password',
    notYou: "If it wasn't you, ignore this email: your password stays the same.",
    googleSubject: 'You sign in to Breathe with Google',
    googleHello: (name) => `Hi ${name || 'there'}`,
    googleBody: 'Someone asked to reset the password of this Breathe account, but it has no password: it signs in with Google. Open Breathe and tap "Sign in with Google".',
  },
  ru: {
    subject: (code) => `${code} — код для сброса пароля Breathe`,
    hello: (name) => `Здравствуйте${name ? `, ${name}` : ''}! Сброс пароля`,
    intro: 'Введите этот код в приложении Breathe, чтобы задать новый пароль. Код действует 30 минут.',
    orLink: 'Вы на сайте? Тогда нажмите кнопку:',
    button: 'Задать новый пароль',
    notYou: 'Если это были не вы, просто удалите письмо: пароль останется прежним.',
    googleSubject: 'Вы входите в Breathe через Google',
    googleHello: (name) => `Здравствуйте${name ? `, ${name}` : ''}!`,
    googleBody: 'Кто-то запросил сброс пароля для этого аккаунта Breathe, но пароля у него нет: вход выполняется через Google. Откройте Breathe и нажмите «Войти через Google».',
  },
  es: {
    subject: (code) => `${code} es tu código para restablecer la contraseña de Breathe`,
    hello: (name) => `Hola${name ? `, ${name}` : ''}: restablece tu contraseña`,
    intro: 'Escribe este código en la app Breathe para elegir una contraseña nueva. Vale durante 30 minutos.',
    orLink: '¿Estás en la web? Usa el botón:',
    button: 'Elegir una contraseña nueva',
    notYou: 'Si no fuiste tú, ignora este correo: tu contraseña no cambia.',
    googleSubject: 'Entras en Breathe con Google',
    googleHello: (name) => `Hola${name ? `, ${name}` : ''}`,
    googleBody: 'Alguien pidió restablecer la contraseña de esta cuenta de Breathe, pero no tiene contraseña: entra con Google. Abre Breathe y toca «Iniciar sesión con Google».',
  },
};

const text = (language) => TEXT[language] || TEXT.en;

function frame(lang, inner) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Breathe</title></head>
<body style="margin:0;padding:0;background:#010814;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#010814;padding:40px 0;"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
      <tr><td align="center" style="padding-bottom:32px;"><span style="font-size:28px;letter-spacing:0.08em;color:#B8D9FF;font-weight:300;">BREATHE</span></td></tr>
      <tr><td style="background:#0B1628;border-radius:20px;border:1px solid rgba(30,51,88,0.7);padding:40px 36px;">
        ${inner}
      </td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;
}

function passwordResetSubject({ code, language }) {
  return text(language).subject(code);
}

function passwordResetHtml({ name, link, code, language }) {
  const t = text(language);
  return frame(language || 'en', `
        <p style="margin:0 0 12px;font-size:22px;font-weight:600;color:#B8D9FF;">${escape(t.hello(name))}</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#8BA8CC;">${escape(t.intro)}</p>
        <p style="margin:0 0 28px;font-size:36px;font-weight:700;letter-spacing:0.3em;color:#FFFFFF;font-family:'SF Mono',Menlo,Consolas,monospace;">${escape(code)}</p>
        <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#8BA8CC;">${escape(t.orLink)}</p>
        <a href="${escape(link)}" style="display:inline-block;background:#3A82F7;color:#fff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 28px;border-radius:12px;">${escape(t.button)}</a>
        <p style="margin:28px 0 0;font-size:13px;line-height:1.6;color:#5C7499;">${escape(t.notYou)}</p>`);
}

function googleAccountSubject({ language }) {
  return text(language).googleSubject;
}

function googleAccountHtml({ name, language }) {
  const t = text(language);
  return frame(language || 'en', `
        <p style="margin:0 0 12px;font-size:22px;font-weight:600;color:#B8D9FF;">${escape(t.googleHello(name))}</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#8BA8CC;">${escape(t.googleBody)}</p>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#5C7499;">${escape(t.notYou)}</p>`);
}

module.exports = { passwordResetHtml, passwordResetSubject, googleAccountHtml, googleAccountSubject };
