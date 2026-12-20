/*
 * screens/quiz.js — المسابقة الإسلامية: ٢٨٠ سؤالًا من ملف التطبيق المرجعي،
 * عشرة أسئلة في الجولة، والنتيجة تُحفظ على الجهاز.
 */

import { state, saveState, toArabic, dayKey } from '../core.js';
import { icon, qs, haptic, toast } from '../ui.js';
import { loadQuiz } from '../library.js';

const PER_ROUND = 10;

function head(title, sub) {
  return `
  <header class="lib-head">
    <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
    <div class="lib-head__title">${title}${sub ? `<small>${sub}</small>` : ''}</div>
    <span></span>
  </header>`;
}

function pick(questions, catId) {
  const pool = questions.filter((q) => !catId || q.category === catId);
  const out = [];
  const used = new Set();
  while (out.length < Math.min(PER_ROUND, pool.length)) {
    const i = Math.floor(Math.random() * pool.length);
    if (used.has(i)) continue;
    used.add(i);
    out.push(pool[i]);
  }
  return out;
}

export async function mount(root, params, ctx) {
  const data = await loadQuiz();
  const best = (state.quiz && state.quiz.best) || 0;

  root.innerHTML = `
  <div class="screen">
    ${head('المسابقة الإسلامية', `${toArabic(data.questions.length)} سؤالًا`)}
    <div class="stack">
      <div class="card" style="text-align:center">
        <div style="font-size:12px;color:var(--muted)">أفضل نتيجة</div>
        <div style="font-family:var(--brand);font-size:30px;font-weight:700;color:#0d3b2c;margin-top:4px">${toArabic(best)}<span style="font-size:14px;color:var(--muted)"> / ${toArabic(PER_ROUND)}</span></div>
      </div>
      <button class="lib-row" data-start="">
        <span class="lib-row__n">${icon('star')}</span>
        <span class="lib-row__b">
          <span class="lib-row__t">جولة مختلطة</span>
          <span class="lib-row__m">${toArabic(PER_ROUND)} أسئلة من كل الأقسام</span>
        </span>
        ${icon('chevron')}
      </button>
      ${data.categories
        .map(
          (c) => `<button class="lib-row" data-start="${c.id}">
            <span class="lib-row__n">${toArabic(data.questions.filter((q) => q.category === c.id).length)}</span>
            <span class="lib-row__b"><span class="lib-row__t">${c.titleAr}</span></span>
            ${icon('chevron')}
          </button>`
        )
        .join('')}
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/more'));
  root.addEventListener('click', (event) => {
    const b = event.target.closest('[data-start]');
    if (b) ctx.navigate(`/quiz/run/${b.dataset.start || 'all'}`);
  });
  return {};
}

export async function mountRun(root, params, ctx) {
  const data = await loadQuiz();
  const catId = params.cat === 'all' ? null : params.cat;
  const round = pick(data.questions, catId);
  const cat = data.categories.find((c) => c.id === catId);
  let i = 0;
  let score = 0;
  let answered = false;

  const render = () => {
    if (i >= round.length) {
      const best = Math.max((state.quiz && state.quiz.best) || 0, score);
      state.quiz = { best, lastAt: Date.now() };
      saveState();
      root.innerHTML = `
      <div class="screen">
        ${head('انتهت الجولة', cat ? cat.titleAr : 'مختلطة')}
        <div class="stack">
          <div class="card" style="text-align:center;padding:28px 16px">
            <div style="font-size:13px;color:var(--muted)">نتيجتك</div>
            <div style="font-family:var(--brand);font-size:44px;font-weight:700;color:#0d3b2c;margin:6px 0">${toArabic(score)}</div>
            <div style="font-size:12.5px;color:var(--ink-2)">من ${toArabic(round.length)} سؤالًا · أفضل نتيجة ${toArabic(best)}</div>
          </div>
          <button class="lib-row" data-again><span class="lib-row__n">${icon('reset')}</span><span class="lib-row__b"><span class="lib-row__t">جولة أخرى</span></span>${icon('chevron')}</button>
          <button class="lib-row" data-home><span class="lib-row__n">${icon('home')}</span><span class="lib-row__b"><span class="lib-row__t">رجوع للمسابقات</span></span>${icon('chevron')}</button>
        </div>
      </div>`;
      qs('[data-again]', root).addEventListener('click', () => ctx.reload());
      qs('[data-home]', root).addEventListener('click', () => ctx.navigate('/quiz'));
      qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/quiz'));
      return;
    }

    const q = round[i];
    answered = false;
    root.innerHTML = `
    <div class="screen">
      ${head('المسابقة', cat ? cat.titleAr : 'جولة مختلطة')}
      <div class="stack">
        <div class="quiz-progress">
          <div class="bar bar--track"><i style="width:${((i + 1) / round.length) * 100}%"></i></div>
          <span>${toArabic(i + 1)} من ${toArabic(round.length)}</span>
        </div>
        <div class="card">
          <div style="font-size:15px;font-weight:600;line-height:1.9">${toArabic(q.question)}</div>
        </div>
        <div data-options>
          ${q.options
            .map(
              (opt, oi) => `<button class="lib-row" data-opt="${oi}">
                <span class="lib-row__n">${toArabic(oi + 1)}</span>
                <span class="lib-row__b"><span class="lib-row__t" style="font-weight:500">${toArabic(opt)}</span></span>
              </button>`
            )
            .join('')}
        </div>
      </div>
    </div>`;

    qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/quiz'));
    qs('[data-options]', root).addEventListener('click', (event) => {
      const btn = event.target.closest('[data-opt]');
      if (!btn || answered) return;
      answered = true;
      const oi = Number(btn.dataset.opt);
      const correct = oi === q.answer;
      btn.style.background = correct ? 'rgba(40,120,80,.14)' : 'rgba(180,60,50,.12)';
      btn.style.borderColor = correct ? 'rgba(40,120,80,.5)' : 'rgba(180,60,50,.45)';
      if (!correct) {
        const right = qs(`[data-opt="${q.answer}"]`, root);
        if (right) {
          right.style.background = 'rgba(40,120,80,.14)';
          right.style.borderColor = 'rgba(40,120,80,.5)';
        }
      }
      if (correct) score += 1;
      haptic(correct ? 8 : [10, 40, 10]);
      setTimeout(() => {
        i += 1;
        render();
      }, correct ? 500 : 1100);
    });
  };

  render();
  return {};
}
