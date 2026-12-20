/*
 * prayer.js — حساب مواقيت الصلاة على الجهاز.
 *
 * لا يوجد أي اتصال بالشبكة هنا: المواقيت تُحسب من إحداثيات المكان والتاريخ
 * باستخدام خوارزميات فلكية قياسية (Jean Meeus, Astronomical Algorithms).
 * الخوارزمية مطابقة لطريقة مكتبة adhan المعروفة، ومقارنة نتائجها ببيانات
 * الهيئة المصرية العامة للمساحة موجودة في build/verify_prayer.mjs.
 *
 * كل الأوقات تُحسب أولًا كساعات من منتصف ليل اليوم (UTC)، ثم تُحوَّل إلى
 * توقيت المكان المطلوب باستخدام قاعدة بيانات المناطق الزمنية في المتصفح
 * (Intl)، فتعمل مع التوقيت الصيفي دون أي اتصال.
 */

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

const sin = (d) => Math.sin(d * DEG);
const cos = (d) => Math.cos(d * DEG);
const tan = (d) => Math.tan(d * DEG);
const asin = (x) => Math.asin(x) * RAD;
const acos = (x) => Math.acos(x) * RAD;
const atan = (x) => Math.atan(x) * RAD;
const atan2 = (y, x) => Math.atan2(y, x) * RAD;

const unwind = (a) => a - 360 * Math.floor(a / 360);
const normalize = (n, max) => n - max * Math.floor(n / max);
const quadrantShift = (a) => (a >= -180 && a <= 180 ? a : a - 360 * Math.round(a / 360));
const trunc = Math.trunc;

/* ------------------------------------------------------------------ *
 * الفلك
 * ------------------------------------------------------------------ */

export function julianDay(year, month, day, hours = 0) {
  const Y = trunc(month > 2 ? year : year - 1);
  const M = trunc(month > 2 ? month : month + 12);
  const D = day + hours / 24;
  const A = trunc(Y / 100);
  const B = trunc(2 - A + trunc(A / 4));
  return trunc(365.25 * (Y + 4716)) + trunc(30.6001 * (M + 1)) + D + B - 1524.5;
}

const julianCentury = (jd) => (jd - 2451545.0) / 36525;

function meanSolarLongitude(T) {
  return unwind(280.4664567 + 36000.76983 * T + 0.0003032 * T * T);
}

function meanLunarLongitude(T) {
  return unwind(218.3165 + 481267.8813 * T);
}

function ascendingLunarNodeLongitude(T) {
  return unwind(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
}

function meanSolarAnomaly(T) {
  return unwind(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
}

function solarEquationOfTheCenter(T, M) {
  return (
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) +
    (0.019993 - 0.000101 * T) * sin(2 * M) +
    0.000289 * sin(3 * M)
  );
}

function apparentSolarLongitude(T, L0) {
  const longitude = L0 + solarEquationOfTheCenter(T, meanSolarAnomaly(T));
  const Omega = 125.04 - 1934.136 * T;
  return unwind(longitude - 0.00569 - 0.00478 * sin(Omega));
}

function meanObliquityOfTheEcliptic(T) {
  return 23.439291 - 0.013004167 * T - 0.0000001639 * T * T + 0.0000005036 * T * T * T;
}

function apparentObliquityOfTheEcliptic(T, Epsilon0) {
  return Epsilon0 + 0.00256 * cos(125.04 - 1934.136 * T);
}

function meanSiderealTime(T) {
  const JD = T * 36525 + 2451545.0;
  return unwind(
    280.46061837 +
      360.98564736629 * (JD - 2451545) +
      0.000387933 * T * T -
      (T * T * T) / 38710000
  );
}

function nutationInLongitude(L0, Lp, Omega) {
  return (
    (-17.2 / 3600) * sin(Omega) -
    (1.32 / 3600) * sin(2 * L0) -
    (0.23 / 3600) * sin(2 * Lp) +
    (0.21 / 3600) * sin(2 * Omega)
  );
}

function nutationInObliquity(L0, Lp, Omega) {
  return (
    (9.2 / 3600) * cos(Omega) +
    (0.57 / 3600) * cos(2 * L0) +
    (0.1 / 3600) * cos(2 * Lp) -
    (0.09 / 3600) * cos(2 * Omega)
  );
}

function solarCoordinates(jd) {
  const T = julianCentury(jd);
  const L0 = meanSolarLongitude(T);
  const Lp = meanLunarLongitude(T);
  const Omega = ascendingLunarNodeLongitude(T);
  const Lambda = apparentSolarLongitude(T, L0) * DEG;
  const Theta0 = meanSiderealTime(T);
  const dPsi = nutationInLongitude(L0, Lp, Omega);
  const dEpsilon = nutationInObliquity(L0, Lp, Omega);
  const Epsilon0 = meanObliquityOfTheEcliptic(T);
  const Epsilon = apparentObliquityOfTheEcliptic(T, Epsilon0) * DEG;

  return {
    declination: asin(Math.sin(Epsilon) * Math.sin(Lambda)),
    rightAscension: unwind(atan2(Math.cos(Epsilon) * Math.sin(Lambda), Math.cos(Lambda))),
    apparentSiderealTime: Theta0 + (dPsi * 3600 * cos(Epsilon0 + dEpsilon)) / 3600,
  };
}

function interpolate(y2, y1, y3, n) {
  const a = y2 - y1;
  const b = y3 - y2;
  return y2 + (n / 2) * (a + b + n * (b - a));
}

function interpolateAngles(y2, y1, y3, n) {
  const a = unwind(y2 - y1);
  const b = unwind(y3 - y2);
  return y2 + (n / 2) * (a + b + n * (b - a));
}

function approximateTransit(longitude, siderealTime, rightAscension) {
  const m0 = normalize((rightAscension + longitude * -1 - siderealTime) / 360, 1);
  const expected = normalize((12.0 - longitude / 15.0) / 24.0, 1);
  if (m0 - expected > 0.5) return m0 - 1.0;
  if (expected - m0 > 0.5) return m0 + 1.0;
  return m0;
}

function correctedTransit(m0, longitude, siderealTime, ra, prevRa, nextRa) {
  const Theta = unwind(siderealTime + 360.985647 * m0);
  const a = unwind(interpolateAngles(ra, prevRa, nextRa, m0));
  const H = quadrantShift(Theta - longitude * -1 - a);
  return (m0 + H / -360) * 24;
}

function altitudeOfCelestialBody(latitude, declination, hourAngle) {
  return asin(
    sin(latitude) * sin(declination) + cos(latitude) * cos(declination) * cos(hourAngle)
  );
}

function correctedHourAngle(
  m0, angle, latitude, longitude, afterTransit,
  siderealTime, ra, prevRa, nextRa, declination, prevDecl, nextDecl
) {
  const term1 = sin(angle) - sin(latitude) * sin(declination);
  const term2 = cos(latitude) * cos(declination);
  const H0 = acos(term1 / term2);
  const m = afterTransit ? m0 + H0 / 360 : m0 - H0 / 360;
  const Theta = unwind(siderealTime + 360.985647 * m);
  const a = unwind(interpolateAngles(ra, prevRa, nextRa, m));
  const delta = interpolate(declination, prevDecl, nextDecl, m);
  const H = Theta - longitude * -1 - a;
  const h = altitudeOfCelestialBody(latitude, delta, H);
  const dm = (h - angle) / (360 * cos(delta) * cos(latitude) * sin(H));
  return (m + dm) * 24;
}

function solarTimeFor(year, month, day, latitude, longitude) {
  const jd = julianDay(year, month, day);
  const s = solarCoordinates(jd);
  const sp = solarCoordinates(jd - 1);
  const sn = solarCoordinates(jd + 1);
  const m0 = approximateTransit(longitude, s.apparentSiderealTime, s.rightAscension);

  const hourAngle = (angle, afterTransit) =>
    correctedHourAngle(
      m0, angle, latitude, longitude, afterTransit,
      s.apparentSiderealTime, s.rightAscension, sp.rightAscension, sn.rightAscension,
      s.declination, sp.declination, sn.declination
    );

  return {
    transit: correctedTransit(
      m0, longitude, s.apparentSiderealTime,
      s.rightAscension, sp.rightAscension, sn.rightAscension
    ),
    sunrise: hourAngle(-50 / 60, false),
    sunset: hourAngle(-50 / 60, true),
    hourAngle,
    afternoon(shadowLength) {
      const tangent = Math.abs(latitude - s.declination);
      const inverse = shadowLength + tan(tangent);
      return hourAngle(atan(1.0 / inverse), true);
    },
  };
}

/* ------------------------------------------------------------------ *
 * طرق الحساب
 * ------------------------------------------------------------------ */

export const METHODS = {
  egyptian: {
    id: 'egyptian',
    name: 'الهيئة المصرية العامة للمساحة',
    short: 'مصر',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  mwl: {
    id: 'mwl',
    name: 'رابطة العالم الإسلامي',
    short: 'رابطة العالم',
    fajrAngle: 18,
    ishaAngle: 17,
  },
  ummAlQura: {
    id: 'ummAlQura',
    name: 'جامعة أم القرى — مكة المكرمة',
    short: 'أم القرى',
    fajrAngle: 18.5,
    ishaInterval: 90,
  },
  isna: {
    id: 'isna',
    name: 'الجمعية الإسلامية لأمريكا الشمالية',
    short: 'أمريكا الشمالية',
    fajrAngle: 15,
    ishaAngle: 15,
  },
  karachi: {
    id: 'karachi',
    name: 'جامعة العلوم الإسلامية — كراتشي',
    short: 'كراتشي',
    fajrAngle: 18,
    ishaAngle: 18,
  },
  dubai: {
    id: 'dubai',
    name: 'دائرة الشؤون الإسلامية — دبي',
    short: 'دبي',
    fajrAngle: 18.2,
    ishaAngle: 18.2,
  },
};

export const DEFAULT_METHOD = 'egyptian';

/* ------------------------------------------------------------------ *
 * الحساب
 * ------------------------------------------------------------------ */

const PRAYER_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

const roundToMinute = (hours) => Math.floor(hours * 60 + 0.5) / 60;

/**
 * يحسب المواقيت لليوم المطلوب (بتاريخ ميلادي محلي).
 * يعيد ساعات من منتصف ليل ذلك اليوم بتوقيت UTC (رقم عشري).
 */
export function timesInUTCHours({ year, month, day, latitude, longitude, method, madhab, adjustments, highLatitudeRule }) {
  const m = typeof method === 'string' ? METHODS[method] || METHODS[DEFAULT_METHOD] : method;
  const shadowLength = madhab === 'hanafi' ? 2 : 1;

  const today = solarTimeFor(year, month, day, latitude, longitude);
  const tomorrowDate = addDays(year, month, day, 1);
  const tomorrow = solarTimeFor(tomorrowDate.year, tomorrowDate.month, tomorrowDate.day, latitude, longitude);

  const night = tomorrow.sunrise + 24 - today.sunset;

  const portions = nightPortions(highLatitudeRule, m);
  const safeFajr = today.sunrise - portions.fajr * night;
  const safeIsha = today.sunset + portions.isha * night;

  let fajr = today.hourAngle(-m.fajrAngle, false);
  if (!isFinite(fajr) || safeFajr > fajr) fajr = safeFajr;

  let isha;
  if (m.ishaInterval > 0) {
    isha = today.sunset + m.ishaInterval / 60;
  } else {
    isha = today.hourAngle(-m.ishaAngle, true);
    if (!isFinite(isha) || safeIsha < isha) isha = safeIsha;
  }

  const raw = {
    fajr,
    sunrise: today.sunrise,
    dhuhr: today.transit,
    asr: today.afternoon(shadowLength),
    maghrib: today.sunset,
    isha,
  };

  const out = {};
  for (const key of PRAYER_KEYS) {
    const adjust = (adjustments && adjustments[key]) || 0;
    out[key] = roundToMinute(raw[key] + adjust / 60);
  }
  out.sunset = roundToMinute(today.sunset);
  return out;
}

function nightPortions(rule, method) {
  const fajrAngle = method.fajrAngle;
  const ishaAngle = method.ishaAngle || fajrAngle;
  if (rule === 'seventh') return { fajr: 1 / 7, isha: 1 / 7 };
  if (rule === 'twilightAngle') return { fajr: fajrAngle / 60, isha: ishaAngle / 60 };
  return { fajr: 1 / 2, isha: 1 / 2 };
}

function addDays(year, month, day, delta) {
  const d = new Date(Date.UTC(year, month - 1, day));
  d.setUTCDate(d.getUTCDate() + delta);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/* ------------------------------------------------------------------ *
 * المناطق الزمنية
 * ------------------------------------------------------------------ */

const formatterCache = new Map();

function zoneFormatter(timeZone) {
  if (!formatterCache.has(timeZone)) {
    formatterCache.set(
      timeZone,
      new Intl.DateTimeFormat('en-US', {
        timeZone,
        hourCycle: 'h23',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
      })
    );
  }
  return formatterCache.get(timeZone);
}

/** فرق التوقيت (بالمللي ثانية) للمنطقة الزمنية عند لحظة معينة. */
export function zoneOffsetMs(utcMs, timeZone) {
  if (!timeZone || timeZone === 'UTC') return 0;
  const parts = zoneFormatter(timeZone).formatToParts(new Date(utcMs));
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  const asUTC = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUTC - Math.floor(utcMs / 1000) * 1000;
}

/** يحوّل وقتًا جداريًا (مُشفَّر كـ UTC) إلى لحظة حقيقية في المنطقة الزمنية. */
export function wallToInstant(wallMs, timeZone) {
  if (!timeZone) return wallMs;
  let guess = wallMs - zoneOffsetMs(wallMs, timeZone);
  guess = wallMs - zoneOffsetMs(guess, timeZone);
  return guess;
}

/** يحوّل لحظة حقيقية إلى وقت جداري (مُشفَّر كـ UTC) في المنطقة الزمنية. */
export function instantToWall(instantMs, timeZone) {
  return instantMs + zoneOffsetMs(instantMs, timeZone);
}

export function timeZoneOfDevice() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo';
  } catch (e) {
    return 'Africa/Cairo';
  }
}

/**
 * المواقيت الكاملة ليوم محلي في منطقة زمنية.
 * يعيد { fajr: Date, sunrise: Date, ... } كلحظات حقيقية،
 * و { wall: { fajr: {h, m}, ... } } كأوقات جدارية للعرض.
 */
export function prayerTimes({ date, latitude, longitude, timeZone, method, madhab, adjustments, highLatitudeRule }) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const hours = timesInUTCHours({ year, month, day, latitude, longitude, method, madhab, adjustments, highLatitudeRule });
  const base = Date.UTC(year, month - 1, day);

  const times = {};
  const wall = {};
  for (const key of PRAYER_KEYS) {
    const instantMs = base + hours[key] * 3600 * 1000;
    times[key] = new Date(instantMs);
    const w = new Date(instantToWall(instantMs, timeZone));
    wall[key] = { h: w.getUTCHours(), m: w.getUTCMinutes(), hours: hours[key] };
  }
  return { times, wall, hours };
}

/** الصلاة القادمة والحالية بالنسبة للحظة معينة. */
export function prayerState(pt, now) {
  const order = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const t = now.getTime();
  let next = null;
  let current = null;
  for (const key of order) {
    const ms = pt.times[key].getTime();
    if (ms > t) { next = key; break; }
    current = key;
  }
  return { next, current };
}

export function formatTime({ h, m }, use24 = false) {
  const mm = String(m).padStart(2, '0');
  if (use24) return `${String(h).padStart(2, '0')}:${mm}`;
  const period = h < 12 ? 'ص' : 'م';
  let hh = h % 12;
  if (hh === 0) hh = 12;
  return `${hh}:${mm} ${period}`;
}

export const PRAYER_LABELS = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};
