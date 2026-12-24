import { $, reducedMotion, strings } from './dom.js';
import { art, letters } from '../data/pixels.js';
import { visit } from './scroll.js';

// Hücreler seçilen projenin simgesine dönüşür.
const COLUMNS = 27, ROWS = 21, COUNT = 300;
const ICE = '#dce6f5', INDIGO = '#4a63b0', SKY = '#6f8be0', NAVY = '#33457f';

const place = (name, left, top) => art[name].split('|').flatMap((row, y) => [...row].flatMap((c, x) => (c === '.' ? [] : [[left + x, top + y, c === 'o']])));

const pictures = {
  me: () => ['VOID', 'GREY'].flatMap((word, line) => [...word].flatMap((letter, i) =>
    [...letters[letter]].flatMap((bit, k) => (bit === '1' ? [[2 + i * 6 + (k % 5), 2 + line * 10 + Math.floor(k / 5), line === 1]] : [])))),
  chess: () => {
    const squares = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLUMNS; x++) if ((x < 6 || x > 20) && (Math.floor(x / 3) + Math.floor(y / 3)) % 2 === 0) squares.push([x, y, false]);
    return squares.concat(place('knight', 8, 4).map(([x, y, second]) => [x, y, !second]));
  },
  sprite: () => [['sword', 3, 1], ['heart', 15, 1], ['ghost', 3, 11], ['potion', 15, 11]].flatMap((item) => place(...item)),
  qr: () => {
    const cells = [];
    let seed = 7;
    const corner = (x, y, cx, cy) => { const d = Math.max(Math.abs(x - cx), Math.abs(y - cy)); return d < 5 ? d !== 2 && d !== 4 : null; };
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      const finder = corner(x, y, 3, 3) ?? corner(x, y, 17, 3) ?? corner(x, y, 3, 17);
      let filled = finder;
      if (finder === null) { seed = (seed * 73 + 41) % 1009; filled = seed % 7 < 3; }
      if (filled) cells.push([3 + x, y, finder !== null]);
    }
    return cells;
  },
  feed: () => place('bee', 5, 3).concat([[2, 17], [6, 18], [10, 17], [14, 18], [18, 17]].flatMap(([x, y]) => [[x, y, true], [x + 1, y, false]])),
};
const colours = { me: [ICE, INDIGO], chess: [NAVY, ICE], sprite: [ICE, SKY], qr: [SKY, ICE], feed: [ICE, SKY] };

export function startProjectList() {
  const items = [{ id: 'me', command: 'voidGrey', title: 'voidGrey', short: strings.home }, ...strings.projects];
  const canvas = $('cells'), context = canvas.getContext('2d'), particles = [];
  let current = 0, cell = 20, running = 0, last = 0, pending = 0, visible = true, pointerX = -99, pointerY = -99;

  function aim(id) {
    const targets = pictures[id]().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (let k = 0; k < COUNT; k++) {
      const [x, y, second] = targets[Math.floor((k * targets.length) / COUNT)];
      const particle = particles[k] ??= { x, y, vx: 0, vy: 0 };
      Object.assign(particle, { toX: x, toY: y, second, wait: reducedMotion ? 0 : Math.random() * 16 + x * 0.8 });
      if (reducedMotion) Object.assign(particle, { x, y });
    }
  }

  function draw() {
    const left = (canvas.width - COLUMNS * cell) / 2, top = (canvas.height - ROWS * cell) / 2, [main, second] = colours[items[current].id];
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#fff';
    context.globalAlpha = 0.1;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLUMNS; x++) context.fillRect(left + (x + 0.42) * cell, top + (y + 0.42) * cell, cell * 0.16, cell * 0.16);
    for (const layer of [true, false]) {
      const group = particles.filter((p) => p.second === layer);
      context.fillStyle = layer ? second : main;
      context.globalAlpha = 0.13;
      for (const p of group) context.fillRect(left + (p.x - 0.35) * cell, top + (p.y - 0.35) * cell, cell * 1.7, cell * 1.7);
      context.globalAlpha = 1;
      for (const p of group) context.fillRect(left + (p.x + 0.06) * cell, top + (p.y + 0.06) * cell, cell * 0.88, cell * 0.88);
    }
  }

  function simulate() {
    let moving = pointerX > -9;
    for (const p of particles) {
      if (p.wait > 0) { p.wait--; moving = true; continue; }
      let ax = (p.toX - p.x) * 0.09, ay = (p.toY - p.y) * 0.09;
      const dx = p.x - pointerX, dy = p.y - pointerY, near = 9 - dx * dx - dy * dy;
      if (near > 0) { ax += dx * near * 0.035; ay += dy * near * 0.035; }
      p.vx = (p.vx + ax) * 0.74;
      p.vy = (p.vy + ay) * 0.74;
      p.x += p.vx;
      p.y += p.vy;
      if (Math.abs(p.vx) + Math.abs(p.vy) > 0.002) moving = true;
    }
    return moving;
  }

  function step(now) {
    let moving = true;
    pending += last ? Math.min(now - last, 1000) : 17;
    last = now;
    while (pending >= 16.6 && moving) { moving = simulate(); pending -= 16.6; }
    draw();
    if (moving && visible) running = requestAnimationFrame(step);
    else running = last = pending = 0;
  }
  const start = () => { if (!running && visible && !reducedMotion) running = requestAnimationFrame(step); };

  function show(index) {
    const item = items[index];
    current = index;
    $('name').textContent = item.title;
    $('path').textContent = `./${item.command}`;
    $('say').textContent = index ? `${item.short} ${strings.open}` : item.short;
    canvas.setAttribute('aria-label', `${strings.cells}: ${item.title}`);
    [...$('run').children].forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    aim(item.id);
    if (reducedMotion) draw();
    else start();
  }

  const rotation = reducedMotion ? 0 : setInterval(() => { if (visible && !document.hidden) show((current + 1) % items.length); }, 4500);
  const stopRotation = () => clearInterval(rotation);
  items.forEach((item, i) => {
    const button = document.createElement('button');
    button.textContent = `./${item.command}`;
    button.onclick = () => { stopRotation(); if (i && current === i) visit(item.id); else show(i); };
    $('run').append(button);
  });

  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    cell = Math.min(canvas.width / COLUMNS, canvas.height / ROWS);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); }).observe(canvas);
  canvas.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect(), scale = canvas.width / box.width;
    pointerX = ((event.clientX - box.left) * scale - (canvas.width - COLUMNS * cell) / 2) / cell - 0.5;
    pointerY = ((event.clientY - box.top) * scale - (canvas.height - ROWS * cell) / 2) / cell - 0.5;
    start();
  });
  canvas.addEventListener('pointerleave', () => { pointerX = pointerY = -99; start(); });

  const commands = { ...strings.commands, ...Object.fromEntries(strings.projects.flatMap((p) => [[p.id, p.id], [p.command, p.id], [p.title.toLowerCase(), p.id]])) };
  $('cmd').addEventListener('focus', stopRotation);
  $('cli').addEventListener('submit', (event) => {
    event.preventDefault();
    const command = $('cmd').value.trim().toLocaleLowerCase(document.documentElement.lang).replace('./', '');
    if (!command) return;
    $('cmd').value = '';
    $('msg').textContent = '';
    if (command === 'cv') location.href = strings.cvFile;
    else if (Object.hasOwn(commands, command)) visit(commands[command]);
    else $('msg').textContent = command === 'help' ? strings.help : strings.unknown;
  });
  show(0);
}
