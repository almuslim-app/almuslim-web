/*
 * screens/sections.js — قائمة الأقسام الكاملة (٢٠ قسمًا) من زر القائمة.
 */

import { icon } from '../ui.js';
import { SECTION_LIST, BRAND } from '../brand.js';

export async function mount(root, params, ctx) {
  const rows = SECTION_LIST.map((s) => {
    const isArt = Boolean(s.img);
    return `
    <button class="secrow" data-route="${s.route}">
      <span class="secrow__ic ${isArt ? 'secrow__ic--art' : 'secrow__ic--flat'}">
        ${isArt ? `<img src="assets/art/${s.img}" alt="">` : BRAND[s.icon] || icon('info')}
      </span>
      <span class="secrow__t">${s.label}</span>
      ${s.route.startsWith('/soon/') ? '<span class="secrow__soon">قريبًا</span>' : ''}
      ${icon('chevron')}
    </button>`;
  }).join('');

  root.innerHTML = `
  <div class="screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">الأقسام</div>
      <button class="icon-btn" data-settings aria-label="الإعدادات">${icon('gear')}</button>
    </header>
    <div style="margin-top:6px">${rows}</div>
  </div>`;

  root.querySelectorAll('[data-route]').forEach((el) =>
    el.addEventListener('click', () => ctx.navigate(el.dataset.route))
  );
  const back = root.querySelector('[data-back]');
  if (back) back.addEventListener('click', () => ctx.navigate('/home'));
  const set = root.querySelector('[data-settings]');
  if (set) set.addEventListener('click', () => ctx.navigate('/settings'));
  return {};
}
