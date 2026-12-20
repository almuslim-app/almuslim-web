/*
 * ui.js — أيقونات وعناصر واجهة مشتركة (بدون أي مكتبات خارجية).
 */

export const icons = {
  home: '<path d="M3.6 10.6 12 3.9l8.4 6.7V20a1 1 0 0 1-1 1h-4.5v-6.2H9.1V21H4.6a1 1 0 0 1-1-1z"/>',
  moon: '<path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8 8.6 8.6 0 1 0 20.2 14.6Z"/>',
  book: '<path d="M12 6.3C10.3 5 8 4.5 5.5 4.5v13.2c2.5 0 4.8.5 6.5 1.8 1.7-1.3 4-1.8 6.5-1.8V4.5C16 4.5 13.7 5 12 6.3Z"/><path d="M12 6.3v13.2"/>',
  beads: '<path d="M4.6 16.2a8 8 0 1 1 14.8 0"/><circle cx="4.6" cy="18" r="1.4" fill="currentColor" stroke="none"/><circle cx="8.2" cy="20.4" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="21.1" r="1.4" fill="currentColor" stroke="none"/><circle cx="15.8" cy="20.4" r="1.4" fill="currentColor" stroke="none"/><circle cx="19.4" cy="18" r="1.4" fill="currentColor" stroke="none"/>',
  counter: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/>',
  gear: '<circle cx="12" cy="12" r="3.1"/><path d="M19.3 13.6a7.7 7.7 0 0 0 0-3.2l1.5-1.1-1.7-3-1.8.7a7.6 7.6 0 0 0-2.7-1.6L14.2 3h-3.5l-.3 2.4a7.6 7.6 0 0 0-2.7 1.6l-1.8-.7-1.7 3 1.5 1.1a7.7 7.7 0 0 0 0 3.2l-1.5 1.1 1.7 3 1.8-.7a7.6 7.6 0 0 0 2.7 1.6l.3 2.4h3.5l.3-2.4a7.6 7.6 0 0 0 2.7-1.6l1.8.7 1.7-3z"/>',
  chevron: '<path d="M14.5 6 9 12l5.5 6"/>',
  location: '<path d="M12 21s6.4-5.6 6.4-10.4a6.4 6.4 0 1 0-12.8 0C5.6 15.4 12 21 12 21Z"/><circle cx="12" cy="10.6" r="2.4"/>',
  search: '<circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6 20 20"/>',
  bookmark: '<path d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3.6L6 20V5.5a1 1 0 0 1 1-1Z"/>',
  check: '<path d="M5 12.6 9.4 17 19 7"/>',
  copy: '<path d="M9.5 9.5h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z"/><path d="M6.5 15h-1a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1"/>',
  reset: '<path d="M4.8 12a7.2 7.2 0 1 0 2.4-5.4"/><path d="M4.2 4.6V9h4.4"/>',
  compass: '<circle cx="12" cy="12" r="8.4"/><path d="M15 9l-1.7 4.3L9 15l1.7-4.3z"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  minus: '<path d="M6 12h12"/>',
  download: '<path d="M12 4v10"/><path d="M8 10.5 12 14.5l4-4"/><path d="M5.5 18.5h13"/>',
  share: '<path d="M12 4v10"/><path d="M8.5 7.5 12 4l3.5 3.5"/><path d="M6 13v6a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-6"/>',
  info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2"/><circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none"/>',
  bell: '<path d="M6.8 16.5V11a5.2 5.2 0 0 1 10.4 0v5.5l1.4 1.8H5.4z"/><path d="M10.2 20a2 2 0 0 0 3.6 0"/>',
  text: '<path d="M5 6.5h14"/><path d="M12 6.5V19"/><path d="M9 19h6"/>',
  arrowLeft: '<path d="M10 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chevronRight: '<path d="M9.5 6 15 12l-5.5 6"/>',
  play: '<path d="M8 5.5 18 12 8 18.5z"/>',
  pause: '<path d="M9 5.5v13M15 5.5v13"/>',
  crown: '<path d="M4 17h16M4.5 8l3.6 4L12 5l3.9 7 3.6-4-1.4 7H5.9z"/>',
  youtube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5 15 12l-4.5 2.5z"/>',
  facebook: '<path d="M14.5 8.5H17V5h-2.5A3.5 3.5 0 0 0 11 8.5V11H9v3h2v6h3v-6h2.2l.5-3H14V9a.5.5 0 0 1 .5-.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
};

export function icon(name, cls = '') {
  const path = icons[name] || '';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/** دائرة تقدّم: تعيد SVG ونقطة تحديث. */
export function ring(progress, { size = 92, stroke = 6 } = {}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(1, Math.max(0, progress)));
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle class="ring__track" cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke-width="${stroke}"/>
    <circle class="ring__value" cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke-width="${stroke}"
      stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/>
  </svg>`;
}

let toastTimer = null;
export function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.dataset.show = 'true';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.dataset.show = 'false';
  }, 2200);
}

export function haptic(ms = 8) {
  if (navigator.vibrate) {
    try {
      navigator.vibrate(ms);
    } catch (e) {
      /* بعض المتصفحات تمنع الاهتزاز */
    }
  }
}

/* --- الورقة السفلية --- */

let sheetClose = null;

export function closeSheet() {
  if (sheetClose) sheetClose();
}

export function openSheet({ title, note = '', options, onSelect, footer = '' }) {
  const root = document.getElementById('sheet-root');
  if (!root) return;
  closeSheet();

  root.innerHTML = `
    <div class="sheet__backdrop" data-close></div>
    <div class="sheet__panel" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <div class="sheet__handle"></div>
      <div class="sheet__title">${escapeHtml(title)}</div>
      ${note ? `<p class="sheet__note">${escapeHtml(note)}</p>` : ''}
      <div class="sheet__options">
        ${options
          .map(
            (opt, index) => `
          <button class="option ${opt.selected ? 'option--selected' : ''}" data-index="${index}">
            <span>${escapeHtml(opt.label)}${
              opt.hint ? `<small>${escapeHtml(opt.hint)}</small>` : ''
            }</span>
            <span class="option__check">${icon('check')}</span>
          </button>`
          )
          .join('')}
      </div>
      ${footer}
    </div>`;

  requestAnimationFrame(() => {
    root.dataset.open = 'true';
  });

  const panel = qs('.sheet__panel', root);

  const close = () => {
    root.dataset.open = 'false';
    setTimeout(() => {
      if (root.dataset.open !== 'true') root.innerHTML = '';
    }, 260);
    document.removeEventListener('keydown', onKey);
    sheetClose = null;
  };
  sheetClose = close;

  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKey);

  qs('[data-close]', root).addEventListener('click', close);
  qsa('.option', panel).forEach((btn) => {
    btn.addEventListener('click', () => {
      const opt = options[Number(btn.dataset.index)];
      close();
      if (opt && onSelect) onSelect(opt, Number(btn.dataset.index));
    });
  });

  return close;
}

/** ورقة إجراءات سريعة (نسخ، حفظ علامة، إلخ). */
export function openActions(title, actions) {
  return openSheet({
    title,
    options: actions.map((a) => ({ label: a.label, hint: a.hint })),
    onSelect: (opt, index) => actions[index].run(),
  });
}
