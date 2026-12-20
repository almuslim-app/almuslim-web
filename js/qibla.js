/*
 * qibla.js — اتجاه القبلة والمسافة إلى مكة المكرمة.
 */

const KAABA = { lat: 21.4224779, lon: 39.8251832 };
const R = 6371.0088;

const rad = (deg) => (deg * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

/** زاوية القبلة من الشمال الحقيقي (بالدرجات، ٠ = شمال، باتجاه عقارب الساعة). */
export function qiblaBearing(lat, lon) {
  const phi1 = rad(lat);
  const phi2 = rad(KAABA.lat);
  const dLambda = rad(KAABA.lon - lon);
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

/** المسافة بالكيلومترات إلى الكعبة (دائرة عظمى). */
export function distanceToKaaba(lat, lon) {
  const dLat = rad(KAABA.lat - lat);
  const dLon = rad(KAABA.lon - lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** أقرب اتجاه من الجهات الأربع لوصف الزاوية. */
export function bearingLabel(bearing) {
  const dirs = ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'];
  return dirs[Math.round(bearing / 45) % 8];
}
