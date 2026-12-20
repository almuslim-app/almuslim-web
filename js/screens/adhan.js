/*
 * screens/adhan.js — كلمات الأذان والإقامة، وإعدادات التنبيه.
 */

import { state, toArabic, saveState } from '../core.js';
import { icon, qs, toast } from '../ui.js';

const ADHAN = [
  { text: 'اللَّهُ أَكْبَرُ', times: 4 },
  { text: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', times: 2 },
  { text: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', times: 2 },
  { text: 'حَيَّ عَلَى الصَّلَاةِ', times: 2 },
  { text: 'حَيَّ عَلَى الْفَلَاحِ', times: 2 },
  { text: 'اللَّهُ أَكْبَرُ', times: 2 },
  { text: 'لَا إِلَهَ إِلَّا اللَّهُ', times: 1 },
];

const IQAMA = [
  { text: 'اللَّهُ أَكْبَرُ', times: 2 },
  { text: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', times: 1 },
  { text: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', times: 1 },
  { text: 'حَيَّ عَلَى الصَّلَاةِ', times: 1 },
  { text: 'حَيَّ عَلَى الْفَلَاحِ', times: 1 },
  { text: 'قَدْ قَامَتِ الصَّلَاةُ', times: 2 },
  { text: 'اللَّهُ أَكْبَرُ', times: 2 },
  { text: 'لَا إِلَهَ إِلَّا اللَّهُ', times: 1 },
];

export async function mount(root, params, ctx) {
  const s = state.settings;

  root.innerHTML = `
  <div class="screen">
    <header class="topbar">
      <div style="display:flex;align-items:center;gap:6px">
        <button class="icon-btn" data-back aria-label="رجوع" style="transform:scaleX(-1)">${icon('chevron')}</button>
        <div class="topbar__title" style="font-size:19px">الأذان</div>
      </div>
    </header>

    <div class="stack">
      <div class="card card--flat" style="padding:2px 18px">
        <button class="row" data-alert>
          <span>
            <span class="row__label">تنبيه عند دخول الوقت</span>
            <span class="row__hint">نغمة هادئة وإشعار داخل التطبيق</span>
          </span>
          <span class="switch" role="switch" aria-checked="${s.adhanAlert}" data-switch></span>
        </button>
      </div>

      <section class="card">
        <div class="section-title" style="margin:0 0 6px"><h2>كلمات الأذان</h2></div>
        <div class="adhan-words">
          ${ADHAN.map(
            (line) =>
              `<div class="adhan-line">
                 <span class="adhan-line__text">${line.text}</span>
                 <span class="adhan-line__repeat">${toArabic(line.times)}×</span>
               </div>`
          ).join('')}
        </div>
        <p class="quiet" style="text-align:right;padding-top:12px">وفي أذان الفجر يُقال بعد «حي على الفلاح»: الصلاة خير من النوم، مرتين.</p>
      </section>

      <section class="card">
        <div class="section-title" style="margin:0 0 6px"><h2>الإقامة</h2></div>
        <div class="adhan-words">
          ${IQAMA.map(
            (line) =>
              `<div class="adhan-line">
                 <span class="adhan-line__text">${line.text}</span>
                 <span class="adhan-line__repeat">${toArabic(line.times)}×</span>
               </div>`
          ).join('')}
        </div>
      </section>

      <p class="quiet">يُسنّ لمن سمع الأذان أن يردّد مثله، ويصلي على النبي ﷺ، ثم يقول: اللهم رب هذه الدعوة التامة…</p>
      <p class="quiet" style="padding-top:0">التنبيه يعمل والتطبيق مفتوح؛ لا يمكن لتطبيق ويب تشغيل الأذان في الخلفية دون إذن النظام.</p>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/prayer'));

  qs('[data-alert]', root).addEventListener('click', () => {
    s.adhanAlert = !s.adhanAlert;
    saveState();
    const el = qs('[data-switch]', root);
    if (el) el.setAttribute('aria-checked', String(s.adhanAlert));
    toast(s.adhanAlert ? 'تم تفعيل التنبيه' : 'تم إيقاف التنبيه');
  });

  return {};
}
