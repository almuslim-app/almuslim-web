/*
 * library.js — تحميل محتوى التطبيق من ملفات JSON منفصلة (من أصول التطبيق المرجعي).
 * كل ملف يُقرأ مرة واحدة ويُحفظ في الذاكرة، ويعمل دون إنترنت بعد أول فتح
 * لأن الـService Worker يخزّنه.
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
export const loadQuranIndex = () => load('data/quran-index.json');
export const loadTafsir = () => load('data/tafsir.json');
export const loadTafsirIndex = () => load('data/tafsir-index.json');
export const loadMokhtasar = () => load('data/mokhtasar.json');
export const loadAzkar = () => load('data/azkar.json');
export const loadDuas = () => load('data/duas.json');
export const loadHadithIndex = () => load('data/hadith-index.json');
export const loadHadithBook = (key) => load(`data/src/bank/hadith-${key}.json`);
export const loadFiqhIndex = () => load('data/fiqh-index.json');
export const loadFiqhBook = (key) => load(`data/src/fiqh-${key}.json`);
export const loadRiyad = () => load('data/riyad.json');
export const loadQuiz = () => load('data/quiz.json');
export const loadQuranPages = () => load('data/quran-pages.json');
export const loadMushafManifest = () => load('data/mushaf/manifest.json');

/** تطبيع النص العربي للبحث: بلا تشكيل ولا همزات ولا علامات. */
export function normalize(text) {
  return String(text || '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/[\u200B-\u200F\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** مقتطف حول أول تطابق. */
export function snippet(text, term, size = 120) {
  const norm = normalize(text);
  const at = norm.indexOf(normalize(term));
  if (at < 0) return text.slice(0, size) + (text.length > size ? '…' : '');
  const start = Math.max(0, at - 40);
  return (start > 0 ? '…' : '') + text.slice(start, start + size) + '…';
}
