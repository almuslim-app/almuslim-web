/*
 * build/import_apk.mjs — يستورد محتوى التطبيق المرجعي من ملفات الـAPK كما هي.
 *
 * المصدر: assets/ داخل app-release.apk (v1.0.17)
 * المخرَج: app/data/src/*  (نسخ حرفية، لا تعديل على النص)
 *          app/data/*.json (فهارس مُشتقّة: أرقام صفحات، أبواب، عناوين)
 *
 * التشغيل:  node build/import_apk.mjs [مسار assets]
 */

import fs from 'node:fs';
import path from 'node:path';

const SRC = process.argv[2] || process.env.APK_ASSETS || '/workspace/apk/x/assets';
const APP = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = path.join(APP, 'data');
const SRC_OUT = path.join(DATA, 'src');

const read = (rel) => JSON.parse(fs.readFileSync(path.join(SRC, rel), 'utf8'));
const write = (rel, obj, pretty = false) => {
  const out = path.join(DATA, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, pretty ? JSON.stringify(obj, null, 1) : JSON.stringify(obj));
  const kb = (fs.statSync(out).size / 1024).toFixed(0);
  console.log('  ✓', rel, kb + 'KB');
};
const copy = (rel, as) => {
  const out = path.join(SRC_OUT, as || rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.copyFileSync(path.join(SRC, rel), out);
  const kb = (fs.statSync(out).size / 1024).toFixed(0);
  console.log('  ✓ src/' + (as || rel), kb + 'KB');
};

if (!fs.existsSync(SRC)) {
  console.error('مسار assets غير موجود:', SRC);
  process.exit(1);
}

/* ---------------- القرآن ---------------- */
console.log('القرآن');
const uthmani = read('quran/quran-uthmani.json');
const surahIndex = read('quran/surahs.json');
const pages = read('quran/quran-pages.json');

const cleanName = (name) =>
  name.replace(/^سُورَةُ\s+/, '').replace(/[\u064B-\u0652]/g, '').replace(/\u0671/g, 'ا').trim();
const surahs = uthmani.data.surahs.map((s, i) => ({
  n: s.number,
  name: cleanName(s.name),
  type: s.revelationType,
  ayahs: s.ayahs.map((a) => a.text.replace(/^\uFEFF/, '').trim()),
  meta: s.ayahs.map((a) => ({
    p: a.page,
    j: a.juz,
    h: a.hizbQuarter,
    s: a.sajda ? 1 : 0,
  })),
}));
write('quran.json', {
  source: 'quran/quran-uthmani.json (Tanzil Uthmani) — من أصول التطبيق المرجعي v1.0.17',
  count: uthmani.data.surahs.reduce((n, s) => n + s.ayahs.length, 0),
  surahs,
});
write('quran-index.json', {
  source: 'quran/surahs.json',
  surahs: surahIndex.map((s) => ({
    n: s.number,
    name: cleanName(s.name),
    en: s.englishName,
    enT: s.englishNameTranslation,
    type: s.revelationType,
    count: s.numberOfAyahs,
  })),
});
write('quran-pages.json', pages);
copy('quran/quran-uthmani.json');
copy('quran/surahs.json');

/* ---------------- التفسير الميسر ---------------- */
console.log('التفسير');
const tafsir = read('tafsir/tafsir_muyassar.json');
const tafsirKeys = Object.keys(tafsir);
const tafsirIndex = {};
for (const k of tafsirKeys) {
  const [s, a] = k.split(':');
  (tafsirIndex[s] || (tafsirIndex[s] = [])).push(Number(a));
}
write('tafsir.json', tafsir);
write('tafsir-index.json', {
  source: 'tafsir/tafsir_muyassar.json — التفسير الميسّر (٥٢٧٨ آية)',
  count: tafsirKeys.length,
  surahs: Object.keys(tafsirIndex).map((s) => ({ n: Number(s), ayahs: tafsirIndex[s] })),
});
copy('tafsir/tafsir_muyassar.json');

/* ---------------- المختصر في التفسير ---------------- */
console.log('المختصر');
const mokhtasar = read('bank/mokhtasar.json');
write('mokhtasar.json', {
  title: mokhtasar.title,
  source: mokhtasar.source,
  attribution: mokhtasar.attribution,
  count: mokhtasar.count,
  entries: mokhtasar.entries.map(([s, a, text]) => [s, a, text]),
});
copy('bank/mokhtasar.json');

/* ---------------- الأذكار والأدعية ---------------- */
console.log('الأذكار');
const azkar = read('azkar/azkar.json');
write('azkar.json', {
  source: azkar.source,
  sourceUrl: azkar.sourceUrl,
  licenseNote: azkar.licenseNote,
  categories: azkar.categories.map((c) => ({
    key: c.key,
    title: c.title,
    items: c.items.map((i) => ({ id: i.id, text: i.text, repeat: i.repeat, source: i.source })),
  })),
});
copy('azkar/azkar.json');
copy('azkar/duas.json', 'duas-src.json');
const duas = read('azkar/duas.json');
write('duas.json', duas);

/* ---------------- بنك الحديث ---------------- */
console.log('الحديث');
const BOOKS = ['bukhari', 'muslim', 'tirmidhi', 'abudawud', 'nasai', 'ibnmajah'];
const hadithIndex = [];
for (const key of BOOKS) {
  const b = read(`bank/hadith-${key}.json`);
  const sections = [];
  let cur = null;
  b.entries.forEach((e, i) => {
    const title = e[3] || 'باب';
    if (!cur || cur.title !== title) {
      cur = { title, start: i, count: 0 };
      sections.push(cur);
    }
    cur.count += 1;
  });
  hadithIndex.push({
    key,
    title: b.title,
    book: b.book,
    source: b.source,
    attribution: b.attribution,
    count: b.entries.length,
    sections,
  });
  copy(`bank/hadith-${key}.json`);
}
write('hadith-index.json', { books: hadithIndex });

/* ---------------- الفقه ---------------- */
console.log('الفقه');
const fiqhBooks = [];
for (const [key, file] of [
  ['sunnah', 'fiqh/fiqh-sunnah.json'],
  ['muyassar', 'fiqh/fiqh-muyassar.json'],
]) {
  const f = read(file);
  fiqhBooks.push({
    key,
    title: f.title,
    author: f.author,
    publisher: f.publisher,
    edition: f.edition,
    source: f.source,
    attribution: f.attribution,
    headings: f.headings.length,
    pages: f.pages.length,
    toc: f.headings.map(([t, p, lvl]) => ({ t, p: Number(p), lvl: Number(lvl) })),
  });
  copy(file, `fiqh-${key}.json`);
}
write('fiqh-index.json', { books: fiqhBooks });

/* ---------------- رياض الصالحين ---------------- */
console.log('رياض الصالحين');
const riyad = read('riyad/riyad-bundled.json');
write('riyad.json', {
  source: riyad.source,
  books: riyad.books.map((b) => ({
    num: b.num,
    title: b.title_ar,
    chapters: b.chapters.map((c) => ({
      gid: c.gid,
      title: c.title_ar,
      count: c.count,
      hadith: (c.hadith || []).map((h) => ({ n: h.n, text: h.arabic, grade: h.grade || h.reference || '' })),
    })),
  })),
});
copy('riyad/riyad-bundled.json', 'riyad-src.json');

/* ---------------- المسابقة ---------------- */
console.log('المسابقة');
copy('quiz/quiz_questions.json', 'quiz-src.json');
write('quiz.json', read('quiz/quiz_questions.json'));

/* ---------------- المصحف المصوّر ---------------- */
console.log('المصحف');
const manifest = read('mushaf/manifest.json');
write('mushaf/manifest.json', manifest);

console.log('تم.');
