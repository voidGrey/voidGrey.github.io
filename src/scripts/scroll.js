import { $, reducedMotion } from './dom.js';

// Yarı elastik kaydırma: tekerlek yalnızca hedefi iter, sayfa süzülür.
// Hareket bitince en yakın sahne yavaşça ortaya gelir. Yeni hareket onu hemen böler.
const BAR = 36;
const BADGE = 56; // Netlify rozeti dar ekranda altta bu kadar yer kaplar.
const SETTLE_DELAY = 190;
const scenes = [...document.querySelectorAll('.scene > .panel'), $('end')];

let position = scrollY, target = position, written = position, seen = scrollY;
let gliding = false, settling = false, armed = false, touching = false;
let direction = 1, lastInput = 0;

export const scrollEnd = () => document.documentElement.scrollHeight - innerHeight;
export const heroLength = () => $('top').offsetHeight - innerHeight;
export const isGliding = () => gliding;

const arm = () => { armed = true; lastInput = performance.now(); };

function glide(y) {
  if (!gliding) position = written = scrollY;
  target = Math.max(0, Math.min(scrollEnd(), y));
  gliding = true;
}

// Her sahnenin serbestçe durulabilen aralığı. Ekrana sığanlarda bu tek noktadır.
function restingRanges() {
  const barTop = $('tmux').getBoundingClientRect().top <= 0 ? BAR : 0; // Dar ekranda çubuk üstte durur.
  const view = innerHeight - BAR - (barTop ? BADGE : 0);
  return [[0, heroLength() * 0.36], ...scenes.map((scene, i) => {
    if (i === scenes.length - 1) return [scrollEnd(), scrollEnd()];
    const box = scene.getBoundingClientRect(), top = box.top + scrollY, bottom = box.bottom + scrollY;
    const centre = (top + bottom - view) / 2 - 4;
    return box.height <= view - 28 ? [centre - barTop, centre - barTop] : [top - 28 - barTop, bottom - view - barTop + 18];
  })];
}

function settle() {
  const ranges = restingRanges();
  let i = 0;
  while (i < ranges.length - 1 && target >= ranges[i + 1][0]) i++;
  const from = ranges[i][1], to = ranges[i + 1]?.[0];
  if (target <= from + 1 || to === undefined) return;
  const progress = (target - from) / (to - from);
  settling = true;
  glide(direction > 0 ? (progress > 0.1 ? to : from) : (progress < 0.9 ? from : to));
}

export function visit(id) {
  const element = $(id), index = scenes.indexOf(element);
  if (reducedMotion || index < 0) return element.scrollIntoView();
  settling = armed = false;
  glide(restingRanges()[index + 1][0]);
}

export function updateScroll(time, delta) {
  if (!gliding && Math.abs(scrollY - seen) > 0.5) {
    direction = Math.sign(scrollY - seen);
    lastInput = time;
    target = position = scrollY;
  }
  seen = scrollY;
  if (armed && !touching && time - lastInput > SETTLE_DELAY) { armed = false; settle(); }
  if (!gliding) return;
  if (Math.abs(scrollY - written) > 3) { // Kaydırmayı başka bir şey devraldı.
    gliding = false;
    target = position = scrollY;
    return arm();
  }
  position += (target - position) * (1 - Math.exp(-delta / (settling ? 330 : 190)));
  if (Math.abs(target - position) < 0.4) { position = target; gliding = false; }
  scrollTo(0, position);
  written = scrollY;
}

export function startScroll() {
  addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.shiftKey || !event.deltaY) return;
    event.preventDefault();
    direction = Math.sign(event.deltaY);
    const from = gliding ? (settling ? position : target) : scrollY;
    const unit = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? innerHeight : 1;
    settling = false;
    arm();
    glide(from + event.deltaY * unit);
  }, { passive: false });
  addEventListener('touchstart', () => { touching = true; armed = gliding = false; }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) addEventListener(type, () => { touching = false; arm(); }, { passive: true });
  addEventListener('keydown', (event) => {
    if (/^(Arrow(Up|Down)|Page|Home|End| )/.test(event.key) && event.target.tagName !== 'INPUT') { gliding = false; arm(); }
  });
  addEventListener('resize', () => { gliding = false; target = position = scrollY; arm(); });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    visit(link.hash.slice(1));
  });
}
