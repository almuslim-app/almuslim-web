/*
 * screens/khatma.js — الختمة اليومية: خطة على الأجزاء الثلاثين، وتقدّم محفوظ على الجهاز.
 */

import { icon, haptic, toast } from '../ui.js';
import { state, saveState, toArabic, dayKey, hijriText } from '../core.js';
import { loadKhatma } from '../data.js';

const PLANS = [
  { days: 30, per: 1, label: 'جزء كل يوم' },
  { days: 15, per: 2, label: 'جزآن كل يوم' },
  { days: 10, per: 3, label: 'ثلاثة أجزاء كل يوم' },
];

function plan() {
  if (!state.khatma || typeof state.khatma !== 'object') {
    state.khatma = { start: dayKey(), days: 30, done: [] };
  }
  const k = state.khatma;
  if (!Array.isArray(k.done)) k.done = [];
  if (!k.start) k.start = dayKey();
  if (!PLANS.some((p) => p.days === k.days)) k.days = 30;
  return k;
}

function dayIndex(k) {
  const start = new Date(`${k.start}T00:00:00`);
  const today = new Date(`${dayKey()}T00:00:00`);
  const diff = Math.round((today - start) / 86400000);
  return Math.max(0, diff);
}

export async function mount(root, params, ctx) {
  const data = await loadKhatma();
  const juz = data.juz;

  const draw = () => {
    const k = plan();
    const p = PLANS.find((x) => x.days === k.days);
    const di = dayIndex(k);
    const dayNo = (di % p.days) + 1;
    const round = Math.floor(di / p.days);
    const first = ((dayNo - 1) * p.per) + 1;
    const todays = juz.filter((j) => j.juz >= first && j.juz < first + p.per);
    const doneCount = k.done.filter((n) => n >= 1 && n <= 30).length;
    const pct = Math.round((doneCount / 30) * 100);
    const allTodayDone = todays.every((j) => k.done.includes(j.juz));

    root.innerHTML = `
    <div class="screen sec">
      <div class="sec-head">
        <div class="sec-head__row">
          <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
          <div class="sec-head__title">الختمة اليومية</div>
        </div>
        <div class="sec-head__sub">${p.label} · ${toArabic(p.days)} يومًا للختم · ${round > 0 ? `الختمة رقم ${toArabic(round + 1)}` : 'الختمة الأولى'}</div>
      </div>

      <div class="kh-hero">
        <div class="kh-hero__day">اليوم ${toArabic(dayNo)} من ${toArabic(p.days)}</div>
        <div class="kh-hero__juz">${todays.map((j) => `الجزء ${toArabic(j.juz)}`).join(' و ')}</div>
        <div class="kh-hero__range">${todays.map((j) => `من ${j.startName} ${toArabic(j.startAyah)} إلى ${j.endName} ${toArabic(j.endAyah)}`).join(' — ')}</div>
        <div class="kh-hero__bar"><span style="width:${pct}%"></span></div>
        <div class="kh-hero__range" style="margin-top:8px">أتممت ${toArabic(doneCount)} من ${toArabic(30)} جزءًا · ${toArabic(pct)}٪</div>
      </div>

      <button class="btn" data-toggle-today style="width:100%;margin-bottom:14px">
        ${allTodayDone ? 'تم ورد اليوم — اضغط للتراجع' : 'تم ورد اليوم'}
      </button>

      <div class="seg" id="plans">
        ${PLANS.map((x) => `<button data-plan="${x.days}" class="${x.days === k.days ? 'on' : ''}">${x.label}</button>`).join('')}
      </div>

      <div class="more-title">الأجزاء الثلاثون</div>
      ${juz
        .map(
          (j) => `
        <button class="juz-row${k.done.includes(j.juz) ? ' juz-row--done' : ''}" data-juz="${j.juz}">
          <span class="juz-row__no">${k.done.includes(j.juz) ? '✓' : toArabic(j.juz)}</span>
          <span class="juz-row__name">${j.startName} ${toArabic(j.startAyah)} — ${j.endName} ${toArabic(j.endAyah)}</span>
          <span class="juz-row__meta">${toArabic(j.ayahs)} آية</span>
        </button>`
        )
        .join('')}

      <button class="chip" data-reset style="margin-top:6px">بدء ختمة جديدة</button>
      <div class="note">الخطة محفوظة على جهازك وحده، وتُحسب الأيام من تاريخ بدء الختمة. الأجزاء الثلاثون مقسّمة على المصحف كاملًا (${toArabic(data.total)} آية).</div>
    </div>`;

    const bind = (sel, fn) => root.querySelectorAll(sel).forEach((el) => el.addEventListener('click', fn));
    root.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('/more'));
    root.querySelector('[data-toggle-today]').addEventListener('click', () => {
      todays.forEach((j) => {
        const i = k.done.indexOf(j.juz);
        if (allTodayDone) {
          if (i >= 0) k.done.splice(i, 1);
        } else if (i < 0) k.done.push(j.juz);
      });
      saveState();
      haptic(12);
      toast(allTodayDone ? 'تم التراجع عن ورد اليوم' : 'بارك الله فيك، تم ورد اليوم');
      draw();
    });
    bind('[data-juz]', (e) => {
      const n = Number(e.currentTarget.dataset.juz);
      const i = k.done.indexOf(n);
      if (i >= 0) k.done.splice(i, 1);
      else k.done.push(n);
      saveState();
      haptic();
      draw();
    });
    bind('[data-plan]', (e) => {
      k.days = Number(e.currentTarget.dataset.plan);
      k.start = dayKey();
      saveState();
      haptic();
      draw();
    });
    root.querySelector('[data-reset]').addEventListener('click', () => {
      state.khatma = { start: dayKey(), days: k.days, done: [] };
      saveState();
      toast('بدأت ختمة جديدة');
      draw();
    });
  };

  draw();
  return {};
}
