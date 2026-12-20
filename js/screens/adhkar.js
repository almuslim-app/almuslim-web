/*
 * screens/adhkar.js — الأذكار من «حصن المسلم» كما هي في ملف التطبيق المرجعي،
 * بعدّاد لكل ذكر وعدّاد يومي (أذكار الصباح ٢٥ + المساء ٢٤ = ٤٩).
 */

import { state, toArabic, saveState, dayStats, dayKey } from '../core.js';
import { icon, qs, qsa, toast, haptic } from '../ui.js';
import { loadAzkar } from '../library.js';

const CAT_ICON = {
  morning: 'sun',
  evening: 'moon',
  prayer: 'beads',
  after_prayer: 'beads',
  adhan: 'mosque',
  sleep: 'moon',
  waking: 'sun',
  mosque: 'mosque',
  wudu: 'hands',
  home: 'home',
  food: 'fast',
  toilet: 'home',
  travel: 'pin',
};

const DAILY = ['morning', 'evening'];

function store() {
  if (!state.adhkarCounts || typeof state.adhkarCounts !== 'object') state.adhkarCounts = {};
  const today = dayKey();
  if (state.adhkarCounts.date !== today) state.adhkarCounts = { date: today, n: {} };
  if (!state.adhkarCounts.n) state.adhkarCounts.n = {};
  return state.adhkarCounts.n;
}

function repeatOf(item) {
  const n = parseInt(String(item.repeat || '1'), 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

function doneCount(cat) {
  const n = store();
  return cat.items.filter((i) => (n[i.id] || 0) >= repeatOf(i)).length;
}

function syncStats(azkar) {
  const total = azkar.categories
    .filter((c) => DAILY.includes(c.key))
    .reduce((sum, c) => sum + doneCount(c), 0);
  dayStats().adhkar = total;
  saveState();
  return total;
}

function head(title, sub) {
  return `
  <header class="lib-head">
    <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
    <div class="lib-head__title">${title}${sub ? `<small>${sub}</small>` : ''}</div>
    <span></span>
  </header>`;
}

/* ---------------- الأقسام ---------------- */
export async function mount(root, params, ctx) {
  const azkar = await loadAzkar();
  const daily = syncStats(azkar);

  root.innerHTML = `
  <div class="screen">
    ${head('الأذكار', 'حصن المسلم')}
    <div class="stack">
      <div class="lib-src">${icon('book')}<span>حصن المسلم — سعيد بن علي بن وهف القحطاني</span></div>

      <div class="card" style="display:flex;align-items:center;gap:12px">
        <div style="flex:1">
          <div style="font-size:12.5px;font-weight:600">وردك اليوم</div>
          <div style="font-size:11px;color:var(--muted);margin-top:3px">أذكار الصباح والمساء</div>
        </div>
        <div style="text-align:center">
          <div style="font-family:var(--brand);font-size:22px;font-weight:700;color:#0d3b2c">${toArabic(daily)}<span style="font-size:13px;color:var(--muted)"> / ${toArabic(49)}</span></div>
        </div>
      </div>

      ${azkar.categories
        .map((cat) => {
          const done = doneCount(cat);
          const total = cat.items.length;
          const pct = Math.round((done / total) * 100);
          return `<button class="card" data-cat="${cat.key}" style="display:block;text-align:start;width:100%">
            <div style="display:flex;align-items:center;gap:10px">
              <span class="secrow__ic secrow__ic--flat">${icon(CAT_ICON[cat.key] || 'beads')}</span>
              <span style="flex:1">
                <span style="display:block;font-size:13.5px;font-weight:600">${cat.title}</span>
                <span style="display:block;font-size:11px;color:var(--muted);margin-top:2px">${toArabic(total)} ذكرًا · ${done === total ? 'تم' : toArabic(done) + ' من ' + toArabic(total)}</span>
              </span>
              <span style="font-size:11px;color:var(--gold);font-weight:600">${toArabic(pct)}%</span>
            </div>
            <div class="bar" style="margin-top:9px"><i style="width:${pct}%"></i></div>
          </button>`;
        })
        .join('')}

      <button class="card" data-duas style="display:flex;align-items:center;gap:10px;width:100%">
        <span class="secrow__ic secrow__ic--flat">${icon('hands')}</span>
        <span style="flex:1;text-align:start">
          <span style="display:block;font-size:13.5px;font-weight:600">أدعية من القرآن والسنة</span>
          <span style="display:block;font-size:11px;color:var(--muted);margin-top:2px">٢٤ دعاءً مختارًا</span>
        </span>
        ${icon('chevron')}
      </button>
    </div>
  </div>`;

  root.addEventListener('click', (event) => {
    const cat = event.target.closest('[data-cat]');
    if (cat) ctx.navigate(`/adhkar/${cat.dataset.cat}`);
    if (event.target.closest('[data-duas]')) ctx.navigate('/duas');
  });
  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/home'));
  return {};
}

/* ---------------- أذكار قسم ---------------- */
export async function mountDetail(root, params, ctx) {
  const azkar = await loadAzkar();
  const cat = azkar.categories.find((c) => c.key === params.id);
  if (!cat) {
    ctx.navigate('/adhkar');
    return {};
  }

  const paint = () => {
    const n = store();
    qsa('[data-item]', root).forEach((el) => {
      const item = cat.items.find((i) => i.id === el.dataset.item);
      const target = repeatOf(item);
      const count = n[item.id] || 0;
      const done = count >= target;
      el.classList.toggle('is-done', done);
      const btn = el.querySelector('[data-count]');
      if (btn) btn.textContent = done ? 'تم ✓' : count === 0 ? 'عدّ' : `${toArabic(count)} / ${toArabic(target)}`;
      const bar = el.querySelector('[data-bar]');
      if (bar) bar.style.width = Math.min(100, (count / target) * 100) + '%';
    });
    const done = doneCount(cat);
    const p = qs('[data-progress]', root);
    if (p) p.textContent = `${toArabic(done)} من ${toArabic(cat.items.length)}`;
    syncStats(azkar);
  };

  root.innerHTML = `
  <div class="screen">
    ${head(cat.title, `${toArabic(cat.items.length)} ذكرًا`)}
    <div class="stack">
      <div class="lib-src">${icon('book')}<span>حصن المسلم — سعيد بن علي بن وهف القحطاني</span></div>
      <p class="lib-sub" data-progress></p>
      ${cat.items
        .map(
          (item, i) => `
        <article class="ayah-block" data-item="${item.id}">
          <div class="ayah-block__text" style="font-size:19px">${item.text}</div>
          ${item.source ? `<div class="hadith-item__meta">${item.source}</div>` : ''}
          <div style="display:flex;align-items:center;gap:10px;margin-top:10px">
            <div class="bar" style="flex:1"><i data-bar style="width:0"></i></div>
            <button class="chip" data-count="${item.id}">عدّ</button>
          </div>
        </article>`
        )
        .join('')}
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/adhkar'));

  root.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-count]');
    if (!btn) return;
    const item = cat.items.find((i) => i.id === btn.dataset.count);
    const n = store();
    const target = repeatOf(item);
    const cur = n[item.id] || 0;
    if (cur >= target) {
      n[item.id] = 0;
    } else {
      n[item.id] = cur + 1;
      haptic(6);
      if (n[item.id] >= target) toast('تمّ الذكر');
    }
    saveState();
    paint();
  });

  paint();
  return {};
}

/* ---------------- الأدعية ---------------- */
export async function mountDuas(root, params, ctx) {
  const { loadDuas } = await import('../library.js');
  const duas = await loadDuas();

  root.innerHTML = `
  <div class="screen">
    ${head('أدعية مختارة', `${toArabic(duas.count)} دعاءً`)}
    <div class="stack">
      <div class="lib-src">${icon('book')}<span>أدعية من القرآن الكريم ومن حصن المسلم</span></div>
      ${duas.duas
        .map(
          (d) => `<article class="ayah-block">
            <div style="font-size:12.5px;font-weight:600;margin-bottom:6px">${d.title}</div>
            <div class="ayah-block__text" style="font-size:19px">${d.text}</div>
            <div class="hadith-item__meta">${d.source || ''}</div>
          </article>`
        )
        .join('')}
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/adhkar'));
  return {};
}
