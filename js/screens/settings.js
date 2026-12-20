/*
 * screens/settings.js — الإعدادات: الموقع، طريقة الحساب، التعديلات، العرض، الأذان.
 */

import {
  state,
  PRAYERS,
  PRAYER_NAMES,
  CITIES,
  toArabic,
  saveState,
  hijriText,
  applyTheme,
  setLocation,
} from '../core.js';
import { METHODS } from '../prayer.js';
import { icon, qs, qsa, toast, openSheet, haptic } from '../ui.js';
import { chooseLocation, locate } from './home.js';

export async function mount(root, params, ctx) {
  const method = METHODS[state.settings.method] || METHODS.egyptian;
  const s = state.settings;

  root.innerHTML = `
  <div class="screen">
    <header class="topbar">
      <div style="display:flex;align-items:center;gap:6px">
        <button class="icon-btn" data-back aria-label="رجوع" style="transform:scaleX(-1)">${icon('chevron')}</button>
        <div class="topbar__title" style="font-size:19px">الإعدادات</div>
      </div>
    </header>

    <div class="stack">
      <div class="section-title"><h2>الموقع</h2></div>
      <div class="card card--flat" style="padding:2px 18px">
        <button class="row" data-city>
          <span>
            <span class="row__label">المدينة</span>
            <span class="row__hint">${s.method === 'egyptian' ? 'تُحسب المواقيت لهذه الإحداثيات' : 'الإحداثيات المستخدمة'}</span>
          </span>
          <span class="row__value">${state.location.name}${icon('chevron')}</span>
        </button>
        <button class="row" data-gps>
          <span>
            <span class="row__label">استخدام موقعي الحالي</span>
            <span class="row__hint" dir="ltr" style="text-align:right">${state.location.lat.toFixed(3)}, ${state.location.lon.toFixed(3)}</span>
          </span>
          <span class="row__value">${state.location.source === 'gps' ? 'مُفعّل' : 'GPS'}${icon('location')}</span>
        </button>
      </div>

      <div class="section-title"><h2>الحساب</h2></div>
      <div class="card card--flat" style="padding:2px 18px">
        <button class="row" data-method>
          <span>
            <span class="row__label">طريقة الحساب</span>
            <span class="row__hint">${method.name}</span>
          </span>
          <span class="row__value">${method.short}${icon('chevron')}</span>
        </button>
        <button class="row" data-madhab>
          <span>
            <span class="row__label">مذهب العصر</span>
            <span class="row__hint">${s.madhab === 'hanafi' ? 'الحنفي (المثلان)' : 'الجمهور (المثل)'}</span>
          </span>
          <span class="row__value">${s.madhab === 'hanafi' ? 'حنفي' : 'شافعي'}${icon('chevron')}</span>
        </button>
      </div>

      <div class="section-title">
        <h2>تعديل المواقيت</h2>
        <button class="link" data-reset-adjust>إعادة الضبط</button>
      </div>
      <div class="card" data-adjust>
        ${PRAYERS.map(
          (key) => `
          <div class="row" style="padding:10px 2px">
            <span class="row__label">${PRAYER_NAMES[key]}</span>
            <span class="stepper">
              <button data-minus="${key}" aria-label="إنقاص">−</button>
              <span class="stepper__value" data-value="${key}">${signed(s.adjust[key] || 0)}</span>
              <button data-plus="${key}" aria-label="زيادة">+</button>
            </span>
          </div>`
        ).join('')}
      </div>
      <p class="quiet" style="padding:0 4px">استخدم هذا الضبط لمطابقة مواقيت مسجد حيّك إذا اختلفت بدقائق.</p>

      <div class="section-title"><h2>العرض</h2></div>
      <div class="card card--flat" style="padding:2px 18px">
        <button class="row" data-theme>
          <span>
            <span class="row__label">المظهر</span>
            <span class="row__hint">${themeLabel(s.theme)}</span>
          </span>
          <span class="row__value">${icon('chevron')}</span>
        </button>
        <button class="row" data-use24>
          <span>
            <span class="row__label">نظام ٢٤ ساعة</span>
            <span class="row__hint">${s.use24 ? '١٧:٣٠' : '٥:٣٠ م'}</span>
          </span>
          <span class="switch" role="switch" aria-checked="${s.use24}" data-switch="use24"></span>
        </button>
        <div class="row">
          <span>
            <span class="row__label">التاريخ الهجري</span>
            <span class="row__hint">${hijriText(new Date(), s.hijriOffset)}</span>
          </span>
          <span class="stepper">
            <button data-hijri="-1" aria-label="إنقاص يوم">−</button>
            <span class="stepper__value" data-hijri-value>${signed(s.hijriOffset)}</span>
            <button data-hijri="1" aria-label="زيادة يوم">+</button>
          </span>
        </div>
      </div>

      <div class="section-title"><h2>الأذان</h2></div>
      <div class="card card--flat" style="padding:2px 18px">
        <button class="row" data-adhan-alert>
          <span>
            <span class="row__label">تنبيه عند دخول الوقت</span>
            <span class="row__hint">يعمل والتطبيق مفتوح</span>
          </span>
          <span class="switch" role="switch" aria-checked="${s.adhanAlert}" data-switch="adhanAlert"></span>
        </button>
        <button class="row" data-adhan-sound>
          <span>
            <span class="row__label">نغمة هادئة مع التنبيه</span>
            <span class="row__hint">نغمة قصيرة تُولَّد على الجهاز</span>
          </span>
          <span class="switch" role="switch" aria-checked="${s.adhanSound}" data-switch="adhanSound"></span>
        </button>
        <button class="row" data-notify>
          <span>
            <span class="row__label">إشعارات النظام</span>
            <span class="row__hint">تسمح بإشعار من المتصفح خارج التطبيق</span>
          </span>
          <span class="row__value">${notifyLabel()}${icon('bell')}</span>
        </button>
      </div>

      <div class="section-title"><h2>عن التطبيق</h2></div>
      <div class="card card--flat" style="padding:2px 18px">
        <button class="row" data-offline>
          <span>
            <span class="row__label">تحميل كل المحتوى</span>
            <span class="row__hint" data-offline-hint>كتب الحديث والفقه تعمل دون إنترنت بعد أول فتح</span>
          </span>
          <span class="row__value">${icon('download')}</span>
        </button>
        <button class="row" data-about>
          <span>
            <span class="row__label">المسلم</span>
            <span class="row__hint">الإصدار 1.0.17</span>
          </span>
          <span class="row__value">${icon('info')}</span>
        </button>
        <button class="row" data-sources>
          <span>
            <span class="row__label">مصادر النصوص</span>
            <span class="row__hint">القرآن والأذكار</span>
          </span>
          <span class="row__value">${icon('chevron')}</span>
        </button>
        <div class="row">
          <span>
            <span class="row__label">الخصوصية</span>
            <span class="row__hint">لا حساب، لا إعلانات، لا تتبّع، ولا اتصال بالشبكة بعد التثبيت</span>
          </span>
        </div>
      </div>

      <p class="quiet">المسلم · يعمل دون إنترنت · كل بياناتك على جهازك</p>
    </div>
  </div>`;

  const rerender = () => ctx.reload();

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/home'));
  qs('[data-city]', root).addEventListener('click', () => chooseLocation(ctx));
  qs('[data-gps]', root).addEventListener('click', () => locate(ctx));

  qs('[data-method]', root).addEventListener('click', () => {
    const list = Object.values(METHODS);
    openSheet({
      title: 'طريقة الحساب',
      note: 'الهيئة المصرية العامة للمساحة هي الطريقة المعتمدة في مصر.',
      options: list.map((m) => ({
        label: m.name,
        hint: m.ishaInterval
          ? `الفجر ${m.fajrAngle}° · العشاء بعد ${m.ishaInterval} دقيقة`
          : `الفجر ${m.fajrAngle}° · العشاء ${m.ishaAngle}°`,
        selected: m.id === s.method,
      })),
      onSelect: (opt, index) => {
        s.method = list[index].id;
        saveState();
        toast(`تم اختيار ${list[index].short}`);
        rerender();
      },
    });
  });

  qs('[data-madhab]', root).addEventListener('click', () => {
    openSheet({
      title: 'مذهب حساب العصر',
      options: [
        { label: 'الجمهور (الشافعي ومالك وأحمد)', hint: 'ظل المثل', selected: s.madhab !== 'hanafi' },
        { label: 'الحنفي', hint: 'ظل المثلين', selected: s.madhab === 'hanafi' },
      ],
      onSelect: (opt, index) => {
        s.madhab = index === 1 ? 'hanafi' : 'shafi';
        saveState();
        rerender();
      },
    });
  });

  qsa('[data-plus]', root).forEach((btn) =>
    btn.addEventListener('click', () => step(btn.dataset.plus, 1))
  );
  qsa('[data-minus]', root).forEach((btn) =>
    btn.addEventListener('click', () => step(btn.dataset.minus, -1))
  );

  function step(key, delta) {
    const value = Math.min(30, Math.max(-30, (s.adjust[key] || 0) + delta));
    s.adjust[key] = value;
    saveState();
    haptic(5);
    const el = qs(`[data-value="${key}"]`, root);
    if (el) el.textContent = signed(value);
  }

  qs('[data-reset-adjust]', root).addEventListener('click', () => {
    s.adjust = { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
    saveState();
    toast('تمت إعادة الضبط');
    rerender();
  });

  qs('[data-theme]', root).addEventListener('click', () => {
    openSheet({
      title: 'المظهر',
      options: [
        { label: 'تلقائي', hint: 'يتبع إعداد الجهاز', selected: s.theme === 'auto' },
        { label: 'فاتح', selected: s.theme === 'light' },
        { label: 'داكن', selected: s.theme === 'dark' },
      ],
      onSelect: (opt, index) => {
        s.theme = ['auto', 'light', 'dark'][index];
        saveState();
        applyTheme();
        rerender();
      },
    });
  });

  qs('[data-use24]', root).addEventListener('click', () => {
    s.use24 = !s.use24;
    saveState();
    rerender();
  });

  qsa('[data-hijri]', root).forEach((btn) =>
    btn.addEventListener('click', () => {
      s.hijriOffset = Math.max(-2, Math.min(2, s.hijriOffset + Number(btn.dataset.hijri)));
      saveState();
      const el = qs('[data-hijri-value]', root);
      if (el) el.textContent = signed(s.hijriOffset);
      toast(hijriText(new Date(), s.hijriOffset));
    })
  );

  qs('[data-adhan-alert]', root).addEventListener('click', () => {
    s.adhanAlert = !s.adhanAlert;
    saveState();
    const el = qs('[data-switch="adhanAlert"]', root);
    if (el) el.setAttribute('aria-checked', String(s.adhanAlert));
  });

  qs('[data-adhan-sound]', root).addEventListener('click', () => {
    s.adhanSound = !s.adhanSound;
    saveState();
    const el = qs('[data-switch="adhanSound"]', root);
    if (el) el.setAttribute('aria-checked', String(s.adhanSound));
  });

  qs('[data-notify]', root).addEventListener('click', async () => {
    if (!('Notification' in window)) {
      toast('هذا المتصفح لا يدعم الإشعارات');
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      toast(permission === 'granted' ? 'تم تفعيل الإشعارات' : 'لم يُسمح بالإشعارات');
      rerender();
    } catch (e) {
      toast('تعذّر تفعيل الإشعارات');
    }
  });

  qs('[data-offline]', root).addEventListener('click', async () => {
    const hint = qs('[data-offline-hint]', root);
    const files = [
      'data/src/bank/hadith-bukhari.json',
      'data/src/bank/hadith-muslim.json',
      'data/src/bank/hadith-tirmidhi.json',
      'data/src/bank/hadith-abudawud.json',
      'data/src/bank/hadith-nasai.json',
      'data/src/bank/hadith-ibnmajah.json',
      'data/src/fiqh-sunnah.json',
    ];
    let done = 0;
    let failed = 0;
    for (const f of files) {
      if (hint) hint.textContent = `جارٍ التحميل… ${done + failed} من ${files.length}`;
      try {
        const res = await fetch(f, { cache: 'force-cache' });
        if (!res.ok) throw new Error(String(res.status));
        await res.blob();
        const saved = await caches.match(f);
        if (saved) done += 1;
        else failed += 1;
      } catch (e) {
        failed += 1;
      }
    }
    if (hint) {
      hint.textContent =
        failed === 0
          ? `تم تحميل ${done} ملفًا — كل المحتوى يعمل دون إنترنت`
          : `تم ${done}، وتعذّر ${failed} — أعد المحاولة مع اتصال بالشبكة`;
    }
    toast(failed === 0 ? 'تم تحميل كل المحتوى' : `تعذّر تحميل ${failed} ملفًا`);
  });

  qs('[data-about]', root).addEventListener('click', () => {
    openSheet({
      title: 'عن المسلم',
      note: 'رفيقك اليومي في طاعة الله: مواقيت محسوبة على جهازك، مصحف كامل مع التفسير الميسّر، كتب الحديث الستة، فقه، أذكار. بلا إعلانات، بلا تتبّع، بلا حسابات.',
      options: [{ label: 'الإصدار 1.0.17' }],
    });
  });

  qs('[data-sources]', root).addEventListener('click', () => {
    openSheet({
      title: 'مصادر النصوص',
      note: 'نص القرآن: مصحف التنزيل بالرسم العثماني. الأذكار: حصن المسلم للشيخ سعيد بن علي بن وهف القحطاني. المواقيت: حساب فلكي على الجهاز (خوارزميات Astronomical Algorithms).',
      options: [{ label: 'إغلاق' }],
    });
  });

  return {};
}

function signed(value) {
  if (!value) return '0';
  return value > 0 ? `+${value}` : `−${Math.abs(value)}`;
}

function themeLabel(theme) {
  return { auto: 'تلقائي (يتبع الجهاز)', light: 'فاتح', dark: 'داكن' }[theme] || 'تلقائي';
}

function notifyLabel() {
  if (!('Notification' in window)) return 'غير مدعوم';
  return Notification.permission === 'granted' ? 'مفعّلة' : 'غير مفعّلة';
}

void CITIES;
void setLocation;
