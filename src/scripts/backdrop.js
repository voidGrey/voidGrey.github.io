import { $ } from './dom.js';
import { cellSize, hash, noise } from './noise.js';

// İçeriğin arkasındaki karanlık, arka planla aynı hücrelere bölünür ve kenarda dağılarak biter.
function paintBackdrop(canvas, seed) {
  const width = canvas.clientWidth, height = canvas.clientHeight, [w, h] = cellSize(innerWidth);
  if (!width) return;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.fillStyle = '#05060c';
  for (let y = 0; y * h < height; y++) {
    for (let x = 0; x * w < width; x++) {
      const edge = Math.min(x * w, width - (x + 1) * w, y * h * 1.15, (height - (y + 1) * h) * 1.15) / 70;
      const density = edge + (noise(x / 6, y / 3 + seed * 9) - 0.5) * 0.9 + (hash(x, y) - 0.5) * 0.35;
      if (density <= 0.42) continue;
      context.globalAlpha = density > 0.8 ? 0.9 : 0.62;
      context.fillRect(x * w, y * h, w, h);
    }
  }
}

// Fotoğraf da karakterlerden çizilir; üzerine gelince gerçek hali görünür.
function paintPhoto() {
  const image = $('photo').querySelector('img'), canvas = $('photo').querySelector('canvas');
  const width = canvas.clientWidth, height = canvas.clientHeight, w = 4, h = 6;
  const columns = Math.floor(width / w), rows = Math.floor(height / h), ratio = Math.min(devicePixelRatio || 1, 2);
  if (!image.naturalWidth || !columns || !rows) return;
  const small = Object.assign(document.createElement('canvas'), { width: columns, height: rows });
  const sampler = small.getContext('2d', { willReadFrequently: true });
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const cropW = width / scale, cropH = height / scale;
  sampler.filter = 'grayscale(1) contrast(1.25)';
  sampler.drawImage(image, (image.naturalWidth - cropW) * 0.5, (image.naturalHeight - cropH) * 0.25, cropW, cropH, 0, 0, columns, rows);
  const pixels = sampler.getImageData(0, 0, columns, rows).data, context = canvas.getContext('2d');
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.scale(ratio, ratio);
  context.font = '700 7px "IBM Plex Mono", Consolas, monospace';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const light = Math.pow(pixels[(y * columns + x) * 4] / 255, 0.55);
      context.fillStyle = `rgb(${30 + light * 200} ${42 + light * 198} ${92 + light * 163})`;
      context.globalAlpha = 0.5 + light * 0.2;
      context.fillRect(x * w, y * h, w, h);
      context.globalAlpha = 1;
      context.fillText(' .:-=+*#%@'[Math.min(9, Math.floor(light * 10))], (x + 0.5) * w, (y + 0.5) * h);
    }
  }
}

export function startBackdrops() {
  const canvases = [...document.querySelectorAll('.panel')].map((panel) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'backdrop';
    canvas.setAttribute('aria-hidden', 'true');
    panel.prepend(canvas);
    return canvas;
  });
  const paint = () => { canvases.forEach(paintBackdrop); paintPhoto(); };
  let timer = 0;
  const observer = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(paint, 60); });
  document.querySelectorAll('.panel').forEach((panel) => observer.observe(panel));
  $('photo').querySelector('img').addEventListener('load', paintPhoto);
}
