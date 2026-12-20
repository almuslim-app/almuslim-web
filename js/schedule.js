/*
 * schedule.js — جدول اليوم: الصلاة القادمة، السابقة، والتقدّم بينهما.
 */

import { PRAYERS, PRAYER_NAMES } from './core.js';
import { prayerTimes } from './prayer.js';

export function timesFor(ctx, date) {
  return prayerTimes({ date, ...ctx.options() });
}

/**
 * يعيد { today, tomorrow, next, prev, current, progress, remaining }
 * حيث next/prev كائنان { key, at } و progress كسر بين ٠ و١.
 */
export function schedule(ctx, now = new Date()) {
  const today = timesFor(ctx, now);
  const tomorrowDate = new Date(now);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = timesFor(ctx, tomorrowDate);

  const entries = PRAYERS.map((key) => ({ key, at: today.times[key] }));

  let next = entries.find((entry) => entry.at.getTime() > now.getTime());
  let prev = null;

  if (next) {
    const index = PRAYERS.indexOf(next.key);
    prev = index > 0 ? entries[index - 1] : null;
    if (!prev) {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      const yTimes = timesFor(ctx, yesterday);
      prev = { key: 'isha', at: yTimes.times.isha };
    }
  } else {
    prev = { key: 'isha', at: today.times.isha };
    next = { key: 'fajr', at: tomorrow.times.fajr, tomorrow: true };
  }

  // الصلاة الحالية (آخر صلاة مكتوبة دخل وقتها)
  let current = null;
  for (const entry of entries) {
    if (entry.key === 'sunrise') continue;
    if (entry.at.getTime() <= now.getTime()) current = entry;
  }

  const span = next.at.getTime() - prev.at.getTime();
  const progress = span > 0 ? Math.min(1, Math.max(0, (now.getTime() - prev.at.getTime()) / span)) : 0;
  const remaining = Math.max(0, next.at.getTime() - now.getTime());

  return { today, tomorrow, next, prev, current, progress, remaining };
}

export function label(key) {
  return PRAYER_NAMES[key] || key;
}
