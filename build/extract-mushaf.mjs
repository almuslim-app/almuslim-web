/*
 * extract-mushaf.mjs — يستخرج صور صفحات المصحف (٦٠٤ صفحة) من ملف الـAPK
 * إلى مجلد التطبيق data/mushaf/pages/.
 *
 * الاستخدام:
 *   node extract-mushaf.mjs /path/to/app-release.apk
 *
 * الـAPK الرسمي: https://github.com/almuslim-app/al-muslim-app/releases/download/v1.0.17/app-release.apk
 * بعد الاستخراج تعمل صور المصحف في التطبيق مباشرة، وتُخزَّن كل صفحة على الجهاز
 * عند أول فتح لها.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const apk = process.argv[2];
if (!apk || !fs.existsSync(apk)) {
  console.error('مرِّر مسار ملف الـAPK. مثال: node extract-mushaf.mjs app-release.apk');
  process.exit(1);
}

const APP = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(APP, 'data', 'mushaf', 'pages');
fs.mkdirSync(out, { recursive: true });

try {
  execFileSync('unzip', ['-o', '-q', apk, 'assets/mushaf/*.webp', '-d', path.join(APP, '.mushaf-tmp')], {
    stdio: 'inherit',
  });
} catch (e) {
  console.error('تعذّر فك الـAPK. تأكد أن unzip مثبّت.');
  process.exit(1);
}

const tmp = path.join(APP, '.mushaf-tmp', 'assets', 'mushaf');
let n = 0;
for (const file of fs.readdirSync(tmp)) {
  if (!file.endsWith('.webp')) continue;
  fs.copyFileSync(path.join(tmp, file), path.join(out, file));
  n += 1;
}
fs.rmSync(path.join(APP, '.mushaf-tmp'), { recursive: true, force: true });
console.log(`تم استخراج ${n} صفحة إلى data/mushaf/pages/`);
