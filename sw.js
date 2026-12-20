/*
 * sw.js — مُولَّد تلقائيًا بواسطة build/make_sw.mjs. لا تعدّله يدويًا.
 *
 * استراتيجية العمل: تخزين مسبق لكل أصول التطبيق عند التثبيت، ثم الرد من
 * الذاكرة أولًا. بعد التثبيت لا يخرج أي طلب إلى الشبكة.
 */

const VERSION = 'almuslim-web-66625fb02b';

const ASSETS = [
  "assets/art/app-icon.jpg",
  "assets/art/bg-dawn.jpg",
  "assets/art/bg-day.jpg",
  "assets/art/bg-day2.jpg",
  "assets/art/bg-night.jpg",
  "assets/art/bg-sunset.jpg",
  "assets/art/compass.jpg",
  "assets/art/frame-beads.png",
  "assets/art/frame-book.png",
  "assets/art/frame-crescent.png",
  "assets/art/frame-hands.png",
  "assets/art/icon-adhkar.jpg",
  "assets/art/icon-duas.jpg",
  "assets/art/icon-fiqh.jpg",
  "assets/art/icon-hijri.jpg",
  "assets/art/icon-hikma.jpg",
  "assets/art/icon-khatma.jpg",
  "assets/art/icon-names.jpg",
  "assets/art/icon-qibla.jpg",
  "assets/art/icon-quiz.jpg",
  "assets/art/icon-quran.jpg",
  "assets/art/icon-ruqya.jpg",
  "assets/art/icon-stories.jpg",
  "assets/art/logo-wide.png",
  "assets/art/logo.jpg",
  "assets/fonts/amiri-400-normal.woff2",
  "assets/fonts/amiri-700-normal.woff2",
  "assets/fonts/ibm-plex-sans-arabic-300-normal.woff2",
  "assets/fonts/ibm-plex-sans-arabic-400-normal.woff2",
  "assets/fonts/ibm-plex-sans-arabic-500-normal.woff2",
  "assets/fonts/ibm-plex-sans-arabic-600-normal.woff2",
  "assets/fonts/ibm-plex-sans-arabic-700-normal.woff2",
  "assets/icons/favicon.svg",
  "assets/icons/icon-180.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png",
  "assets/icons/icon.svg",
  "css/app.css",
  "css/brand.css",
  "css/library.css",
  "css/sections.css",
  "css/v2.css",
  "data/adhkar.json",
  "data/azkar.json",
  "data/duas.json",
  "data/fiqh-index.json",
  "data/hadith-index.json",
  "data/khatma.json",
  "data/mokhtasar.json",
  "data/mushaf/manifest.json",
  "data/names.json",
  "data/quiz.json",
  "data/quran-index.json",
  "data/quran-pages.json",
  "data/quran.json",
  "data/riyad.json",
  "data/sections.json",
  "data/src/azkar/azkar.json",
  "data/src/bank/mokhtasar.json",
  "data/src/duas-src.json",
  "data/src/fiqh-muyassar.json",
  "data/src/quiz-src.json",
  "data/src/quran/quran-uthmani.json",
  "data/src/quran/surahs.json",
  "data/src/riyad-src.json",
  "data/src/tafsir/tafsir_muyassar.json",
  "data/tafsir-index.json",
  "data/tafsir.json",
  "data/verses.json",
  "index.html",
  "js/app.js",
  "js/brand.js",
  "js/core.js",
  "js/daily.js",
  "js/data.js",
  "js/library.js",
  "js/prayer.js",
  "js/qibla.js",
  "js/schedule.js",
  "js/screens/about.js",
  "js/screens/adhan.js",
  "js/screens/adhkar.js",
  "js/screens/breathe.js",
  "js/screens/companion.js",
  "js/screens/day.js",
  "js/screens/fiqh.js",
  "js/screens/hadith.js",
  "js/screens/hijri.js",
  "js/screens/home.js",
  "js/screens/khatma.js",
  "js/screens/mokhtasar.js",
  "js/screens/more.js",
  "js/screens/mushaf.js",
  "js/screens/names.js",
  "js/screens/pending.js",
  "js/screens/prayer.js",
  "js/screens/qibla.js",
  "js/screens/quiz.js",
  "js/screens/quran.js",
  "js/screens/radio.js",
  "js/screens/riyad.js",
  "js/screens/section.js",
  "js/screens/sections.js",
  "js/screens/settings.js",
  "js/screens/stub.js",
  "js/screens/tafsir.js",
  "js/screens/tasbih.js",
  "js/ui.js",
  "manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('index.html').then((hit) => hit || fetch(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('index.html'));
    })
  );
});
