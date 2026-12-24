import { $, clamp, reducedMotion, smooth, strings } from './dom.js';
import { canvas, fitEyes, paintEyes } from './eyes.js';
import { eyesFor } from './eye-geometry.js';
import { heroLength, isGliding, scrollEnd, startScroll, updateScroll } from './scroll.js';

// Sahne sırasına göre gözün bakışı ve göz bebeğindeki simge:
// ben, projeler, chess, sprite, qr, feed, deneyim, iletişim
const LOOK_BY_SCENE = [1, 1, 2, 2, 3, 3, 4, 5];
const ICON_BY_SCENE = [0, 0, 1, 2, 3, 4, 0, 0];

// Uyanış: [milisaniye, göz açıklığı]
const WAKE = [[0, 0], [500, 0], [1000, 0.3], [1200, 0.06], [1550, 0.62], [1690, 0], [1880, 0.75], [1990, 0.1], [2350, 1]];

const root = document.documentElement;
const hero = $('top').firstElementChild, main = document.querySelector('main'), typed = $('typed');
const gaps = [...document.querySelectorAll('.gap')];
const tabs = [...document.querySelectorAll('#tmux a[href^="#"]')];
const sections = tabs.map((tab) => $(tab.hash.slice(1)));
const wakeCommand = typed.dataset.command;

const eyes = { look: 0, icon: 0, iconAlpha: 0, shut: 0, peek: 0, blink: 0, gazeX: 0, gazeY: 0, dilation: 0, blood: 0, scroll: 0, time: 0, textBelow: true };
const wanted = { look: 0, icon: 0, gazeX: 0, gazeY: 0, dilation: 0 };

let wakeStart = 0, awake = reducedMotion, nameShown = false;
let changing = 0, winkAt = 0, nextBlink = 6000;
let anger = 0, clicks = 0, lastClick = 0;
let idleSince = 0, idleY = 0, rest = 0, darkTime = 0, lastFrame = 0, lastPaint = 0;

function scramble(heading) {
  const text = heading.textContent;
  let shown = 0;
  heading.setAttribute('aria-label', text);
  const timer = setInterval(() => {
    shown += 0.6;
    heading.textContent = [...text].map((c, i) => (i < shown ? c : '#%=+*:<>/'[Math.floor(Math.random() * 9)])).join('');
    if (shown >= text.length) { heading.textContent = text; clearInterval(timer); }
  }, 35);
}

function wake(time) {
  if (awake) return { veil: 0, open: 1, text: 1 };
  if (!wakeStart) {
    wakeStart = time;
    if (scrollY > innerHeight * 0.3) { awake = true; return wake(time); }
  }
  const t = time - wakeStart;
  if (t > 3000) awake = true;
  let i = 0;
  while (i < WAKE.length - 2 && t >= WAKE[i + 1][0]) i++;
  const [t0, open0] = WAKE[i], [t1, open1] = WAKE[i + 1];
  const text = clamp((t - 2150) / 600);
  if (text > 0 && !nameShown) { nameShown = true; scramble(hero.querySelector('h1')); }
  return { veil: 1 - smooth(clamp((t - 350) / 900)), open: open0 + (open1 - open0) * smooth(clamp((t - t0) / (t1 - t0))), text: smooth(text) };
}

// Karartma kaydırmaya bağlıdır: her boşluğun ortasında göz kapalı, ekran siyahtır.
// Karanlıkta durulursa göz kendiliğinden aralanır.
function updateDarkness(time) {
  const waking = wake(time), heroEnd = heroLength(), y = scrollY, view = innerHeight, inHero = y < heroEnd;
  if (Math.abs(y - idleY) > 1) { idleY = y; idleSince = time; }
  rest += ((time - idleSince > 900 ? 1 : 0) - rest) * (1 - Math.exp(-Math.min(200, Math.max(0, time - darkTime)) / 350));
  darkTime = time;

  const progress = clamp(y / (heroEnd || 1)), after = clamp((y - heroEnd) / (view * 0.6));
  let closed = inHero ? smooth(clamp((progress - 0.38) / 0.5)) : 1 - smooth(after);
  let dark = inHero ? smooth(clamp((progress - 0.5) / 0.44)) : 1 - smooth(clamp(after * 1.25));
  let scene = 0, between = 0;
  for (const gap of gaps) {
    const box = gap.getBoundingClientRect(), offset = (box.top + box.height / 2 - view / 2) / view, distance = Math.abs(offset);
    if (offset < 0) scene++;
    closed = Math.max(closed, 1 - smooth(clamp((distance - 0.07) / 0.5)));
    between = Math.max(between, 1 - smooth(clamp((distance - 0.05) / 0.45)));
  }
  dark = Math.max(dark, between) * (1 - 0.75 * rest);
  const last = scene === gaps.length;

  wanted.look = inHero ? 0 : LOOK_BY_SCENE[scene];
  wanted.icon = inHero ? 0 : ICON_BY_SCENE[scene];
  if (closed > 0.9) { eyes.look = wanted.look; eyes.icon = wanted.icon; }

  // Aşağı indikçe göz uykulu bakar, sona doğru uyuklar.
  const tired = Math.pow(clamp(y / scrollEnd()), 1.7) * (1 - eyes.dilation);
  const nod = tired > 0.75 ? Math.pow(Math.max(0, Math.sin(time / 1700)), 4) * 0.5 : 0;
  eyes.shut = 1 - (1 - closed * (1 - 0.55 * rest)) * (1 - tired * 0.52) * (1 - nod) * waking.open;
  eyes.peek = tired * 0.07 + eyes.iconAlpha * 0.05;
  eyes.textBelow = inHero || last;

  $('veil').style.opacity = Math.max(dark, waking.veil);
  $('tmux').style.opacity = (1 - dark * 0.95) * waking.text;
  main.style.opacity = 1 - between * (1 - 0.75 * rest);
  hero.style.opacity = (1 - smooth(clamp((progress - 0.5) / 0.35))) * waking.text;
  hero.style.transform = `translate3d(0, ${-smooth(clamp((progress - 0.42) / 0.58)) * view * 0.22}px, 0)`;
  canvas.style.opacity = last ? 1 : 1 - 0.42 * smooth(clamp((y - heroEnd - view * 0.6) / (view * 0.4))) * (1 - closed);
}

function updateStatus() {
  const progress = reducedMotion ? 1 : clamp(scrollY / (heroLength() || 1));
  typed.textContent = wakeCommand.slice(0, Math.round(Math.min(1, progress / 0.42) * wakeCommand.length)) || strings.scroll;
  eyes.scroll = scrollY;
  if (!reducedMotion) updateDarkness(performance.now());
  let current = -1;
  sections.forEach((section, i) => { if (section.getBoundingClientRect().top < innerHeight * 0.5) current = i; });
  if (scrollY > scrollEnd() - 60) current = tabs.length - 1;
  tabs.forEach((tab, i) => tab.classList.toggle('current', i === current));
  $('percent').textContent = `${Math.round((100 * scrollY) / Math.max(1, scrollEnd()))}%`;
}

const blinkCurve = (time, start, length) => (time - start < length ? Math.sin(((time - start) / length) * Math.PI) : 0);

function updateBlink(time) {
  if ((eyes.look !== wanted.look || eyes.icon !== wanted.icon) && !changing && eyes.shut < 0.6) changing = time;
  if (changing) {
    eyes.blink = blinkCurve(time, changing, 420);
    if (time - changing >= 210) { eyes.look = wanted.look; eyes.icon = wanted.icon; }
    if (time - changing >= 420) changing = 0;
  } else if (winkAt) {
    eyes.blink = blinkCurve(time, winkAt, 190);
    if (time - winkAt >= 190) winkAt = 0;
  } else if (time > nextBlink) {
    eyes.blink = blinkCurve(time, nextBlink, 260);
    if (time - nextBlink >= 260) nextBlink = time + 2500 + Math.random() * 4500;
  }
}

function frame(time) {
  requestAnimationFrame(frame);
  updateScroll(time, Math.min(time - lastFrame, 60));
  if (time - lastClick > 2500) anger = Math.max(0, anger - Math.min(60, time - lastFrame) / 9000);
  eyes.blood += (anger - eyes.blood) * 0.08;
  lastFrame = time;
  if (!isGliding()) updateDarkness(time);
  if (time - lastPaint < (isGliding() ? 14 : 38)) return;
  const delta = Math.min(time - lastPaint, 200), ease = 1 - Math.exp(-delta / 230);
  lastPaint = time;
  eyes.time += delta / 60;
  eyes.dilation += (wanted.dilation - eyes.dilation) * 0.14;
  eyes.iconAlpha += ((eyes.icon ? 1 : 0) - eyes.iconAlpha) * 0.35;
  eyes.gazeX += (wanted.gazeX - eyes.gazeX) * ease;
  eyes.gazeY += (wanted.gazeY - eyes.gazeY) * ease;
  updateBlink(time);
  paintEyes(eyes);
}

function startReactions() {
  const onEye = (event) => !event.target.closest?.('.panel, a, button, input, #tmux')
    && eyesFor(innerWidth, innerHeight).some((eye) => Math.hypot((event.clientX - eye.x) / eye.size, (event.clientY - eye.y) / (eye.size * 0.7)) < 1);

  document.addEventListener('click', (event) => {
    if (!onEye(event)) return;
    const now = performance.now();
    winkAt = now;
    clicks = now - lastClick < 700 ? clicks + 1 : 1;
    lastClick = now;
    if (clicks > 2) anger = Math.min(1, anger + 0.22); // Üst üste tıklayınca göz kanlanır.
  });
  document.addEventListener('mousedown', (event) => { if (onEye(event)) event.preventDefault(); });
  addEventListener('pointermove', (event) => {
    document.body.style.cursor = onEye(event) ? 'pointer' : '';
    wanted.gazeX = (event.clientX / innerWidth - 0.55) * 0.5;
    wanted.gazeY = (event.clientY / innerHeight - 0.4) * 0.22;
  }, { passive: true });
  document.addEventListener('pointerover', (event) => { wanted.dilation = event.target.closest('.cv, .mail') ? 1 : 0; });

  const mail = document.querySelector('.mail'), address = mail.textContent;
  mail.addEventListener('click', () => {
    navigator.clipboard?.writeText(address).then(() => {
      mail.textContent = strings.copied;
      winkAt = performance.now();
      setTimeout(() => { mail.textContent = address; }, 1400);
    }, () => {}); // Pano izni yoksa bağlantı yine posta uygulamasını açar.
  });

  const skipWake = () => { awake = true; root.classList.remove('boot'); };
  for (const type of ['wheel', 'pointerdown', 'keydown', 'touchstart']) addEventListener(type, skipWake, { passive: true, once: true });
}

function startReveal() {
  const waiting = new Set(document.querySelectorAll('.panel'));
  const show = (panel) => {
    if (!waiting.delete(panel)) return;
    panel.classList.add('in');
    const heading = panel.querySelector('h2');
    if (heading) scramble(heading);
  };
  const reveal = () => waiting.forEach((panel) => {
    const box = panel.getBoundingClientRect();
    if (box.top < innerHeight * 0.86 && box.bottom > 0) show(panel);
  });
  addEventListener('scroll', reveal, { passive: true });
  addEventListener('resize', reveal);
  document.addEventListener('focusin', (event) => { const panel = event.target.closest('.panel'); if (panel) show(panel); });
  reveal();
}

export function startStage() {
  const refit = () => { fitEyes(); updateStatus(); if (reducedMotion) paintEyes(eyes); };
  addEventListener('scroll', updateStatus, { passive: true });
  addEventListener('resize', refit);
  refit();
  if (reducedMotion) return;
  root.classList.add('js');
  startScroll();
  startReactions();
  startReveal();
  requestAnimationFrame(frame);
}
