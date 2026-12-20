/*
 * screens/mokhtasar.js — «المختصر في التفسير»: لكل آية تفسيرها المختصر.
 */

import { toArabic } from '../core.js';
import { icon, qs } from '../ui.js';
import { loadQuranIndex, loadMokhtasar } from '../library.js';

function head(title, sub) {
  return `
  <header class="lib-head">
    <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
    <div class="lib-head__title">${title}${sub ? `<small>${sub}</small>` : ''}</div>
    <span></span>
  </header>`;
}
const srcLine = (t) => `<div class="lib-src">${icon('book')}<span>${t}</span></div>`;

export async function mount(root, params, ctx) {
  const index = await loadQuranIndex();
  root.innerHTML = `
  <div class="screen">
    ${head('المختصر في التفسير', 'لكل آية')}
    <div class="stack">
      ${srcLine('المختصر في التفسير — نص حرفي مع نسبة الناشر')}
      ${index.surahs
        .map(
          (s) => `<button class="lib-row" data-surah="${s.n}">
            <span class="lib-row__n">${toArabic(s.n)}</span>
            <span class="lib-row__b">
              <span class="lib-row__t">${s.name}</span>
              <span class="lib-row__m">${toArabic(s.count)} آية</span>
            </span>
            ${icon('chevron')}
          </button>`
        )
        .join('')}
    </div>
  </div>`;
  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/hadith'));
  qs('.stack', root).addEventListener('click', (event) => {
    const b = event.target.closest('[data-surah]');
    if (b) ctx.navigate(`/mokhtasar/${b.dataset.surah}`);
  });
  return {};
}

export async function mountSurah(root, params, ctx) {
  const [index, data] = await Promise.all([loadQuranIndex(), loadMokhtasar()]);
  const n = Number(params.surah);
  const surah = index.surahs[n - 1];
  if (!surah) {
    ctx.navigate('/mokhtasar');
    return {};
  }
  const rows = data.entries.filter((e) => e[0] === n);
  root.innerHTML = `
  <div class="screen">
    ${head(surah.name, `${toArabic(rows.length)} آية`)}
    <div class="stack">
      ${srcLine('المختصر في التفسير — نص حرفي مع نسبة الناشر')}
      ${rows
        .map(
          (e) => `<article class="ayah-block">
            <span class="ayah-block__n" style="margin:0 0 6px">${toArabic(e[1])}</span>
            <div class="ayah-block__tafsir" style="border:0;padding:0;margin:0">${e[2]}</div>
          </article>`
        )
        .join('')}
      <div class="lib-nav">
        <button data-prev ${n === 1 ? 'disabled style="opacity:.35"' : ''}>${icon('arrowLeft')} السابقة</button>
        <span>${toArabic(n)} / ${toArabic(114)}</span>
        <button data-next ${n === 114 ? 'disabled style="opacity:.35"' : ''}>التالية ${icon('chevron')}</button>
      </div>
    </div>
  </div>`;
  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/mokhtasar'));
  qs('[data-prev]', root).addEventListener('click', () => n > 1 && ctx.navigate(`/mokhtasar/${n - 1}`));
  qs('[data-next]', root).addEventListener('click', () => n < 114 && ctx.navigate(`/mokhtasar/${n + 1}`));
  return {};
}
