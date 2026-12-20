/*
 * screens/prayer.js — مواقيت الصلاة كاملة: بطاقة الصلاة القادمة، جدول اليوم
 * بتسجيل الصلوات، التنقّل بين الأيام، أوقات النهي، والقبلة.
 */

import {
  state,
  PRAYERS,
  FARD_PRAYERS,
  PRAYER_NAMES,
  formatTime,
  toArabic,
  dayKey,
  dayStats,
  togglePrayer,
  prayersDone,
} from '../core.js';
import { icon, qs, qsa, toast } from '../ui.js';
import { qiblaBearing, distanceToKaaba, bearingLabel } from '../qibla.js';
import { chooseLocation } from './home.js';

function pad(n) {
  return toArabic(String(n).padStart(2, '0'));
}

function ringSvg(progress, size = 96, stroke = 5) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(1, Math.max(0, progress)));
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(244,232,200,.16)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#d3ac5b" stroke-width="${stroke}"
      stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
  </svg>`;
}

function dayLabel(offset) {
  if (offset === 0) return 'اليوم';
  if (offset === -1) return 'أمس';
  if (offset === 1) return 'غدًا';
  return offset > 0 ? `+${toArabic(offset)}` : `−${toArabic(Math.abs(offset))}`;
}

export async function mount(root, params, ctx) {
  let offset = 0;
  const use24 = state.settings.use24;
  const bearing = qiblaBearing(state.location.lat, state.location.lon);
  const distance = distanceToKaaba(state.location.lat, state.location.lon);

  function dateFor(o) {
    const d = new Date();
    d.setDate(d.getDate() + o);
    return d;
  }

  let tickFn = null;

  function render() {
    const now = new Date();
    const s = ctx.schedule(now);
    const viewDate = dateFor(offset);
    const isToday = offset === 0;
    const t = ctx.times(viewDate);
    const key = dayKey(viewDate);
    const stats = dayStats(key);

    const rows = PRAYERS.map((p) => {
      const at = t.times[p];
      const isNext = isToday && s.next.key === p;
      const isNow = isToday && s.current && s.current.key === p && !isNext;
      const canRecord = p !== 'sunrise' && (isToday || viewDate.getTime() < now.getTime());
      const done = stats.prayers[p] === true;
      return `
      <div class="trow ${p === 'sunrise' ? 'trow--sunrise' : ''} ${isNext ? 'trow--next' : ''} ${isNow ? 'trow--now' : ''}">
        <span class="trow__name">${PRAYER_NAMES[p]}${isNow ? '<span class="tag-now">الآن •</span>' : ''}</span>
        <span class="trow__time">${formatTime(at.getHours(), at.getMinutes(), use24)}</span>
        ${
          canRecord
            ? `<button class="trow__rec" data-rec="${p}" data-done="${done}" aria-label="تسجيل ${PRAYER_NAMES[p]}">${icon('check')}</button>
               <span class="trow__cap">${done ? 'تم' : 'تسجيل'}</span>`
            : '<span></span><span class="trow__cap"></span>'
        }
      </div>`;
    }).join('');

    const h = Math.floor(s.remaining / 3600000);
    const m = Math.floor((s.remaining % 3600000) / 60000);
    const sec = Math.floor((s.remaining % 60000) / 1000);

    root.innerHTML = `
    <div class="screen">
      <header class="brand-top">
        <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
        <div class="brand-top__title">مواقيت الصلاة</div>
        <button class="icon-btn" data-location aria-label="الموقع">${icon('location')}</button>
      </header>

      <section class="np">
        <div class="np__ring">
          ${ringSvg(s.progress)}
          <div class="np__inside">
            <div class="np__label">الصلاة القادمة</div>
            <div class="np__name">${PRAYER_NAMES[s.next.key]}</div>
            <div class="np__time">${formatTime(s.next.at.getHours(), s.next.at.getMinutes(), use24)}</div>
          </div>
        </div>
        <div class="np__body">
          <div class="np__cap">متبقٍ على الأذان</div>
          <div class="np__boxes">
            <div class="np__box"><b data-h>${pad(h)}</b><span>ساعة</span></div>
            <i class="np__colon">:</i>
            <div class="np__box"><b data-m>${pad(m)}</b><span>دقيقة</span></div>
            <i class="np__colon">:</i>
            <div class="np__box"><b data-s>${pad(sec)}</b><span>ثانية</span></div>
          </div>
          <div class="np__foot">${icon('location')}${state.location.name} · ${toArabic(prayersDone())} من ${toArabic(FARD_PRAYERS.length)} مسجّلة اليوم</div>
        </div>
      </section>

      <section class="times-card" style="margin-top:14px">
        <div class="times-head">
          <b>مواقيت الصلاة</b>
          <div class="times-nav">
            <button data-day="-1" aria-label="اليوم السابق">${icon('chevron')}</button>
            <span>${dayLabel(offset)}</span>
            <button data-day="1" aria-label="اليوم التالي">${icon('chevronRight')}</button>
          </div>
        </div>
        ${rows}
      </section>

      <div class="note">أوقات النهي: بعد الفجر حتى ارتفاع الشمس، وعند الاستواء، وبعد العصر حتى الغروب.</div>

      <button class="card" data-qibla style="margin-top:14px;display:flex;align-items:center;gap:12px;width:100%;text-align:start">
        <span class="tool__disc" style="width:44px;height:44px"><img src="assets/art/icon-qibla.jpg" alt=""></span>
        <span style="flex:1;min-width:0">
          <span style="display:block;font-size:13.5px;font-weight:600">اتجاه القبلة</span>
          <span style="display:block;font-size:11.5px;color:var(--muted);margin-top:2px">
            ${toArabic(Math.round(bearing))}° · ${bearingLabel(bearing)} · ${toArabic(Math.round(distance))} كم
          </span>
        </span>
        <span style="width:18px;color:var(--muted);display:inline-flex">${icon('chevron')}</span>
      </button>
    </div>`;

    qs('[data-back]', root).addEventListener('click', () => history.length > 1 ? history.back() : ctx.navigate('/home'));
    qs('[data-location]', root).addEventListener('click', () => chooseLocation(ctx));
    qs('[data-qibla]', root).addEventListener('click', () => ctx.navigate('/qibla'));

    qsa('[data-day]', root).forEach((btn) =>
      btn.addEventListener('click', () => {
        offset += Number(btn.dataset.day);
        if (offset < -30) offset = -30;
        if (offset > 30) offset = 30;
        render();
      })
    );

    qsa('[data-rec]', root).forEach((btn) =>
      btn.addEventListener('click', () => {
        const on = togglePrayer(btn.dataset.rec, key);
        btn.dataset.done = String(on);
        btn.nextElementSibling.textContent = on ? 'تم' : 'تسجيل';
        toast(on ? `تم تسجيل ${PRAYER_NAMES[btn.dataset.rec]}` : `أُلغي تسجيل ${PRAYER_NAMES[btn.dataset.rec]}`);
      })
    );

    const hEl = qs('[data-h]', root);
    const mEl = qs('[data-m]', root);
    const sEl = qs('[data-s]', root);
    let nextKey = s.next.key;

    tickFn = function tick(nowDate) {
      const live = ctx.schedule(nowDate);
      const rem = live.remaining;
      if (hEl) hEl.textContent = pad(Math.floor(rem / 3600000));
      if (mEl) mEl.textContent = pad(Math.floor((rem % 3600000) / 60000));
      if (sEl) sEl.textContent = pad(Math.floor((rem % 60000) / 1000));
      if (live.next.key !== nextKey) {
        nextKey = live.next.key;
        render();
      }
    };
  }

  render();
  return {
    tick(nowDate) {
      if (tickFn) tickFn(nowDate);
    },
  };
}
