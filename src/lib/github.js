import { person } from '../data/content.js';
import { fetchPushedAt, latestOf } from './repos.js';

// Derleme anındaki tarihler. GitHub'a ulaşılamazsa site tarihler olmadan yayınlanır.
const token = process.env.GITHUB_TOKEN;
export const pushedAt = await fetchPushedAt(person.handle, token ? { Authorization: `Bearer ${token}` } : {})
  .catch((error) => {
    console.warn(`GitHub verisi alınamadı: ${error.message}`);
    return {};
  });
export const latest = latestOf(pushedAt);
