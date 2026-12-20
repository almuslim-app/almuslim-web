/*
 * screens/more.js — «المزيد»: كروت كبيرة بعرض الشاشة، كل كارت بمشهد خلفية مختلف.
 */

import { state, toArabic, hijriText, hijriNumeric, hijriToGregorian, dayKey } from '../core.js';
import { icon, qs, qsa } from '../ui.js';
import { MORE_CARDS, BRAND } from '../brand.js';

function daysToArafah() {
  try {
    const h = hijriNumeric();
    if (!h.y) return null;
    const target = hijriToGregorian(h.y, 12, 9, state.settings.hijriOffset);
    const diff = Math.floor((target.getTime() - Date.now()) / 86400000);
    return diff >= 0 ? diff : null;
  } catch (e) {
    return null;
  }
}

export async function mount(root, params, ctx) {
  const d = (state.stats && state.stats.days && state.stats.days[dayKey()]) || {};
  const tasbih = d.tasbih || 0;
  const last = state.quran.lastRead;
  const arafah = daysToArafah();

  const sub = {
    adhkar: `أنجزت اليوم: ${toArabic(d.adhkar || 0)} من ٢٠`,
    quran: last ? `آخر موضع قراءة: سورة ${last.name || ''}` : 'لم تبدأ القراءة بعد',
    cal: `${hijriText(new Date(), state.settings.hijriOffset)}هـ`,
    tasbih: `العدد: ${toArabic(tasbih)} من ${toArabic(state.tasbih.target || 33)}`,
    hajj: arafah !== null ? `بقي ${toArabic(arafah)} يومًا ليوم عرفة` : 'مناسك الحج والعمرة خطوة بخطوة',
    names: 'أسماء الله الحسنى ومعانيها',
    quiz: 'اختبر معلوماتك الدينية',
    gallery: 'آيات وأدعية جاهزة للمشاركة',
    sameli: 'احفظ وسمّع',
  };
  const keys = ['adhkar', 'quran', 'cal', 'tasbih', 'hajj', 'names', 'quiz', 'gallery', 'sameli'];

  const cards = MORE_CARDS.map((c, i) => {
    const k = keys[i];
    const s = sub[k] || c.sub;
    return `
    <button class="bigcard ${c.bg}" data-route="${c.route}">
      <span class="bigcard__ic">${c.img ? `<img src="assets/art/${c.img}" alt="">` : BRAND[c.icon] || ''}</span>
      <span>
        <span class="bigcard__t">${c.label}</span>
        <span class="bigcard__s">${s}</span>
      </span>
      <span class="bigcard__go">${icon('chevron')}</span>
    </button>`;
  }).join('');

  root.innerHTML = `
  <div class="screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">المزيد</div>
      <button class="icon-btn" data-settings aria-label="الإعدادات">${icon('gear')}</button>
    </header>

    <button class="bighero" data-route="/soon/media" style="width:100%;border:0;margin-top:6px">
      <span>
        <b>مرئيات المسلم</b>
        <small>قائمة المقاطع قيد الإعداد</small>
      </span>
    </button>

    ${cards}

    <button class="bigcard bg-stars" data-route="/about" style="margin-top:16px">
      <span class="bigcard__ic">${icon('info')}</span>
      <span>
        <span class="bigcard__t">عن التطبيق</span>
        <span class="bigcard__s">AL MUSLIM • ABO FARES — v1.0.17</span>
      </span>
      <span class="bigcard__go">${icon('chevron')}</span>
    </button>
  </div>`;

  qsa('[data-route]', root).forEach((el) =>
    el.addEventListener('click', () => ctx.navigate(el.dataset.route))
  );
  const back = qs('[data-back]', root);
  if (back) back.addEventListener('click', () => ctx.navigate('/home'));
  const set = qs('[data-settings]', root);
  if (set) set.addEventListener('click', () => ctx.navigate('/settings'));
  return {};
}
