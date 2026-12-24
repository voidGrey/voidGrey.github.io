// Hem derlemede hem ziyaretçinin tarayıcısında kullanılır.
export async function fetchPushedAt(handle, headers = {}) {
  const response = await fetch(`https://api.github.com/users/${handle}/repos?per_page=100&sort=pushed`, {
    headers: { Accept: 'application/vnd.github+json', ...headers },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`GitHub ${response.status}`);
  const own = (await response.json()).filter((repo) => !repo.fork && !repo.name.toLowerCase().endsWith('.github.io'));
  return Object.fromEntries(own.map((repo) => [repo.name, repo.pushed_at]));
}

export const latestOf = (pushedAt) => Object.entries(pushedAt).sort((a, b) => b[1].localeCompare(a[1]))[0];
