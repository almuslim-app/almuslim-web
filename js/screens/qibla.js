/*
 * screens/qibla.js — بوصلة القبلة.
 */

import { state, toArabic } from '../core.js';
import { icon, qs, toast } from '../ui.js';
import { qiblaBearing, distanceToKaaba, bearingLabel } from '../qibla.js';

export async function mount(root, params, ctx) {
  const bearing = qiblaBearing(state.location.lat, state.location.lon);
  const distance = distanceToKaaba(state.location.lat, state.location.lon);

  const ticks = buildTicks();

  root.innerHTML = `
  <div class="screen">
    <header class="topbar">
      <div style="display:flex;align-items:center;gap:6px">
        <button class="icon-btn" data-back aria-label="رجوع" style="transform:scaleX(-1)">${icon('chevron')}</button>
        <div class="topbar__title" style="font-size:19px">القبلة</div>
      </div>
      <div class="topbar__actions">
        <button class="icon-btn" data-loc aria-label="الموقع">${icon('location')}</button>
      </div>
    </header>

    <section class="card qibla">
      <div class="compass" data-compass>
        <div class="compass__dial"></div>
        <svg class="compass__ticks" viewBox="0 0 200 200" aria-hidden="true">${ticks}</svg>
        <div class="compass__rose" data-rose>
          <span class="compass__cardinal compass__cardinal--n">شمال</span>
          <span class="compass__cardinal compass__cardinal--e">شرق</span>
          <span class="compass__cardinal compass__cardinal--s">جنوب</span>
          <span class="compass__cardinal compass__cardinal--w">غرب</span>
        </div>
        <div class="compass__needle" data-needle>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M50 6 57 44 50 52 43 44Z" fill="var(--gold-2)"/>
            <path d="M50 94 57 56 50 48 43 56Z" fill="var(--line-strong)"/>
            <circle cx="50" cy="50" r="4" fill="var(--green)"/>
          </svg>
        </div>
      </div>

      <div style="text-align:center">
        <div class="qibla__deg">القبلة على ${toArabic(Math.round(bearing))}° · ${bearingLabel(bearing)}</div>
        <p class="qibla__note" data-note>
          ${state.location.name} · ${toArabic(Math.round(distance))} كم إلى مكة المكرمة
        </p>
      </div>

      <button class="btn btn--ghost btn--wide" data-enable>تشغيل البوصلة</button>
    </section>

    <p class="quiet">ضع الهاتف أفقيًا بعيدًا عن المعادن.<br>إذا كانت القراءة غير ثابتة، حرّك الهاتف على شكل رقم ٨ للمعايرة.</p>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/prayer'));
  qs('[data-loc]', root).addEventListener('click', () => ctx.navigate('/settings'));

  const needle = qs('[data-needle]', root);
  const rose = qs('[data-rose]', root);
  const note = qs('[data-note]', root);
  const enable = qs('[data-enable]', root);

  let heading = null;
  let listening = false;

  function apply() {
    if (heading == null) {
      needle.style.transform = `rotate(${bearing}deg)`;
      return;
    }
    needle.style.transform = `rotate(${bearing - heading}deg)`;
    rose.style.transform = `rotate(${-heading}deg)`;
  }

  apply();

  function onOrientation(event) {
    let value = null;
    if (typeof event.webkitCompassHeading === 'number') {
      value = event.webkitCompassHeading;
    } else if (event.absolute && typeof event.alpha === 'number') {
      value = 360 - event.alpha;
    } else if (typeof event.alpha === 'number') {
      value = 360 - event.alpha;
    }
    if (value == null || Number.isNaN(value)) return;
    heading = (value + 360) % 360;
    note.textContent = `اتجاه هاتفك ${toArabic(Math.round(heading))}° · ${state.location.name} · ${toArabic(
      Math.round(distance)
    )} كم إلى مكة`;
    enable.hidden = true;
    apply();
  }

  async function start() {
    if (listening) return;
    const DOE = window.DeviceOrientationEvent;
    if (!DOE) {
      toast('هذا الجهاز لا يوفّر حساس البوصلة');
      return;
    }
    try {
      if (typeof DOE.requestPermission === 'function') {
        const permission = await DOE.requestPermission();
        if (permission !== 'granted') {
          toast('لم يُسمح باستخدام البوصلة');
          return;
        }
      }
      window.addEventListener('deviceorientationabsolute', onOrientation, true);
      window.addEventListener('deviceorientation', onOrientation, true);
      listening = true;
      setTimeout(() => {
        if (heading == null) {
          toast('لا توجد قراءة من الحساس — استخدم الزاوية الرقمية');
        }
      }, 1800);
    } catch (e) {
      toast('تعذّر تشغيل البوصلة');
    }
  }

  enable.addEventListener('click', start);

  return {
    destroy() {
      window.removeEventListener('deviceorientationabsolute', onOrientation, true);
      window.removeEventListener('deviceorientation', onOrientation, true);
    },
  };
}

function buildTicks() {
  let out = '';
  for (let deg = 0; deg < 360; deg += 5) {
    const major = deg % 45 === 0;
    const mid = deg % 15 === 0;
    const length = major ? 12 : mid ? 8 : 4;
    const radius = 92;
    const angle = (deg * Math.PI) / 180;
    const x1 = 100 + Math.sin(angle) * radius;
    const y1 = 100 - Math.cos(angle) * radius;
    const x2 = 100 + Math.sin(angle) * (radius - length);
    const y2 = 100 - Math.cos(angle) * (radius - length);
    out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(
      1
    )}" stroke="var(--line-strong)" stroke-width="${major ? 1.6 : 1}"/>`;
  }
  return out;
}
