(() => {
  'use strict';

  /* =====================================================================
   * OPTIONAL: Hardcode your letter right here for a short, clean link!
   * Leave `to: ''` and `message: ''` to open the "Write a letter" page.
   * ===================================================================== */
  const DEFAULT_LETTER = {
    to: '',
    from: '',
    message: '',
    whisper: '',
    theme: 'emerald', // 'emerald' | 'rose' | 'starlight'
    photo: '', // Optional URL or relative path like './our-photo.jpg'
    photoCaption: '',
    unlockAt: null,
    useLocalMidnight: true,
    year: 2027,
  };

  const SAMPLE_LETTER = {
    to: 'Claire',
    from: 'Leo',
    message:
      "you're my first text of 2027.\ni planned it that way.\n\nhere's to more late-night laughs,\nquiet walks, and choosing each other\nin every ordinary moment.",
    whisper: "here's to every quiet moment with you.",
    theme: 'emerald',
    year: 2027,
    useLocalMidnight: true,
  };

  const IDEA_TEMPLATES = {
    romantic:
      "you're my first thought of 2027 —\nand honestly, my favorite part of every year before it.\n\nthank you for making ordinary days feel worth remembering.\ni can't wait to see what we turn this next year into.",
    cozy:
      "before the fireworks fade and the year gets busy,\ni just wanted to say how glad i am it's you.\n\nhere's to warm coffee, unhurried nights,\nand laughing until we forget what time it is.",
    playful:
      "you're my first text of 2027.\ni planned it that way.\n\n(and yes, i definitely kept track of how many times\nyou tried to break that wax seal.)",
    distance:
      "even if we're counting down from different skies tonight,\nyou're still the person i want to ring in the year with.\n\nsave me a hug for 2027 —\ni'll be thinking of you the second the clock hits twelve.",
  };

  const THEMES = {
    emerald: {
      wax: ['#c94335', '#a52a1f', '#7c1c15', '#5d120d'],
      waxIn: ['#8b2118', '#a62c22', '#6b1610'],
      rib: ['#538f8f', '#3a7576', '#2c6062', '#3a7273', '#204a4c'],
      meta: '#0d1e20',
      wood: ['#0f2527', '#142f31', '#0b1c1d'],
    },
    rose: {
      wax: ['#cf7283', '#a84c5e', '#7e3142', '#5b1e2d'],
      waxIn: ['#8c3a4b', '#ab5062', '#682433'],
      rib: ['#9b6d78', '#7c4f5b', '#633c46', '#7c4f5b', '#492a32'],
      meta: '#1a0a10',
      wood: ['#230e16', '#2c121c', '#16090e'],
    },
    starlight: {
      wax: ['#e3bd6b', '#c4963f', '#976f26', '#6e4f16'],
      waxIn: ['#a67c2e', '#c99c47', '#7b591a'],
      rib: ['#6380ad', '#486592', '#354d75', '#486592', '#263958'],
      meta: '#0a1322',
      wood: ['#0c1728', '#12223a', '#08101e'],
    },
  };

  const TEASE_LINES = [
    'nice try',
    'too slow',
    'not yet',
    'patience...',
    'nope, still locked',
    'almost there',
    "i'm watching you",
    'clock’s ticking',
    'stop peeking',
    'worth the wait',
    'seriously, wait',
    'hands off the wax',
    'midnight means midnight',
    'so eager...',
  ];

  // State
  let currentLetter = null;
  let currentLetterId = null;
  let selectedTheme = 'emerald';
  let localPhotoDataUrl = '';
  let isSharedRecipient = false;
  let awaitingOpenTap = false;
  let targetTimestamp = 0;
  let simOffsetMs = 0;
  let countdownInterval = null;
  let finalStageActive = false;
  let isPostMidnightIntro = false;
  let lastFinalDigit = null;
  let revealTriggered = false;
  let revealTimeouts = [];

  // DOM refs
  const topbarLeft = document.getElementById('topbar-left');
  const topbarRight = document.getElementById('topbar-right');
  const views = {
    composer: document.getElementById('view-composer'),
    envelope: document.getElementById('view-envelope'),
    midnight: document.getElementById('view-midnight'),
    letter: document.getElementById('view-letter'),
  };

  const form = document.getElementById('letter-form');
  const inputTo = document.getElementById('input-to');
  const inputFrom = document.getElementById('input-from');
  const inputMessage = document.getElementById('input-message');
  const toggleIdeas = document.getElementById('toggle-ideas');
  const ideasDrawer = document.getElementById('ideas-drawer');
  const ideaPreview = document.getElementById('idea-preview');
  const btnUseIdea = document.getElementById('btn-use-idea');
  const toggleTiming = document.getElementById('toggle-timing');
  const toggleExtras = document.getElementById('toggle-extras');
  const timingDrawer = document.getElementById('timing-drawer');
  const extrasDrawer = document.getElementById('extras-drawer');
  const inputUnlock = document.getElementById('input-unlock');
  const inputLocalTz = document.getElementById('input-local-tz');
  const inputWhisper = document.getElementById('input-whisper');
  const inputPhotoUrl = document.getElementById('input-photo-url');
  const inputPhotoFile = document.getElementById('input-photo-file');
  const inputPhotoCaption = document.getElementById('input-photo-caption');
  const photoNote = document.getElementById('photo-note');
  const btnPreviewSample = document.getElementById('btn-preview-sample');

  const envelopeStage = document.querySelector('.envelope-stage');
  const envelopeBtn = document.getElementById('envelope-btn');
  const sealAura = document.querySelector('.seal-aura');
  const sealHandHour = document.getElementById('seal-hand-hour');
  const sealHandMin = document.getElementById('seal-hand-min');
  const infoSealed = document.getElementById('info-sealed');
  const infoCountdown = document.getElementById('info-countdown');
  const infoFinal = document.getElementById('info-final');
  const infoReady = document.getElementById('info-ready');
  const btnOpenNow = document.getElementById('btn-open-now');
  const shareRecipientName = document.getElementById('share-recipient-name');
  const btnCopyLink = document.getElementById('btn-copy-link');
  const btnShareLink = document.getElementById('btn-share-link');
  const btnOpenWaiting = document.getElementById('btn-open-waiting');
  const btnTestMidnightSealed = document.getElementById('btn-test-midnight-sealed');
  const btnEditLetter = document.getElementById('btn-edit-letter');

  const recipientNameEl = document.getElementById('recipient-name');
  const countdownTimerEl = document.getElementById('countdown-timer');
  const countdownLabelEl = document.getElementById('countdown-label');
  const teaseMessageEl = document.getElementById('tease-message');
  const waitingHintEl = document.getElementById('waiting-hint');
  const finalDigitEl = document.getElementById('final-digit');
  const previewBar = document.getElementById('preview-bar');
  const btnTestMidnight = document.getElementById('btn-test-midnight');
  const btnBackCompose = document.getElementById('btn-back-compose');

  const midnightYearEl = document.getElementById('midnight-year');
  const midnightWhisperEl = document.getElementById('midnight-whisper');
  const letterGreetingEl = document.getElementById('letter-greeting');
  const letterContentEl = document.getElementById('letter-content');
  const letterSignatureEl = document.getElementById('letter-signature');
  const letterPsEl = document.getElementById('letter-ps');
  const letterPolaroidEl = document.getElementById('letter-polaroid');
  const polaroidImgEl = document.getElementById('polaroid-img');
  const polaroidCaptionEl = document.getElementById('polaroid-caption');
  const btnReplay = document.getElementById('btn-replay');

  const bgMusic = document.getElementById('bg-music');
  const btnSound = document.getElementById('btn-sound');
  const ambientCanvas = document.getElementById('ambient-canvas');
  const ambCtx = ambientCanvas.getContext('2d');
  const fireworksCanvas = document.getElementById('fireworks-canvas');
  const fwCtx = fireworksCanvas.getContext('2d');

  /* =====================================================================
   * THEME APPLICATION
   * ===================================================================== */
  function applyTheme(themeName) {
    const key = THEMES[themeName] ? themeName : 'emerald';
    selectedTheme = key;
    const t = THEMES[key];
    document.body.setAttribute('data-theme', key);
    t.wax.forEach((c, i) => {
      const el = document.getElementById(`wax-stop-${i}`);
      if (el) el.setAttribute('stop-color', c);
    });
    t.waxIn.forEach((c, i) => {
      const el = document.getElementById(`wax-in-${i}`);
      if (el) el.setAttribute('stop-color', c);
    });
    t.rib.forEach((c, i) => {
      const el = document.getElementById(`rib-stop-${i}`);
      if (el) el.setAttribute('stop-color', c);
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', t.meta);

    document.querySelectorAll('.swatch').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.themeChoice === key);
    });
  }

  /* =====================================================================
   * TIME HELPERS
   * ===================================================================== */
  function nowMs() {
    return Date.now() + simOffsetMs;
  }

  function getNextNewYearTarget(referenceDate = new Date()) {
    const year = referenceDate.getFullYear();
    const nextJan1 = new Date(year + 1, 0, 1, 0, 0, 0, 0);
    return {
      year: year + 1,
      isoLocal: formatDateTimeLocal(nextJan1),
      timestamp: nextJan1.getTime(),
    };
  }

  function formatDateTimeLocal(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function formatTopbarClock(ms) {
    const d = new Date(ms);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]} ${h}:${m} ${ampm}`;
  }

  function updateSealClockHands(remainingMs) {
    const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
    if (totalSec <= 60) {
      const secAngle = ((60 - totalSec) / 60) * 360;
      const minAngle = -((totalSec / 60) * 14);
      sealHandHour.setAttribute('transform', `rotate(${minAngle})`);
      sealHandMin.setAttribute('transform', `rotate(${secAngle})`);
    } else {
      const d = new Date(nowMs());
      const mins = d.getMinutes() + d.getSeconds() / 60;
      const hrs = (d.getHours() % 12) + mins / 60;
      sealHandHour.setAttribute('transform', `rotate(${hrs * 30})`);
      sealHandMin.setAttribute('transform', `rotate(${mins * 6})`);
    }

    // Warm the golden aura behind the envelope as midnight draws near
    if (sealAura) {
      const proximity = remainingMs <= 60000 ? 0.92 : remainingMs <= 3600000 ? 0.58 : 0.34;
      sealAura.style.setProperty('--aura-opacity', String(proximity));
    }
  }

  function formatCountdown(remainingMs) {
    const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    if (days > 0) return `${days}d ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }

  function resolveUnlockTimestamp(letter) {
    if (letter.useLocalMidnight !== false && !letter.customIso) {
      const yr = Number(letter.year) || getNextNewYearTarget().year;
      return new Date(yr, 0, 1, 0, 0, 0, 0).getTime();
    }
    if (letter.customIso) {
      if (letter.useLocalMidnight) {
        const [datePart, timePart = '00:00'] = letter.customIso.split('T');
        const [y, mo, d] = datePart.split('-').map(Number);
        const [h, mi] = timePart.split(':').map(Number);
        return new Date(y, mo - 1, d, h, mi, 0, 0).getTime();
      }
      const parsed = Date.parse(letter.customIso);
      if (!Number.isNaN(parsed)) return parsed;
    }
    if (typeof letter.unlockAt === 'number' && !Number.isNaN(letter.unlockAt)) {
      return letter.unlockAt;
    }
    return getNextNewYearTarget().timestamp;
  }

  function getUnlockLabel(letter, ts, remainingMs) {
    if (remainingMs <= 12000) return 'almost midnight...';
    const d = new Date(ts);
    if (d.getMonth() === 0 && d.getDate() === 1 && d.getHours() === 0 && d.getMinutes() === 0) {
      return 'opens at midnight';
    }
    if (d.getHours() === 0 && d.getMinutes() === 0) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `opens midnight, ${months[d.getMonth()]} ${d.getDate()}`;
    }
    return `opens ${formatTopbarClock(ts)}`;
  }

  /* =====================================================================
   * ENCODING / DECODING SHARE LINKS
   * ===================================================================== */
  function encodeLetter(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeLetter(hashStr) {
    try {
      let b64 = hashStr.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const data = JSON.parse(new TextDecoder().decode(bytes));
      if (!data || typeof data.to !== 'string' || typeof data.message !== 'string') return null;
      return data;
    } catch {
      return null;
    }
  }

  function makeLetterId(letter) {
    const raw = `${letter.to}|${letter.from || ''}|${letter.message}|${letter.year || ''}|${letter.customIso || ''}`;
    let hash = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      hash ^= raw.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return `midnight_attempts_${(hash >>> 0).toString(36)}`;
  }

  function getAttempts(id) {
    if (!id) return 0;
    try {
      return parseInt(localStorage.getItem(id) || '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  function setAttempts(id, count) {
    if (!id) return;
    try {
      localStorage.setItem(id, String(count));
    } catch {
      // Ignore
    }
  }

  function buildShareUrl(letter) {
    const payload = {
      to: letter.to,
      from: letter.from || '',
      message: letter.message,
      year: letter.year,
      theme: letter.theme || 'emerald',
      useLocalMidnight: letter.useLocalMidnight !== false,
    };
    if (letter.whisper) payload.whisper = letter.whisper;
    // Only encode public image URLs in share links (data URLs are too long for chat links)
    if (letter.photo && /^https?:\/\//i.test(letter.photo)) {
      payload.photo = letter.photo;
      if (letter.photoCaption) payload.photoCaption = letter.photoCaption;
    }
    if (letter.customIso) {
      payload.customIso = letter.customIso;
    } else if (letter.unlockAt && !payload.useLocalMidnight) {
      payload.unlockAt = letter.unlockAt;
    }
    const base = window.location.href.split('#')[0].split('?')[0];
    return `${base}#l=${encodeLetter(payload)}`;
  }

  /* Background MP3 (soft volume) mixed cleanly with countdown ticks & firecracker bursts */
  let sfxCtx = null;
  let noiseBuf = null;
  let audioMuted = false;
  const BG_MUSIC_VOLUME = 0.1;

  if (bgMusic) {
    bgMusic.volume = BG_MUSIC_VOLUME;
  }

  function syncMuteUI() {
    if (!btnSound) return;
    btnSound.classList.toggle('is-muted', audioMuted);
    btnSound.setAttribute('aria-pressed', String(!audioMuted));
    btnSound.title = audioMuted ? 'Unmute music' : 'Mute music';
  }

  function tryPlayBgMusic() {
    if (!bgMusic || audioMuted) return;
    bgMusic.volume = BG_MUSIC_VOLUME;
    bgMusic.muted = false;
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
    }
  }

  function pauseBgMusic() {
    if (!bgMusic) return;
    bgMusic.muted = true;
    bgMusic.pause();
  }

  function unlockSfx() {
    if (audioMuted) return null;
    if (!sfxCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      sfxCtx = new AC();
      // Pre-build reusable noise buffer for crisp zero-lag firecrackers on mobile
      const len = Math.floor(sfxCtx.sampleRate * 0.45);
      noiseBuf = sfxCtx.createBuffer(1, len, sfxCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (sfxCtx.state === 'suspended') {
      sfxCtx.resume().catch(() => {});
    }
    return sfxCtx;
  }

  function runWithSfx(fn) {
    if (audioMuted) return;
    const ctx = unlockSfx();
    if (!ctx) return;
    if (ctx.state === 'running') {
      fn(ctx);
    } else if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (!audioMuted && ctx.state === 'running') fn(ctx);
      }).catch(() => {});
    }
  }

  function sfxCountdownTick(digit) {
    runWithSfx((ctx) => {
      const t0 = ctx.currentTime;
      const freq = digit === 1 ? 880 : 620;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const oGain = ctx.createGain();
      osc.type = 'triangle';
      overtone.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, t0 + 0.22);
      overtone.frequency.setValueAtTime(freq * 2, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.24, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      oGain.gain.setValueAtTime(0.0001, t0);
      oGain.gain.linearRampToValueAtTime(0.08, t0 + 0.01);
      oGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      osc.connect(gain);
      overtone.connect(oGain);
      gain.connect(ctx.destination);
      oGain.connect(ctx.destination);
      osc.start(t0);
      overtone.start(t0);
      osc.stop(t0 + 0.26);
      overtone.stop(t0 + 0.16);
    });
  }

  function sfxFirecracker() {
    runWithSfx((ctx) => {
      if (!noiseBuf) return;
      const t0 = ctx.currentTime;

      // 1. Soft deep boom thump
      const boomOsc = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boomOsc.type = 'sine';
      boomOsc.frequency.setValueAtTime(115 + Math.random() * 25, t0);
      boomOsc.frequency.exponentialRampToValueAtTime(36, t0 + 0.26);
      boomGain.gain.setValueAtTime(0.0001, t0);
      boomGain.gain.linearRampToValueAtTime(0.22, t0 + 0.015);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      boomOsc.connect(boomGain);
      boomGain.connect(ctx.destination);
      boomOsc.start(t0);
      boomOsc.stop(t0 + 0.3);

      // 2. Crisp burst crackle
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1100 + Math.random() * 900;
      filter.Q.value = 0.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + 0.34);

      // 3. Delayed mini-crackle sparkle tails
      for (let k = 0; k < 2; k++) {
        const dt = 0.12 + Math.random() * 0.18;
        const cSrc = ctx.createBufferSource();
        cSrc.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2600 + Math.random() * 1400;
        const cGain = ctx.createGain();
        cGain.gain.setValueAtTime(0.0001, t0 + dt);
        cGain.gain.linearRampToValueAtTime(0.11, t0 + dt + 0.008);
        cGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.07);
        cSrc.connect(hp);
        hp.connect(cGain);
        cGain.connect(ctx.destination);
        cSrc.start(t0 + dt);
        cSrc.stop(t0 + dt + 0.08);
      }
    });
  }

  /* =====================================================================
   * AMBIENT CANDLELIGHT MOTES, TAP SPARKS & PETAL BURSTS
   * ===================================================================== */
  const motes = [];
  const sparks = [];
  const petals = [];
  let ambRaf = null;

  function initAmbient() {
    resizeCanvases();
    motes.length = 0;
    const count = Math.min(34, Math.max(18, Math.floor(window.innerWidth / 42)));
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1 + Math.random() * 2.2,
        vy: -(0.14 + Math.random() * 0.24),
        vx: (Math.random() - 0.5) * 0.16,
        alpha: 0.16 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
      });
    }
    if (!ambRaf) ambRaf = requestAnimationFrame(stepAmbient);
  }

  function spawnTapSparks(x, y, count = 12) {
    const colors = ['#fce6b2', '#ffd27d', '#fff7e6', '#e6b89c'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.7 + Math.random() * 2.2;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.7,
        life: 1,
        decay: 0.02 + Math.random() * 0.02,
        r: 1.4 + Math.random() * 1.8,
        color: colors[i % colors.length],
      });
    }
  }

  function spawnSealPetalBurst() {
    const rect = envelopeBtn.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.52;
    spawnTapSparks(cx, cy, 28);
    const petalColors = ['#fffbf0', '#f6e7c8', '#ffd9d0'];
    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.4 + Math.random() * 4.2;
      petals.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.2,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.16,
        life: 1,
        decay: 0.009 + Math.random() * 0.007,
        size: 5 + Math.random() * 5,
        color: petalColors[i % petalColors.length],
      });
    }
  }

  function stepAmbient() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ambCtx.clearRect(0, 0, w, h);

    // Floating warm candlelight dust motes
    for (const m of motes) {
      m.phase += 0.014;
      m.x += m.vx + Math.sin(m.phase) * 0.18;
      m.y += m.vy;
      if (m.y < -12) {
        m.y = h + 12;
        m.x = Math.random() * w;
      }
      if (m.x < -12) m.x = w + 12;
      if (m.x > w + 12) m.x = -12;

      const flicker = m.alpha * (0.65 + 0.35 * Math.sin(m.phase * 1.4));
      const g = ambCtx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.4);
      g.addColorStop(0, `rgba(255, 228, 174, ${flicker})`);
      g.addColorStop(1, 'rgba(255, 210, 130, 0)');
      ambCtx.fillStyle = g;
      ambCtx.beginPath();
      ambCtx.arc(m.x, m.y, m.r * 3.4, 0, Math.PI * 2);
      ambCtx.fill();
    }

    // Interactive tap sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.03;
      s.life -= s.decay;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ambCtx.globalAlpha = s.life;
      ambCtx.fillStyle = s.color;
      ambCtx.beginPath();
      ambCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ambCtx.fill();
    }

    // Floating blossom petals on midnight break
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.vx *= 0.985;
      p.vy += 0.055;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0) {
        petals.splice(i, 1);
        continue;
      }
      ambCtx.save();
      ambCtx.globalAlpha = p.life;
      ambCtx.translate(p.x, p.y);
      ambCtx.rotate(p.rot);
      ambCtx.fillStyle = p.color;
      ambCtx.beginPath();
      ambCtx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      ambCtx.fill();
      ambCtx.restore();
    }

    ambCtx.globalAlpha = 1;
    ambRaf = requestAnimationFrame(stepAmbient);
  }

  /* =====================================================================
   * VIEW ROUTING
   * ===================================================================== */
  function saveActiveSession(letter, mode = 'waiting') {
    if (!letter) return;
    try {
      localStorage.setItem(
        'midnight_active_session_v1',
        JSON.stringify({ letter, mode })
      );
    } catch {
      // Ignore
    }
  }

  function clearActiveSession() {
    try {
      localStorage.removeItem('midnight_active_session_v1');
    } catch {
      // Ignore
    }
  }

  function showView(name) {
    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle('is-active', key === name);
    });
    if (btnSound) btnSound.hidden = name === 'composer';
    if (name === 'composer') {
      document.documentElement.classList.add('is-writer');
      pauseBgMusic();
      topbarLeft.textContent = 'Write a letter';
      topbarLeft.classList.remove('is-hidden');
      document.title = 'Write a Midnight Letter';
    } else if (name === 'envelope' && currentLetter) {
      topbarLeft.textContent = `A letter for ${currentLetter.to}`;
      topbarLeft.classList.add('is-hidden');
      document.title = `A letter for ${currentLetter.to}`;
    } else if (currentLetter) {
      topbarLeft.textContent = `A letter for ${currentLetter.to}`;
      topbarLeft.classList.remove('is-hidden');
      document.title = `A letter for ${currentLetter.to}`;
    }
  }

  function updateClockHeader() {
    topbarRight.textContent = formatTopbarClock(nowMs());
  }

  /* =====================================================================
   * COMPOSER
   * ===================================================================== */
  function initComposer() {
    const nextNY = getNextNewYearTarget();
    inputUnlock.value = nextNY.isoLocal;
    toggleTiming.textContent = `Opens at midnight · Jan 1, ${nextNY.year} (change)`;
    ideaPreview.textContent = IDEA_TEMPLATES.romantic;

    // Restore unsent draft if present
    try {
      const saved = JSON.parse(localStorage.getItem('midnight_draft_v2') || 'null');
      if (saved) {
        if (saved.to) inputTo.value = saved.to;
        if (saved.from) inputFrom.value = saved.from;
        if (saved.message) inputMessage.value = saved.message;
        if (saved.whisper) inputWhisper.value = saved.whisper;
        if (saved.theme) applyTheme(saved.theme);
      }
    } catch {
      // Ignore
    }

    const persistDraft = () => {
      try {
        localStorage.setItem(
          'midnight_draft_v2',
          JSON.stringify({
            to: inputTo.value,
            from: inputFrom.value,
            message: inputMessage.value,
            whisper: inputWhisper.value,
            theme: selectedTheme,
          })
        );
      } catch {
        // Ignore
      }
    };

    inputTo.addEventListener('input', persistDraft);
    inputFrom.addEventListener('input', persistDraft);
    inputMessage.addEventListener('input', persistDraft);
    inputWhisper.addEventListener('input', persistDraft);

    // Inspiration drawer
    let activeIdea = 'romantic';
    toggleIdeas.addEventListener('click', () => {
      ideasDrawer.hidden = !ideasDrawer.hidden;
    });

    document.querySelectorAll('.idea-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        activeIdea = pill.dataset.idea;
        document.querySelectorAll('.idea-pill').forEach((p) => p.classList.toggle('is-selected', p === pill));
        ideaPreview.textContent = IDEA_TEMPLATES[activeIdea];
      });
    });

    btnUseIdea.addEventListener('click', () => {
      inputMessage.value = IDEA_TEMPLATES[activeIdea];
      ideasDrawer.hidden = true;
      inputMessage.focus();
      persistDraft();
    });

    // Timing & extras drawers
    toggleTiming.addEventListener('click', () => {
      timingDrawer.hidden = !timingDrawer.hidden;
    });

    toggleExtras.addEventListener('click', () => {
      extrasDrawer.hidden = !extrasDrawer.hidden;
    });

    // Theme swatches
    document.querySelectorAll('.swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.themeChoice);
        persistDraft();
      });
    });

    // Optional local Polaroid photo preview
    inputPhotoFile.addEventListener('change', () => {
      const file = inputPhotoFile.files && inputPhotoFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        localPhotoDataUrl = String(reader.result || '');
        inputPhotoUrl.value = '';
        photoNote.hidden = false;
        photoNote.textContent =
          'Local photo ready for preview & keepsake! (Tip: paste an image URL or place the file beside index.html when hosting so it shows in shared links.)';
      };
      reader.readAsDataURL(file);
    });

    inputPhotoUrl.addEventListener('input', () => {
      if (inputPhotoUrl.value.trim()) {
        localPhotoDataUrl = '';
        photoNote.hidden = true;
      }
    });

    inputUnlock.addEventListener('change', () => {
      if (!inputUnlock.value) return;
      const [datePart, timePart = '00:00'] = inputUnlock.value.split('T');
      const [y, mo, d] = datePart.split('-').map(Number);
      const [h, mi] = timePart.split(':').map(Number);
      const dt = new Date(y, mo - 1, d, h, mi);
      toggleTiming.textContent = `Opens ${formatTopbarClock(dt.getTime())} (change)`;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const to = inputTo.value.trim();
      const from = inputFrom.value.trim();
      const message = inputMessage.value.trim();
      if (!to || !message) return;

      const defaultNY = getNextNewYearTarget();
      const chosenIso = inputUnlock.value;
      const isDefaultNY = !chosenIso || chosenIso === defaultNY.isoLocal;

      const letter = {
        to,
        from,
        message,
        whisper: inputWhisper.value.trim(),
        theme: selectedTheme,
        photo: inputPhotoUrl.value.trim() || localPhotoDataUrl,
        photoCaption: inputPhotoCaption.value.trim(),
        year: isDefaultNY ? defaultNY.year : Number(chosenIso.slice(0, 4)) || defaultNY.year,
        useLocalMidnight: inputLocalTz.checked,
      };
      if (!isDefaultNY) {
        letter.customIso = chosenIso;
        if (!inputLocalTz.checked) {
          letter.unlockAt = new Date(chosenIso).getTime();
        }
      }

      simOffsetMs = 0;
      isSharedRecipient = false;
      currentLetter = letter;
      currentLetterId = makeLetterId(letter);
      targetTimestamp = resolveUnlockTimestamp(letter);
      saveActiveSession(letter, 'waiting');

      openSealedConfirmation();
    });

    btnPreviewSample.addEventListener('click', () => {
      const next = getNextNewYearTarget();
      currentLetter = { ...SAMPLE_LETTER, year: next.year, theme: selectedTheme };
      currentLetterId = 'midnight_sample_preview';
      isSharedRecipient = false;
      simOffsetMs = 0;
      targetTimestamp = resolveUnlockTimestamp(currentLetter);
      simOffsetMs = targetTimestamp - 41500 - Date.now();
      setAttempts(currentLetterId, 0);
      openWaitingView();
    });
  }

  /* =====================================================================
   * ENVELOPE STATES
   * ===================================================================== */
  function clearRevealTimeouts() {
    revealTimeouts.forEach((t) => clearTimeout(t));
    revealTimeouts = [];
  }

  function resetEnvelopeVisuals() {
    clearRevealTimeouts();
    envelopeBtn.classList.remove('is-stamping', 'is-shaking', 'is-final-pulse', 'is-breaking');
    envelopeBtn.style.setProperty('--tilt-x', '0deg');
    envelopeBtn.style.setProperty('--tilt-y', '0deg');
    finalStageActive = false;
    awaitingOpenTap = false;
    lastFinalDigit = null;
    revealTriggered = false;
    stopFireworks();
  }

  function openSealedConfirmation() {
    stopCountdownLoop();
    resetEnvelopeVisuals();
    applyTheme(currentLetter.theme || 'emerald');
    recipientNameEl.textContent = currentLetter.to;
    shareRecipientName.textContent = currentLetter.to;
    infoSealed.hidden = false;
    infoCountdown.hidden = true;
    infoFinal.hidden = true;
    if (infoReady) infoReady.hidden = true;
    waitingHintEl.style.opacity = '0';
    previewBar.hidden = true;
    showView('envelope');
    updateClockHeader();
    updateSealClockHands(Math.max(0, targetTimestamp - nowMs()));

    void envelopeBtn.offsetWidth;
    envelopeBtn.classList.add('is-stamping');
  }

  function openWaitingView() {
    stopCountdownLoop();
    resetEnvelopeVisuals();
    applyTheme(currentLetter.theme || 'emerald');
    infoSealed.hidden = true;
    infoCountdown.hidden = false;
    infoFinal.hidden = true;
    if (infoReady) infoReady.hidden = true;
    waitingHintEl.textContent = 'tap anywhere for music & sparks';
    waitingHintEl.style.opacity = '1';
    previewBar.hidden = isSharedRecipient;

    // Persist waiting state (never the share-link screen) for non-sample letters
    if (currentLetterId !== 'midnight_sample_preview' && !isSharedRecipient) {
      saveActiveSession(currentLetter, 'waiting');
    }

    recipientNameEl.textContent = currentLetter.to;
    countdownLabelEl.textContent = getUnlockLabel(currentLetter, targetTimestamp, targetTimestamp - nowMs());
    teaseMessageEl.textContent = '';
    teaseMessageEl.classList.remove('is-visible', 'is-pop');

    showView('envelope');
    updateClockHeader();
    tickCountdown();
    countdownInterval = setInterval(tickCountdown, 120);
    tryPlayBgMusic();
  }

  function stopCountdownLoop() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  }

  function tickCountdown() {
    updateClockHeader();
    const remaining = targetTimestamp - nowMs();
    updateSealClockHands(remaining);

    if (remaining <= 0) {
      stopCountdownLoop();
      if (!revealTriggered) {
        revealTriggered = true;
        triggerMidnightReveal(false);
      }
      return;
    }

    if (remaining <= 3400) {
      const digit = Math.min(3, Math.max(1, Math.ceil(remaining / 1000)));
      if (!finalStageActive) {
        finalStageActive = true;
        infoCountdown.hidden = true;
        infoFinal.hidden = false;
        waitingHintEl.style.opacity = '0';
        envelopeBtn.classList.add('is-final-pulse');
      }
      if (digit !== lastFinalDigit) {
        lastFinalDigit = digit;
        finalDigitEl.textContent = String(digit);
        finalDigitEl.classList.remove('is-tick');
        void finalDigitEl.offsetWidth;
        finalDigitEl.classList.add('is-tick');
        sfxCountdownTick(digit);
      }
    } else {
      countdownTimerEl.textContent = formatCountdown(remaining);
      countdownLabelEl.textContent = getUnlockLabel(currentLetter, targetTimestamp, remaining);
    }
  }

  function handleEnvelopeClick(e) {
    if (!infoSealed.hidden) {
      envelopeBtn.classList.remove('is-stamping');
      void envelopeBtn.offsetWidth;
      envelopeBtn.classList.add('is-stamping');
      spawnTapSparks(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 10);
      return;
    }

    if (revealTriggered || !currentLetter) return;

    const remaining = targetTimestamp - nowMs();
    if (awaitingOpenTap) {
      startPostMidnightCountdownWithAudio();
      return;
    }
    if (remaining <= 0 || isPostMidnightIntro) {
      stopCountdownLoop();
      revealTriggered = true;
      triggerMidnightReveal(false);
      return;
    }

    const attempts = getAttempts(currentLetterId) + 1;
    setAttempts(currentLetterId, attempts);

    envelopeBtn.classList.remove('is-shaking');
    void envelopeBtn.offsetWidth;
    envelopeBtn.classList.add('is-shaking');

    if (!finalStageActive) {
      const line = TEASE_LINES[(attempts - 1) % TEASE_LINES.length];
      teaseMessageEl.textContent = line;
      teaseMessageEl.classList.add('is-visible');
      teaseMessageEl.classList.remove('is-pop');
      void teaseMessageEl.offsetWidth;
      teaseMessageEl.classList.add('is-pop');
    }
  }

  function openPostMidnightIntro() {
    // Show sealed envelope with a "Tap to open" button first — this guarantees mobile browsers
    // unlock music.mp3 + 3-2-1 countdown ticks + firecracker pops cleanly on the user's tap!
    stopCountdownLoop();
    resetEnvelopeVisuals();
    isPostMidnightIntro = true;
    awaitingOpenTap = true;
    applyTheme(currentLetter.theme || 'emerald');
    recipientNameEl.textContent = currentLetter.to;
    infoSealed.hidden = true;
    infoCountdown.hidden = true;
    infoFinal.hidden = true;
    if (infoReady) infoReady.hidden = false;
    waitingHintEl.style.opacity = '0';
    previewBar.hidden = isSharedRecipient;
    if (sealAura) sealAura.style.setProperty('--aura-opacity', '0.88');
    showView('envelope');
    updateClockHeader();
    updateSealClockHands(0);
  }

  function startPostMidnightCountdownWithAudio() {
    if (!awaitingOpenTap) return;
    awaitingOpenTap = false;
    unlockSfx();
    tryPlayBgMusic();
    targetTimestamp = nowMs() + 3350;
    simOffsetMs = 0;
    if (infoReady) infoReady.hidden = true;
    infoFinal.hidden = false;
    finalStageActive = true;
    envelopeBtn.classList.add('is-final-pulse');
    tickCountdown();
    countdownInterval = setInterval(tickCountdown, 120);
  }

  function startTestMidnightCountdown() {
    if (!currentLetter) return;
    targetTimestamp = resolveUnlockTimestamp(currentLetter);
    simOffsetMs = targetTimestamp - 6300 - Date.now();
    openWaitingView();
  }

  /* =====================================================================
   * MIDNIGHT REVEAL & LETTER
   * ===================================================================== */
  function triggerMidnightReveal(skipEnvelopeBreak = false) {
    clearRevealTimeouts();
    stopFireworks();

    const yearNum = currentLetter.year || new Date(targetTimestamp).getFullYear();
    midnightYearEl.textContent = String(yearNum);
    midnightWhisperEl.textContent = currentLetter.whisper || '';
    updateClockHeader();

    if (!skipEnvelopeBreak) {
      envelopeBtn.classList.remove('is-final-pulse', 'is-shaking');
      envelopeBtn.classList.add('is-breaking');
      spawnSealPetalBurst();
    }

    // Mix background music.mp3 + celebratory firecrackers simultaneously!
    tryPlayBgMusic();
    startFireworks(true);

    const t1 = setTimeout(() => {
      views.midnight.classList.remove('is-active');
      void midnightYearEl.offsetWidth;
      showView('midnight');
      launchSalvo();
    }, skipEnvelopeBreak ? 60 : 340);

    const t2 = setTimeout(() => {
      openLetterView();
    }, skipEnvelopeBreak ? 3400 : 3700);

    revealTimeouts.push(t1, t2);
  }

  function openLetterView() {
    const attempts = getAttempts(currentLetterId);
    letterGreetingEl.textContent = `${currentLetter.to},`;
    letterGreetingEl.style.setProperty('--ink-delay', '0.28s');

    // Render message line-by-line for gentle ink-settling animation
    letterContentEl.innerHTML = '';
    const lines = currentLetter.message.split('\n');
    lines.forEach((line, idx) => {
      const span = document.createElement('span');
      span.className = 'ink-line';
      span.style.display = 'block';
      span.style.minHeight = line.trim() ? '0' : '0.65em';
      span.style.setProperty('--ink-delay', `${0.52 + Math.min(idx, 10) * 0.14}s`);
      span.textContent = line;
      letterContentEl.appendChild(span);
    });

    const sigDelay = 0.72 + Math.min(lines.length, 10) * 0.14;
    if (currentLetter.from && currentLetter.from.trim()) {
      letterSignatureEl.textContent = currentLetter.from.trim();
      letterSignatureEl.style.setProperty('--ink-delay', `${sigDelay}s`);
      letterSignatureEl.hidden = false;
    } else {
      letterSignatureEl.hidden = true;
    }

    if (attempts === 0) {
      letterPsEl.textContent = 'p.s. you actually waited until midnight. impressive.';
    } else if (attempts === 1) {
      letterPsEl.textContent = 'p.s. you tried to open this 1 time before midnight';
    } else {
      letterPsEl.textContent = `p.s. you tried to open this ${attempts} times before midnight`;
    }
    letterPsEl.style.setProperty('--ink-delay', `${sigDelay + 0.25}s`);

    // Optional Polaroid memory card
    if (currentLetter.photo) {
      polaroidImgEl.src = currentLetter.photo;
      polaroidCaptionEl.textContent = currentLetter.photoCaption || '';
      letterPolaroidEl.hidden = false;
    } else {
      letterPolaroidEl.hidden = true;
    }

    setFireworkAmbientMode(true);
    // Restart CSS ink animations cleanly
    views.letter.classList.remove('is-active');
    void views.letter.offsetWidth;
    showView('letter');
    tryPlayBgMusic();
  }

  /* =====================================================================
   * SAVE KEEPSAKE PNG CARD (client-side Canvas export)
   * ===================================================================== */
  function wrapCanvasText(ctx, text, maxWidth) {
    const out = [];
    const paragraphs = text.split('\n');
    paragraphs.forEach((para) => {
      if (!para.trim()) {
        out.push('');
        return;
      }
      const words = para.split(/\s+/);
      let line = '';
      words.forEach((word) => {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          out.push(line);
          line = word;
        } else {
          line = test;
        }
      });
      if (line) out.push(line);
    });
    return out;
  }

  async function saveKeepsakePng() {
    if (!currentLetter) return;
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const W = 1200;
    const H = 1480;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const t = THEMES[currentLetter.theme || 'emerald'] || THEMES.emerald;

    // Dark wood background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, t.wood[0]);
    bg.addColorStop(0.5, t.wood[1]);
    bg.addColorStop(1, t.wood[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle vertical wood planks
    for (let x = 0; x < W; x += 120) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x, 0, 3, H);
      ctx.fillStyle = 'rgba(255,248,230,0.025)';
      ctx.fillRect(x + 4, 0, 26, H);
    }

    // Header
    ctx.fillStyle = 'rgba(248,226,178,0.88)';
    ctx.font = 'italic 38px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Happy New Year · ${currentLetter.year || 2027}`, W / 2, 118);

    // Parchment card
    const padX = 110;
    const cardY = 175;
    const cardW = W - padX * 2;
    const cardH = 1120;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.52)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 20;
    const paper = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 760);
    paper.addColorStop(0, '#fbf5e6');
    paper.addColorStop(0.75, '#f1e5c8');
    paper.addColorStop(1, '#dfd0b0');
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.roundRect(padX, cardY, cardW, cardH, 10);
    ctx.fill();
    ctx.restore();

    // Text
    const left = padX + 90;
    const maxW = cardW - 180;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f1a14';
    ctx.font = '600 84px "Caveat", cursive';
    ctx.fillText(`${currentLetter.to},`, left, cardY + 150);

    ctx.font = '500 58px "Caveat", cursive';
    ctx.fillStyle = '#2a231b';
    const lines = wrapCanvasText(ctx, currentLetter.message, maxW);
    let y = cardY + 265;
    lines.slice(0, 10).forEach((ln) => {
      if (ln) ctx.fillText(ln, left, y);
      y += ln ? 78 : 42;
    });

    if (currentLetter.from) {
      ctx.textAlign = 'right';
      ctx.font = '600 72px "Caveat", cursive';
      ctx.fillStyle = '#1f1a14';
      ctx.fillText(currentLetter.from, padX + cardW - 96, cardY + cardH - 185);
    }

    // P.S.
    ctx.textAlign = 'left';
    ctx.font = '500 34px "Caveat", cursive';
    ctx.fillStyle = '#b48744';
    ctx.fillText(letterPsEl.textContent, left, cardY + cardH - 80);

    const a = document.createElement('a');
    a.download = `letter-for-${currentLetter.to.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${currentLetter.year || 2027}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  }

  /* =====================================================================
   * CANVAS FIREWORKS ENGINE
   * ===================================================================== */
  let fwRunning = false;
  let fwAmbient = false;
  let fwRaf = null;
  let fwLaunchTimer = 0;
  const fwRockets = [];
  const fwParticles = [];

  const FW_PALETTES = [
    ['#ffe9b3', '#ffd27d', '#fff7e2'],
    ['#98f2e8', '#d5fffb', '#60cfc6'],
    ['#ffc4b8', '#ff8e80', '#fff0ec'],
    ['#ffffff', '#ffe4ad', '#b8e8e6'],
  ];

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ambientCanvas.width = Math.floor(window.innerWidth * dpr);
    ambientCanvas.height = Math.floor(window.innerHeight * dpr);
    ambCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    fireworksCanvas.width = Math.floor(window.innerWidth * dpr);
    fireworksCanvas.height = Math.floor(window.innerHeight * dpr);
    fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnRocket(targetX, targetY) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    fwRockets.push({
      x: targetX ?? w * (0.14 + Math.random() * 0.72),
      y: h + 16,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(9.2 + Math.random() * 3.6),
      endY: targetY ?? h * (0.14 + Math.random() * 0.42),
      palette: FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)],
      isRing: Math.random() < 0.34,
    });
  }

  function explodeRocket(rocket) {
    const { x, y, palette, isRing } = rocket;
    const count = isRing ? 48 : 66 + Math.floor(Math.random() * 26);
    if (!fwAmbient && Math.random() < 0.75) sfxFirecracker();

    for (let i = 0; i < count; i++) {
      const angle = isRing
        ? (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.04
        : Math.random() * Math.PI * 2;
      const speed = isRing
        ? 3.1 + Math.random() * 0.45
        : Math.pow(Math.random(), 0.55) * 4.4 + 0.8;
      fwParticles.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        size: isRing ? 2.1 : 1.5 + Math.random() * 1.7,
        color: palette[i % palette.length],
        gravity: 0.046,
        twinkle: Math.random() < 0.35,
      });
    }
  }

  function launchSalvo() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    explodeRocket({ x: w * 0.24, y: h * 0.28, palette: FW_PALETTES[0], isRing: false });
    explodeRocket({ x: w * 0.78, y: h * 0.32, palette: FW_PALETTES[1], isRing: false });
    setTimeout(() => {
      if (fwRunning) explodeRocket({ x: w * 0.5, y: h * 0.22, palette: FW_PALETTES[2], isRing: true });
    }, 320);
    setTimeout(() => {
      if (fwRunning) {
        explodeRocket({ x: w * 0.16, y: h * 0.56, palette: FW_PALETTES[3], isRing: false });
        explodeRocket({ x: w * 0.82, y: h * 0.58, palette: FW_PALETTES[1], isRing: true });
      }
    }, 680);
  }

  function startFireworks(fullIntensity = true) {
    fwRunning = true;
    fwAmbient = !fullIntensity;
    fwLaunchTimer = 0;
    resizeCanvases();
    if (!fwRaf) fwRaf = requestAnimationFrame(stepFireworks);
  }

  function setFireworkAmbientMode(ambient) {
    fwAmbient = ambient;
  }

  function stopFireworks() {
    fwRunning = false;
    fwRockets.length = 0;
    fwParticles.length = 0;
    if (fwRaf) {
      cancelAnimationFrame(fwRaf);
      fwRaf = null;
    }
    fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  function stepFireworks() {
    if (!fwRunning) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    fwCtx.globalCompositeOperation = 'destination-out';
    fwCtx.fillStyle = fwAmbient ? 'rgba(0, 0, 0, 0.22)' : 'rgba(0, 0, 0, 0.18)';
    fwCtx.fillRect(0, 0, w, h);
    fwCtx.globalCompositeOperation = 'lighter';

    fwLaunchTimer++;
    if (fwLaunchTimer >= (fwAmbient ? 68 : 22)) {
      fwLaunchTimer = 0;
      spawnRocket();
    }

    for (let i = fwRockets.length - 1; i >= 0; i--) {
      const r = fwRockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.08;

      fwCtx.beginPath();
      fwCtx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      fwCtx.fillStyle = r.palette[0];
      fwCtx.fill();

      if (r.y <= r.endY || r.vy >= -0.4) {
        explodeRocket(r);
        fwRockets.splice(i, 1);
      }
    }

    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.px = p.x;
      p.py = p.y;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        fwParticles.splice(i, 1);
        continue;
      }

      const alpha = fwAmbient
        ? Math.max(0, p.life * 0.42)
        : Math.max(0, p.life * (p.twinkle ? 0.55 + Math.random() * 0.45 : 1));

      fwCtx.strokeStyle = p.color;
      fwCtx.globalAlpha = alpha * 0.72;
      fwCtx.lineWidth = p.size;
      fwCtx.lineCap = 'round';
      fwCtx.beginPath();
      fwCtx.moveTo(p.px, p.py);
      fwCtx.lineTo(p.x, p.y);
      fwCtx.stroke();

      fwCtx.fillStyle = p.color;
      fwCtx.globalAlpha = alpha;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
      fwCtx.fill();
    }

    fwCtx.globalAlpha = 1;
    fwRaf = requestAnimationFrame(stepFireworks);
  }

  /* =====================================================================
   * EVENTS
   * ===================================================================== */
  function bindEvents() {
    window.addEventListener('resize', resizeCanvases);

    // Subtle 3D tilt on envelope hover
    envelopeStage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = envelopeStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      envelopeBtn.style.setProperty('--tilt-y', `${(nx * 10).toFixed(2)}deg`);
      envelopeBtn.style.setProperty('--tilt-x', `${(-ny * 8).toFixed(2)}deg`);
    });

    envelopeStage.addEventListener('pointerleave', () => {
      envelopeBtn.style.setProperty('--tilt-x', '0deg');
      envelopeBtn.style.setProperty('--tilt-y', '0deg');
    });

    // Start background music.mp3 + unlock countdown/firecracker SFX on first tap anywhere outside composer
    document.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('#btn-sound')) {
        if (!views.composer.classList.contains('is-active')) {
          tryPlayBgMusic();
        }
        unlockSfx();
      }
      if (e.target.closest('button, input, textarea, label, a, .parchment-body')) return;
      spawnTapSparks(e.clientX, e.clientY, 12);
      if (views.envelope.classList.contains('is-active') && waitingHintEl) {
        waitingHintEl.style.opacity = '0';
      }
    });

    if (btnSound) {
      btnSound.addEventListener('click', (e) => {
        e.stopPropagation();
        audioMuted = !audioMuted;
        syncMuteUI();
        if (audioMuted) {
          pauseBgMusic();
          if (sfxCtx && sfxCtx.state === 'running') sfxCtx.suspend().catch(() => {});
        } else {
          unlockSfx();
          tryPlayBgMusic();
        }
      });
    }

    if (btnOpenNow) {
      btnOpenNow.addEventListener('click', (e) => {
        e.stopPropagation();
        startPostMidnightCountdownWithAudio();
      });
    }

    envelopeBtn.addEventListener('click', handleEnvelopeClick);

    btnCopyLink.addEventListener('click', async () => {
      if (!currentLetter) return;
      const url = buildShareUrl(currentLetter);
      const labelSpan = btnCopyLink.querySelector('span');
      try {
        await navigator.clipboard.writeText(url);
        labelSpan.textContent = 'Copied!';
      } catch {
        window.prompt('Copy this secret midnight link:', url);
        labelSpan.textContent = 'Ready!';
      }
      setTimeout(() => {
        labelSpan.textContent = 'Copy link';
      }, 2200);
    });

    btnShareLink.addEventListener('click', async () => {
      if (!currentLetter) return;
      const url = buildShareUrl(currentLetter);
      const shareData = {
        title: `A letter for ${currentLetter.to}`,
        text: `I sealed a New Year letter for you. It won't open until midnight.`,
        url,
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch {
          // User dismissed or unsupported
        }
      }
      btnCopyLink.click();
    });

    btnOpenWaiting.addEventListener('click', () => {
      simOffsetMs = 0;
      targetTimestamp = resolveUnlockTimestamp(currentLetter);
      saveActiveSession(currentLetter, 'waiting');
      openWaitingView();
    });

    btnTestMidnightSealed.addEventListener('click', startTestMidnightCountdown);
    btnTestMidnight.addEventListener('click', startTestMidnightCountdown);

    btnEditLetter.addEventListener('click', () => {
      clearActiveSession();
      stopCountdownLoop();
      resetEnvelopeVisuals();
      showView('composer');
    });

    btnBackCompose.addEventListener('click', () => {
      clearActiveSession();
      stopCountdownLoop();
      resetEnvelopeVisuals();
      simOffsetMs = 0;
      showView('composer');
    });

    btnReplay.addEventListener('click', () => {
      if (!currentLetter) return;
      revealTriggered = false;
      triggerMidnightReveal(true);
    });

    window.addEventListener('hashchange', bootFromUrl);
  }

  /* =====================================================================
   * BOOTSTRAP
   * ===================================================================== */
  function bootFromUrl() {
    stopCountdownLoop();
    resetEnvelopeVisuals();
    isPostMidnightIntro = false;
    simOffsetMs = 0;

    const hash = window.location.hash || '';
    const wantsWriter = hash === '#write' || /[?&]write=1/.test(window.location.search || '');
    document.documentElement.classList.toggle('is-writer', wantsWriter);

    if (wantsWriter) {
      isSharedRecipient = false;
      showView('composer');
      return;
    }

    const match = hash.match(/[#&]l=([^&]+)/);

    if (match) {
      const decoded = decodeLetter(match[1]);
      if (decoded) {
        currentLetter = decoded;
        currentLetterId = makeLetterId(decoded);
        isSharedRecipient = true;
        targetTimestamp = resolveUnlockTimestamp(decoded);
        applyTheme(decoded.theme || 'emerald');

        if (nowMs() >= targetTimestamp) {
          openPostMidnightIntro();
        } else {
          openWaitingView();
        }
        return;
      }
    }

    if (DEFAULT_LETTER.to && DEFAULT_LETTER.message) {
      currentLetter = { ...DEFAULT_LETTER };
      currentLetterId = makeLetterId(currentLetter);
      isSharedRecipient = true;
      targetTimestamp = resolveUnlockTimestamp(currentLetter);
      applyTheme(currentLetter.theme || 'emerald');
      if (nowMs() >= targetTimestamp) {
        openPostMidnightIntro();
      } else {
        openWaitingView();
      }
      return;
    }

    // On refresh, show the exact waiting envelope or unlocked letter (never the share-link card)
    try {
      const savedSession = JSON.parse(localStorage.getItem('midnight_active_session_v1') || 'null');
      if (savedSession && savedSession.letter && savedSession.letter.to && savedSession.letter.message) {
        currentLetter = savedSession.letter;
        currentLetterId = makeLetterId(currentLetter);
        isSharedRecipient = false;
        targetTimestamp = resolveUnlockTimestamp(currentLetter);
        applyTheme(currentLetter.theme || 'emerald');
        if (nowMs() >= targetTimestamp) {
          openPostMidnightIntro();
        } else {
          openWaitingView();
        }
        return;
      }
    } catch {
      // Ignore
    }

    // Fallback: never show the create form on bare root URLs — open the sealed envelope directly
    currentLetter = { ...SAMPLE_LETTER };
    currentLetterId = makeLetterId(currentLetter);
    isSharedRecipient = true;
    targetTimestamp = resolveUnlockTimestamp(currentLetter);
    applyTheme(currentLetter.theme || 'emerald');
    if (nowMs() >= targetTimestamp) {
      openPostMidnightIntro();
    } else {
      openWaitingView();
    }
  }

  // Init
  syncMuteUI();
  initAmbient();
  initComposer();
  bindEvents();
  updateClockHeader();
  setInterval(updateClockHeader, 15000);
  bootFromUrl();
})();
