// Derlemede yazılan tarihleri ziyaret anına göre "2 saat önce" biçimine çevirir.
const UNITS = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];

export function startDates() {
  const format = new Intl.RelativeTimeFormat(document.documentElement.lang, { numeric: 'auto' });
  document.querySelectorAll('time[data-relative]').forEach((element) => {
    const seconds = (Date.now() - Date.parse(element.dateTime)) / 1000;
    const [unit, size] = UNITS.find(([, length]) => seconds >= length) ?? UNITS.at(-1);
    element.textContent = format.format(-Math.max(1, Math.floor(seconds / size)), unit);
  });
}
