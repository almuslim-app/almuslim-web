/*
 * screens/hadith.js — «بنك معلومات المسلم»: كتب الحديث الستة بأبوابها،
 * مع بحث داخل الكتاب. النص من ملفات التطبيق المرجعي كما هو، والمصدر على الشاشة.
 */

import { toArabic } from '../core.js';
import { icon, qs, toast } from '../ui.js';
import { loadHadithIndex, loadHadithBook, normalize, snippet } from '../library.js';

function head(title, sub) {
  return `
  <header class="lib-head">
    <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
    <div class="lib-head__title">${title}${sub ? `<small>${sub}</small>` : ''}</div>
    <span></span>
  </header>`;
}

const srcLine = (text) => `<div class="lib-src">${icon('book')}<span>${text}</span></div>`;

/* ---------------- فهرس الكتب ---------------- */
export async function mount(root, params, ctx) {
  const { books } = await loadHadithIndex();
  root.innerHTML = `
  <div class="screen">
    ${head('بنك معلومات المسلم', 'الكتب الستة كاملة')}
    <div class="stack">
      ${srcLine('الكتب الستة — نص ملك عام، من التطبيق المرجعي v1.0.17')}
      ${books
        .map(
          (b, i) => `
        <button class="lib-row" data-book="${b.key}">
          <span class="lib-row__n">${toArabic(i + 1)}</span>
          <span class="lib-row__b">
            <span class="lib-row__t">${b.title}</span>
            <span class="lib-row__m">${toArabic(b.count)} حديث · ${toArabic(b.sections.length)} بابًا</span>
          </span>
          ${icon('chevron')}
        </button>`
        )
        .join('')}
      <button class="lib-row" data-mokhtasar>
        <span class="lib-row__n">${icon('book')}</span>
        <span class="lib-row__b">
          <span class="lib-row__t">المختصر في التفسير</span>
          <span class="lib-row__m">تفسير مختصر لكل آية · ${toArabic(6236)} آية</span>
        </span>
        ${icon('chevron')}
      </button>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/sections'));
  root.addEventListener('click', (event) => {
    const b = event.target.closest('[data-book]');
    if (b) ctx.navigate(`/hadith/${b.dataset.book}`);
    if (event.target.closest('[data-mokhtasar]')) ctx.navigate('/mokhtasar');
  });
  return {};
}

/* ---------------- أبواب الكتاب ---------------- */
export async function mountBook(root, params, ctx) {
  const { books } = await loadHadithIndex();
  const book = books.find((b) => b.key === params.book);
  if (!book) {
    ctx.navigate('/hadith');
    return {};
  }

  root.innerHTML = `
  <div class="screen">
    ${head(book.title, `${toArabic(book.count)} حديث · ${toArabic(book.sections.length)} بابًا`)}
    <div class="stack">
      ${srcLine(book.title + ' — نص ملك عام')}
      <div class="search">
        ${icon('search')}
        <input type="search" inputmode="search" placeholder="ابحث في نص الكتاب" data-search aria-label="بحث">
      </div>
      <div data-results></div>
      <div data-list>
        ${book.sections
          .map(
            (s, i) => `
          <button class="lib-row" data-section="${i}">
            <span class="lib-row__n">${toArabic(i + 1)}</span>
            <span class="lib-row__b">
              <span class="lib-row__t">${s.title}</span>
              <span class="lib-row__m">${toArabic(s.count)} حديث</span>
            </span>
            ${icon('chevron')}
          </button>`
          )
          .join('')}
      </div>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/hadith'));
  qs('[data-list]', root).addEventListener('click', (event) => {
    const row = event.target.closest('[data-section]');
    if (row) ctx.navigate(`/hadith/${book.key}/${row.dataset.section}`);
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
    results.innerHTML = '<p class="lib-empty">جارٍ البحث…</p>';
    timer = setTimeout(async () => {
      const data = await loadHadithBook(book.key);
      const q = normalize(term);
      const hits = [];
      for (let i = 0; i < data.entries.length && hits.length < 60; i += 1) {
        if (normalize(data.entries[i][1]).includes(q)) hits.push(i);
      }
      list.style.display = 'none';
      results.innerHTML = `
        <p class="lib-sub">${toArabic(hits.length)} نتيجة${hits.length === 60 ? ' (أول ٦٠)' : ''}</p>
        ${hits
          .map(
            (i) => `<button class="lib-row" data-open="${i}">
              <span class="lib-row__n">${toArabic(data.entries[i][0])}</span>
              <span class="lib-row__b">
                <span class="lib-row__t">${data.entries[i][3] || 'حديث'}</span>
                <span class="lib-row__m">${snippet(data.entries[i][1], term, 90)}</span>
              </span>
              ${icon('chevron')}
            </button>`
          )
          .join('') || '<p class="lib-empty">لا نتائج</p>'}`;
    }, 240);
  });

  results.addEventListener('click', (event) => {
    const row = event.target.closest('[data-open]');
    if (row) ctx.navigate(`/hadith/${book.key}/h${row.dataset.open}`);
  });

  return {};
}

/* ---------------- أحاديث الباب ---------------- */
export async function mountSection(root, params, ctx) {
  const { books } = await loadHadithIndex();
  const book = books.find((b) => b.key === params.book);
  if (!book) {
    ctx.navigate('/hadith');
    return {};
  }

  root.innerHTML = `<div class="screen"><p class="lib-empty">جارٍ تحميل ${book.title}…</p></div>`;
  const data = await loadHadithBook(book.key);

  const raw = String(params.section);
  const single = raw.startsWith('h');
  let title;
  let items;
  if (single) {
    const entry = data.entries[Number(raw.slice(1))];
    if (!entry) {
      ctx.navigate(`/hadith/${book.key}`);
      return {};
    }
    title = entry[3] || book.title;
    items = [entry];
  } else {
    const idx = Number(raw) || 0;
    const section = book.sections[idx];
    if (!section) {
      ctx.navigate(`/hadith/${book.key}`);
      return {};
    }
    title = section.title;
    items = data.entries.slice(section.start, section.start + section.count);
  }

  root.innerHTML = `
  <div class="screen">
    ${head(title, `${book.title} · ${toArabic(items.length)} حديث`)}
    <div class="stack">
      ${srcLine(book.title + ' — نص ملك عام')}
      ${items
        .map(
          (e) => `<article class="hadith-item">
            <span class="hadith-item__n">حديث ${toArabic(e[0])}</span>
            <div class="hadith-item__text">${e[1]}</div>
            ${e[3] ? `<div class="hadith-item__meta">${e[3]}</div>` : ''}
          </article>`
        )
        .join('')}
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate(`/hadith/${book.key}`));
  return {};
}
