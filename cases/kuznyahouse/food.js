import menu from './menu.js';

const [kitchen, bar] = menu;
const late = kitchen
  .map(group => ({ ...group, rows: group.rows.filter(row => row.star) }))
  .filter(group => group.rows.length);

const labels = {
  kitchen: ['КУХНЯ', 'СТОРОНА А'],
  bar: ['БАР', 'СТОРОНА Б'],
  late: ['КУХНЯ', 'ПТ  +  СБ<br>22:30–00:30']
};

const star = `<svg class="food-star" viewBox="0 0 20 20" aria-hidden="true">
  <path fill="currentColor" transform="rotate(15 10 10)" d="M10 0Q10 10 20 10Q10 10 10 20Q10 10 0 10Q10 10 10 0"/>
</svg>`;

const grooves = `<svg class="food-grooves" viewBox="0 0 60 52" fill="none" aria-hidden="true">
  ${[58, 52, 46, 40, 34, 28, 22, 16].map(r =>
    `<circle cx="60" cy="52" r="${r}" stroke="currentColor" stroke-width="1.25"/>`).join('')}
</svg>`;

function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function position(row) {
  const details = [row.Объём, row.Состав].filter(Boolean).map((text, index) =>
    `<span class="food-${row.Объём && index === 0 ? 'amount' : 'ingredients'}">${escapeText(text)}</span>`
  ).join('');
  return `<li class="food-row">
    ${row.star ? star : ''}
    <span class="food-name">${escapeText(row.Позиция)}${details}</span>
    <span class="food-price">${escapeText(row.Цена)}<span class="food-sr"> ₽</span></span>
    ${row.star ? '<span class="food-sr">Доступно после 22:30 в пятницу и субботу.</span>' : ''}
  </li>`;
}

function group({ num, title, rows }) {
  return `<div class="food-section">
    <h4 class="food-heading">${escapeText(title)}<span class="food-number" aria-hidden="true">${escapeText(num)}</span></h4>
    <ul class="food-list" role="list">${rows.map(position).join('')}</ul>
  </div>`;
}

function sheet(type, groups, className) {
  const [title, side] = labels[type];
  return `<div class="${className}" data-menu="${type}" lang="ru">
    <div class="food-band">
      <h3 class="food-title">${title}</h3>
      <span class="food-side">${side}</span>
      ${grooves}
    </div>
    <div class="food-body">${groups.map(group).join('')}</div>
  </div>`;
}

export function renderMenu(type) {
  return sheet(type, { kitchen, bar, late }[type], 'food-page');
}

export function fragment() {
  return sheet('kitchen', kitchen.slice(0, 1), 'food-fragment');
}
