/*
 * daily.js — آية اليوم وحديث اليوم.
 * الآية تُقرأ من نص المصحف المحزوم (نفس ملف quran.json) فلا خطأ في النقل،
 * والأحاديث مكتوبة بنصّها ومصدرها في نفس الملف.
 */

import { loadVerses, verseOfDay } from './data.js';

export const HADITH = [
  { text: 'لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه', ref: 'صحيح البخاري (١٣)' },
  { text: 'من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت', ref: 'صحيح البخاري (٦٠١١)' },
  { text: 'إن الله جميل يحب الجمال', ref: 'صحيح مسلم (٩١)' },
  { text: 'اتق الله حيثما كنت، وأتبع السيئة الحسنة تمحها، وخالق الناس بخلق حسن', ref: 'سنن الترمذي (١٩٨٧)' },
  { text: 'الدين النصيحة', ref: 'صحيح مسلم (٥٥)' },
  { text: 'المسلم من سلم المسلمون من لسانه ويده', ref: 'صحيح البخاري (١٠)' },
  { text: 'من سلك طريقًا يبتغي فيه علمًا سهل الله له طريقًا إلى الجنة', ref: 'صحيح مسلم (٢٦٩٩)' },
  { text: 'تبسمك في وجه أخيك صدقة', ref: 'سنن الترمذي (١٩٥٦)' },
];

function dayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

export function hadithOfDay(date = new Date()) {
  const n = dayNumber(date);
  return HADITH[((n % HADITH.length) + HADITH.length) % HADITH.length];
}

export async function ayahOfDay(date = new Date()) {
  try {
    const verses = await loadVerses();
    const v = verseOfDay(verses, date);
    if (!v) return null;
    return { text: v.text, surahName: v.surahName, surah: v.surah, ayah: v.ayah };
  } catch (e) {
    return null;
  }
}
