/*
 * screens/riyad.js — رياض الصالحين: كتبه وأبوابه وأحاديثه من ملف التطبيق المرجعي.
 */

import { toArabic } from '../core.js';
import { icon, qs } from '../ui.js';
import { loadRiyad } from '../library.js';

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
  const data = await loadRiyad();
  const total = data.books.reduce((n, b) => n + b.chapters.reduce((m, c) => m + c.hadith.length, 0), 0);
  root.innerHTML = `
  <div class="screen">
    ${head('رياض الصالحين', `${toArabic(data.books.length)} كتابًا · ${toArabic(total)} حديثًا`)}
    <div class="stack">
      ${srcLine('رياض الصالحين — الإمام النووي — نص ملك عام')}
      ${data.books
        .map(
          (b, i) => `<button class="lib-row" data-book="${i}">
            <span class="lib-row__n">${toArabic(i + 1)}</span>
            <span class="lib-row__b">
              <span class="lib-row__t">${b.title}</span>
              <span class="lib-row__m">${toArabic(b.chapters.length)} بابًا</span>
            </span>
            ${icon('chevron')}
          </button>`
        )
        .join('')}
    </div>
  </div>`;
  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/sections'));
  qs('.stack', root).addEventListener('click', (event) => {
    const b = event.target.closest('[data-book]');
    if (b) ctx.navigate(`/riyad/${b.dataset.book}`);
  });
  return {};
}

export async function mountBook(root, params, ctx) {
  const data = await loadRiyad();
  const bi = Number(params.book);
  const book = data.books[bi];
  if (!book) {
    ctx.navigate('/riyad');
    return {};
  }
  root.innerHTML = `
  <div class="screen">
    ${head(book.title, `${toArabic(book.chapters.length)} بابًا`)}
    <div class="stack">
      ${srcLine('رياض الصالحين — الإمام النووي — نص ملك عام')}
      ${book.chapters
        .map(
          (c, i) => `<button class="lib-row" data-ch="${i}">
            <span class="lib-row__n">${toArabic(i + 1)}</span>
            <span class="lib-row__b">
              <span class="lib-row__t">${c.title}</span>
              <span class="lib-row__m">${toArabic(c.hadith.length)} حديث</span>
            </span>
            ${icon('chevron')}
          </button>`
        )
        .join('')}
    </div>
  </div>`;
  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/riyad'));
  qs('.stack', root).addEventListener('click', (event) => {
    const c = event.target.closest('[data-ch]');
    if (c) ctx.navigate(`/riyad/${bi}/${c.dataset.ch}`);
  });
  return {};
}

export async function mountChapter(root, params, ctx) {
  const data = await loadRiyad();
  const bi = Number(params.book);
  const ci = Number(params.chapter);
  const book = data.books[bi];
  const chapter = book && book.chapters[ci];
  if (!chapter) {
    ctx.navigate('/riyad');
    return {};
  }
  root.innerHTML = `
  <div class="screen">
    ${head(chapter.title, book.title)}
    <div class="stack">
      ${srcLine('رياض الصالحين — الإمام النووي — نص ملك عام')}
      ${chapter.hadith
        .map(
          (h) => `<article class="hadith-item">
            <span class="hadith-item__n">حديث ${toArabic(h.n)}</span>
            <div class="hadith-item__text">${h.text}</div>
            ${h.grade ? `<div class="hadith-item__meta">${h.grade}</div>` : ''}
          </article>`
        )
        .join('')}
    </div>
  </div>`;
  qs('[data-back]', root).addEventListener('click', () => ctx.navigate(`/riyad/${bi}`));
  return {};
}
