/*
 * screens/pending.js — قسم لم يُبنَ بعد: يقول ذلك بصراحة، بلا محتوى وهمي.
 */

import { icon } from '../ui.js';
import { BRAND, SECTION_BY_ID } from '../brand.js';

export async function mount(root, params, ctx) {
  const id = params.id || '';
  const sec = SECTION_BY_ID[id];
  const label = sec ? sec.label : 'قسم';
  const glyph = sec ? BRAND[sec.icon] || BRAND.quran : BRAND.quran;

  root.innerHTML = `
  <div class="screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">${label}</div>
      <span></span>
    </header>
    <div class="pending">
      <div class="pending__ring">${glyph}</div>
      <h2>${label}</h2>
      <p>هذا القسم في مرحلة البناء التالية. لن يظهر فيه محتوى حتى يكون جاهزًا ومُوثّقًا من مصدره.</p>
      <button class="btn btn--sm" data-home>العودة إلى الرئيسية</button>
    </div>
  </div>`;

  const back = () => ctx.navigate('/home');
  const b = root.querySelector('[data-back]');
  if (b) b.addEventListener('click', back);
  const h = root.querySelector('[data-home]');
  if (h) h.addEventListener('click', back);
  return {};
}
