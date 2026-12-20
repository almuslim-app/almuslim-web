/*
 * screens/hijri.js — التقويم الهجري: شهر كامل بالهجري والميلادي، والمناسبات، مع تنبيه أن
 * بداية الشهر تعتمد على رؤية الهلال ويمكن ضبط الإزاحة من الإعدادات.
 */

import { icon, haptic } from '../ui.js';
import { state, toArabic, HIJRI_MONTHS, hijriNumeric, hijriToGregorian } from '../core.js';

const DOW = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];

const KEY_DATES = [
  { m: 1, d: 1, label: 'رأس السنة الهجرية' },
  { m: 1, d: 10, label: 'يوم عاشوراء' },
  { m: 9, d: 1, label: 'أول رمضان' },
  { m: 10, d: 1, label: 'عيد الفطر' },
  { m: 12, d: 9, label: 'يوم عرفة' },
  { m: 12, d: 10, label: 'عيد الأضحى' },
];

const fmt = (date) =>
  new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);

const short = (date) =>
  new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);

export async function mount(root, params, ctx) {
  const offset = state.settings.hijriOffset || 0;
  const today = new Date();
  const t = hijriNumeric(today, offset);
  let vy = t.y;
  let vm = t.m;

  const draw = () => {
    const first = hijriToGregorian(vy, vm, 1, offset);
    const cells = [];
    const lead = (first.getDay() + 1) % 7;
    for (let i = 0; i < lead; i += 1) cells.push(null);
    const cursor = new Date(first.getTime());
    let guard = 0;
    while (guard < 40) {
      const h = hijriNumeric(cursor, offset);
      if (h.y !== vy || h.m !== vm) break;
      cells.push({ h: h.d, g: new Date(cursor.getTime()) });
      cursor.setDate(cursor.getDate() + 1);
      guard += 1;
    }

    const isToday = (c) =>
      c && c.g.getFullYear() === today.getFullYear() && c.g.getMonth() === today.getMonth() && c.g.getDate() === today.getDate();

    const keys = KEY_DATES.map((k) => ({ ...k, date: hijriToGregorian(vy, k.m, k.d, offset) })).sort((a, b) => a.date - b.date);

    root.innerHTML = `
    <div class="screen sec">
      <div class="sec-head">
        <div class="sec-head__row">
          <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
          <div class="sec-head__title">التقويم الهجري</div>
        </div>
        <div class="sec-head__sub">اليوم ${toArabic(t.d)} ${HIJRI_MONTHS[t.m - 1]} ${toArabic(t.y)} هـ · ${fmt(today)}</div>
      </div>

      <div class="cal-head">
        <button class="icon-btn" data-next aria-label="الشهر التالي">${icon('chevron')}</button>
        <div class="cal-head__title">${HIJRI_MONTHS[vm - 1]} ${toArabic(vy)} هـ</div>
        <button class="icon-btn" data-prev aria-label="الشهر السابق" style="transform:rotate(180deg)">${icon('chevron')}</button>
      </div>

      <div class="cal-grid">
        ${DOW.map((d) => `<div class="cal-dow">${d}</div>`).join('')}
        ${cells
          .map((c) =>
            c
              ? `<div class="cal-cell${isToday(c) ? ' cal-cell--today' : ''}">${toArabic(c.h)}<small>${toArabic(c.g.getDate())}</small></div>`
              : '<div class="cal-cell cal-cell--mute"></div>'
          )
          .join('')}
      </div>

      <div class="more-title">مناسبات ${toArabic(vy)} هـ</div>
      ${keys
        .map(
          (k) => `
        <div class="key-date">
          <span class="key-date__label">${k.label}</span>
          <span class="key-date__date">${toArabic(k.d)} ${HIJRI_MONTHS[k.m - 1]} · ${short(k.date)}</span>
        </div>`
        )
        .join('')}

      <div class="note">التواريخ محسوبة بتقويم أم القرى داخل جهازك. بداية الشهر الفعلية تعتمد على رؤية الهلال، فإن اختلفت عندك فاضبط الإزاحة من الإعدادات (+/− يوم).</div>
    </div>`;

    root.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('/more'));
    root.querySelector('[data-prev]').addEventListener('click', () => {
      vm -= 1;
      if (vm < 1) { vm = 12; vy -= 1; }
      haptic();
      draw();
    });
    root.querySelector('[data-next]').addEventListener('click', () => {
      vm += 1;
      if (vm > 12) { vm = 1; vy += 1; }
      haptic();
      draw();
    });
  };

  draw();
  return {};
}
