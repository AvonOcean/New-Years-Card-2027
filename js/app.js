/**
 * New Year's Card Studio 2027 — Main Application Controller
 * Reuses all proven iPadOS PWA patterns in a clean standalone app.
 */
(function () {
  const THEMES = [
    {
      id: 'albatross-2027',
      name: 'Ocean Albatross 2027',
      badge: 'Animated Feature',
      desc: 'Soaring Wandering Albatross over calm midnight seas, glowing egg fireworks, leaping dolphin pod & 2027 dawn finale.',
      image: './assets/themes/albatross-ocean.jpg'
    }
  ];

  const state = {
    themeId: 'albatross-2027',
    to: '',
    from: '',
    message: '',
    recipientEmail: '',
    emailSubject: '',
    isRecipientMode: false,
    envelopeOpened: false,
    envelopeOpening: false
  };

  const views = {
    home: document.getElementById('view-home'),
    themes: document.getElementById('view-themes'),
    personalize: document.getElementById('view-personalize'),
    ready: document.getElementById('view-ready'),
    viewer: document.getElementById('view-viewer'),
    send: document.getElementById('view-send')
  };

  const els = {
    atmosphereCanvas: document.getElementById('atmosphere-canvas'),
    btnStartCreate: document.getElementById('btn-start-create'),
    themesGrid: document.getElementById('themes-grid'),

    personalizeThemeImg: document.getElementById('personalize-theme-img'),
    personalizeThemeName: document.getElementById('personalize-theme-name'),
    inputTo: document.getElementById('input-to'),
    inputFrom: document.getElementById('input-from'),
    inputMessage: document.getElementById('input-message'),
    charCount: document.getElementById('char-count'),
    inspirationChips: document.getElementById('inspiration-chips'),
    personalizeError: document.getElementById('personalize-error'),
    btnDoneWriting: document.getElementById('btn-done-writing'),

    readyThemeImg: document.getElementById('ready-theme-img'),
    readyTitle: document.getElementById('ready-title'),
    readyExcerpt: document.getElementById('ready-excerpt'),
    readyFrom: document.getElementById('ready-from'),
    btnPreviewRecipient: document.getElementById('btn-preview-recipient'),

    previewBanner: document.getElementById('preview-banner'),
    btnReplayEnvelope: document.getElementById('btn-replay-envelope'),
    btnMusicToggle: document.getElementById('btn-music-toggle'),
    musicIcon: document.getElementById('music-icon'),
    musicLabel: document.getElementById('music-label'),
    envelopeStage: document.getElementById('envelope-stage'),
    envelopeRecipientTitle: document.getElementById('envelope-recipient-title'),
    envelopeBtn: document.getElementById('envelope-btn'),
    envelopePeekImg: document.getElementById('envelope-peek-img'),
    envelopeLabelTo: document.getElementById('envelope-label-to'),
    envelopeLabelFrom: document.getElementById('envelope-label-from'),
    envelopeMusicBanner: document.getElementById('envelope-music-banner'),
    btnBannerMusicYes: document.getElementById('btn-banner-music-yes'),
    cardStage: document.getElementById('card-stage'),
    sceneCanvas: document.getElementById('scene-canvas'),
    viewerSalutation: document.getElementById('viewer-salutation'),
    viewerMessage: document.getElementById('viewer-message'),
    viewerSignature: document.getElementById('viewer-signature'),
    previewFooterBar: document.getElementById('preview-footer-bar'),
    btnProceedToSend: document.getElementById('btn-proceed-to-send'),
    recipientFooterBar: document.getElementById('recipient-footer-bar'),
    btnCreateOwn: document.getElementById('btn-create-own'),

    sendThumbImg: document.getElementById('send-thumb-img'),
    sendStripTitle: document.getElementById('send-strip-title'),
    sendStripTheme: document.getElementById('send-strip-theme'),
    sendForm: document.getElementById('send-form'),
    inputEmail: document.getElementById('input-email'),
    inputSubject: document.getElementById('input-subject'),
    sendError: document.getElementById('send-error'),
    localHostWarning: document.getElementById('local-host-warning'),
    sentConfirmation: document.getElementById('sent-confirmation'),
    sentStatusText: document.getElementById('sent-status-text'),
    btnNativeShare: document.getElementById('btn-native-share'),
    btnCopyLink: document.getElementById('btn-copy-link'),
    btnCreateAnother: document.getElementById('btn-create-another'),

    toast: document.getElementById('toast')
  };

  let atmosphere = null;
  let oceanScene = null;
  let toastTimer = null;
  let bannerFadeTimer = null;
  let bannerHideTimer = null;

  /* --------------------------------------------------------------------------
     UTF-8 Safe Base64URL Card Codec
     -------------------------------------------------------------------------- */
  function encodeCardData(card) {
    const compact = {
      t: card.themeId,
      to: card.to || '',
      fr: card.from || '',
      m: card.message || ''
    };
    const bytes = new TextEncoder().encode(JSON.stringify(compact));
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeCardData(encoded) {
    try {
      let b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (!parsed || typeof parsed !== 'object') return null;

      const validTheme = THEMES.some((th) => th.id === parsed.t) ? parsed.t : THEMES[0].id;
      return {
        themeId: validTheme,
        to: typeof parsed.to === 'string' ? parsed.to.slice(0, 60) : '',
        from: typeof parsed.fr === 'string' ? parsed.fr.slice(0, 60) : '',
        message: typeof parsed.m === 'string' ? parsed.m.slice(0, 500) : ''
      };
    } catch (_err) {
      return null;
    }
  }

  function getCardFromUrl() {
    const params = new URLSearchParams(window.location.search);
    let token = params.get('c') || params.get('card');
    if (!token && window.location.hash) {
      const m = window.location.hash.match(/(?:c|card)=([^&]+)/);
      if (m) token = decodeURIComponent(m[1]);
    }
    return token ? decodeCardData(token) : null;
  }

  function buildShareableUrl() {
    const token = encodeCardData(state);
    const base = window.location.origin && window.location.origin !== 'null'
      ? `${window.location.origin}${window.location.pathname}`
      : window.location.href.split('?')[0].split('#')[0];
    return `${base}?c=${token}`;
  }

  function getThemeById(id) {
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { els.toast.hidden = true; }, 2800);
  }

  /* --------------------------------------------------------------------------
     View Navigation
     -------------------------------------------------------------------------- */
  function showView(viewKey) {
    Object.entries(views).forEach(([key, el]) => {
      const active = key === viewKey;
      el.hidden = !active;
      el.classList.toggle('active', active);
    });

    const isViewer = viewKey === 'viewer';
    if (atmosphere) atmosphere.setIntensity(isViewer ? 'festive' : 'gentle');

    if (!isViewer) {
      hideEnvelopeMusicBanner('immediate');
      if (oceanScene) oceanScene.stop();
      if (window.NewYearAudio && window.NewYearAudio.isPlaying) {
        window.NewYearAudio.stop();
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* --------------------------------------------------------------------------
     Theme Selection
     -------------------------------------------------------------------------- */
  function renderThemesGrid() {
    els.themesGrid.innerHTML = '';
    THEMES.forEach((theme) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-tile';
      btn.setAttribute('role', 'listitem');
      btn.dataset.themeId = theme.id;
      if (state.themeId === theme.id) btn.classList.add('selected');

      btn.innerHTML = `
        <div class="theme-thumb-wrap">
          <img src="${theme.image}" alt="${theme.name}" />
          <span class="theme-tile-badge">${theme.badge}</span>
        </div>
        <div class="theme-tile-info">
          <span class="theme-tile-title">${theme.name}</span>
          <span class="theme-tile-desc">${theme.desc}</span>
          <span class="theme-tile-cta">Tap to Personalize →</span>
        </div>
      `;

      btn.addEventListener('click', () => {
        state.themeId = theme.id;
        openPersonalizeView();
      });

      els.themesGrid.appendChild(btn);
    });
  }

  /* --------------------------------------------------------------------------
     Personalize Screen
     -------------------------------------------------------------------------- */
  function openPersonalizeView() {
    const theme = getThemeById(state.themeId);
    els.personalizeThemeImg.src = theme.image;
    els.personalizeThemeName.textContent = theme.name;
    els.inputTo.value = state.to;
    els.inputFrom.value = state.from;
    els.inputMessage.value = state.message;
    updateCharCount();
    els.personalizeError.hidden = true;
    showView('personalize');
  }

  function updateCharCount() {
    els.charCount.textContent = `${els.inputMessage.value.length} / 450`;
  }

  function handleDoneWriting() {
    const msg = els.inputMessage.value.trim();
    if (!msg) {
      els.personalizeError.textContent = 'Please write a personal New Year’s message before continuing.';
      els.personalizeError.hidden = false;
      els.inputMessage.focus();
      return;
    }
    state.to = els.inputTo.value.trim();
    state.from = els.inputFrom.value.trim();
    state.message = msg;
    els.personalizeError.hidden = true;
    openReadyView();
  }

  /* --------------------------------------------------------------------------
     Ready Screen
     -------------------------------------------------------------------------- */
  function openReadyView() {
    const theme = getThemeById(state.themeId);
    els.readyThemeImg.src = theme.image;
    els.readyTitle.textContent = state.to ? `Happy New Year 2027, ${state.to}!` : 'Happy New Year 2027!';
    const excerpt = state.message.length > 140 ? `${state.message.slice(0, 137)}…` : state.message;
    els.readyExcerpt.textContent = `“${excerpt}”`;
    els.readyFrom.textContent = state.from ? `— ${state.from}` : '';
    showView('ready');
  }

  /* --------------------------------------------------------------------------
     Envelope "Turn Music On" Banner (3s visible -> 3s smooth fade -> stays gone)
     -------------------------------------------------------------------------- */
  function hideEnvelopeMusicBanner(mode = 'slow') {
    window.clearTimeout(bannerFadeTimer);
    window.clearTimeout(bannerHideTimer);
    bannerFadeTimer = null;
    bannerHideTimer = null;

    if (!els.envelopeMusicBanner) return;
    if (mode === 'immediate') {
      els.envelopeMusicBanner.hidden = true;
      els.envelopeMusicBanner.classList.remove('fading-out', 'fading-fast');
    } else if (!els.envelopeMusicBanner.hidden) {
      const fadeClass = mode === 'fast' ? 'fading-fast' : 'fading-out';
      const fadeMs = mode === 'fast' ? 480 : 3050;
      els.envelopeMusicBanner.classList.remove('fading-out', 'fading-fast');
      els.envelopeMusicBanner.classList.add(fadeClass);
      bannerHideTimer = window.setTimeout(() => {
        els.envelopeMusicBanner.hidden = true;
      }, fadeMs);
    }
  }

  function showEnvelopeMusicBanner() {
    if (!els.envelopeMusicBanner) return;
    hideEnvelopeMusicBanner('immediate');
    if (window.NewYearAudio && window.NewYearAudio.isPlaying) return;

    els.envelopeMusicBanner.classList.remove('fading-out', 'fading-fast');
    els.envelopeMusicBanner.hidden = false;
    void els.envelopeMusicBanner.offsetWidth;

    bannerFadeTimer = window.setTimeout(() => {
      hideEnvelopeMusicBanner('slow');
    }, 3000);
  }

  /* --------------------------------------------------------------------------
     Recipient & Preview Viewer (Envelope -> Cinematic Ocean Albatross Card)
     -------------------------------------------------------------------------- */
  function openViewer(isRecipientMode) {
    state.isRecipientMode = Boolean(isRecipientMode);
    state.envelopeOpened = false;
    state.envelopeOpening = false;
    if (oceanScene) oceanScene.stop();

    const theme = getThemeById(state.themeId);
    els.previewBanner.hidden = state.isRecipientMode;
    els.previewFooterBar.hidden = state.isRecipientMode;
    els.recipientFooterBar.hidden = !state.isRecipientMode;
    els.btnReplayEnvelope.hidden = true;

    els.envelopeRecipientTitle.textContent = state.to ? `For ${state.to}` : 'A 2027 New Year’s Card for You';
    els.envelopeLabelTo.textContent = state.to ? `For ${state.to}` : 'Happy New Year 2027';
    els.envelopeLabelFrom.textContent = state.from ? `From ${state.from}` : '';
    els.envelopePeekImg.src = theme.image;

    els.viewerSalutation.textContent = state.to ? `Happy New Year, ${state.to}` : 'Happy New Year 2027';
    els.viewerMessage.textContent = state.message || 'Wishing you a bright, joyful, and unforgettable 2027!';
    els.viewerSignature.textContent = state.from ? `Warmly, ${state.from}` : '';
    els.viewerSignature.hidden = !state.from;

    els.envelopeBtn.classList.remove('opening');
    els.envelopeStage.hidden = false;
    els.cardStage.hidden = true;

    showView('viewer');
    showEnvelopeMusicBanner();
  }

  function triggerEnvelopeOpen() {
    if (state.envelopeOpening || state.envelopeOpened) return;
    state.envelopeOpening = true;
    hideEnvelopeMusicBanner('immediate');

    els.envelopeBtn.classList.add('opening');

    // Unlock iPadOS playback audio right inside user tap + gentle sparkle chime
    if (window.NewYearAudio) {
      window.NewYearAudio.playEnvelopeSparkle();
    }

    window.setTimeout(() => {
      state.envelopeOpening = false;
      state.envelopeOpened = true;
      els.envelopeStage.hidden = true;
      els.cardStage.hidden = false;
      els.btnReplayEnvelope.hidden = false;

      if (oceanScene) oceanScene.start();
    }, 950);
  }

  function replayEnvelope() {
    state.envelopeOpened = false;
    state.envelopeOpening = false;
    if (oceanScene) oceanScene.stop();
    els.envelopeBtn.classList.remove('opening');
    els.cardStage.hidden = true;
    els.envelopeStage.hidden = false;
    els.btnReplayEnvelope.hidden = true;
    showEnvelopeMusicBanner();
  }

  /* --------------------------------------------------------------------------
     Send by Email
     -------------------------------------------------------------------------- */
  function openSendView() {
    const theme = getThemeById(state.themeId);
    els.sendThumbImg.src = theme.image;
    els.sendStripTitle.textContent = state.to ? `For ${state.to}` : 'Happy New Year 2027 Card';
    els.sendStripTheme.textContent = `${theme.name} Theme`;

    const defaultSubject = state.to
      ? `Happy New Year 2027, ${state.to}! A special animated card for you`
      : 'Happy New Year 2027! A special animated card for you';

    els.inputEmail.value = state.recipientEmail;
    els.inputSubject.value = state.emailSubject || defaultSubject;
    els.sendError.hidden = true;
    els.sentConfirmation.hidden = true;

    const isLocal = window.location.protocol === 'file:'
      || window.location.hostname === 'localhost'
      || window.location.hostname === '127.0.0.1';
    els.localHostWarning.hidden = !isLocal;
    els.btnNativeShare.hidden = typeof navigator.share !== 'function';

    showView('send');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function buildEmailBody(shareUrl) {
    const greeting = state.to ? `Happy New Year 2027, ${state.to}!` : 'Happy New Year 2027!';
    const signoff = state.from ? `Wishing you an amazing year ahead,\n${state.from}` : 'Wishing you an amazing 2027!';
    return [
      greeting,
      '',
      'I created a special animated New Year’s 2027 card for you. Tap the link below to open your envelope and watch it come to life:',
      '',
      shareUrl,
      '',
      signoff
    ].join('\n');
  }

  function handleSendSubmit(event) {
    event.preventDefault();
    const email = els.inputEmail.value.trim();
    const subject = els.inputSubject.value.trim() || 'Happy New Year 2027! A special card for you';

    if (!isValidEmail(email)) {
      els.sendError.textContent = 'Please enter a valid email address (for example, name@example.com).';
      els.sendError.hidden = false;
      els.inputEmail.focus();
      return;
    }

    state.recipientEmail = email;
    state.emailSubject = subject;
    els.sendError.hidden = true;

    const shareUrl = buildShareableUrl();
    const body = buildEmailBody(shareUrl);
    const mailtoHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    const a = document.createElement('a');
    a.href = mailtoHref;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    els.sentStatusText.textContent = `Your iPad Mail app has been prepared for ${email}. Just tap Send in Mail to deliver your animated 2027 card!`;
    els.sentConfirmation.hidden = false;
    els.sentConfirmation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  async function handleCopyLink() {
    const shareUrl = buildShareableUrl();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const temp = document.createElement('textarea');
        temp.value = shareUrl;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast('Card link copied! Ready to paste anywhere.');
    } catch (_err) {
      showToast('Could not copy automatically — please try Share.');
    }
  }

  async function handleNativeShare() {
    if (typeof navigator.share !== 'function') return;
    const shareUrl = buildShareableUrl();
    const title = state.to ? `Happy New Year 2027, ${state.to}!` : 'A New Year’s 2027 Card for You';
    try {
      await navigator.share({
        title,
        text: 'I created a special animated New Year’s 2027 card for you — tap to open!',
        url: shareUrl
      });
    } catch (_err) {}
  }

  function resetForNewCard() {
    state.themeId = THEMES[0].id;
    state.to = '';
    state.from = '';
    state.message = '';
    state.recipientEmail = '';
    state.emailSubject = '';
    state.isRecipientMode = false;

    if (window.location.search || window.location.hash) {
      try { window.history.replaceState({}, document.title, window.location.pathname); } catch (_err) {}
    }
    showView('themes');
  }

  function syncMusicButton(playing) {
    els.btnMusicToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    els.musicIcon.textContent = playing ? '♫' : '♪';
    els.musicLabel.textContent = playing ? 'Music On' : 'Music Off';
  }

  function bindEvents() {
    els.btnStartCreate.addEventListener('click', () => showView('themes'));

    document.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'go-home') showView('home');
        else if (action === 'go-themes') showView('themes');
        else if (action === 'go-personalize') openPersonalizeView();
        else if (action === 'go-preview') openViewer(false);
        else if (action === 'go-send') openSendView();
      });
    });

    els.inputMessage.addEventListener('input', () => {
      updateCharCount();
      if (!els.personalizeError.hidden && els.inputMessage.value.trim()) {
        els.personalizeError.hidden = true;
      }
    });

    els.inspirationChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      els.inputMessage.value = chip.dataset.preset || '';
      updateCharCount();
      els.personalizeError.hidden = true;
      els.inputMessage.focus();
    });

    els.btnDoneWriting.addEventListener('click', handleDoneWriting);
    els.btnPreviewRecipient.addEventListener('click', () => openViewer(false));

    els.envelopeBtn.addEventListener('click', triggerEnvelopeOpen);
    els.btnBannerMusicYes.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.NewYearAudio) window.NewYearAudio.start();
      hideEnvelopeMusicBanner('fast');
    });
    els.btnReplayEnvelope.addEventListener('click', replayEnvelope);
    els.btnProceedToSend.addEventListener('click', openSendView);
    els.btnCreateOwn.addEventListener('click', () => {
      resetForNewCard();
      showView('home');
    });

    els.btnMusicToggle.addEventListener('click', () => {
      if (window.NewYearAudio) window.NewYearAudio.toggle();
    });
    if (window.NewYearAudio) {
      window.NewYearAudio.onChange(syncMusicButton);
    }

    els.sendForm.addEventListener('submit', handleSendSubmit);
    els.btnCopyLink.addEventListener('click', handleCopyLink);
    els.btnNativeShare.addEventListener('click', handleNativeShare);
    els.btnCreateAnother.addEventListener('click', resetForNewCard);
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    if (window.NewYearAtmosphere && els.atmosphereCanvas) {
      atmosphere = new window.NewYearAtmosphere(els.atmosphereCanvas);
      atmosphere.start();
    }
    if (window.NewYearOceanScene && els.sceneCanvas) {
      oceanScene = new window.NewYearOceanScene(els.sceneCanvas);
    }

    renderThemesGrid();
    bindEvents();
    registerServiceWorker();

    const shared = getCardFromUrl();
    if (shared) {
      state.themeId = shared.themeId;
      state.to = shared.to;
      state.from = shared.from;
      state.message = shared.message;
      openViewer(true);
    } else {
      showView('home');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
