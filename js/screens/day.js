/*
 * screens/day.js — «يومك على المسلم»: إحصاءات اليوم المحفوظة على الجهاز.
 */

import {
  state,
  toArabic,
  dayKey,
  dayStats,
  prayersDone,
  dayProgress,
  FARD_PRAYERS,
  TASBIH_GOAL,
  ADHKAR_GOAL,
} from '../core.js';
import { icon, qs, qsa, toast } from '../ui.js';
import { TOOLS, BRAND } from '../brand.js';

function ringSvg(progress, size = 110, stroke = 7) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(1, Math.max(0, progress)));
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(154,115,39,.16)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#c6a15b" stroke-width="${stroke}"
      stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
  </svg>`;
}

export async function mount(root, params, ctx) {
  const d = dayStats();
  const pct = dayProgress();
  const done = prayersDone();
  const circles = [
    { label: 'الختمة', route: '/khatma', img: 'icon-khatma.jpg' },
    { label: 'كيف', route: '/soon/kayf', icon: 'chart' },
    { label: 'التفسيرات', route: '/soon/tafsir', img: 'icon-hikma.jpg' },
    { label: 'الأدعية', route: '/sec/duas', img: 'icon-duas.jpg' },
  ];
  const circlesHtml = circles
    .map(
      (c) => `<button class="tool" data-route="${c.route}">
        <span class="tool__disc">${c.img ? `<img src="assets/art/${c.img}" alt="">` : BRAND[c.icon]}</span>
        <span class="tool__label">${c.label}</span>
      </button>`
    )
    .join('');
  const toolsHtml = TOOLS.slice(0, 8)
    .map(
      (t) => `<button class="tool" data-route="${t.route}">
        <span class="tool__disc">${t.img ? `<img src="assets/art/${t.img}" alt="">` : BRAND[t.icon]}</span>
        <span class="tool__label">${t.label}</span>
      </button>`
    )
    .join('');

  /* آخر سبعة أيام */
  const week = [];
  for (let i = 6; i >= 0; i -= 1) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    week.push({ key: dayKey(dt), pct: dayProgress(dayKey(dt)), label: toArabic(dt.getDate()) });
  }
  const bars = week
    .map(
      (w) => `<div style="flex:1;display:grid;justify-items:center;gap:4px">
        <div style="height:52px;width:100%;display:flex;align-items:flex-end;border-radius:6px;background:rgba(154,115,39,.1)">
          <i style="display:block;width:100%;height:${Math.max(4, w.pct)}%;border-radius:6px;background:linear-gradient(180deg,#d3ac5b,#9a7327)"></i>
        </div>
        <span style="font-size:9px;color:var(--muted)">${w.label}</span>
      </div>`
    )
    .join('');

  root.innerHTML = `
  <div class="screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">يومك على المسلم</div>
      <span style="width:38px"></span>
    </header>

    <section class="day-card" style="margin-top:8px">
      <div class="day-top">
        <div class="day-ring" style="width:110px;height:110px">
          ${ringSvg(pct / 100)}
          <b style="font-size:19px">${toArabic(pct)}٪</b>
          <span>من هدف اليوم</span>
        </div>
        <div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div class="day-cell"><span>الأذكار</span><b>${toArabic(d.adhkar || 0)} من ${toArabic(ADHKAR_GOAL)}</b></div>
          <div class="day-cell"><span>الصلوات</span><b>${toArabic(done)} من ${toArabic(FARD_PRAYERS.length)}</b></div>
          <div class="day-cell"><span>الصيام</span><b>${d.fast ? 'مسجّل اليوم' : 'لم يُسجل اليوم'}</b></div>
          <div class="day-cell"><span>التسبيح</span><b>${toArabic(d.tasbih || 0)} من ${toArabic(TASBIH_GOAL)}</b></div>
        </div>
      </div>
      <div class="comp__btns">
        <button class="btn btn--sm" data-route="/tasbih">إبدأ الآن</button>
        <button class="btn btn--ghost" data-share>مشاركة إنجاز</button>
      </div>
    </section>

    <div class="hsec"><div class="hsec__title">تقدّمك في الأسبوع</div></div>
    <section class="day-card"><div style="display:flex;gap:6px">${bars}</div></section>

    <div class="hsec"><div class="hsec__title">أدوات إسلامية</div></div>
    <div class="tools">${circlesHtml}</div>

    <div class="hsec"><div class="hsec__title">المزيد من الأدوات</div></div>
    <div class="tools">${toolsHtml}</div>
  </div>`;

  qsa('[data-route]', root).forEach((el) =>
    el.addEventListener('click', () => ctx.navigate(el.dataset.route))
  );
  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/home'));
  qs('[data-share]', root).addEventListener('click', async () => {
    const text = `يومي مع تطبيق المسلم: ${toArabic(pct)}٪ — صلوات ${toArabic(done)}/٥، أذكار ${toArabic(
      d.adhkar || 0
    )}/${toArabic(ADHKAR_GOAL)}، تسبيح ${toArabic(d.tasbih || 0)}.`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast('تم النسخ');
      }
    } catch (e) {
      /* المستخدم أغلق المشاركة */
    }
  });
  return {};
}
