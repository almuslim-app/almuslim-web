/*
 * screens/mushaf.js — المصحف بصفحاته المصوّرة (٦٠٤ صفحة).
 * الصورة هي الأصل؛ ولو الصفحة غير موجودة على الجهاز يظهر نصها من ملف المصحف.
 */

import { toArabic } from '../core.js';
import { icon, qs, toast } from '../ui.js';
import { loadQuran, loadQuranPages } from '../library.js';

const TOTAL = 604;
const pageFile = (n) => `data/mushaf/pages/page_${String(n).padStart(3, '0')}.webp`;

function head(title, sub) {
  return `
  <header class="lib-head">
    <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
    <div class="lib-head__title">${title}${sub ? `<small>${sub}</small>` : ''}</div>
    <span></span>
  </header>`;
}

export async function mount(root, params, ctx) {
  const page = Math.min(TOTAL, Math.max(1, Number(params.page) || 1));
  const [quran, pages] = await Promise.all([loadQuran(), loadQuranPages()]);
  const list = pages[String(page)] || [];
  const firstSurah = list[0] ? quran.surahs[list[0].surah - 1] : null;

  const text = list
    .map(({ surah, ayah }) => {
      const s = quran.surahs[surah - 1];
      const ayahText = s && s.ayahs[ayah - 1];
      if (!ayahText) return '';
      return `${ayah === 1 ? `<div class="mushaf-surah">سُورَةُ ${s.name}</div>` : ''}
        <span class="ayah">${ayahText} <span class="ayah__mark">۝${toArabic(ayah)}</span> </span>`;
    })
    .join(' ');

  root.innerHTML = `
  <div class="screen mushaf-screen">
    ${head('المصحف', `صفحة ${toArabic(page)} من ${toArabic(TOTAL)}${firstSurah ? ' · ' + firstSurah.name : ''}`)}
    <div class="stack">
      <figure class="mushaf-img mushaf-stage" data-figure>
        <img src="${pageFile(page)}" alt="صفحة ${toArabic(page)} من المصحف" data-img loading="lazy">
      </figure>
      <div data-fallback style="display:none">
        <div class="mushaf-page">
          <div class="mushaf-page__no">${toArabic(page)}</div>
          <div class="mushaf-page__body">${text}</div>
        </div>
        <p class="quiet">صورة هذه الصفحة غير محفوظة على الجهاز — يظهر نصها من ملف المصحف.</p>
      </div>

      <div class="lib-nav">
        <button data-prev ${page === 1 ? 'disabled style="opacity:.35"' : ''}>${icon('arrowLeft')} السابقة</button>
        <button data-jump style="padding:0 10px">صفحة…</button>
        <button data-next ${page === TOTAL ? 'disabled style="opacity:.35"' : ''}>التالية ${icon('chevron')}</button>
      </div>
    </div>
  </div>`;

  const img = qs('[data-img]', root);
  const figure = qs('[data-figure]', root);
  const fallback = qs('[data-fallback]', root);
  const showFallback = () => {
    figure.style.display = 'none';
    fallback.style.display = '';
  };
  img.addEventListener('error', showFallback);
  if (img.complete && img.naturalWidth === 0) showFallback();

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/more'));
  qs('[data-prev]', root).addEventListener('click', () => page > 1 && ctx.navigate(`/mushaf/${page - 1}`));
  qs('[data-next]', root).addEventListener('click', () => page < TOTAL && ctx.navigate(`/mushaf/${page + 1}`));
  qs('[data-jump]', root).addEventListener('click', () => {
    const answer = prompt('رقم الصفحة (١–٦٠٤)');
    const n = Number(String(answer).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    if (n >= 1 && n <= TOTAL) ctx.navigate(`/mushaf/${n}`);
    else if (answer) toast('رقم غير صحيح');
  });
  return {};
}
