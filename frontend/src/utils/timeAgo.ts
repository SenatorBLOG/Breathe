import i18n from '../i18n';

/** "5 min. ago", "yesterday", in the visitor's language. */
export function timeAgo(iso: string): string {
  const ago = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto', style: 'short' });
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return ago.format(0, 'second');
  if (minutes < 60) return ago.format(-minutes, 'minute');
  if (minutes < 24 * 60) return ago.format(-Math.floor(minutes / 60), 'hour');
  return ago.format(-Math.floor(minutes / (24 * 60)), 'day');
}
