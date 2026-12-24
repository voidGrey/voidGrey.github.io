import { $, strings } from './dom.js';
import { artSvg } from '../data/pixels.js';

function chess() {
  const squares = [...$('board').children], buttons = [...$('themes').children];
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    const { light, dark } = button.dataset;
    squares.forEach((square, i) => { square.style.backgroundColor = (i + (i >> 3)) % 2 ? dark : light; });
    buttons.forEach((other, i) => other.setAttribute('aria-pressed', i === index));
  }));
  $('mask').addEventListener('click', () => {
    const on = $('mask').getAttribute('aria-pressed') !== 'true';
    $('mask').setAttribute('aria-pressed', on);
    $('opponent').textContent = on ? strings.hiddenPlayer : strings.opponent;
    $('me').textContent = on ? strings.streamer : 'voidGrey';
    $('elo-opponent').textContent = on ? '' : '1480';
    $('elo-me').textContent = on ? '' : '1512';
  });
}

const SPRITES = [
  ['sword_iron', 'Weapons', 'sword', '#8b97a8', '#e8edf4'], ['sword_ice', 'Weapons', 'sword', '#4a63b0', '#dce6f5'],
  ['ghost_blue', 'Enemies', 'ghost', '#7fb4e8', '#1d2f4a'], ['ghost_void', 'Enemies', 'ghost', '#33457f', '#dce6f5'],
  ['knight', 'Enemies', 'knight', '#c9cdd6', '#151515'], ['potion_hp', 'Items', 'potion', '#dce6f5', '#a9bdf0'],
  ['potion_mp', 'Items', 'potion', '#e9e6ef', '#4a7be8'], ['heart', 'Items', 'heart', '#6f8be0', '#dce6f5'],
];

function spritePicker() {
  const tabs = ['All', 'Weapons', 'Enemies', 'Items'];
  let tab = 'All', picked = 'sword_iron';
  const list = () => {
    const query = $('find').value.trim().toLowerCase();
    const found = SPRITES.filter(([name, folder]) => (query ? name.includes(query) : tab === 'All' || folder === tab));
    [...$('tabs').children].forEach((button, i) => button.setAttribute('aria-pressed', !query && tabs[i] === tab));
    $('sprites').innerHTML = found.map(([name, , shape, main, second]) =>
      `<button data-name="${name}" aria-label="${name}" aria-pressed="${name === picked}">${artSvg(shape, main, second)}${name}</button>`).join('');
    if (!found.length) $('sprites').textContent = strings.noResult;
    $('picked').textContent = `Sprites/${SPRITES.find(([name]) => name === picked)[1]}/${picked}.png`;
  };
  tabs.forEach((name) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => { tab = name; $('find').value = ''; list(); };
    $('tabs').append(button);
  });
  $('sprites').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    picked = button.dataset.name;
    list();
    $('sprites').querySelector(`[data-name="${picked}"]`).focus({ preventScroll: true });
  });
  $('find').addEventListener('input', list);
  list();
}

function restaurant() {
  const amounts = [0, 2, 0, 2];
  const rows = strings.menu.map((name, i) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span>${name}</span><button aria-label="${name} ${strings.remove}">−</button><output></output><button aria-label="${name} ${strings.add}">+</button>`;
    const [, less, count, more] = row.children, order = document.createElement('li');
    const update = (change) => {
      amounts[i] = Math.max(0, Math.min(9, amounts[i] + change));
      count.textContent = amounts[i];
      less.setAttribute('aria-disabled', !amounts[i]);
      order.textContent = `${amounts[i]}x ${name}`;
      if (!amounts[i]) order.remove();
      else if (!order.isConnected) $('orders').append(order);
      $('no-orders').hidden = amounts.some(Boolean);
    };
    less.onclick = () => update(-1);
    more.onclick = () => update(1);
    update(0);
    return row;
  });
  $('menu').append(...rows);
}

export function startDemos() {
  chess();
  spritePicker();
  restaurant();
}
