/*
 * screens/companion.js — «رفيق اليوم الذكي»: ورد القرآن، أذكار النوم،
 * خطوة التسبيح التالية، وتنبيه ساعة الاستجابة يوم الجمعة.
 */

import { state, toArabic, dayStats, TASBIH_GOAL } from '../core.js';
import { icon, qs, qsa, toast } from '../ui.js';

export async function mount(root, params, ctx) {
  const d = dayStats();
  const tasbih = d.tasbih || 0;
  const khatmaPct = Math.min(100, Math.round(((d.khatma || 0) / 6236) * 100));
  const fridayOn = state.settings.fridayReminder !== false;

  root.innerHTML = `
  <div class="screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">رفيق اليوم الذكي</div>
      <span style="width:38px"></span>
    </header>

    <button class="card" data-settings style="display:flex;align-items:center;gap:12px;width:100%;text-align:start;margin-top:8px">
      <span class="secrow__ic secrow__ic--flat">${icon('bell')}</span>
      <span style="flex:1">
        <span style="display:block;font-size:13.5px;font-weight:600">تخصيص التذكيرات</span>
        <span style="display:block;font-size:11.5px;color:var(--muted);margin-top:2px">غيّر الأوقات والنصوص كما يناسبك</span>
      </span>
      ${icon('chevron')}
    </button>

    <div class="hsec"><div class="hsec__title">ورد اليوم</div></div>
    <section class="comp">
      <div class="comp__row">
        <div style="flex:1;min-width:0">
          <b>ورد اليوم: صفحات من القرآن الكريم</b>
          <small>${toArabic(khatmaPct)}٪ من وردك اليوم</small>
          <div class="bar"><i style="width:${khatmaPct}%"></i></div>
        </div>
      </div>
      <div class="comp__btns">
        <button class="btn btn--sm" data-route="/adhkar">أذكار النوم</button>
        <button class="btn btn--ghost" data-route="/quran">ورد القرآن</button>
      </div>
      <div class="comp__row">
        <div style="flex:1;min-width:0">
          <b>خطوتك التالية: التسبيح اليومي</b>
          <small>${toArabic(tasbih)} من ${toArabic(TASBIH_GOAL)}</small>
          <div class="bar"><i style="width:${Math.min(100, (tasbih / TASBIH_GOAL) * 100)}%"></i></div>
        </div>
      </div>
      <div class="comp__btns">
        <button class="btn btn--sm" data-route="/tasbih">إبدأ خطوتك</button>
        <button class="btn btn--ghost" data-route="/day">البحث المؤكد</button>
      </div>
    </section>

    <div class="hsec"><div class="hsec__title">تنبيه ساعة الاستجابة</div></div>
    <section class="comp">
      <div class="comp__row" style="border-top:0">
        <div style="flex:1;min-width:0">
          <b>الجمعة قبل المغرب</b>
          <small>خاص بيوم الجمعة فقط: يتبيّن مغرب الجمعة ١٥ دقيقة لتحرّي ساعة الاستجابة والدعاء فيها.</small>
        </div>
        <button class="switch" data-friday aria-pressed="${fridayOn}" style="width:48px;height:28px;border-radius:99px;border:1px solid var(--line-strong);background:${fridayOn ? 'var(--green)' : 'var(--bg-2)'};position:relative;flex:none">
          <span style="position:absolute;top:2px;${fridayOn ? 'inset-inline-start:22px' : 'inset-inline-start:2px'};width:22px;height:22px;border-radius:50%;background:${fridayOn ? '#f7f0e2' : '#b9c4bc'}"></span>
        </button>
      </div>
    </section>
  </div>`;

  const back = qs('[data-back]', root);
  if (back) back.addEventListener('click', () => ctx.navigate('/home'));
  const set = qs('[data-settings]', root);
  if (set) set.addEventListener('click', () => ctx.navigate('/settings'));
  qsa('[data-route]', root).forEach((el) =>
    el.addEventListener('click', () => ctx.navigate(el.dataset.route))
  );

  const fri = qs('[data-friday]', root);
  if (fri) {
    fri.addEventListener('click', () => {
      const on = state.settings.fridayReminder === false;
      state.settings.fridayReminder = on;
      ctx.save();
      fri.setAttribute('aria-pressed', String(on));
      fri.style.background = on ? 'var(--green)' : 'var(--bg-2)';
      fri.firstElementChild.style.insetInlineStart = on ? '22px' : '2px';
      fri.firstElementChild.style.background = on ? '#f7f0e2' : '#b9c4bc';
      toast(on ? 'تم تشغيل تنبيه الجمعة' : 'تم إيقاف تنبيه الجمعة');
    });
  }
  return {};
}
