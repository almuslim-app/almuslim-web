/*
 * screens/home.js — الرئيسية: اللوجو، التاريخ الهجري، بطاقة الصلاة القادمة بالعدّاد،
 * رفيق اليوم، يومك على المسلم، أدوات إسلامية، سكينة، آية اليوم، وحديث اليوم.
 */

import {
  state,
  PRAYERS,
  FARD_PRAYERS,
  PRAYER_NAMES,
  formatTime,
  hijriText,
  gregorianText,
  toArabic,
  dayStats,
  prayersDone,
  dayProgress,
  TASBIH_GOAL,
  ADHKAR_GOAL,
  CITIES,
  setLocation,
  currentPosition,
  nearestCity,
} from '../core.js';
import { icon, qs, qsa, toast, openSheet, haptic } from '../ui.js';
import { LOGO, TOOLS, BRAND } from '../brand.js';
import { ayahOfDay, hadithOfDay } from '../daily.js';
import { VERSION, fetchCurrentVersion } from './about.js';

function pad(n) {
  return toArabic(String(n).padStart(2, '0'));
}

function parts(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    h: Math.floor(total / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

function ringSvg(progress, size = 104, stroke = 5) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(1, Math.max(0, progress)));
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(244,232,200,.16)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#d3ac5b" stroke-width="${stroke}"
      stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
  </svg>`;
}

export async function mount(root, params, ctx) {
  const now = new Date();
  const s = ctx.schedule(now);
  const use24 = state.settings.use24;
  const d = dayStats();
  const pct = dayProgress();
  const done = prayersDone();
  const adhkarCount = d.adhkar || 0;
  const tasbihCount = d.tasbih || 0;
  const ayah = await ayahOfDay(now);
  const hadith = hadithOfDay(now);
  const h = parts(s.remaining);

  const tools = TOOLS.map(
    (t) => `
    <button class="tool" data-route="${t.route}">
      <span class="tool__disc">${t.img ? `<img src="assets/art/${t.img}" alt="">` : BRAND[t.icon] || ''}</span>
      <span class="tool__label">${t.label}</span>
    </button>`
  ).join('');

  const khatmaPct = Math.min(100, Math.round(((d.khatma || 0) / 6236) * 100));

  root.innerHTML = `
  <div class="screen">
    <div class="home">
      <header class="home-top">
        <div class="home-top__bar">
          <button class="home-top__menu" data-menu aria-label="القائمة">${icon('menu')}<span>القائمة</span></button>
          <button class="home-top__loc" data-location>${icon('location')}<span>${state.location.name}</span></button>
        </div>
        <img class="home-top__logo" src="${LOGO}" alt="المسلم">
        <div class="home-top__tag">مواقيت • قرآن • أذكار • قبلة</div>
      </header>

      <div class="home-date">
        <div class="home-date__hijri">${hijriText(now, state.settings.hijriOffset)}هـ</div>
        <div class="home-date__greg">${gregorianText(now)}</div>
      </div>

      <section class="np" data-prayer-card>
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
            <div class="np__box"><b data-h>${pad(h.h)}</b><span>ساعة</span></div>
            <i class="np__colon">:</i>
            <div class="np__box"><b data-m>${pad(h.m)}</b><span>دقيقة</span></div>
            <i class="np__colon">:</i>
            <div class="np__box"><b data-s>${pad(h.s)}</b><span>ثانية</span></div>
          </div>
          <div class="np__foot">${icon('bell')}${PRAYER_NAMES[s.next.key]} ${formatTime(
    s.next.at.getHours(),
    s.next.at.getMinutes(),
    use24
  )}${s.next.tomorrow ? ' · غدًا' : ''}</div>
        </div>
      </section>

      <div class="hsec">
        <div class="hsec__title">رفيق اليوم الذكي</div>
        <button class="hsec__link" data-route="/companion">تفاصيل</button>
      </div>
      <section class="comp">
        <div class="comp__row">
          <div style="flex:1;min-width:0">
            <b>ورد اليوم: صفحات من القرآن الكريم</b>
            <small>${khatmaPct}٪ من وردك اليوم</small>
            <div class="bar"><i style="width:${khatmaPct}%"></i></div>
          </div>
        </div>
        <div class="comp__btns">
          <button class="btn btn--sm" data-route="/adhkar">أذكار ووقتك: أذكار النوم</button>
          <button class="btn btn--ghost" data-route="/quran">ورد القرآن</button>
        </div>
        <div class="comp__row">
          <div style="flex:1;min-width:0">
            <b>خطوتك التالية: التسبيح اليومي</b>
            <small>${toArabic(tasbihCount)} من ${toArabic(TASBIH_GOAL)}</small>
            <div class="bar"><i style="width:${Math.min(100, (tasbihCount / TASBIH_GOAL) * 100)}%"></i></div>
          </div>
        </div>
        <div class="comp__btns">
          <button class="btn btn--sm" data-route="/tasbih">إبدأ خطوتك</button>
          <button class="btn btn--ghost" data-route="/day">البحث المؤكد</button>
        </div>
      </section>

      <div class="hsec">
        <div class="hsec__title">يومك على المسلم</div>
        <button class="hsec__link" data-route="/day">إحصائيات</button>
      </div>
      <section class="day-card">
        <div class="day-top">
          <div class="day-ring">
            ${ringSvg(pct / 100, 92, 6)}
            <b>${toArabic(pct)}٪</b>
            <span>من هدف اليوم</span>
          </div>
          <div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="day-cell"><span>الأذكار</span><b>${toArabic(adhkarCount)} من ${toArabic(ADHKAR_GOAL)}</b></div>
            <div class="day-cell"><span>الصلوات</span><b>${toArabic(done)} من ${toArabic(FARD_PRAYERS.length)}</b></div>
            <div class="day-cell"><span>الصيام</span><b>${d.fast ? 'مسجّل اليوم' : 'لم يُسجل اليوم'}</b></div>
            <div class="day-cell"><span>التسبيح</span><b>${toArabic(tasbihCount)} من ${toArabic(TASBIH_GOAL)}</b></div>
          </div>
        </div>
        <div class="comp__btns">
          <button class="btn btn--sm" data-route="/day">إبدأ الآن</button>
          <button class="btn btn--ghost" data-share>مشاركة إنجاز</button>
        </div>
      </section>

      <div class="hsec"><div class="hsec__title">أدوات إسلامية</div></div>
      <div class="tools">${tools}</div>

      <div class="hsec"><div class="hsec__title">سكينة</div></div>
      <section class="sakina">
        <div class="sakina__title">سكينة — تنفّس مع الذكر</div>
        <div class="sakina__sub">خذ نفسًا عميقًا مع الذكر: شهيق (سبحان الله) ثم زفير (الحمد لله).</div>
        <div class="sakina__breath" data-breath>ابدأ</div>
        <div class="sakina__count">الأنفاس المكتملة: <b data-breaths>${toArabic(d.breaths || 0)}</b></div>
        <div class="sakina__btns">
          <button class="btn btn--sm" data-breathe-start>إبدأ التنفس</button>
          <button class="btn btn--ghost" data-breathe-reset>إعادة</button>
        </div>
      </section>

      <div class="hsec"><div class="hsec__title">آية اليوم</div></div>
      <section class="ayah-card">
        <div class="ayah-card__text">${ayah ? ayah.text : 'تعذّر تحميل الآية.'}</div>
        <div class="ayah-card__ref">${ayah ? `سورة ${ayah.surahName} — الآية ${toArabic(ayah.ayah)}` : ''}</div>
        <div class="ayah-card__acts">
          <button data-copy="${ayah ? 'ayah' : ''}">${icon('copy')}نسخ</button>
          <button data-share="${ayah ? 'ayah' : ''}">${icon('share')}مشاركة</button>
        </div>
      </section>

      <div class="hsec"><div class="hsec__title">حديث اليوم</div></div>
      <section class="hadith-card">
        <div class="hadith-card__text">${hadith.text}</div>
        <div class="hadith-card__ref">${hadith.ref}</div>
        <div class="ayah-card__acts hadith-card__acts">
          <button data-copy="hadith">${icon('copy')}نسخ</button>
          <button data-share="hadith">${icon('share')}مشاركة</button>
        </div>
      </section>

      <div class="hsec"><div class="hsec__title">المزيد</div></div>
      <button class="bigcard bg-mosque" data-route="/radio" style="margin-top:0">
        <span class="bigcard__ic">${BRAND.radio}</span>
        <span>
          <span class="bigcard__t">إذاعة القرآن الكريم</span>
          <span class="bigcard__s">بث مباشر من محطات القرآن الكريم</span>
        </span>
        <span class="bigcard__go">${icon('chevron')}</span>
      </button>
      <button class="bigcard about-home-card" data-route="/about" aria-label="عن التطبيق، الإصدار ${VERSION}">
        <span class="about-home-card__logo"><img src="assets/art/logo-wide.png" alt=""></span>
        <span class="about-home-card__name">المسلم</span>
        <span class="about-home-card__sub">AL MUSLIM • ABO FARES</span>
        <span class="about-home-card__footer">
          <span class="about-home-card__version">الإصدار <b data-home-version>v${VERSION}</b></span>
          <span class="about-home-card__cta">عن التطبيق ${icon('chevron')}</span>
        </span>
      </button>
    </div>
  </div>`;

  const homeVersionLabel = root.querySelector('[data-home-version]');
  const homeVersionCard = root.querySelector('.about-home-card');
  fetchCurrentVersion().then((version) => {
    if (!homeVersionLabel?.isConnected) return;
    homeVersionLabel.textContent = `v${version}`;
    homeVersionCard?.setAttribute('aria-label', `عن التطبيق، الإصدار ${version}`);
  });

  /* --- الأحداث --- */
  const go = (path) => () => ctx.navigate(path);
  qs('[data-menu]', root).addEventListener('click', go('/sections'));
  qs('[data-location]', root).addEventListener('click', () => chooseLocation(ctx));
  qs('[data-prayer-card]', root).addEventListener('click', go('/prayer'));
  qsa('[data-route]', root).forEach((el) => el.addEventListener('click', go(el.dataset.route)));

  const shareText = `يومي مع تطبيق المسلم: ${toArabic(pct)}٪ — صلوات ${toArabic(done)}/٥، أذكار ${toArabic(
    adhkarCount
  )}/${toArabic(ADHKAR_GOAL)}، تسبيح ${toArabic(tasbihCount)}.`;
  async function share(text) {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast('تم النسخ');
      }
    } catch (e) {
      /* المستخدم أغلق المشاركة */
    }
  }

  qsa('[data-share]', root).forEach((el) =>
    el.addEventListener('click', () => {
      const kind = el.dataset.share;
      if (kind === 'ayah' && ayah) share(`${ayah.text}\n\nسورة ${ayah.surahName} — الآية ${toArabic(ayah.ayah)}`);
      else if (kind === 'hadith') share(`${hadith.text}\n\n${hadith.ref}`);
      else share(shareText);
    })
  );

  qsa('[data-copy]', root).forEach((el) =>
    el.addEventListener('click', async () => {
      const kind = el.dataset.copy;
      const text =
        kind === 'ayah' && ayah
          ? `${ayah.text}\n\nسورة ${ayah.surahName} — الآية ${toArabic(ayah.ayah)}`
          : `${hadith.text}\n\n${hadith.ref}`;
      try {
        await navigator.clipboard.writeText(text);
        toast('تم النسخ');
      } catch (e) {
        toast('تعذّر النسخ');
      }
    })
  );

  /* --- التنفّس --- */
  let breathTimer = null;
  let phase = 'in';
  let breaths = d.breaths || 0;
  const breathEl = qs('[data-breath]', root);
  const breathsEl = qs('[data-breaths]', root);

  function stopBreath() {
    if (breathTimer) clearInterval(breathTimer);
    breathTimer = null;
    if (breathEl) {
      breathEl.dataset.phase = '';
      breathEl.textContent = 'ابدأ';
    }
  }

  function stepBreath() {
    if (!breathEl) return;
    if (phase === 'in') {
      breathEl.dataset.phase = 'in';
      breathEl.textContent = 'شهيق · سبحان الله';
      phase = 'out';
    } else {
      breathEl.dataset.phase = 'out';
      breathEl.textContent = 'زفير · الحمد لله';
      phase = 'in';
      breaths += 1;
      d.breaths = breaths;
      if (breathsEl) breathsEl.textContent = toArabic(breaths);
      ctx.save();
    }
  }

  const startBtn = qs('[data-breathe-start]', root);
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      haptic(10);
      if (breathTimer) {
        stopBreath();
        return;
      }
      stepBreath();
      breathTimer = setInterval(stepBreath, 4000);
    });
  }
  const resetBtn = qs('[data-breathe-reset]', root);
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      stopBreath();
      phase = 'in';
      breaths = 0;
      d.breaths = 0;
      if (breathsEl) breathsEl.textContent = toArabic(0);
      ctx.save();
    });
  }

  /* --- العدّاد الحيّ --- */
  const hEl = qs('[data-h]', root);
  const mEl = qs('[data-m]', root);
  const sEl = qs('[data-s]', root);
  let nextKey = s.next.key;

  function tick(nowDate) {
    const live = ctx.schedule(nowDate);
    const p = parts(live.remaining);
    if (hEl) hEl.textContent = pad(p.h);
    if (mEl) mEl.textContent = pad(p.m);
    if (sEl) sEl.textContent = pad(p.s);
    if (live.next.key !== nextKey) {
      nextKey = live.next.key;
      ctx.reload();
    }
  }

  return {
    tick,
    destroy: stopBreath,
  };
}

/* اختيار المدينة — تستخدمه شاشة الصلاة والإعدادات أيضًا */
export function chooseLocation(ctx) {
  const options = [
    { label: 'موقعي الحالي', hint: 'باستخدام GPS الجهاز', value: 'gps' },
    ...CITIES.map((city) => ({
      label: city.name,
      hint: `${city.lat.toFixed(2)}، ${city.lon.toFixed(2)}`,
      value: city.name,
    })),
  ];
  openSheet({
    title: 'اختيار المدينة',
    note: 'تُحسب المواقيت من إحداثيات المكان. يمكنك أيضًا استخدام موقعك الحالي.',
    options: options.map((o) => ({
      label: o.label,
      hint: o.hint,
      selected:
        (o.value === 'gps' && state.location.source === 'gps') ||
        (o.value === state.location.name && state.location.source !== 'gps'),
    })),
    onSelect: (opt, index) => {
      const choice = options[index];
      if (choice.value === 'gps') {
        locate(ctx);
        return;
      }
      const city = CITIES.find((c) => c.name === choice.value);
      if (!city) return;
      setLocation({ name: city.name, lat: city.lat, lon: city.lon, source: 'city' });
      toast(`تم اختيار ${city.name}`);
      ctx.reload();
    },
  });
}

export async function locate(ctx) {
  try {
    const pos = await currentPosition();
    const { latitude, longitude } = pos.coords;
    const near = nearestCity(latitude, longitude);
    const name = near.km < 25 ? near.city.name : `${latitude.toFixed(2)}، ${longitude.toFixed(2)}`;
    setLocation({ name, lat: latitude, lon: longitude, source: 'gps' });
    haptic(10);
    toast(`تم تحديد الموقع: ${name}`);
    ctx.reload();
  } catch (err) {
    toast('تعذّر الوصول إلى الموقع — اختر مدينتك يدويًا');
    chooseLocation(ctx);
  }
}
