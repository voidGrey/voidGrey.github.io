import { hash, noise, cellSize } from './noise.js';
import { eyesFor } from './eye-geometry.js';

const GLYPHS = ' .:-=+*#%@';
const COLOURS = ['#1b2547', '#4c67bd', '#a9bdf0', '#e6eefb', '#a3142e', '#f0475f', '#f3c3cb'];
const BLOOD_DARK = 4, BLOOD_BRIGHT = 5, BLOOD_PALE = 6;

// Göz her karanlıktan biraz farklı bir bakışla çıkar.
const LOOKS = [
  { pupil: 0.17, iris: 0.28, open: 1, x: 0, y: 0 },
  { pupil: 0.1, iris: 0.3, ring: 0.2, open: 0.92, x: 0.03, y: 0.02 },
  { pupil: 0.31, iris: 0.39, open: 1.06, x: 0, y: 0.02 },
  { pupil: 0.31, iris: 0.39, open: 1.12, x: -0.02, y: 0.03 },
  { pupil: 0.2, iris: 0.31, open: 0.9, x: 0.02, y: 0.02, slit: true },
  { pupil: 0.22, iris: 0.31, open: 1.1, x: 0, y: 0 },
];

// Göz bebeğinde yansıyan proje simgeleri: at, kılıç, QR kod, arı (11 x 10).
const ICONS = [
  null,
  ['....##.....', '...####....', '..######...', '.##.#####..', '.########..', '.###.####..', '....#####..', '...#####...', '..#######..', '.#########.'],
  ['.........##', '........###', '.......###.', '......###..', '.....###...', '.#..###....', '..####.....', '..###......', '.##.##.....', '##.........'],
  ['####.#.####', '#..#.#.#..#', '#..#...#..#', '####.#.####', '.....#.....', '##.#.##.#.#', '####..#.##.', '#..#.##..##', '#..#..#.#.#', '####.##.###'],
  ['..##...##..', '.####.####.', '.####.####.', '..##.#.##..', '...#####...', '..#.#.#.##.', '.##.#.#.###', '.##.#.#.##.', '..#.#.#.#..', '...####....'],
];

export function createPainter(canvas) {
  const context = canvas.getContext('2d');
  let width, height, ratio, cellW, cellH, atlas, state, tint;

  function resize(w, h, dpr) {
    [width, height, ratio] = [w, h, dpr];
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    [cellW, cellH] = cellSize(w);
    // Her karakter her renkte bir kez çizilir; kareler yalnızca bu tablodan kopyalanır.
    const atlasW = GLYPHS.length * cellW * dpr, atlasH = COLOURS.length * cellH * dpr;
    atlas = typeof OffscreenCanvas === 'undefined'
      ? Object.assign(document.createElement('canvas'), { width: atlasW, height: atlasH })
      : new OffscreenCanvas(atlasW, atlasH);
    const a = atlas.getContext('2d');
    a.scale(dpr, dpr);
    a.font = `700 ${cellH}px "IBM Plex Mono", Consolas, monospace`;
    a.textAlign = 'center';
    a.textBaseline = 'middle';
    COLOURS.forEach((colour, row) => {
      a.fillStyle = colour;
      [...GLYPHS].forEach((glyph, i) => a.fillText(glyph, (i + 0.5) * cellW, (row + 0.55) * cellH));
    });
  }

  function iris(x, y, p, q, eye) {
    const look = LOOKS[state.look];
    const ix = p - 0.04 - state.gazeX - look.x, iy = q + 0.17 - state.gazeY - look.y - state.peek;
    const distance = Math.hypot(ix, iy);
    const pupil = look.slit ? Math.hypot(ix * 2.3, iy * 0.75) : distance;
    const icon = ICONS[state.icon];
    if (icon && state.iconAlpha > 0.05) {
      const column = Math.floor(((ix * eye.cos - iy * eye.sin) / 0.46 + 0.5) * 11);
      const row = Math.floor(((ix * eye.sin + iy * eye.cos) / 0.46 + 0.5) * 10);
      if (icon[row]?.[column] === '#') return 0.3 + 0.69 * state.iconAlpha;
    } else if (Math.hypot(ix + 0.06, iy + 0.07) < 0.045) return 1;
    if (pupil < Math.min(look.iris - 0.05, look.pupil * (1 + state.dilation * 0.5))) return 0.01;
    if (look.ring && Math.abs(distance - look.ring) < 0.022) return 0.9;
    if (distance < look.iris) return 0.4 + noise(x / 9, y / 9) * 0.09;
    return null;
  }

  function veins(p, q, eye) {
    const edge = Math.abs(p), strength = state.blood * (0.35 + edge * 0.9);
    const thick = Math.abs(noise(p * 5 + q * 3 + eye.x, q * 13 - p * 4) - 0.5);
    const thin = Math.abs(noise(p * 11 - q * 5, q * 22 + p * 6 + 7) - 0.5);
    if (thick < 0.075 * strength || thin < 0.05 * strength) {
      tint = thick < 0.04 * strength ? BLOOD_DARK : BLOOD_BRIGHT;
      return 0.8;
    }
    if (noise(p * 3 + 9, q * 6) < state.blood * (0.2 + edge * 0.5)) tint = BLOOD_PALE;
    return null;
  }

  // Bir noktanın gözdeki parlaklığı. Gözün dışındaysa 0.
  function sampleEye(x, y, eye, open) {
    const dx = x - eye.x, dy = y - eye.y;
    if (Math.abs(dx) > eye.size * 1.6 || Math.abs(dy) > eye.size * 1.5) return 0;
    const p = (dx * eye.cos + dy * eye.sin) / eye.size, q = (dy * eye.cos - dx * eye.sin) / eye.size;
    const arch = Math.max(0, 1 - p * p);
    const lower = 0.38 * Math.pow(arch, 1.15), upper = lower - (0.54 * Math.pow(arch, 1.25) + lower) * open;
    if (arch > 0 && q > upper && q < lower) {
      const inside = iris(x, y, p, q, eye) ?? (state.blood > 0.02 ? veins(p, q, eye) : null);
      if (inside !== null) return inside;
      return Math.min(1, 0.7 + (q - upper) * 1.5) - Math.max(0, noise(p * 3 + 5, q * 16) - 0.45) * 0.5;
    }
    const lash = q < upper ? upper - q : q - lower;
    if (lash < 0.2 && Math.abs(p) < 1.25) {
      const n = noise(p * 5 + q * 3, q * 26 - p * 7);
      return n > 0.4 + lash * 2.2 ? 0.5 - lash * 1.2 : lash < 0.05 ? 0.48 : 0;
    }
    const brow = q + 0.78 + p * p * 0.22;
    if (Math.abs(brow) < 0.12 && Math.abs(p) < 1.05) return noise(p * 26 + q * 20, q * 7) > 0.55 ? 0.22 : 0;
    return 0;
  }

  // Kenarlardan giren çapraz fırça darbeleri. Zamanla çok yavaş, kaydırınca biraz daha akar.
  function sampleStroke(x, y) {
    const portrait = width <= height, scroll = state.scroll * 0.3, time = state.time / 34;
    const left = 1 - x / (width * 0.36) + (y / height - 0.55) * 0.7;
    const right = (x / width - 0.78) * 3.2 + (0.45 - y / height) * 1.1;
    const mass = Math.max(left, right) - (portrait && state.textBelow ? Math.max(0, y / height - 0.55) * 4 : 0);
    if (mass <= -0.35) return 0;
    const along = x * 0.86 + y * 0.5, across = y * 0.86 - x * 0.5;
    const n = noise(along / 230 - scroll / 230 - time / 9, across / 30 + scroll / 900) * 0.62
      + noise(along / 70 - scroll / 110 - time / 5, across / 11) * 0.38;
    const ink = n + Math.min(mass, 1) * 0.5 - 0.72;
    return ink > 0 ? Math.min(1, 0.2 + ink * 3.4) : 0;
  }

  function paint(next) {
    state = next;
    const [a, b] = eyesFor(width, height);
    const open = (1 - state.shut) * (1 - state.blink) * LOOKS[state.look].open;
    const w = cellW * ratio, h = cellH * ratio;
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (let top = 0; top < height; top += cellH) {
      for (let left = 0; left < width; left += cellW) {
        const x = left + cellW / 2, y = top + cellH / 2;
        tint = 0;
        const value = sampleEye(x, y, a, open) || sampleEye(x, y, b, open) || sampleStroke(x, y) || (hash(left, top) > 0.9965 ? 0.3 : 0);
        if (value <= 0.05) continue;
        const glyph = Math.min(9, Math.max(1, Math.floor(value * 9.99)));
        const colour = tint || (value > 0.74 ? 3 : value > 0.5 ? 2 : value > 0.28 ? 1 : 0);
        context.drawImage(atlas, glyph * w, colour * h, w, h, left * ratio, top * ratio, w, h);
      }
    }
  }

  return { resize, paint };
}
