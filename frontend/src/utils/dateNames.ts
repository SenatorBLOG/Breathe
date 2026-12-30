// Short weekday and month names in the interface language, for chart labels.
type Style = 'short' | 'narrow';

const names = (count: number, lang: string, options: Intl.DateTimeFormatOptions, date: (i: number) => Date) => {
  const format = new Intl.DateTimeFormat(lang || 'en', options);
  return Array.from({ length: count }, (_, i) => {
    const name = format.format(date(i)).replace(/\.$/, ''); // "янв." -> "янв"
    return name.charAt(0).toLocaleUpperCase(lang || 'en') + name.slice(1);
  });
};

/** Sunday first, so the index matches Date.getDay(). 4 Jan 2026 is a Sunday. */
export const weekdayNames = (lang: string, weekday: Style = 'short') =>
  names(7, lang, { weekday }, i => new Date(2026, 0, 4 + i));

/** January first, so the index matches Date.getMonth(). */
export const monthNames = (lang: string) =>
  names(12, lang, { month: 'short' }, i => new Date(2026, i, 1));
