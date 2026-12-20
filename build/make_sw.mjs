/*
 * make_sw.mjs — يولّد sw.js بقائمة الأصول ونسخة مبنية من محتوى الملفات.
 *
 * التشغيل:  node build/make_sw.mjs
 * يعيد توليد sw.js في جذر التطبيق بقائمة كل الملفات التي يحتاجها التطبيق
 * ليعمل دون إنترنت (الصفحة، الأنماط، السكربتات، الخطوط، الأيقونات، البيانات).
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const SKIP_DIRS = new Set(['build', 'node_modules', '.git']);
/* صفحات المصحف المصوّرة (٦٠٤ صورة، ٧٦ ميجا) لا تُخزَّن مسبقًا: كل صفحة تُخزَّن عند أول فتح لها. */
const SKIP_PATHS = ['data/mushaf/pages/'];
const SKIP_FILES = new Set(['sw.js', 'README.md', '.DS_Store']);

function walk(dir, base = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      out.push(...walk(full, rel));
    } else if (!SKIP_FILES.has(rel) && !SKIP_PATHS.some((p) => rel.startsWith(p))) {
      out.push(rel);
    }
  }
  return out;
}

const allFiles = walk(ROOT).sort();
/* الملفات الكبيرة (كتب الحديث والفقه) لا تُخزَّن مسبقًا: تُحمَّل عند أول فتح
 * ثم يحفظها الـService Worker في الذاكرة المؤقتة، فلا يتعطّل التثبيت بحجم ٥٨ ميجا. */
const PRECACHE_LIMIT = 2.5 * 1024 * 1024;
const files = allFiles.filter((f) => fs.statSync(path.join(ROOT, f)).size <= PRECACHE_LIMIT);
const deferred = allFiles.filter((f) => !files.includes(f));

const hash = crypto.createHash('sha1');
for (const file of allFiles) {
  hash.update(file);
  hash.update(fs.readFileSync(path.join(ROOT, file)));
}
const version = hash.digest('hex').slice(0, 10);

const sw = `/*
 * sw.js — مُولَّد تلقائيًا بواسطة build/make_sw.mjs. لا تعدّله يدويًا.
 *
 * استراتيجية العمل: تخزين مسبق لكل أصول التطبيق عند التثبيت، ثم الرد من
 * الذاكرة أولًا. بعد التثبيت لا يخرج أي طلب إلى الشبكة.
 */

const VERSION = 'almuslim-web-${version}';

const ASSETS = ${JSON.stringify(files, null, 2)};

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
`;

fs.writeFileSync(path.join(ROOT, 'sw.js'), sw);
console.log(
  `sw.js: ${files.length} أصلًا في التخزين المسبق، ${deferred.length} ملفًا كبيرًا يُخزَّن عند أول فتح، النسخة ${version}`
);
