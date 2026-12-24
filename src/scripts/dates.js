import { fetchPushedAt, latestOf } from '../lib/repos.js';

const UNITS = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];

// Tarihleri ziyaret anına göre "2 saat önce" biçimine çevirir.
function showRelative() {
  const format = new Intl.RelativeTimeFormat(document.documentElement.lang, { numeric: 'auto' });
  document.querySelectorAll('time[data-relative]').forEach((element) => {
    const seconds = (Date.now() - Date.parse(element.dateTime)) / 1000;
    const [unit, size] = UNITS.find(([, length]) => seconds >= length) ?? UNITS.at(-1);
    element.textContent = format.format(-Math.max(1, Math.floor(seconds / size)), unit);
  });
}

// Site yeniden derlenmeden de güncel kalsın diye tarihler GitHub'dan tazelenir.
async function refresh() {
  const commit = document.querySelector('[data-github]');
  if (!commit) return;
  const pushedAt = await fetchPushedAt(commit.dataset.github);
  document.querySelectorAll('time[data-repo]').forEach((element) => {
    element.dateTime = pushedAt[element.dataset.repo] ?? element.dateTime;
  });
  const [name, date] = latestOf(pushedAt) ?? [];
  if (name) {
    commit.querySelector('span').textContent = name;
    commit.querySelector('time').dateTime = date;
  }
  showRelative();
}

export function startDates() {
  showRelative();
  refresh().catch(() => {}); // GitHub yanıt vermezse derlemedeki tarihler kalır.
}
