/*
 * core.js — حالة التطبيق، التخزين المحلي، والتواريخ والأرقام العربية.
 * لا شيء هنا يتصل بالشبكة: كل الحالة تُحفظ في localStorage على الجهاز.
 */

import { METHODS, DEFAULT_METHOD, timeZoneOfDevice } from './prayer.js';

const STORAGE_KEY = 'sakina.v1';

export const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const FARD_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_NAMES = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

/* مدن مصرية شائعة — تُستخدم عند تعذّر تحديد الموقع أو عند اختيار يدوي. */
export const CITIES = [
  { name: 'القاهرة', lat: 30.0444, lon: 31.2357 },
  { name: 'الجيزة', lat: 30.0131, lon: 31.2089 },
  { name: 'الإسكندرية', lat: 31.2001, lon: 29.9187 },
  { name: 'شبرا الخيمة', lat: 30.1286, lon: 31.2422 },
  { name: 'حلوان', lat: 29.8414, lon: 31.3008 },
  { name: '6 أكتوبر', lat: 29.9285, lon: 30.9188 },
  { name: 'المنصورة', lat: 31.0409, lon: 31.3785 },
  { name: 'طنطا', lat: 30.7865, lon: 31.0004 },
  { name: 'الزقازيق', lat: 30.5877, lon: 31.502 },
  { name: 'دمياط', lat: 31.4165, lon: 31.8133 },
  { name: 'دمنهور', lat: 31.0341, lon: 30.4682 },
  { name: 'كفر الشيخ', lat: 31.1107, lon: 30.9388 },
  { name: 'بنها', lat: 30.4667, lon: 31.1833 },
  { name: 'بورسعيد', lat: 31.2653, lon: 32.3019 },
  { name: 'الإسماعيلية', lat: 30.5965, lon: 32.2715 },
  { name: 'السويس', lat: 29.9668, lon: 32.5498 },
  { name: 'الفيوم', lat: 29.3084, lon: 30.8428 },
  { name: 'بني سويف', lat: 29.0661, lon: 31.0994 },
  { name: 'المنيا', lat: 28.1099, lon: 30.7503 },
  { name: 'أسيوط', lat: 27.1809, lon: 31.1837 },
  { name: 'سوهاج', lat: 26.5591, lon: 31.6957 },
  { name: 'قنا', lat: 26.1551, lon: 32.716 },
  { name: 'الأقصر', lat: 25.6872, lon: 32.6396 },
  { name: 'أسوان', lat: 24.0889, lon: 32.8998 },
  { name: 'الغردقة', lat: 27.2579, lon: 33.8116 },
  { name: 'شرم الشيخ', lat: 27.9158, lon: 34.33 },
  { name: 'مرسى مطروح', lat: 31.3543, lon: 27.2373 },
  { name: 'العريش', lat: 31.1316, lon: 33.7984 },
];

const DEFAULT_STATE = {
  settings: {
    method: DEFAULT_METHOD,
    madhab: 'shafi',
    adjust: { fajr: 4, sunrise: 5, dhuhr: 3, asr: 0, maghrib: 0, isha: 0 },
    hijriOffset: 0,
    theme: 'auto',
    use24: false,
    adhanAlert: true,
    adhanSound: true,
  },
  location: {
    name: 'القاهرة',
    lat: 30.0444,
    lon: 31.2357,
    tz: 'Africa/Cairo',
    source: 'default',
  },
  tasbih: {
    phrase: 0,
    count: 0,
    target: 33,
    total: 0,
    sessions: 0,
  },
  adhkar: {},
  quran: {
    lastRead: null,
    bookmarks: [],
    fontSize: 28,
  },
  /* إحصاءات يومية محفوظة على الجهاز: صلوات مسجّلة، تسبيح، أذكار، صيام، ورد */
  stats: {
    days: {},
  },
};

export const state = structuredClone(DEFAULT_STATE);

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    deepMerge(state, saved);
  } catch (e) {
    /* تخزين تالف: نبدأ من الحالة الافتراضية بدل أن يتعطل التطبيق */
  }
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    /* التخزين ممتلئ أو محجوب: التطبيق يكمل عمله في هذه الجلسة */
  }
}

function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    const value = source[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== 'object') target[key] = {};
      deepMerge(target[key], value);
    } else if (value !== undefined) {
      target[key] = value;
    }
  }
}

/* ------------------------------------------------------------------ *
 * الأرقام والتواريخ
 * ------------------------------------------------------------------ */

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabic(value) {
  return String(value).replace(/[0-9]/g, (d) => ARABIC_DIGITS[Number(d)]);
}

export function pad2(n) {
  return n < 10 ? `0${n}` : String(n);
}

/** ٥:١٢ ص — أو ١٧:١٢ بنظام ٢٤ ساعة */
export function formatTime(h, m, use24 = false) {
  const mm = pad2(m);
  if (use24) return toArabic(`${pad2(h)}:${mm}`);
  const period = h < 12 ? 'ص' : 'م';
  let hh = h % 12;
  if (hh === 0) hh = 12;
  return `${toArabic(hh)}:${toArabic(mm)} ${period}`;
}

export function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${toArabic(h)}:${toArabic(pad2(m))}`;
  return `${toArabic(m)}:${toArabic(pad2(s))}`;
}

export function humanDuration(ms) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${toArabic(m)} دقيقة`;
  if (m === 0) return `${toArabic(h)} ساعة`;
  return `${toArabic(h)} س و${toArabic(m)} د`;
}

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function dayKey(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function hijriParts(date = new Date(), offsetDays = 0) {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + offsetDays);
  try {
    const parts = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).formatToParts(d);
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || '';
    return { day: get('day'), month: get('month'), year: get('year') };
  } catch (e) {
    return { day: '', month: '', year: '' };
  }
}

export const HIJRI_MONTHS = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

/** التاريخ الهجري بأرقام لاتينية للاستخدام في الحساب (تقويم أم القرى). */
export function hijriNumeric(date = new Date(), offsetDays = 0) {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + offsetDays);
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC',
    }).formatToParts(d);
    const get = (t) => parseInt((parts.find((p) => p.type === t) || {}).value || '0', 10);
    return { d: get('day'), m: get('month'), y: get('year') };
  } catch (e) {
    return { d: 0, m: 0, y: 0 };
  }
}

/** أول يوم ميلادي يوافق تاريخًا هجريًا معينًا (بحث مباشر حول تقدير حسابي). */
export function hijriToGregorian(y, m, d, offsetDays = 0) {
  const est = Date.UTC(622, 6, 16) + Math.round(((y - 1) * 354.367 + (m - 1) * 29.53 + (d - 1)) * 86400000);
  let best = new Date(est);
  for (let i = -45; i <= 45; i += 1) {
    const cand = new Date(est + i * 86400000);
    const h = hijriNumeric(cand, offsetDays);
    if (h.y === y && h.m === m && h.d === d) return cand;
    if (h.y === y && h.m === m && h.d === 1) best = cand;
  }
  return best;
}

export function hijriText(date = new Date(), offsetDays = 0) {
  const p = hijriParts(date, offsetDays);
  return `${p.day} ${p.month} ${p.year}`.trim();
}

export function gregorianText(date = new Date()) {
  try {
    const text = new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    return text.replace(/،/g, ' ·');
  } catch (e) {
    return date.toLocaleDateString('ar');
  }
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return 'طاب ليلك';
  if (h < 12) return 'صباح الخير';
  if (h < 16) return 'طاب نهارك';
  if (h < 19) return 'مساء الخير';
  return 'طاب مساؤك';
}

/* ------------------------------------------------------------------ *
 * إعدادات مساعدة
 * ------------------------------------------------------------------ */

export function methodInfo(id) {
  return METHODS[id] || METHODS[DEFAULT_METHOD];
}

export function computeOptions() {
  return {
    latitude: state.location.lat,
    longitude: state.location.lon,
    timeZone: state.location.tz || timeZoneOfDevice(),
    method: state.settings.method,
    madhab: state.settings.madhab,
    adjustments: state.settings.adjust,
    highLatitudeRule: 'middleOfTheNight',
  };
}

export function applyTheme() {
  const pref = state.settings.theme;
  const dark =
    pref === 'dark' ||
    (pref === 'auto' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#061a14' : '#f3ebdb');
}

/* ------------------------------------------------------------------ *
 * الموقع
 * ------------------------------------------------------------------ */

export function currentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('unsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos),
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60 * 1000 }
    );
  });
}

export function setLocation({ name, lat, lon, tz, source }) {
  state.location = {
    name,
    lat,
    lon,
    tz: tz || timeZoneOfDevice(),
    source: source || 'manual',
  };
  saveState();
}

export function nearestCity(lat, lon) {
  let best = null;
  let bestDist = Infinity;
  for (const city of CITIES) {
    const dLat = (city.lat - lat) * 111;
    const dLon = (city.lon - lon) * 111 * Math.cos((lat * Math.PI) / 180);
    const dist = Math.hypot(dLat, dLon);
    if (dist < bestDist) {
      bestDist = dist;
      best = city;
    }
  }
  return { city: best, km: bestDist };
}

/* ------------------------------------------------------------------ *
 * الأذكار والتسبيح
 * ------------------------------------------------------------------ */

export function adhkarProgress(occasionId, total) {
  const key = dayKey();
  const saved = state.adhkar[occasionId];
  if (!saved || saved.date !== key) {
    return { date: key, counts: new Array(total).fill(0) };
  }
  const counts = Array.isArray(saved.counts) ? saved.counts.slice(0, total) : [];
  while (counts.length < total) counts.push(0);
  return { date: key, counts };
}

export function saveAdhkarProgress(occasionId, progress) {
  state.adhkar[occasionId] = progress;
  saveState();
}

export function adhkarCompleted(occasion, progress) {
  return occasion.items.reduce(
    (sum, item, i) => sum + (progress.counts[i] >= item.count ? 1 : 0),
    0
  );
}

/* ------------------------------------------------------------------ *
 * إحصاءات اليوم — تُخزَّن في localStorage وتبقى بعد إغلاق التطبيق
 * ------------------------------------------------------------------ */

export const TASBIH_GOAL = 100;
export const ADHKAR_GOAL = 49; // أذكار الصباح ٢٥ + المساء ٢٤ من azkar.json

export function dayStats(key = dayKey()) {
  if (!state.stats) state.stats = { days: {} };
  if (!state.stats.days) state.stats.days = {};
  const days = state.stats.days;
  if (!days[key] || typeof days[key] !== 'object') {
    days[key] = { prayers: {}, tasbih: 0, adhkar: 0, fast: false, khatma: 0 };
  }
  const d = days[key];
  if (!d.prayers || typeof d.prayers !== 'object') d.prayers = {};
  if (typeof d.tasbih !== 'number') d.tasbih = 0;
  if (typeof d.adhkar !== 'number') d.adhkar = 0;
  if (typeof d.khatma !== 'number') d.khatma = 0;
  if (typeof d.fast !== 'boolean') d.fast = false;
  return d;
}

export function prayersDone(key = dayKey()) {
  const d = dayStats(key);
  return FARD_PRAYERS.filter((p) => d.prayers[p] === true).length;
}

export function togglePrayer(prayer, key = dayKey()) {
  const d = dayStats(key);
  d.prayers[prayer] = !d.prayers[prayer];
  saveState();
  return d.prayers[prayer];
}

/** نسبة إنجاز اليوم: صلوات ٥ + أذكار ٢٠ + تسبيح ١٠٠ (ثلاثة أثلاث متساوية). */
export function dayProgress(key = dayKey()) {
  const d = dayStats(key);
  const prayers = prayersDone(key) / FARD_PRAYERS.length;
  const adhkar = Math.min(1, d.adhkar / ADHKAR_GOAL);
  const tasbih = Math.min(1, d.tasbih / TASBIH_GOAL);
  return Math.round(((prayers + adhkar + tasbih) / 3) * 100);
}
