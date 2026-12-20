/*
 * screens/stub.js — قسم لم يُبنَ محتواه بعد: يُعرض باسمه ووصفه الحقيقي و«قريبًا»،
 * بلا أي محتوى ديني مختلق.
 */

import { icon } from '../ui.js';
import { SECTION_LIST } from '../brand.js';

export async function mount(root, params, ctx) {
  const id = params.id;
  const sec = SECTION_LIST.find((s) => s.id === id) || {
    label: 'قسم',
    desc: 'هذا القسم قيد الإعداد.',
  };

  root.innerHTML = `
  <div class="screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">${sec.label}</div>
      <span style="width:38px"></span>
    </header>
    <div class="card" style="margin-top:24px;text-align:center;padding:30px 20px">
      <span class="secrow__ic secrow__ic--flat" style="margin:0 auto;width:54px;height:54px">
        ${icon('info')}
      </span>
      <h2 style="font-family:var(--brand);font-size:20px;margin:14px 0 6px">${sec.label}</h2>
      <p style="font-size:13px;line-height:1.9;color:var(--muted);margin:0">${sec.desc}</p>
      <p style="margin-top:16px"><span class="secrow__soon" style="font-size:11px;padding:3px 12px">قريبًا</span></p>
      <p style="font-size:11.5px;color:var(--muted);margin-top:12px">
        لم نضع محتوى هذا القسم بعد، ولن نملأه بمحتوى غير موثوق. سيأتي بمصدره المعتمد.
      </p>
    </div>
  </div>`;

  const back = root.querySelector('[data-back]');
  if (back) back.addEventListener('click', () => ctx.navigate('/sections'));
  return {};
}
