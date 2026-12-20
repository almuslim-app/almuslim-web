/*
 * screens/quran.js — فهرس المصحف، القارئ، والعلامات.
 */

import { state, toArabic, saveState } from '../core.js';
import { icon, qs, qsa, toast, openActions, openSheet, haptic } from '../ui.js';
import { loadQuran } from '../data.js';

const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

/* ------------------------------------------------------------------ *
 * فهرس السور
 * ------------------------------------------------------------------ */

export async function mount(root, params, ctx) {
  const quran = await loadQuran();
  const lastRead = state.quran.lastRead;

  root.innerHTML = `
  <div class="screen">
    <header class="topbar">
      <div class="topbar__title">المصحف<span>القرآن الكريم كاملًا</span></div>
      <div class="topbar__actions">
        <button class="icon-btn" data-bookmarks aria-label="العلامات">${icon('bookmark')}</button>
      </div>
    </header>

    <div class="stack">
      <div class="search">
        ${icon('search')}
        <input type="search" inputmode="search" placeholder="ابحث باسم السورة أو رقمها" data-search aria-label="بحث">
      </div>

      ${
        lastRead
          ? `<button class="card continue" data-continue>
               <span class="continue__icon">${icon('book')}</span>
               <span class="continue__body">
                 <span class="continue__title">متابعة القراءة</span>
                 <span class="continue__meta">سورة ${lastRead.name || ''} · الآية ${toArabic(lastRead.ayah)}</span>
               </span>
               <span class="continue__arrow">${icon('arrowLeft')}</span>
             </button>`
          : ''
      }

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="chip" data-go="/mushaf" style="height:38px">المصحف بالصفحات</button>
        <button class="chip" data-go="/tafsir" style="height:38px">القرآن والتفسير</button>
      </div>

      <div class="surah-list" data-list>
        ${quran.surahs.map(surahRow).join('')}
      </div>

      <p class="quiet">${toArabic(114)} سورة · ${toArabic(6236)} آية · نص المصحف كاملًا على جهازك</p>
    </div>
  </div>`;

  qs('[data-bookmarks]', root).addEventListener('click', () => ctx.navigate('/bookmarks'));
  qsa('[data-go]', root).forEach((el) => el.addEventListener('click', () => ctx.navigate(el.dataset.go)));
  const cont = qs('[data-continue]', root);
  if (cont && lastRead) {
    cont.addEventListener('click', () => ctx.navigate(`/quran/${lastRead.surah}/${lastRead.ayah}`));
  }

  const list = qs('[data-list]', root);
  list.addEventListener('click', (event) => {
    const row = event.target.closest('.surah');
    if (!row) return;
    ctx.navigate(`/quran/${row.dataset.surah}`);
  });

  const search = qs('[data-search]', root);
  search.addEventListener('input', () => {
    const term = normalize(search.value.trim());
    const rows = qsa('.surah', list);
    rows.forEach((row) => {
      const name = normalize(row.dataset.name || '');
      const number = row.dataset.surah;
      const match =
        !term || name.includes(term) || number === term || toArabic(number).includes(term);
      row.style.display = match ? '' : 'none';
    });
  });

  return {};
}

function surahRow(surah) {
  return `
    <button class="surah" data-surah="${surah.n}" data-name="${surah.name}">
      <span class="surah__num">${toArabic(surah.n)}</span>
      <span>
        <span class="surah__name">${surah.name}</span>
        <span class="surah__meta">${surah.type} · ${toArabic(surah.ayahs.length)} آية</span>
      </span>
      <span class="surah__chevron">${icon('chevron')}</span>
    </button>`;
}

function normalize(text) {
  return text
    .replace(/[\u064B-\u065F\u0670\u0671\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, '');
}

/* ------------------------------------------------------------------ *
 * القارئ
 * ------------------------------------------------------------------ */

export async function mountReader(root, params, ctx) {
  const quran = await loadQuran();
  const number = Number(params.surah);
  const surah = quran.surahs[number - 1];
  if (!surah) {
    ctx.navigate('/quran');
    return {};
  }
  const targetAyah = Number(params.ayah) || 0;
  const bookmarks = state.quran.bookmarks || [];
  const fontSize = state.quran.fontSize || 28;

  const bookmarked = new Set(
    bookmarks.filter((b) => b.surah === number).map((b) => b.ayah)
  );

  const ayahsHtml = surah.ayahs
    .map((text, index) => {
      const n = index + 1;
      return `<span class="ayah ${
        bookmarked.has(n) ? 'ayah--bookmarked' : ''
      }" data-ayah="${n}" id="ayah-${n}">${text} <span class="ayah__mark">۝${toArabic(n)}</span> </span>`;
    })
    .join('');

  root.innerHTML = `
  <div class="screen">
    <header class="reader-head">
      <button class="icon-btn" data-back aria-label="رجوع" style="transform:scaleX(-1)">${icon('chevron')}</button>
      <div class="reader-head__title">
        <h1>سورة ${surah.name}</h1>
        <p>${surah.type} · ${toArabic(surah.ayahs.length)} آية</p>
      </div>
      <button class="icon-btn" data-font aria-label="حجم الخط">${icon('text')}</button>
    </header>

    <article class="ayahs" data-ayahs style="font-size:${fontSize}px;line-height:2.15">
      ${number !== 1 && number !== 9 ? `<div class="basmala">${BASMALA}</div>` : ''}
      ${ayahsHtml}
    </article>

    <div class="reader-foot">
      <button data-prev ${number === 1 ? 'disabled style="opacity:.35"' : ''}>${icon('arrowLeft')} السابقة</button>
      <span style="font-size:12px;color:var(--muted)">${toArabic(number)} / ${toArabic(114)}</span>
      <button data-next ${number === 114 ? 'disabled style="opacity:.35"' : ''}>التالية ${icon('chevron')}</button>
    </div>
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/quran'));
  qs('[data-prev]', root).addEventListener('click', () => {
    if (number > 1) ctx.navigate(`/quran/${number - 1}`);
  });
  qs('[data-next]', root).addEventListener('click', () => {
    if (number < 114) ctx.navigate(`/quran/${number + 1}`);
  });

  qs('[data-font]', root).addEventListener('click', () => {
    openSheet({
      title: 'حجم الخط',
      options: [
        { label: 'صغير', selected: fontSize <= 24 },
        { label: 'متوسط', selected: fontSize > 24 && fontSize < 32 },
        { label: 'كبير', selected: fontSize >= 32 },
      ],
      onSelect: (opt, index) => {
        state.quran.fontSize = [24, 28, 34][index];
        saveState();
        ctx.reload();
      },
    });
  });

  /* حفظ موضع القراءة تلقائيًا حسب آخر آية ظاهرة */
  let saveTimer = null;
  let currentAyah = targetAyah || 1;

  const ayahsEl = qs('[data-ayahs]', root);
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      currentAyah = Number(visible.target.dataset.ayah);
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        state.quran.lastRead = {
          surah: number,
          ayah: currentAyah,
          name: surah.name,
          ts: Date.now(),
        };
        saveState();
      }, 800);
    },
    { rootMargin: '-20% 0px -60% 0px', threshold: [0.2, 0.6] }
  );

  qsa('.ayah', ayahsEl).forEach((el) => observer.observe(el));

  if (targetAyah) {
    const el = qs(`#ayah-${targetAyah}`, root);
    if (el) {
      el.classList.add('ayah--marked');
      requestAnimationFrame(() => {
        el.scrollIntoView({ block: 'center' });
        setTimeout(() => el.classList.remove('ayah--marked'), 2600);
      });
    }
  }

  /* الضغط على آية: حفظ علامة، نسخ، تعيين موضع */
  ayahsEl.addEventListener('click', (event) => {
    const span = event.target.closest('.ayah');
    if (!span) return;
    const ayah = Number(span.dataset.ayah);
    const text = surah.ayahs[ayah - 1];
    const isBookmarked = bookmarks.some((b) => b.surah === number && b.ayah === ayah);
    haptic(6);
    openActions(`سورة ${surah.name} · الآية ${toArabic(ayah)}`, [
      {
        label: isBookmarked ? 'إزالة العلامة' : 'حفظ علامة',
        run: () => {
          toggleBookmark(number, ayah, surah.name);
          ctx.reload();
        },
      },
      {
        label: 'نسخ الآية',
        run: async () => {
          try {
            await navigator.clipboard.writeText(`${text}\n\nسورة ${surah.name} — الآية ${toArabic(ayah)}`);
            toast('تم نسخ الآية');
          } catch (e) {
            toast('تعذّر النسخ');
          }
        },
      },
      {
        label: 'تعيين موضع القراءة هنا',
        run: () => {
          state.quran.lastRead = { surah: number, ayah, name: surah.name, ts: Date.now() };
          saveState();
          toast('تم حفظ موضع القراءة');
        },
      },
    ]);
  });

  return {
    destroy() {
      observer.disconnect();
      clearTimeout(saveTimer);
      state.quran.lastRead = { surah: number, ayah: currentAyah, name: surah.name, ts: Date.now() };
      saveState();
    },
  };
}

function toggleBookmark(surah, ayah, name) {
  const list = state.quran.bookmarks || (state.quran.bookmarks = []);
  const index = list.findIndex((b) => b.surah === surah && b.ayah === ayah);
  if (index >= 0) {
    list.splice(index, 1);
    toast('تمت إزالة العلامة');
  } else {
    list.push({ surah, ayah, name, ts: Date.now() });
    toast('تم حفظ العلامة');
  }
  saveState();
}

/* ------------------------------------------------------------------ *
 * العلامات
 * ------------------------------------------------------------------ */

export async function mountBookmarks(root, params, ctx) {
  const quran = await loadQuran();
  const bookmarks = (state.quran.bookmarks || []).slice().sort((a, b) => b.ts - a.ts);

  root.innerHTML = `
  <div class="screen">
    <header class="topbar">
      <div style="display:flex;align-items:center;gap:6px">
        <button class="icon-btn" data-back aria-label="رجوع" style="transform:scaleX(-1)">${icon('chevron')}</button>
        <div class="topbar__title" style="font-size:19px">العلامات</div>
      </div>
    </header>

    ${
      bookmarks.length === 0
        ? `<div class="card empty">${icon('bookmark')}<p>لا توجد علامات بعد.<br>اضغط على أي آية أثناء القراءة لحفظها.</p></div>`
        : `<div class="card card--flat" style="padding:0;overflow:hidden">
            ${bookmarks
              .map((b) => {
                const surah = quran.surahs[b.surah - 1];
                const text = surah.ayahs[b.ayah - 1] || '';
                return `<div class="bookmark-row">
                  <button style="text-align:right" data-open="${b.surah}/${b.ayah}">
                    <span class="bookmark-row__title">سورة ${surah.name}</span>
                    <span class="bookmark-row__meta">الآية ${toArabic(b.ayah)} · ${text.slice(0, 48)}…</span>
                  </button>
                  <button class="icon-btn" data-remove="${b.surah}/${b.ayah}" aria-label="حذف">${icon('close')}</button>
                </div>`;
              })
              .join('')}
          </div>`
    }
  </div>`;

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/quran'));

  root.addEventListener('click', (event) => {
    const open = event.target.closest('[data-open]');
    if (open) {
      ctx.navigate(`/quran/${open.dataset.open}`);
      return;
    }
    const remove = event.target.closest('[data-remove]');
    if (remove) {
      const [surah, ayah] = remove.dataset.remove.split('/').map(Number);
      const list = state.quran.bookmarks || [];
      const index = list.findIndex((b) => b.surah === surah && b.ayah === ayah);
      if (index >= 0) list.splice(index, 1);
      saveState();
      ctx.reload();
    }
  });

  return {};
}
