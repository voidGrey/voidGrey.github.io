export const $ = (id) => document.getElementById(id);
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const strings = JSON.parse($('strings').textContent);
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const smooth = (v) => v * v * (3 - 2 * v);
