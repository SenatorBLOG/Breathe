import i18n from '../i18n';

// The API answers in English. These are the messages a visitor can run into;
// anything else falls back to the caller's own translated text.
const KNOWN: Record<string, string> = {
  'Invalid email or password': 'auth.invalidCredentials',
  'Valid email required': 'errors.email',
  'Valid email is required': 'errors.email',
  'Password must be at least 8 characters': 'errors.password',
  'Already in this challenge': 'errors.alreadyJoined',
  'Already checked in today': 'errors.alreadyCheckedIn',
  'Message must be at least 10 characters': 'errors.messageShort',
  'Message too long (max 5000 characters)': 'errors.messageLong',
};

/** The reason a request failed, in the visitor's language. */
export function serverError(err: unknown, fallback: string): string {
  const res = (err as { response?: { status?: number; data?: { error?: string } } } | undefined)?.response;
  if (res?.status === 429) return i18n.t('errors.tooMany');
  const message = res?.data?.error;
  const key = message && KNOWN[message];
  if (key) return i18n.t(key);
  return i18n.language.startsWith('en') ? message ?? fallback : fallback;
}
