/*
 * screens/section.js — أقسام المحتوى: الفقه، الرقية والأسماء، الحكمة، القصص، أدعية اليوم.
 * كل النصوص من data/sections.json، وهي نصوص المصحف نفسها (تنزيل عثماني) مع بيان مكتوب.
 */

import { icon, haptic } from '../ui.js';
import { toArabic, state } from '../core.js';
import { loadSections } from '../data.js';

const HEADS = {
  fiqh: { title: 'الفقه والأحكام', sub: 'آيات الأحكام مع بيان موجز لكل حكم' },
  ruqya: { title: 'الرقية والأسماء', sub: 'آيات الرقية، وأسماء الله الحسنى الواردة في المصحف' },
  hikma: { title: 'الحكمة', sub: 'آيات مختارة في أبواب القلب والعمل' },
  stories: { title: 'القصص', sub: 'قصص الأنبياء كما وردت في القرآن الكريم' },
  duas: { title: 'أدعية اليوم', sub: 'أدعية جامعة من القرآن الكريم' },
};

const vcard = (v) => `
  <div class="vcard">
    <div class="vcard__text">${v.text}</div>
    <span class="vcard__ref">${v.ref}</span>
  </div>`;

const head = (kind, extra = '') => {
  const h = HEADS[kind] || { title: 'قسم', sub: '' };
  return `
  <div class="sec-head">
    <div class="sec-head__row">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="sec-head__title">${h.title}</div>
    </div>
    <div class="sec-head__sub">${h.sub}</div>
    ${extra}
  </div>`;
};

export async function mount(root, params, ctx) {
  const kind = params.kind || 'fiqh';
  const data = await loadSections();
  const back = () => ctx.navigate('/more');
  let body = null;

  const shell = (inner) => {
    root.innerHTML = `<div class="screen sec">${head(kind)}<div id="sec-body">${inner}</div></div>`;
    const b = root.querySelector('[data-back]');
    if (b) b.addEventListener('click', back);
    body = root.querySelector('#sec-body');
  };

  /* ---------------- الفقه ---------------- */
  if (kind === 'fiqh') {
    const cats = data.fiqh.cats;
    let active = 0;
    const draw = () => {
      shell(`
        <div class="chips">${cats
          .map((c, i) => `<button class="chip${i === active ? ' chip--on' : ''}" data-cat="${i}">${c.cat}</button>`)
          .join('')}</div>
        ${cats[active].items
          .map(
            (it) => `
          <div class="entry">
            <div class="entry__title">${it.title}</div>
            <div class="entry__bayan">${it.bayan}</div>
            ${it.verses.map(vcard).join('')}
          </div>`
          )
          .join('')}
        <div class="note">البيان المختصر للتوضيح، وأصل الحكم في الآية نفسها. وللفتوى في المسألة الخاصة يُسأل أهل العلم.</div>`);
      body.querySelectorAll('[data-cat]').forEach((el) =>
        el.addEventListener('click', () => {
          active = Number(el.dataset.cat);
          haptic();
          draw();
        })
      );
    };
    draw();
    return {};
  }

  /* ---------------- الرقية والأسماء ---------------- */
  if (kind === 'ruqya') {
    let tab = 'ruqya';
    const draw = () => {
      shell(`
        <div class="seg">
          <button data-tab="ruqya" class="${tab === 'ruqya' ? 'on' : ''}">الرقية الشرعية</button>
          <button data-tab="names" class="${tab === 'names' ? 'on' : ''}">أسماء الله الحسنى</button>
        </div>
        ${
          tab === 'ruqya'
            ? `<div class="note">${data.ruqya.note}</div>${data.ruqya.verses.map(vcard).join('')}`
            : `<div class="note">${data.names.note}</div>
               <div class="names-grid">${data.names.list.map((n) => `<div class="name-chip">${n.name}</div>`).join('')}</div>`
        }`);
      body.querySelectorAll('[data-tab]').forEach((el) =>
        el.addEventListener('click', () => {
          tab = el.dataset.tab;
          haptic();
          draw();
        })
      );
    };
    draw();
    return {};
  }

  /* ---------------- الحكمة ---------------- */
  if (kind === 'hikma') {
    const themes = data.hikma.themes;
    let active = 0;
    const draw = () => {
      shell(`
        <div class="chips">${themes
          .map((t, i) => `<button class="chip${i === active ? ' chip--on' : ''}" data-theme="${i}">${t.theme}</button>`)
          .join('')}</div>
        ${themes[active].verses.map(vcard).join('')}`);
      body.querySelectorAll('[data-theme]').forEach((el) =>
        el.addEventListener('click', () => {
          active = Number(el.dataset.theme);
          haptic();
          draw();
        })
      );
    };
    draw();
    return {};
  }

  /* ---------------- القصص ---------------- */
  if (kind === 'stories') {
    const items = data.stories.items;
    const list = () => {
      shell(
        items
          .map(
            (s) => `
        <button class="story" data-story="${s.id}">
          <span class="story__badge">${toArabic(items.indexOf(s) + 1)}</span>
          <span style="flex:1;min-width:0">
            <span class="story__title">${s.title}</span>
            <span class="story__sum">${s.summary}</span>
          </span>
          ${icon('chevron')}
        </button>`
          )
          .join('') +
          '<div class="note">العرض مختصر من الآيات المذكورة تحت كل قصة، والقصة كاملة في المصحف.</div>'
      );
      body.querySelectorAll('[data-story]').forEach((el) =>
        el.addEventListener('click', () => detail(el.dataset.story))
      );
    };
    const detail = (id) => {
      const s = items.find((x) => x.id === id);
      if (!s) return list();
      shell(`
        <button class="chip" data-list style="margin-bottom:10px">كل القصص</button>
        <div class="entry">
          <div class="entry__title">${s.title}</div>
          <div class="entry__bayan">${s.summary}</div>
        </div>
        ${s.verses.map(vcard).join('')}`);
      body.querySelector('[data-list]').addEventListener('click', list);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    list();
    return {};
  }

  /* ---------------- أدعية اليوم ---------------- */
  const duas = data.duas.items;
  const dayNumber = Math.floor(
    Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86400000
  );
  const pick = duas[((dayNumber % duas.length) + duas.length) % duas.length];
  shell(`
    <div class="entry">
      <div class="entry__title">دعاء اليوم</div>
      <div class="entry__bayan">يتغير كل يوم، ويعود إلى أوله بعد تمام الدورة.</div>
      ${vcard(pick)}
    </div>
    <div class="more-title">أدعية جامعة</div>
    ${duas.map(vcard).join('')}`);
  return {};
}
