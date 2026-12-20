/*
 * screens/breathe.js — «سكينة»: تنفّس مع الذكر، عدّ الأنفاس، وحفظها على الجهاز.
 */

import { toArabic, dayStats } from '../core.js';
import { icon, qs, haptic } from '../ui.js';

export async function mount(root, params, ctx) {
  const d = dayStats();
  let breaths = d.breaths || 0;
  let phase = 'in';
  let timer = null;

  root.innerHTML = `
  <div class="screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">سكينة</div>
      <span style="width:38px"></span>
    </header>
    <section class="sakina" style="margin-top:10px;padding:26px 18px">
      <div class="sakina__title" style="text-align:center">تنفّس مع الذكر</div>
      <div class="sakina__sub" style="text-align:center">شهيق (سبحان الله) ثم زفير (الحمد لله)</div>
      <div class="sakina__breath" data-breath style="width:160px;height:160px;font-size:17px;margin:26px auto 10px">ابدأ</div>
      <div class="sakina__count">الأنفاس المكتملة: <b data-breaths>${toArabic(breaths)}</b></div>
      <div class="sakina__btns">
        <button class="btn btn--sm" data-start>إبدأ التنفس</button>
        <button class="btn btn--ghost" data-reset>إعادة</button>
      </div>
    </section>
  </div>`;

  const el = qs('[data-breath]', root);
  const cnt = qs('[data-breaths]', root);

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    if (el) {
      el.dataset.phase = '';
      el.textContent = 'ابدأ';
    }
  }

  function step() {
    if (!el) return;
    if (phase === 'in') {
      el.dataset.phase = 'in';
      el.textContent = 'شهيق · سبحان الله';
      phase = 'out';
    } else {
      el.dataset.phase = 'out';
      el.textContent = 'زفير · الحمد لله';
      phase = 'in';
      breaths += 1;
      d.breaths = breaths;
      if (cnt) cnt.textContent = toArabic(breaths);
      ctx.save();
    }
  }

  qs('[data-start]', root).addEventListener('click', () => {
    haptic(10);
    if (timer) {
      stop();
      return;
    }
    step();
    timer = setInterval(step, 4000);
  });

  qs('[data-reset]', root).addEventListener('click', () => {
    stop();
    phase = 'in';
    breaths = 0;
    d.breaths = 0;
    if (cnt) cnt.textContent = toArabic(0);
    ctx.save();
  });

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/home'));

  return { destroy: stop };
}
