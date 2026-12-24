// Gözlerin ekrandaki yeri. Hem çizim hem tıklama kontrolü buradan okur.
// Dikey ekranda gözler iki kenardan dışarı taşar, böylece üst üste binmez.
export const eyesFor = (width, height) => {
  if (width > height) {
    const size = Math.min(width * 0.13, height * 0.29);
    return [
      { x: width * 0.365, y: height * 0.315, size, cos: 0.883, sin: 0.469 },
      { x: width * 0.768, y: height * 0.525, size: size * 0.95, cos: 0.982, sin: 0.19 },
    ];
  }
  return [
    { x: width * 0.05, y: height * 0.2, size: width * 0.4, cos: 0.883, sin: 0.469 },
    { x: width * 0.94, y: height * 0.39, size: width * 0.38, cos: 0.982, sin: 0.19 },
  ];
};
