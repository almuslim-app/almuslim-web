/*
 * screens/names.js — أسماء الله الحسنى التسعة والتسعون، بترتيب رواية الترمذي، مع المعاني.
 * الترتيب والمعاني من قائمة التطبيق المرجعي نفسه.
 */

import { toArabic } from '../core.js';
import { icon, qs, qsa, openSheet } from '../ui.js';
import { normalize } from '../library.js';

const PATH = 'data/names.json';

async function loadNames() {
  const res = await fetch(PATH, { cache: 'force-cache' });
  return res.json();
}

function dayIndex(total) {
  const now = new Date();
  const days = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
  return ((days % total) + total) % total;
}

export async function mount(root, params, ctx) {
  const data = await loadNames();
  const total = data.count;
  const today = dayIndex(total);
  const nameOfDay = data.names[today];

  root.innerHTML = `
  <div class="screen">
    <header class="lib-head">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="lib-head__title">أسماء الله الحسنى<small class="names-count">${toArabic(total)} اسمًا</small></div>
      <span></span>
    </header>

    <div class="stack">
      <div class="names-source">
        <p class="names-source__h">${data.hadith}</p>
        <p class="names-source__n">${data.source}</p>
      </div>

      <div class="card" style="display:flex;align-items:center;gap:12px">
        <div style="flex:1">
          <div style="font-size:11px;color:var(--muted)">اسم اليوم</div>
          <div style="font-family:var(--brand);font-size:24px;font-weight:700;color:#0d3b2c;margin-top:2px">${nameOfDay.name}</div>
        </div>
        <div class="names-day-n">${toArabic(nameOfDay.n)} من ${toArabic(total)}</div>
      </div>

      <div class="search">
        ${icon('search')}
        <input type="search" inputmode="search" placeholder="ابحث عن اسم أو معنى" data-search aria-label="بحث">
      </div>

      <div class="names-grid" data-grid>
        ${data.names
          .map(
            (item) => `<button class="name-cell ${item.n === nameOfDay.n ? 'name-cell--today' : ''}" data-n="${item.n}" data-name="${item.name}" data-meaning="${item.meaning}">
              <span class="name-cell__n">${toArabic(item.n)}</span>
              <span class="name-cell__t">${item.name}</span>
            </button>`
          )
          .join('')}
      </div>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/sections'));

  const search = qs('[data-search]', root);
  search.addEventListener('input', () => {
    const term = normalize(search.value.trim());
    qsa('.name-cell', root).forEach((cell) => {
      const match =
        !term ||
        normalize(cell.dataset.name).includes(term) ||
        normalize(cell.dataset.meaning || '').includes(term) ||
        cell.dataset.n === term;
      cell.style.display = match ? '' : 'none';
    });
  });

  qs('[data-grid]', root).addEventListener('click', (event) => {
    const cell = event.target.closest('[data-n]');
    if (!cell) return;
    const item = data.names[Number(cell.dataset.n) - 1];
    openSheet({
      title: item.name,
      note: `${item.meaning}\n\nالاسم ${toArabic(item.n)} من ${toArabic(total)}.`,
      options: [{ label: 'إغلاق' }],
    });
  });

  return {};
}
