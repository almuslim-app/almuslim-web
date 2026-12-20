/*
 * app.js — تشغيل التطبيق: التوجيه، شريط التنقل، والمؤقّت.
 */

import {
  state,
  loadState,
  saveState,
  applyTheme,
  computeOptions,
  dayKey,
  PRAYER_NAMES,
} from './core.js';
import { timesFor, schedule } from './schedule.js';
import { icon, qs, qsa, toast, closeSheet } from './ui.js';
import * as Home from './screens/home.js';
import * as More from './screens/more.js';
import * as Pending from './screens/pending.js';
import * as Section from './screens/section.js';
import * as Khatma from './screens/khatma.js';
import * as Quiz from './screens/quiz.js';
import * as Hijri from './screens/hijri.js';
import * as Prayer from './screens/prayer.js';
import * as Qibla from './screens/qibla.js';
import * as Quran from './screens/quran.js';
import * as Adhkar from './screens/adhkar.js';
import * as Tasbih from './screens/tasbih.js';
import * as Settings from './screens/settings.js';
import * as Adhan from './screens/adhan.js';
import * as Day from './screens/day.js';
import * as Companion from './screens/companion.js';
import * as Breathe from './screens/breathe.js';
import * as About from './screens/about.js';
import * as Radio from './screens/radio.js';
import * as Sections from './screens/sections.js';
import * as Stub from './screens/stub.js';
import * as Tafsir from './screens/tafsir.js';
import * as Hadith from './screens/hadith.js';
import * as Mokhtasar from './screens/mokhtasar.js';
import * as Fiqh from './screens/fiqh.js';
import * as Riyad from './screens/riyad.js';
import * as Mushaf from './screens/mushaf.js';
import * as Names from './screens/names.js';

const TABS = [
  { id: 'home', label: 'الرئيسية', icon: 'home', path: '/home' },
  { id: 'quran', label: 'القرآن', icon: 'book', path: '/quran' },
  { id: 'adhkar', label: 'الأذكار', icon: 'beads', path: '/adhkar', mid: true },
  { id: 'tasbih', label: 'السبحة', icon: 'counter', path: '/tasbih' },
  { id: 'qibla', label: 'القبلة', icon: 'compass', path: '/qibla' },
];

const ROUTES = [
  { re: /^\/home\/?$/, mod: Home, tab: 'home' },
  { re: /^\/prayer\/?$/, mod: Prayer, tab: 'home' },
  { re: /^\/qibla\/?$/, mod: Qibla, tab: 'qibla' },
  { re: /^\/day\/?$/, mod: Day, tab: 'home' },
  { re: /^\/companion\/?$/, mod: Companion, tab: 'home' },
  { re: /^\/breathe\/?$/, mod: Breathe, tab: 'home' },
  { re: /^\/about\/?$/, mod: About, tab: null },
  { re: /^\/radio\/?$/, mod: Radio, tab: null },
  { re: /^\/soon\/radio\/?$/, mod: Radio, tab: null },
  { re: /^\/sections\/?$/, mod: Sections, tab: null },
  { re: /^\/quran\/?$/, mod: Quran, tab: 'quran' },
  { re: /^\/quran\/(\d+)(?:\/(\d+))?\/?$/, mod: Quran, fn: 'mountReader', tab: 'quran', params: ['surah', 'ayah'] },
  { re: /^\/bookmarks\/?$/, mod: Quran, fn: 'mountBookmarks', tab: 'quran' },
  { re: /^\/adhkar\/?$/, mod: Adhkar, tab: 'adhkar' },
  { re: /^\/adhkar\/([\w-]+)\/?$/, mod: Adhkar, fn: 'mountDetail', tab: 'adhkar', params: ['id'] },
  { re: /^\/tasbih\/?$/, mod: Tasbih, tab: 'tasbih' },
  { re: /^\/more\/?$/, mod: More, tab: 'more' },
  { re: /^\/khatma\/?$/, mod: Khatma, tab: 'more' },
  { re: /^\/quiz\/?$/, mod: Quiz, tab: 'more' },
  { re: /^\/hijri\/?$/, mod: Hijri, tab: 'more' },
  { re: /^\/tafsir\/?$/, mod: Tafsir, tab: 'quran' },
  { re: /^\/tafsir\/(\d+)(?:\/(\d+))?\/?$/, mod: Tafsir, fn: 'mountSurah', tab: 'quran', params: ['surah', 'ayah'] },
  { re: /^\/hadith\/?$/, mod: Hadith, tab: 'more' },
  { re: /^\/hadith\/([\w-]+)\/?$/, mod: Hadith, fn: 'mountBook', tab: 'more', params: ['book'] },
  { re: /^\/hadith\/([\w-]+)\/([\w-]+)\/?$/, mod: Hadith, fn: 'mountSection', tab: 'more', params: ['book', 'section'] },
  { re: /^\/mokhtasar\/?$/, mod: Mokhtasar, tab: 'more' },
  { re: /^\/mokhtasar\/(\d+)\/?$/, mod: Mokhtasar, fn: 'mountSurah', tab: 'more', params: ['surah'] },
  { re: /^\/fiqh\/?$/, mod: Fiqh, tab: 'more' },
  { re: /^\/fiqh\/([\w-]+)\/?$/, mod: Fiqh, fn: 'mountBook', tab: 'more', params: ['book'] },
  { re: /^\/fiqh\/([\w-]+)\/(\d+)\/?$/, mod: Fiqh, fn: 'mountPage', tab: 'more', params: ['book', 'h'] },
  { re: /^\/riyad\/?$/, mod: Riyad, tab: 'more' },
  { re: /^\/riyad\/(\d+)\/?$/, mod: Riyad, fn: 'mountBook', tab: 'more', params: ['book'] },
  { re: /^\/riyad\/(\d+)\/(\d+)\/?$/, mod: Riyad, fn: 'mountChapter', tab: 'more', params: ['book', 'chapter'] },
  { re: /^\/names\/?$/, mod: Names, tab: 'more' },
  { re: /^\/mushaf\/?$/, mod: Mushaf, tab: 'quran' },
  { re: /^\/mushaf\/(\d+)\/?$/, mod: Mushaf, tab: 'quran', params: ['page'] },
  { re: /^\/quiz\/run\/([\w-]+)\/?$/, mod: Quiz, fn: 'mountRun', tab: 'more', params: ['cat'] },
  { re: /^\/duas\/?$/, mod: Adhkar, fn: 'mountDuas', tab: 'adhkar' },
  { re: /^\/sec\/([\w-]+)\/?$/, mod: Section, tab: 'more', params: ['kind'] },
  { re: /^\/soon\/([\w-]+)\/?$/, mod: Stub, fn: 'mount', tab: null, params: ['id'] },
  { re: /^\/settings\/?$/, mod: Settings, tab: null },
  { re: /^\/adhan\/?$/, mod: Adhan, tab: 'prayer' },
];

const ctx = {
  state,
  save: saveState,
  navigate,
  toast,
  closeSheet,
  options: computeOptions,
  times: (date) => timesFor(ctx, date),
  schedule: (now) => schedule(ctx, now),
  reload: () => render(),
  applyTheme,
};

let active = null;
let lastDay = dayKey();
let currentTab = 'home';

export function navigate(path) {
  if (location.hash === `#${path}`) {
    render();
    return;
  }
  location.hash = `#${path}`;
}

function currentPath() {
  const raw = location.hash.replace(/^#/, '');
  return raw || '/home';
}

function matchRoute(path) {
  for (const route of ROUTES) {
    const m = path.match(route.re);
    if (m) {
      const params = {};
      (route.params || []).forEach((name, i) => {
        params[name] = m[i + 1];
      });
      return { route, params };
    }
  }
  return null;
}

function renderNav() {
  const nav = document.getElementById('tabbar');
  nav.classList.add('tabbar--five');
  nav.innerHTML = TABS.map(
    (tab) =>
      tab.mid
        ? `<a class="tab tab--mid ${tab.id === currentTab ? 'tab--active' : ''}" href="#${tab.path}"
             aria-current="${tab.id === currentTab ? 'page' : 'false'}">
             <span class="tab__disc">${icon(tab.icon)}</span>
             <span class="tab__cap">${tab.label}</span>
           </a>`
        : `<a class="tab ${tab.id === currentTab ? 'tab--active' : ''}" href="#${tab.path}"
             aria-current="${tab.id === currentTab ? 'page' : 'false'}">
             ${icon(tab.icon)}
             <span>${tab.label}</span>
           </a>`
  ).join('');
}

async function render() {
  const path = currentPath();
  const match = matchRoute(path);
  if (!match) {
    navigate('/home');
    return;
  }

  currentTab = match.route.tab || currentTab;
  renderNav();

  const root = document.getElementById('app');
  if (active && typeof active.destroy === 'function') {
    try {
      active.destroy();
    } catch (e) {
      /* تجاهل */
    }
  }
  active = null;
  closeSheet();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

  const mountFn = match.route.fn ? match.route.mod[match.route.fn] : match.route.mod.mount;
  try {
    root.innerHTML = '';
    const result = await mountFn(root, match.params, ctx);
    active = result || null;
    if (active && typeof active.tick === 'function') active.tick(new Date());
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  } catch (err) {
    console.error(err);
    root.innerHTML = `
      <div class="screen">
        <div class="card empty" style="margin-top:60px">
          ${icon('info')}
          <p>تعذّر عرض هذه الصفحة.</p>
          <p style="margin-top:10px"><button class="btn btn--sm" data-retry>المحاولة مرة أخرى</button></p>
        </div>
      </div>`;
    const retry = qs('[data-retry]', root);
    if (retry) retry.addEventListener('click', render);
  }
}

/* --- الأذان: تنبيه داخل التطبيق عند دخول الوقت --- */

let audioCtx = null;
const notified = new Set();

function chime() {
  if (!state.settings.adhanSound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.42);
      gain.gain.linearRampToValueAtTime(0.12, now + i * 0.42 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.42 + 1.5);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now + i * 0.42);
      osc.stop(now + i * 0.42 + 1.6);
    });
  } catch (e) {
    /* الصوت غير متاح */
  }
}

function checkAdhan(now) {
  if (!state.settings.adhanAlert) return;
  const pt = timesFor(ctx, now);
  for (const key of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    const at = pt.times[key];
    const diff = now.getTime() - at.getTime();
    const id = `${dayKey(now)}-${key}`;
    if (diff >= 0 && diff < 60000 && !notified.has(id)) {
      notified.add(id);
      toast(`حان الآن وقت ${PRAYER_NAMES[key]}`);
      chime();
      if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('سكينة', { body: `حان الآن وقت ${PRAYER_NAMES[key]}` });
        } catch (e) {
          /* بعض المتصفحات تحتاج Service Worker */
        }
      }
    }
  }
}

/* --- التشغيل --- */

function tick() {
  const now = new Date();
  if (dayKey(now) !== lastDay) {
    lastDay = dayKey(now);
    render();
    return;
  }
  if (active && typeof active.tick === 'function') {
    try {
      active.tick(now);
    } catch (e) {
      /* لا نوقف المؤقّت بسبب خطأ في شاشة */
    }
  }
  checkAdhan(now);
}

function boot() {
  loadState();
  applyTheme();
  renderNav();
  render();

  window.addEventListener('hashchange', render);

  if (window.matchMedia) {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme();
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
  }

  setInterval(tick, 1000);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {
        /* التطبيق يعمل حتى لو تعذر التثبيت */
      });
    });
  }

  /* شاشة البداية: شعار وهوية، ثم تنكشف الواجهة */
  try {
    const emblem = document.getElementById('splash-emblem');
    if (emblem && !emblem.innerHTML.trim()) {
      import('./brand.js').then(({ EMBLEM }) => {
        emblem.innerHTML = EMBLEM;
      });
    }
    const splash = document.getElementById('splash');
    if (splash) {
      const hide = () => splash.classList.add('splash--gone');
      setTimeout(hide, 1500);
    }
  } catch (e) {
    /* الشاشة تكشف نفسها إن فشل شيء هنا */
  }
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
boot();
