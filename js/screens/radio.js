import { icon, qs } from '../ui.js';
import { toArabic } from '../core.js';
import { BRAND } from '../brand.js';

/*
 * محطات البث المضافة من القائمة الموجودة في تطبيق أندرويد.
 * القاهرة والسعودية ومكة تستخدم RadioJar، إذ يعيد HTTPS توجيهًا إلى
 * HTTP. نُبقي المصدر الأصلي HTTPS هنا لاختبار ترقية المتصفح الآمنة؛
 * المحطات التي لا يمكن تشغيلها عبر HTTPS لا تظهر في القائمة.
 */
const STATIONS = [
  {
    id: 'quran-cairo',
    name: 'إذاعة القرآن الكريم من القاهرة',
    description: 'بث مباشر على مدار الساعة — تلاوات وبرامج دينية',
    source: 'البث العام للإذاعة — موقعها الرسمي misrquran.gov.eg',
    url: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
  },
  {
    id: 'quran-saudi',
    name: 'إذاعة القرآن الكريم من السعودية',
    description: 'المملكة العربية السعودية — بث مباشر على مدار الساعة',
    source: 'هيئة الإذاعة والتلفزيون السعودية — sba.sa',
    url: 'https://stream.radiojar.com/0tpy1h0kxtzuv',
  },
  {
    id: 'quran-makkah',
    name: 'إذاعة القرآن الكريم من مكة',
    description: 'مكة المكرمة، السعودية — بث مباشر على مدار الساعة',
    source: 'البث العام للإذاعة عبر radiojar — دليل radio-browser.info',
    url: 'https://stream.radiojar.com/4wqre23fytzuv',
  },
  {
    id: 'quran-algeria',
    name: 'إذاعة القرآن الكريم من الجزائر',
    description: 'الجزائر — بث مباشر على مدار الساعة',
    source: 'الإذاعة الجزائرية — my.radioalgerie.dz',
    url: 'https://webradio1.tda.dz:8001/Coran_64K.mp3',
  },
  {
    id: 'zitouna-tunisia',
    name: 'إذاعة الزيتونة',
    description: 'تونس — إذاعة الزيتونة للقرآن الكريم، بث مباشر',
    source: 'إذاعة الزيتونة — radiozaitouna.tn',
    url: 'https://radio.radiotunisienne.tn/radiozaitouna',
  },
  {
    id: 'quran-sharjah',
    name: 'إذاعة القرآن الكريم من الشارقة',
    description: 'الشارقة، الإمارات — بث مباشر على مدار الساعة',
    source: 'هيئة الشارقة للإذاعة والتلفزيون — sba.net.ae',
    url: 'https://l3.itworkscdn.net/smcquranlive/quranradiolive/icecast.audio',
  },
  {
    id: 'quran-kuwait',
    name: 'إذاعة القرآن الكريم من الكويت',
    description: 'الكويت — تلاوات متواصلة على مدار الساعة',
    source: 'راديو القرآن من الكويت — mp3islam.com',
    url: 'https://radio.mp3islam.com/listen/quran_radio/radio.mp3',
  },
  {
    id: 'husary',
    name: 'إذاعة محمود خليل الحصري',
    description: 'تلاوة مرتلة متواصلة',
    source: 'mp3quran.net',
    url: 'https://qurango.net/radio/mahmoud_khalil_alhussary',
  },
  {
    id: 'mustafa-ismail',
    name: 'إذاعة مصطفى إسماعيل',
    description: 'تلاوة متواصلة',
    source: 'mp3quran.net',
    url: 'https://qurango.net/radio/mustafa_ismail',
  },
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

export async function mount(root, params, ctx) {
  let selected = null;
  let isPlaying = false;
  let isBuffering = false;
  let statusText = 'اختر محطة للتشغيل';

  root.innerHTML = `
  <div class="screen radio-screen">
    <header class="brand-top">
      <button class="icon-btn" data-back aria-label="رجوع">${icon('arrowLeft')}</button>
      <div class="brand-top__title">إذاعة القرآن الكريم</div>
      <span style="width:38px"></span>
    </header>

    <section class="radio-player" aria-live="polite" aria-atomic="true">
      <div class="radio-player__live" data-radio-status>${statusText}</div>
      <div class="radio-player__station" data-radio-current>لم يتم اختيار محطة</div>
      <div class="radio-player__actions">
        <button class="radio-player__toggle" data-radio-toggle disabled>${icon('play')}<span>اختر محطة</span></button>
        <button class="radio-player__stop" data-radio-stop disabled>${icon('close')}<span>إيقاف</span></button>
      </div>
      <label class="radio-player__volume">
        <span>مستوى الصوت <b data-radio-volume>٨٠٪</b></span>
        <input data-radio-volume-input type="range" min="0" max="100" value="80" aria-label="مستوى الصوت">
      </label>
      <p class="radio-player__hint">يبدأ البث بعد اختيار محطة. قد يستمر عند قفل الشاشة أو تغيير التبويب إذا سمح المتصفح.</p>
    </section>

    <div class="radio-list-head">
      <h2>المحطات المتاحة</h2>
      <span>${toArabic(STATIONS.length)} محطات</span>
    </div>
    <div class="radio-stations">
      ${STATIONS.map((station) => `
        <button class="radio-station" type="button" data-station="${escapeHtml(station.id)}" aria-pressed="false">
          <span class="radio-station__disc">${BRAND.radio}</span>
          <span class="radio-station__copy">
            <span class="radio-station__name">${escapeHtml(station.name)}</span>
            <span class="radio-station__description">${escapeHtml(station.description)}</span>
            <span class="radio-station__source">المصدر: ${escapeHtml(station.source)}</span>
          </span>
          <span class="radio-station__play" aria-hidden="true">${icon('play')}</span>
        </button>`).join('')}
    </div>
    <p class="radio-footnote">البث من مصادره العامة. حقوق المحطات لأصحابها.</p>
    <audio data-radio-audio preload="none" playsinline aria-hidden="true"></audio>
  </div>`;

  const status = qs('[data-radio-status]', root);
  const currentName = qs('[data-radio-current]', root);
  const toggleButton = qs('[data-radio-toggle]', root);
  const stopButton = qs('[data-radio-stop]', root);
  const volumeInput = qs('[data-radio-volume-input]', root);
  const volumeLabel = qs('[data-radio-volume]', root);
  const stationButtons = [...root.querySelectorAll('[data-station]')];
  const audioElement = qs('[data-radio-audio]', root);
  audioElement.preload = 'none';
  audioElement.autoplay = false;
  audioElement.playsInline = true;
  audioElement.volume = 0.8;

  function sync() {
    status.textContent = statusText;
    currentName.textContent = selected ? selected.name : 'لم يتم اختيار محطة';
    toggleButton.disabled = !selected;
    stopButton.disabled = !selected;
    toggleButton.innerHTML = `${icon(isPlaying ? 'pause' : 'play')}<span>${isPlaying ? 'إيقاف مؤقت' : isBuffering ? 'جارٍ الاتصال…' : 'تشغيل'}</span>`;
    stationButtons.forEach((button) => {
      const active = selected && button.dataset.station === selected.id;
      button.classList.toggle('radio-station--active', !!active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
      const play = button.querySelector('.radio-station__play');
      if (play) play.innerHTML = icon(active && isPlaying ? 'pause' : 'play');
    });
    const mediaSession = navigator.mediaSession;
    if (mediaSession) {
      try {
        mediaSession.playbackState = isPlaying ? 'playing' : audioElement.src ? 'paused' : 'none';
        mediaSession.metadata = selected && window.MediaMetadata
          ? new window.MediaMetadata({ title: selected.name, artist: selected.source, album: 'المسلم • إذاعة القرآن' })
          : null;
      } catch (error) { /* دعم Media Session اختياري */ }
    }
  }

  function setStatus(text, buffering = false) {
    statusText = text;
    isBuffering = buffering;
    sync();
  }

  async function begin(station) {
    selected = station;
    isPlaying = false;
    isBuffering = true;
    setStatus(`جارٍ الاتصال بـ${station.name}…`, true);
    audioElement.pause();
    audioElement.src = station.url;
    audioElement.load();
    try {
      await audioElement.play();
      if (!isPlaying) setStatus('جارٍ تحميل البث…', true);
    } catch (error) {
      isPlaying = false;
      const reason = error?.name === 'NotAllowedError'
        ? 'لم يسمح المتصفح بالتشغيل. اضغط تشغيل للمحاولة مرة أخرى.'
        : 'تعذّر تشغيل هذه المحطة عبر اتصال آمن. اختر محطة أخرى أو أعد المحاولة.';
      setStatus(reason, false);
    }
  }

  stationButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const station = STATIONS.find((item) => item.id === button.dataset.station);
      if (station) begin(station);
    });
  });

  toggleButton.addEventListener('click', async () => {
    if (!selected) return;
    if (isPlaying) {
      audioElement.pause();
      isPlaying = false;
      setStatus('متوقف مؤقتًا');
      return;
    }
    if (!audioElement.src) {
      begin(selected);
      return;
    }
    try {
      await audioElement.play();
      if (!isPlaying) setStatus('جارٍ استئناف البث…', true);
    } catch (error) {
      setStatus(error?.name === 'NotAllowedError'
        ? 'لم يسمح المتصفح بالتشغيل. اضغط مرة أخرى للمحاولة.'
        : 'تعذّر استئناف البث. اختر محطة أخرى أو أعد المحاولة.');
    }
  });

  stopButton.addEventListener('click', () => {
    audioElement.pause();
    audioElement.removeAttribute('src');
    audioElement.load();
    selected = null;
    isPlaying = false;
    isBuffering = false;
    setStatus('تم إيقاف البث');
  });

  const mediaSession = navigator.mediaSession;
  if (mediaSession?.setActionHandler) {
    try {
      mediaSession.setActionHandler('play', () => {
        if (selected) audioElement.play().catch(() => {});
      });
      mediaSession.setActionHandler('pause', () => audioElement.pause());
      mediaSession.setActionHandler('stop', () => stopButton.click());
    } catch (error) { /* بعض المتصفحات لا تدعم كل الأوامر */ }
  }

  volumeInput.addEventListener('input', () => {
    audioElement.volume = Number(volumeInput.value) / 100;
    volumeLabel.textContent = `${toArabic(volumeInput.value)}٪`;
  });

  audioElement.addEventListener('waiting', () => setStatus('جارٍ تحميل البث…', true));
  audioElement.addEventListener('stalled', () => setStatus('البث يتأخر في التحميل…', true));
  audioElement.addEventListener('playing', () => {
    isPlaying = true;
    setStatus('يُبث الآن');
  });
  audioElement.addEventListener('pause', () => {
    if (selected && isPlaying) {
      isPlaying = false;
      setStatus('متوقف مؤقتًا');
    }
  });
  audioElement.addEventListener('error', () => {
    if (!selected) return;
    isPlaying = false;
    const code = audioElement.error?.code;
    const unsupportedCode = window.MediaError?.MEDIA_ERR_SRC_NOT_SUPPORTED || 4;
    const message = code === unsupportedCode
      ? 'صيغة البث غير مدعومة في هذا المتصفح. اختر محطة أخرى.'
      : 'تعذّر الوصول إلى البث. تحقق من الاتصال أو اختر محطة أخرى.';
    setStatus(message);
  });

  qs('[data-back]', root).addEventListener('click', () => ctx.navigate('/home'));
  sync();

  return {
    destroy() {
      audioElement.pause();
      audioElement.removeAttribute('src');
      audioElement.load();
      if (mediaSession?.setActionHandler) {
        try {
          mediaSession.setActionHandler('play', null);
          mediaSession.setActionHandler('pause', null);
          mediaSession.setActionHandler('stop', null);
          mediaSession.playbackState = 'none';
          mediaSession.metadata = null;
        } catch (error) { /* دعم Media Session اختياري */ }
      }
    },
  };
}
