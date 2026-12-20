/*
 * screens/tasbih.js — عدّاد التسبيح، ويحتفظ بالمجموع بعد إغلاق التطبيق.
 *
 * أرقام شاشة التسبيح لاتينية عن قصد: صفر العربية «٠» نقطة صغيرة، وفي عدّاد
 * كبير أو في صناديق الإحصاء تبدو كخطأ في العرض. باقي التطبيق عربي الأرقام.
 */

import { state, toArabic, saveState } from '../core.js';
import { icon, qs, ring, toast, haptic, openActions } from '../ui.js';

const PHRASES = [
  { text: 'سُبْحَانَ اللَّهِ', short: 'سبحان الله', target: 33 },
  { text: 'الْحَمْدُ لِلَّهِ', short: 'الحمد لله', target: 33 },
  { text: 'اللَّهُ أَكْبَرُ', short: 'الله أكبر', target: 34 },
  { text: 'لَا إِلَهَ إِلَّا اللَّهُ', short: 'لا إله إلا الله', target: 100 },
  { text: 'أَسْتَغْفِرُ اللَّهَ', short: 'أستغفر الله', target: 100 },
  { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', short: 'سبحان الله وبحمده', target: 100 },
  { text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', short: 'لا حول ولا قوة إلا بالله', target: 100 },
  { text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', short: 'الصلاة على النبي', target: 100 },
];

const TARGETS = [33, 99, 100, 0];

export async function mount(root, params, ctx) {
  const t = state.tasbih;
  if (typeof t.rounds !== 'number') t.rounds = 0;
  if (typeof t.total !== 'number') t.total = 0;

  root.innerHTML = `
  <div class="screen">
    <header class="topbar">
      <div class="topbar__title">التسبيح<span>عدّاد يحفظ مجموعك</span></div>
      <div class="topbar__actions">
        <button class="icon-btn" data-reset aria-label="تصفير">${icon('reset')}</button>
      </div>
    </header>

    <div class="tasbih">
      <div class="chips" data-phrases>
        ${PHRASES.map(
          (p, i) =>
            `<button class="chip ${i === t.phrase ? 'chip--active' : ''}" data-phrase="${i}">${p.short}</button>`
        ).join('')}
      </div>

      <div class="tasbih__phrase" data-phrase-text>${PHRASES[t.phrase].text}</div>

      <div class="tasbih__ring">
        ${ring(t.target ? t.count / t.target : 0, { size: 252, stroke: 12 })}
        <button class="tasbih__btn" data-tap aria-label="عدّ">
          <span class="tasbih__count" data-count>${t.count}</span>
          <span class="tasbih__target" data-target>${
            t.target ? `من ${t.target}` : 'بلا حد'
          }</span>
        </button>
      </div>

      <div class="chips chips--center" data-targets>
        ${TARGETS.map(
          (value) =>
            `<button class="chip ${value === t.target ? 'chip--active' : ''}" data-target-value="${value}">${
              value === 0 ? 'بلا حد' : String(value)
            }</button>`
        ).join('')}
      </div>

      <div class="tasbih__stats">
        <div class="stat"><b data-session>${t.count}</b><span>هذه الجلسة</span></div>
        <div class="stat"><b data-rounds>${t.rounds}</b><span>جولات مكتملة</span></div>
        <div class="stat"><b data-total>${t.total}</b><span>المجموع الكلي</span></div>
      </div>

      <p class="quiet">يُحفظ المجموع على جهازك حتى بعد إغلاق التطبيق.</p>
    </div>
  </div>`;

  const countEl = qs('[data-count]', root);
  const targetEl = qs('[data-target]', root);
  const sessionEl = qs('[data-session]', root);
  const roundsEl = qs('[data-rounds]', root);
  const totalEl = qs('[data-total]', root);
  const phraseEl = qs('[data-phrase-text]', root);
  const ringValue = qs('.tasbih__ring .ring__value', root);
  const circumference = 2 * Math.PI * ((252 - 12) / 2);

  function paint() {
    countEl.textContent = String(t.count);
    targetEl.textContent = t.target ? `من ${t.target}` : 'بلا حد';
    sessionEl.textContent = String(t.count);
    roundsEl.textContent = String(t.rounds);
    totalEl.textContent = String(t.total);
    phraseEl.textContent = PHRASES[t.phrase].text;
    if (ringValue) {
      const progress = t.target ? Math.min(1, t.count / t.target) : 0;
      ringValue.setAttribute('stroke-dashoffset', (circumference * (1 - progress)).toFixed(1));
    }
  }

  qs('[data-tap]', root).addEventListener('click', () => {
    t.count += 1;
    t.total += 1;
    haptic(9);
    if (t.target && t.count >= t.target) {
      t.rounds += 1;
      t.count = 0;
      haptic([12, 40, 12]);
      toast(`أتممت ${toArabic(t.target)} — تقبّل الله`);
    }
    saveState();
    paint();
  });

  qs('[data-phrases]', root).addEventListener('click', (event) => {
    const chip = event.target.closest('[data-phrase]');
    if (!chip) return;
    t.phrase = Number(chip.dataset.phrase);
    t.target = PHRASES[t.phrase].target;
    t.count = 0;
    saveState();
    Array.from(qs('[data-phrases]', root).children).forEach((el) => {
      el.classList.toggle('chip--active', el === chip);
    });
    Array.from(qs('[data-targets]', root).children).forEach((el) => {
      el.classList.toggle('chip--active', Number(el.dataset.targetValue) === t.target);
    });
    paint();
  });

  qs('[data-targets]', root).addEventListener('click', (event) => {
    const chip = event.target.closest('[data-target-value]');
    if (!chip) return;
    t.target = Number(chip.dataset.targetValue);
    t.count = 0;
    saveState();
    Array.from(qs('[data-targets]', root).children).forEach((el) => {
      el.classList.toggle('chip--active', el === chip);
    });
    paint();
  });

  qs('[data-reset]', root).addEventListener('click', () => {
    openActions('تصفير العدّاد', [
      {
        label: 'تصفير الجلسة فقط',
        hint: 'يبقى المجموع الكلي',
        run: () => {
          t.count = 0;
          saveState();
          paint();
          toast('تم تصفير الجلسة');
        },
      },
      {
        label: 'تصفير كل شيء',
        hint: 'يشمل المجموع الكلي',
        run: () => {
          t.count = 0;
          t.total = 0;
          t.rounds = 0;
          saveState();
          paint();
          toast('تم تصفير المجموع');
        },
      },
    ]);
  });

  return {};
}
