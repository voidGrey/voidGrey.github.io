// dist içindeki /cv/tr ve /cv/en sayfalarını kurulu Chrome veya Edge ile PDF'e yazdırır.
// --private: numaralı sürümü siteye değil, depoya girmeyen private/ klasörüne koyar.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const isPrivate = process.argv.includes('--private');
const phone = isPrivate ? process.env.CV_PHONE : '';
if (isPrivate && !phone) throw new Error('.env içinde CV_PHONE yok.');

const browser = [
  process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((path) => path && existsSync(path));
if (!browser) throw new Error('Chrome veya Edge bulunamadı. CHROME_PATH ile yolunu ver.');

const dist = resolve('dist'), output = resolve(isPrivate ? 'private' : 'dist');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (request, response) => {
  let path = join(dist, decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
  if (path !== dist && !path.startsWith(dist + sep)) return response.writeHead(403).end();
  try {
    if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));

const profile = await mkdtemp(join(tmpdir(), 'cv-pdf-'));
try {
  await mkdir(output, { recursive: true });
  for (const [lang, name] of [['tr', 'Mustafa-Ertargin-CV.pdf'], ['en', 'Mustafa-Ertargin-CV-EN.pdf']]) {
    const file = join(output, name);
    await run(browser, [
      '--headless=new', '--disable-gpu', '--no-sandbox', `--user-data-dir=${profile}`, '--no-pdf-header-footer', '--virtual-time-budget=5000',
      `--print-to-pdf=${file}`, `http://127.0.0.1:${server.address().port}/cv/${lang}/#${encodeURIComponent(phone)}`,
    ], { timeout: 60_000 });
    const { size } = await stat(file);
    if (size < 10_000) throw new Error(`${name} boş görünüyor.`);
    console.log(`${name}: ${Math.round(size / 1024)} KB`);
  }
} finally {
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
