/*
 * brand.js — هوية «المسلم»: الشعار الرسمي، أيقونات الأقسام، وخلفيات المشاهد.
 * كل الأيقونات المسطّحة SVG مضمّنة داخل الصفحة، والصور من assets/art — بلا طلبات شبكة.
 */

const s = (body, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;

export const LOGO = 'assets/art/logo-wide.png';
export const APP_ICON = 'assets/icons/icon-512.png';

export const BRAND = {
  quran: s('<path d="M4 5.5A2.5 2.5 0 016.5 3H19v15.5H6.5A2.5 2.5 0 004 21z"/><path d="M8 7h7M8 10.5h5"/>'),
  tafsir: s('<circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.8 14.8L20 20"/><path d="M8.6 10.5h3.8M10.5 8.6v3.8"/>'),
  khatma: s('<path d="M12 3l2.6 5.6L21 9.4l-4.6 4.2 1.2 6.4L12 17l-5.6 3 1.2-6.4L3 9.4l6.4-.8z"/>'),
  fiqh: s('<path d="M12 3v18M6 7h12M4 7l-2 6h6L6 7M20 7l-2 6h6l-2-6"/><path d="M8 21h8"/>'),
  prayer: s('<path d="M4 20v-8a8 8 0 0116 0v8"/><path d="M9 20v-5a3 3 0 016 0v5"/><path d="M12 3v2M10 4h4"/>'),
  qibla: s('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  ruqya: s('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  quiz: s('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 015.1.6c0 1.8-2.6 2-2.6 3.7"/><path d="M12 17h.01"/>'),
  hikma: s('<path d="M9 7H6a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-3"/><path d="M9 4h6v5H9z"/><path d="M7 14h7"/>'),
  stories: s('<path d="M4 5.5A2.5 2.5 0 016.5 3H11v18H6.5A2.5 2.5 0 004 18.5z"/><path d="M20 5.5A2.5 2.5 0 0017.5 3H13v18h4.5A2.5 2.5 0 0120 18.5z"/>'),
  duas: s('<path d="M8 13V6.5a1.5 1.5 0 013 0V11"/><path d="M11 11V5.5a1.5 1.5 0 013 0V11"/><path d="M14 11V7a1.5 1.5 0 013 0v6"/><path d="M17 12v-2a1.5 1.5 0 013 0v5a7 7 0 01-7 7h-1a6 6 0 01-6-6v-3a1.5 1.5 0 013 0"/>'),
  hijri: s('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12.5 13.2a2.6 2.6 0 100 4.2 3 3 0 110-4.2z"/>'),
  beads: s('<circle cx="12" cy="5" r="2"/><circle cx="18" cy="9" r="2"/><circle cx="18" cy="15" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="6" cy="15" r="2"/><circle cx="6" cy="9" r="2"/>'),
  kaaba: s('<path d="M12 3l8 4v10l-8 4-8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/><path d="M8 9.5v4h8v-4"/>'),
  calendar: s('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  swap: s('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
  moon: s('<path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8 8.6 8.6 0 1 0 20.2 14.6Z"/>'),
  book: s('<path d="M12 6.3C10.3 5 8 4.5 5.5 4.5v13.2c2.5 0 4.8.5 6.5 1.8 1.7-1.3 4-1.8 6.5-1.8V4.5C16 4.5 13.7 5 12 6.3Z"/><path d="M12 6.3v13.2"/>'),
  hands: s('<path d="M7 12V6.2a1.6 1.6 0 013.2 0V11M10.2 11V5a1.6 1.6 0 013.2 0v6M13.4 11V6.4a1.6 1.6 0 013.2 0V13"/><path d="M16.6 13v-1.6a1.6 1.6 0 013.2 0V16a5.6 5.6 0 01-5.6 5.6h-2A5.6 5.6 0 016.6 16v-3.4"/>'),
  bank: s('<path d="M4 9.5 12 4l8 5.5"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/><path d="M3.5 20.5h17"/>'),
  library: s('<path d="M4 5h4v15H4zM9.5 5h4v15h-4z"/><path d="M15 6.2l3.6-1 4 13.4-3.6 1z"/>'),
  radio: s('<circle cx="12" cy="12" r="2.4"/><path d="M7.8 7.8a6 6 0 000 8.4M16.2 16.2a6 6 0 000-8.4M5 5a10 10 0 000 14M19 19a10 10 0 000-14"/>'),
  headphones: s('<path d="M4.5 15v-3a7.5 7.5 0 0115 0v3"/><path d="M4.5 15h2.2a1 1 0 011 1v3a1 1 0 01-1 1H5.5a1 1 0 01-1-1zM19.5 15h-2.2a1 1 0 00-1 1v3a1 1 0 001 1h1.2a1 1 0 001-1z"/>'),
  image: s('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l4.5-4.5L13 17l3-3 4 4"/>'),
  play: s('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M10.5 9l5 3-5 3z"/>'),
  chart: s('<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="14" width="3" height="3"/>'),
  pin: s('<path d="M12 21s6.4-5.6 6.4-10.4a6.4 6.4 0 1 0-12.8 0C5.6 15.4 12 21 12 21Z"/><circle cx="12" cy="10.6" r="2.4"/>'),
  calc: s('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>'),
  info: s('<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2"/><circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none"/>'),
  star: s('<path d="M12 3l2.6 5.6L21 9.4l-4.6 4.2 1.2 6.4L12 17l-5.6 3 1.2-6.4L3 9.4l6.4-.8z"/>'),
  mosque: s('<path d="M5 20v-6a3.2 3.2 0 016.4 0v6M12 20V9.5c0-2.4 2-4 2-4s2 1.6 2 4V20"/><path d="M3 20h18M4 8.5V6M19.5 8.5V6"/>'),
  fast: s('<circle cx="12" cy="12" r="8.4"/><path d="M12 7.5V12l3 2"/>'),
  globe: s('<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8M12 3.6c2.2 2.4 3.3 5.3 3.3 8.4S14.2 18 12 20.4c-2.2-2.4-3.3-5.3-3.3-8.4S9.8 6 12 3.6z"/>'),
};

/* الشعار المرسوم (يُستخدم فقط حيث لا تصلح الصورة، مثل أيقونة صغيرة) */
export const EMBLEM = `
<svg viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f7e4b4"/><stop offset="0.5" stop-color="#d3ac5b"/><stop offset="1" stop-color="#a37f31"/>
    </linearGradient>
  </defs>
  <g stroke="url(#gold)" stroke-width="2" opacity="0.95">
    <rect x="34" y="34" width="92" height="92" rx="14"/>
    <rect x="34" y="34" width="92" height="92" rx="14" transform="rotate(45 80 80)"/>
  </g>
  <circle cx="80" cy="80" r="42" fill="#07281d" stroke="url(#gold)" stroke-width="2.2"/>
  <g fill="url(#gold)"><circle cx="80" cy="63" r="17"/></g>
  <circle cx="87" cy="57" r="14" fill="#07281d"/>
  <path d="M80 42.5l1.6 3.4 3.6.4-2.7 2.5.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.5 3.6-.4z" fill="url(#gold)"/>
  <g fill="url(#gold)">
    <path d="M62 108V94c0-9.4 8-17 18-17s18 7.6 18 17v14z"/>
    <rect x="56" y="86" width="5" height="22" rx="1.6"/>
    <rect x="99" y="86" width="5" height="22" rx="1.6"/>
    <path d="M56 84l2.5-6 2.5 6zM99 84l2.5-6 2.5 6z"/>
    <rect x="52" y="108" width="56" height="4" rx="1.4"/>
  </g>
  <path d="M80 92a6 6 0 00-6 6v10h12v-10a6 6 0 00-6-6z" fill="#07281d"/>
</svg>`;

/* سطر الشاشة الافتتاحية تحت الاسم — يُبدَّل بنص النطاق الفعلي عند تحديده */
export const SITE_LABEL = 'الموقع الخاص بتطبيق المسلم';

/* الأقسام الأساسية (الحزم القديمة تعتمد عليها) */
export const SECTIONS = [
  { id: 'quran', label: 'القرآن والتفسير', icon: 'quran', img: 'icon-quran.jpg', route: '/quran', soon: false },
  { id: 'adhkar', label: 'الأذكار والسبحة', icon: 'beads', img: 'icon-adhkar.jpg', route: '/adhkar', soon: false },
  { id: 'khatma', label: 'الختمة اليومية', icon: 'khatma', img: 'icon-khatma.jpg', route: '/khatma', soon: false },
  { id: 'fiqh', label: 'الفقه والأحكام', icon: 'fiqh', img: 'icon-fiqh.jpg', route: '/sec/fiqh', soon: false },
  { id: 'prayer', label: 'القبلة والمواقيت', icon: 'prayer', img: 'icon-qibla.jpg', route: '/prayer', soon: false },
  { id: 'ruqya', label: 'الرقية والأسماء', icon: 'ruqya', img: 'icon-names.jpg', route: '/sec/ruqya', soon: false },
  { id: 'quiz', label: 'المسابقات', icon: 'quiz', img: 'icon-quiz.jpg', route: '/quiz', soon: false },
  { id: 'hikma', label: 'الحكمة', icon: 'hikma', img: 'icon-hikma.jpg', route: '/sec/hikma', soon: false },
  { id: 'stories', label: 'القصص', icon: 'stories', img: 'icon-stories.jpg', route: '/sec/stories', soon: false },
  { id: 'duas', label: 'أدعية اليوم', icon: 'duas', img: 'icon-duas.jpg', route: '/sec/duas', soon: false },
  { id: 'hijri', label: 'التقويم الهجري', icon: 'hijri', img: 'icon-hijri.jpg', route: '/hijri', soon: false },
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((x) => [x.id, x]));

/*
 * قائمة الأقسام الكاملة (٢٠ قسمًا) — بنفس ترتيب التطبيق المرجعي.
 * img: أيقونة ذهبية من فنّ المالك. icon: أيقونة مسطّحة بسيطة.
 */
export const SECTION_LIST = [
  { id: 'cal', label: 'التقويم الهجري والأيام المهمة', desc: 'التاريخ الهجري اليوم، والأشهر الحرم، والأيام المهمة في السنة.', img: 'icon-hijri.jpg', route: '/hijri' },
  { id: 'converter', label: 'محوّل التاريخ الهجري / الميلادي', desc: 'تحويل أي تاريخ بين التقويمين الهجري والميلادي.', icon: 'swap', route: '/converter' },
  { id: 'ramadan', label: 'إمساكية رمضان', desc: 'الإمساك والإفطار لكل يوم في رمضان حسب مدينتك.', icon: 'moon', route: '/soon/ramadan' },
  { id: 'jumuah', label: 'سنن الجمعة وسورة الكهف', desc: 'سنن يوم الجمعة وفضل سورة الكهف.', icon: 'book', route: '/soon/jumuah' },
  { id: 'fastlog', label: 'سجل الصيام والقضاء', desc: 'سجّل أيام صيامك التطوعي وأيام القضاء المتبقية عليك.', icon: 'fast', route: '/soon/fastlog' },
  { id: 'wudu', label: 'دليل الوضوء والصلاة', desc: 'خطوات الوضوء والصلاة خطوة بخطوة.', icon: 'hands', route: '/soon/wudu' },
  { id: 'tafsir', label: 'القرآن والتفسير', desc: 'نص المصحف مع التفسير الميسّر لكل آية، وبحث في التفسير.', img: 'icon-hikma.jpg', route: '/tafsir' },
  { id: 'fiqh', label: 'الفقه', desc: 'أحكام الطهارة والصلاة والصيام والزكاة والمعاملات.', img: 'icon-fiqh.jpg', route: '/fiqh' },
  { id: 'bank', label: 'بنك معلومات المسلم', desc: 'كتب الحديث الستة كاملة بأبوابها، وبحث في نص كل كتاب.', img: 'icon-hikma.jpg', route: '/hadith' },
  { id: 'radio', label: 'إذاعة القرآن الكريم', desc: 'تلاوات مرتّلة للقرآن الكريم.', img: 'icon-quiz.jpg', route: '/soon/radio' },
  { id: 'riyad', label: 'رياض الصالحين', desc: 'أحاديث مختارة من كتاب رياض الصالحين للإمام النووي.', img: 'icon-hikma.jpg', route: '/riyad' },
  { id: 'library', label: 'المكتبة الإسلامية', desc: 'كتب إسلامية للقراءة داخل التطبيق.', icon: 'library', route: '/soon/library' },
  { id: 'hajj', label: 'دليل الحج والعمرة', desc: 'مناسك الحج والعمرة خطوة بخطوة.', icon: 'kaaba', route: '/soon/hajj' },
  { id: 'zakat', label: 'حاسبة الزكاة', desc: 'احسب زكاة المال والذهب والزروع.', icon: 'calc', route: '/soon/zakat' },
  { id: 'mosques', label: 'أقرب المساجد', desc: 'المساجد القريبة من موقعك.', icon: 'pin', route: '/soon/mosques' },
  { id: 'names', label: 'أسماء الله الحسنى', desc: 'أسماء الله الحسنى التسعة والتسعون مع معانيها.', img: 'icon-names.jpg', route: '/names' },
  { id: 'today', label: 'حدث في مثل هذا اليوم', desc: 'أحداث في التاريخ الإسلامي وقعت في مثل هذا اليوم.', icon: 'calendar', route: '/soon/today' },
  { id: 'khatma', label: 'تقدم الختمة', desc: 'متابعة وردك اليومي من القرآن حتى ختم المصحف.', img: 'icon-khatma.jpg', route: '/khatma' },
  { id: 'stats', label: 'إحصائيات الإنجاز', desc: 'أذكارك وصلواتك وصيامك وتسبيحك يومًا بيوم.', icon: 'chart', route: '/day' },
  { id: 'media', label: 'مرئيات المسلم', desc: 'مقاطع قصيرة في الذكر والتذكير.', icon: 'play', route: '/soon/media' },
];

/* أدوات إسلامية — عشر دوائر ذهبية كما في التصميم */
export const TOOLS = [
  { label: 'المساب', route: '/quiz', img: 'icon-quiz.jpg' },
  { label: 'دليل', route: '/prayer', img: 'icon-qibla.jpg' },
  { label: 'أسماء', route: '/names', img: 'icon-names.jpg' },
  { label: 'الرقية', route: '/sec/ruqya', img: 'icon-ruqya.jpg' },
  { label: 'رياض', route: '/riyad', img: 'icon-hikma.jpg' },
  { label: 'إذاعة القرآن', route: '/soon/radio', img: 'icon-quran.jpg' },
  { label: 'بنك', route: '/hadith', img: 'icon-hikma.jpg' },
  { label: 'الفقه', route: '/fiqh', img: 'icon-fiqh.jpg' },
  { label: 'سمع لي', route: '/soon/sameli', icon: 'headphones' },
  { label: 'المكتبة', route: '/soon/library', img: 'icon-hikma.jpg' },
];

/* كروت «المزيد» الكبيرة — كل كارت بمشهد من مشاهد المالك */
export const MORE_CARDS = [
  { label: 'الأذكار', sub: 'أنجزت اليوم: ٠ من ٤٩', route: '/adhkar', img: 'icon-adhkar.jpg', bg: 'bg-stars' },
  { label: 'القرآن الكريم', sub: 'تابع من آخر موضع قراءة', route: '/quran', img: 'icon-quran.jpg', bg: 'bg-mosque' },
  { label: 'التقويم الهجري', sub: 'التاريخ الهجري والأيام المهمة', route: '/hijri', img: 'icon-hijri.jpg', bg: 'bg-dawn2' },
  { label: 'السبحة', sub: 'العدد: ٠ من ٣٣', route: '/tasbih', img: 'icon-adhkar.jpg', bg: 'bg-sunset2' },
  { label: 'الحج والعمرة', sub: 'مناسك الحج والعمرة خطوة بخطوة', route: '/soon/hajj', img: 'icon-qibla.jpg', bg: 'bg-stars' },
  { label: 'أسماء الله الحسنى', sub: 'اسم اليوم والتسعة والتسعون', route: '/names', img: 'icon-names.jpg', bg: 'bg-mosque' },
  { label: 'المسابقة الإسلامية', sub: 'اختبر معلوماتك الدينية', route: '/quiz', img: 'icon-quiz.jpg', bg: 'bg-dawn2' },
  { label: 'المعرض', sub: 'آيات وأدعية جاهزة للمشاركة', route: '/soon/gallery', icon: 'image', bg: 'bg-sunset2' },
  { label: 'سمع لي', sub: 'احفظ وسمّع', route: '/soon/sameli', icon: 'headphones', bg: 'bg-stars' },
];

/* الفترة من اليوم → لون الخلفية */
export function periodOf(date = new Date()) {
  const h = date.getHours();
  if (h >= 4 && h < 7) return 'dawn';
  if (h >= 7 && h < 16) return 'day';
  if (h >= 16 && h < 19) return 'sunset';
  return 'night';
}
