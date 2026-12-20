/*
 * data.js — تحميل بيانات التطبيق المحزومة (القرآن والأذكار والآيات).
 * الملفات تُخدَم من ذاكرة التطبيق المؤقتة (Service Worker) فتعمل دون إنترنت.
 */

const cache = new Map();

function load(path) {
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(path, { cache: 'force-cache' }).then((res) => {
        if (!res.ok) throw new Error(`تعذر تحميل ${path}`);
        return res.json();
      })
    );
  }
  return cache.get(path);
}

export const loadQuran = () => load('data/quran.json');
export const loadAdhkar = () => load('data/adhkar.json');
export const loadVerses = () => load('data/verses.json');
export const loadSections = () => load('data/sections.json');
export const loadKhatma = () => load('data/khatma.json');

/** آية اليوم: تتغير يوميًا وتعود للبداية كل دورة. */
export function verseOfDay(verses, date = new Date()) {
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  return verses[((dayNumber % verses.length) + verses.length) % verses.length];
}
