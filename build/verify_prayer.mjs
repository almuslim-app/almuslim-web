/* مقارنة حساب المواقيت المحلي ببيانات واجهة Aladhan (مرجع خارجي) */
import fs from 'node:fs';
import path from 'node:path';
import { prayerTimes, METHODS } from '../js/prayer.js';

const dir = new URL('./fixtures/', import.meta.url).pathname;
const methodMap = { 5: 'egyptian', 4: 'ummAlQura', 3: 'mwl' };
const cities = {
  cairo: { lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  alexandria: { lat: 31.2001, lon: 29.9187, tz: 'Africa/Cairo' },
  aswan: { lat: 24.0889, lon: 32.8998, tz: 'Africa/Cairo' },
  mecca: { lat: 21.4225, lon: 39.8262, tz: 'Asia/Riyadh' },
};

let maxDiff = 0, checks = 0, fails = [];
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const m = file.match(/^(\w+)_(\d{2})-(\d{2})-(\d{4})_m(\d)\.json$/);
  if (!m) continue;
  const [, city, dd, mm, yyyy, methodNum] = m;
  const c = cities[city];
  const ref = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).data.timings;
  const date = new Date(Date.UTC(+yyyy, +mm - 1, +dd));
  const local = new Date(+yyyy, +mm - 1, +dd);
  const pt = prayerTimes({
    date: local, latitude: c.lat, longitude: c.lon, timeZone: c.tz,
    method: methodMap[methodNum], madhab: 'shafi',
  });
  for (const key of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    const label = key[0].toUpperCase() + key.slice(1);
    const [h, mi] = ref[label].split(':').map(Number);
    const mine = pt.wall[key].h * 60 + pt.wall[key].m;
    const theirs = h * 60 + mi;
    const diff = Math.abs(mine - theirs);
    checks++;
    maxDiff = Math.max(maxDiff, diff);
    if (diff > 1) fails.push(`${file} ${key}: mine ${pt.wall[key].h}:${pt.wall[key].m} vs ${ref[label]} (${diff}m)`);
  }
}
console.log(`checks=${checks} maxDiffMinutes=${maxDiff} failures=${fails.length}`);
fails.slice(0, 20).forEach((f) => console.log('  ', f));
if (fails.length) process.exitCode = 1;
