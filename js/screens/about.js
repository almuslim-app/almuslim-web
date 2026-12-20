/*
 * screens/about.js — «عن التطبيق»: الشعار، الملكية، الإصدار.
 */

import { icon, toast } from '../ui.js';
import { LOGO } from '../brand.js';

export const VERSION = '1.0.17';
const VERSION_URL = 'https://raw.githubusercontent.com/almuslim-app/al-muslim-app/main/version.json';

const RIGHTS = `تطوير وتصميم: ABO FARES © ٢٠٢٦ أسامة إبراهيم عبدالحكيم — جميع حقوق الملكية الفكرية لتطبيق «المسلم» محفوظة: الكود والتصميم والهوية والمحتوى الأصلي مملوك لصاحبه فقط والمشار إليه أسامة إبراهيم عبدالحكيم، وضُع هذا التطبيق صدقة جارية مجانية لوجه الله تعالى، بلا إعلانات. يُسمح بالنشر والمشاركة المجانية، ويُمنع البيع أو الاستغلال التجاري أو نسبة العمل إلى غير صاحبه. تقبّلها الله منا ومن عاوننا على نشرها.`;

export async function mount(root, params, ctx) {
  root.innerHTML = `
  <div class="screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">عن التطبيق</div>
      <span style="width:38px"></span>
    </header>

    <div class="about-top">
      <div style="display:grid;place-items:center;color:var(--gold);margin-bottom:-10px">${icon('crown')}</div>
      <div class="about-logo"><img src="${LOGO}" alt="المسلم"></div>
      <div class="about-name">المسلم</div>
      <div class="about-sub">AL MUSLIM • ABO FARES</div>
    </div>

    <div class="about-card" style="margin-top:18px">${RIGHTS}</div>

    <a class="btn btn--ghost" href="https://almuslim-app.github.io/al-muslim-app/" rel="noopener noreferrer" style="display:flex;align-items:center;justify-content:center;width:100%;margin-top:12px;text-decoration:none">نسخة الأندرويد — تحميل APK</a>

    <div class="about-acts">
      <button data-yt>${icon('youtube')}يوتيوب</button>
      <button data-fb>${icon('facebook')}فيسبوك</button>
    </div>

    <div class="about-ver">نسخة من تطبيق المسلم، والتطبيق يشمل جميع المميزات وأكثر بداخله. اكتشف تطبيق المسلم ☪️<br>الإصدار الحالي v<span data-current-version>${VERSION}</span><br>نسخة الويب — المحتوى من 1.0.17</div>
    <button class="btn btn--ghost" data-update style="width:100%;margin-top:10px">فحص الإصدار والتحديث</button>
  </div>`;

  root.querySelector('[data-back]').addEventListener('click', () => ctx.navigate('/sections'));
  root.querySelector('[data-yt]').addEventListener('click', () => toast('لم يُضف رابط القناة بعد'));
  root.querySelector('[data-fb]').addEventListener('click', () => toast('لم يُضف رابط الصفحة بعد'));
  const currentVersion = { value: VERSION };
  root.querySelector('[data-update]').addEventListener('click', () =>
    toast(`أنت على الإصدار v${currentVersion.value} — أحدث إصدار منشور`)
  );

  // Fetch the live release version only while About is open. The local value stays visible if unavailable.
  fetch(VERSION_URL, { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) throw new Error('version unavailable');
      return response.json();
    })
    .then((data) => {
      const version = typeof data.version === 'string' ? data.version.trim() : '';
      if (!/^\d+\.\d+\.\d+$/.test(version)) return;
      currentVersion.value = version;
      const label = root.querySelector('[data-current-version]');
      if (label) label.textContent = version;
    })
    .catch(() => {});
  return {};
}
