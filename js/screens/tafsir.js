/*
 * screens/tafsir.js — «القرآن والتفسير»: نص المصحف مع التفسير الميسّر جانب كل آية،
 * وبحث في التفسير. النص كله من ملفات التطبيق المرجعي كما هي، والمصدر مكتوب على الشاشة.
 */

import { toArabic } from '../core.js';
import { icon, qs, qsa, toast } from '../ui.js';
import { loadQuran, loadQuranIndex, loadTafsir, normalize, snippet } from '../library.js';

const SOURCE = 'التفسير الميسّر — من التطبيق المرجعي v1.0.17';

function head(title, sub) {
  return `
  <header class="lib-head">
    <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
    <div class="lib-head__title">${title}${sub ? `<small>${sub}</small>` : ''}</div>
    <span></span>
  </header>`;
}

function srcLine(text) {
  return `<div class="lib-src">${icon('book')}<span>${text}</span></div>`;
}

/* ------------------------------------------------------------------ *
 * فهرس السور + بحث التفسير
 * ------------------------------------------------------------------ */

export async function mount(root, params, ctx) {
  const index = await loadQuranIndex();

  root.innerHTML = `
  <div class="screen">
    ${head('القرآن والتفسير', 'تفسير ميسّر لكل آية')}
    <div class="stack">
      ${srcLine(SOURCE)}
      <div class="search">
        ${icon('search')}
        <input type="search" inputmode="search" placeholder="ابحث في التفسير" data-search aria-label="بحث في التفسير">
      </div>
      <div data-results></div>
      <div class="surah-list" data-list>
        ${index.surahs
          .map(
            (s) => `
          <button class="surah" data-surah="${s.n}" data-name="${s.name}">
            <span class="surah__num">${toArabic(s.n)}</span>
            <span>
              <span class="surah__name">${s.name}</span>
              <span class="surah__meta">${s.type} · ${toArabic(s.count)} آية</span>
            </span>
            <span class="surah__chevron">${icon('chevron')}</span>
          </button>`
          )
          .join('')}
      </div>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/sections'));
  qs('[data-list]', root).addEventListener('click', (event) => {
    const row = event.target.closest('[data-surah]');
    if (row) ctx.navigate(`/tafsir/${row.dataset.surah}`);
  });

  const results = qs('[data-results]', root);
  const list = qs('[data-list]', root);
  const search = qs('[data-search]', root);
  let timer = null;

  search.addEventListener('input', () => {
    clearTimeout(timer);
    const term = search.value.trim();
    if (term.length < 3) {
      results.innerHTML = '';
      list.style.display = '';
      return;
    }
    timer = setTimeout(async () => {
      const tafsir = await loadTafsir();
      const q = normalize(term);
      const hits = [];
      for (const key of Object.keys(tafsir)) {
        if (hits.length >= 60) break;
        if (normalize(tafsir[key]).includes(q)) hits.push(key);
      }
      list.style.display = 'none';
      results.innerHTML = `
        <p class="lib-sub">${toArabic(hits.length)} نتيجة${hits.length === 60 ? ' (أول ٦٠)' : ''}</p>
        ${hits
          .map((key) => {
            const [s, a] = key.split(':');
            return `<button class="lib-row" data-open="${s}/${a}">
              <span class="lib-row__n">${toArabic(a)}</span>
              <span class="lib-row__b">
                <span class="lib-row__t">سورة ${index.surahs[Number(s) - 1].name} · الآية ${toArabic(a)}</span>
                <span class="lib-row__m">${snippet(tafsir[key], term, 90)}</span>
              </span>
              ${icon('chevron')}
            </button>`;
          })
          .join('') || '<p class="lib-empty">لا نتائج</p>'}`;
    }, 220);
  });

  results.addEventListener('click', (event) => {
    const row = event.target.closest('[data-open]');
    if (row) {
      const [s, a] = row.dataset.open.split('/');
      ctx.navigate(`/tafsir/${s}/${a}`);
    }
  });

  return {};
}

/* ------------------------------------------------------------------ *
 * سورة مع التفسير
 * ------------------------------------------------------------------ */

export async function mountSurah(root, params, ctx) {
  const number = Number(params.surah);
  root.innerHTML = `<div class="screen"><p class="lib-empty">جارٍ فتح السورة…</p></div>`;

  const [quran, tafsir, index] = await Promise.all([
    loadQuran(),
    loadTafsir(),
    loadQuranIndex(),
  ]);
  const surah = quran.surahs[number - 1];
  if (!surah) {
    ctx.navigate('/tafsir');
    return {};
  }
  const meta = index.surahs[number - 1];
  const target = Number(params.ayah) || 0;

  const blocks = surah.ayahs
    .map((text, i) => {
      const n = i + 1;
      const t = tafsir[`${number}:${n}`];
      return `<section class="ayah-block" id="a-${n}" data-ayah="${n}">
        <div class="ayah-block__text">${text}<span class="ayah-block__n">${toArabic(n)}</span></div>
        ${
          t
            ? `<div class="ayah-block__tafsir"><b>التفسير الميسّر</b>${t}</div>`
            : '<div class="ayah-block__tafsir" style="color:var(--muted)">لا يوجد تفسير لهذه الآية في الملف.</div>'
        }
      </section>`;
    })
    .join('');

  root.innerHTML = `
  <div class="screen">
    ${head(`سورة ${surah.name}`, `${meta.type} · ${toArabic(meta.count)} آية · صفحة ${toArabic(surah.meta[0].p)}`)}
    <div class="stack">
      ${srcLine(SOURCE)}
      ${blocks}
      <div class="lib-nav">
        <button data-prev ${number === 1 ? 'disabled style="opacity:.35"' : ''}>${icon('arrowLeft')} السابقة</button>
        <span>${toArabic(number)} / ${toArabic(114)}</span>
        <button data-next ${number === 114 ? 'disabled style="opacity:.35"' : ''}>التالية ${icon('chevron')}</button>
      </div>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/tafsir'));
  qs('[data-prev]', root).addEventListener('click', () => number > 1 && ctx.navigate(`/tafsir/${number - 1}`));
  qs('[data-next]', root).addEventListener('click', () => number < 114 && ctx.navigate(`/tafsir/${number + 1}`));

  if (target) {
    const el = qs(`#a-${target}`, root);
    if (el) {
      requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
      el.style.outline = '2px solid rgba(201,162,75,.55)';
      setTimeout(() => (el.style.outline = 'none'), 2400);
    }
  }

  return {};
}
