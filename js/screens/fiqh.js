/*
 * screens/fiqh.js — الفقه: «فقه السنة» و«الفقه الميسّر» بعناوينهما وصفحاتهما،
 * مع بحث في العناوين. النص من ملفات التطبيق المرجعي كما هو.
 */

import { toArabic } from '../core.js';
import { icon, qs } from '../ui.js';
import { loadFiqhIndex, loadFiqhBook, normalize, snippet } from '../library.js';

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
  const { books } = await loadFiqhIndex();
  root.innerHTML = `
  <div class="screen">
    ${head('الفقه والأحكام', 'مراجع فقهية كاملة')}
    <div class="stack">
      ${books
        .map(
          (b) => `<button class="lib-row" data-book="${b.key}">
            <span class="lib-row__n">${icon('book')}</span>
            <span class="lib-row__b">
              <span class="lib-row__t">${b.title}</span>
              <span class="lib-row__m">${b.author} · ${toArabic(b.headings)} عنوانًا</span>
            </span>
            ${icon('chevron')}
          </button>`
        )
        .join('')}
    </div>
  </div>`;
  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/sections'));
  root.addEventListener('click', (event) => {
    const b = event.target.closest('[data-book]');
    if (b) ctx.navigate(`/fiqh/${b.dataset.book}`);
  });
  return {};
}

export async function mountBook(root, params, ctx) {
  const { books } = await loadFiqhIndex();
  const book = books.find((b) => b.key === params.book);
  if (!book) {
    ctx.navigate('/fiqh');
    return {};
  }

  root.innerHTML = `
  <div class="screen">
    ${head(book.title, book.author)}
    <div class="stack">
      ${srcLine(`${book.title} — ${book.author} — ${book.publisher}`)}
      <div class="search">
        ${icon('search')}
        <input type="search" inputmode="search" placeholder="ابحث في العناوين" data-search aria-label="بحث">
      </div>
      <div data-list>
        ${book.toc
          .map(
            (h, i) => `<button class="lib-row" data-h="${i}" data-name="${h.t}">
              ${h.lvl > 1 ? '<span class="lib-row__n lib-row__n--sub"></span>' : `<span class="lib-row__n">${toArabic(i + 1)}</span>`}
              <span class="lib-row__b">
                <span class="lib-row__t" style="${h.lvl > 1 ? 'font-weight:500;font-size:12.5px' : ''}">${h.t}</span>
              </span>
              ${icon('chevron')}
            </button>`
          )
          .join('')}
      </div>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/fiqh'));
  qs('[data-list]', root).addEventListener('click', (event) => {
    const row = event.target.closest('[data-h]');
    if (row) ctx.navigate(`/fiqh/${book.key}/${row.dataset.h}`);
  });

  const search = qs('[data-search]', root);
  search.addEventListener('input', () => {
    const term = normalize(search.value.trim());
    let shown = 0;
    Array.from(qs('[data-list]', root).children).forEach((row) => {
      const match = !term || normalize(row.dataset.name).includes(term);
      row.style.display = match ? '' : 'none';
      if (match) shown += 1;
    });
  });
  return {};
}

export async function mountPage(root, params, ctx) {
  const { books } = await loadFiqhIndex();
  const book = books.find((b) => b.key === params.book);
  if (!book) {
    ctx.navigate('/fiqh');
    return {};
  }
  root.innerHTML = `<div class="screen"><p class="lib-empty">جارٍ تحميل ${book.title}…</p></div>`;

  const data = await loadFiqhBook(book.key);
  const idx = Number(params.h) || 0;
  const heading = book.toc[idx];
  const next = book.toc[idx + 1];
  if (!heading) {
    ctx.navigate(`/fiqh/${book.key}`);
    return {};
  }
  const from = heading.p;
  const to = next ? next.p : Infinity;
  const pages = data.pages.filter((p) => {
    const n = Number(p[0]);
    return n >= from && n < to;
  });
  const body = pages.map((p) => p[2]).join('\n\n');

  root.innerHTML = `
  <div class="screen">
    ${head(heading.t, `${book.title} · صفحة ${toArabic(from)}`)}
    <div class="stack">
      ${srcLine(`${book.title} — ${book.author} — ${book.publisher}`)}
      <article class="fiqh-text">${body || 'لا نص لهذا العنوان في الملف.'}</article>
      <div class="lib-nav">
        <button data-prev ${idx === 0 ? 'disabled style="opacity:.35"' : ''}>${icon('arrowLeft')} السابق</button>
        <span>${toArabic(idx + 1)} / ${toArabic(book.toc.length)}</span>
        <button data-next ${idx >= book.toc.length - 1 ? 'disabled style="opacity:.35"' : ''}>التالي ${icon('chevron')}</button>
      </div>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate(`/fiqh/${book.key}`));
  qs('[data-prev]', root).addEventListener('click', () => idx > 0 && ctx.navigate(`/fiqh/${book.key}/${idx - 1}`));
  qs('[data-next]', root).addEventListener('click', () => idx < book.toc.length - 1 && ctx.navigate(`/fiqh/${book.key}/${idx + 1}`));
  return {};
}
