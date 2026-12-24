import { person } from '../data/content.js';

// Derleme sırasında bir kez çalışır. GitHub'a ulaşılamazsa site tarihler olmadan yayınlanır.
async function load() {
  try {
    const headers = { Accept: 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const response = await fetch(`https://api.github.com/users/${person.handle}/repos?per_page=100&sort=pushed`, {
      headers,
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`GitHub ${response.status}`);
    const own = (await response.json()).filter((repo) => !repo.fork && !repo.name.toLowerCase().endsWith('.github.io'));
    return Object.fromEntries(own.map((repo) => [repo.name, repo.pushed_at]));
  } catch (error) {
    console.warn(`GitHub verisi alınamadı: ${error.message}`);
    return {};
  }
}

export const pushedAt = await load();
export const latest = Object.entries(pushedAt).sort((a, b) => b[1].localeCompare(a[1]))[0];
