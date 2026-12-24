// Tohumlu, tekrarlanabilir gürültü: aynı koordinat hep aynı değeri verir.
export const hash = (a, b) => {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t;
};

// Arka planın karakter hücresi. İçerik zeminleri de aynı ızgarayı kullanır.
export const cellSize = (width) => {
  if (width < 700) return [5, 8];
  const w = Math.max(7, Math.round(width / 275));
  return [w, Math.round(w * 1.57)];
};
