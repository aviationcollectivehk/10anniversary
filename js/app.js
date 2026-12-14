/* Main controller for Some Paper Still Travels */
(function (global) {
  'use strict';

  var STORAGE_LANG_KEY = 'achk_lang';
  var STORAGE_STAMPS_KEY = 'achk_stamps_v1';
  var PAGE_SIZE = 10;

  var state = {
    lang: 'en',
    dots: [],
    isLoadingDots: true,
    visibleCount: PAGE_SIZE,
    activeChapter: 'ALL',
    activeYear: 'ALL',
    searchQuery: '',
    sortBy: 'newest',
    viewMode: 'map',
    pageView: 'explore',
    pairedWithId: '',
    specimenInitialized: false,
    companionApplied: false,
    quoteMode: false,
    selectedCityKey: null,
    selectedDestination: null,
    selectedOrigin: null,
    originDropdownFocusIndex: -1,
    isOtherDestination: false,
    activeContinent: 'World',
    isSubmitting: false,
    submittedDot: null,
    postCardFormat: '9:16',
    postCardLayout: 'boarding',
    postCardVariant: 'wallet',
    postVariantsByLayout: { boarding: 'wallet' },
    postCardTheme: 'paper',
    postHkEdition: 'movebeyond',
    postCardBlob: null,
    postCardCanvas: null,
    modalCardFormat: '9:16',
    modalCardLayout: 'boarding',
    modalCardVariant: 'wallet',
    modalVariantsByLayout: { boarding: 'wallet' },
    cardPrefsByStory: {},
    modalCardBlob: null,
    modalCardCanvas: null,
    modalCardTheme: 'paper',
    modalHkEdition: 'movebeyond',
    lastReaderScrollY: 0,
    lastReaderDotId: '',
    specimenIndex: 0,
    modalDot: null,
    capsuleEmailRevealed: false,
    emailTouched: false,
    dropdownFocusIndex: -1,
    collectorFormat: '9:16',
    collectorTheme: 'paper'
  };

  var mapCtrl = null;
  var citySearchTimer = null;
  var cfg = global.ACHK_PORTAL_CONFIG || {};
  var i18n = global.ACHK_I18N;
  var citiesMod = global.ACHK_CITIES;
  var cardMod = global.ACHK_CARD;
  var bcbpMod = global.ACHK_BCBP;
  function trackEvt(name, params) { if (typeof global.ACHK_TRACK === 'function') global.ACHK_TRACK(name, params); }
  var activeCameraSession = null;

  function t(key) {
    var dict = i18n.COPY[state.lang] || i18n.COPY.en;
    return dict[key];
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightMatchHtml(text, query) {
    var s = String(text || '');
    var q = String(query || '').trim();
    if (!q) return escapeHtml(s);
    var idx = s.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return escapeHtml(s);
    return (
      escapeHtml(s.slice(0, idx)) +
      '<mark class="city-match">' + escapeHtml(s.slice(idx, idx + q.length)) + '</mark>' +
      escapeHtml(s.slice(idx + q.length))
    );
  }

  function generateUuid() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return global.crypto.randomUUID();
    }
    return 'dot-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function isLocalhostPreview() {
    var h = (global.location && global.location.hostname) || '';
    var p = (global.location && global.location.protocol) || '';
    return p === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '::1';
  }

  function detectDeviceLang() {
    var nav = global.navigator || {};
    var primary = '';
    if (Array.isArray(nav.languages) && nav.languages.length) {
      primary = String(nav.languages[0] || '');
    } else if (nav.language) {
      primary = String(nav.language || '');
    }
    return primary.toLowerCase().indexOf('zh') === 0 ? 'zh-Hant' : 'en';
  }

  function getSavedLang() {
    try {
      var v = global.localStorage.getItem(STORAGE_LANG_KEY);
      if (v === 'zh-Hant' || v === 'en') return v;
    } catch (e) {}
    return detectDeviceLang();
  }

  function saveLang(lang) {
    try {
      global.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch (e) {}
  }

  function loadStampProgress() {
    var empty = { reads: [], regions: [], submitted: false };
    try {
      var raw = global.localStorage.getItem(STORAGE_STAMPS_KEY);
      if (!raw) return empty;
      var parsed = JSON.parse(raw);
      return {
        reads: Array.isArray(parsed.reads) ? parsed.reads : [],
        regions: Array.isArray(parsed.regions) ? parsed.regions : [],
        submitted: Boolean(parsed.submitted)
      };
    } catch (e) {
      return empty;
    }
  }

  function saveStampProgress(prog) {
    try {
      global.localStorage.setItem(STORAGE_STAMPS_KEY, JSON.stringify(prog));
    } catch (e) {}
  }

  function recordStampRead(key) {
    if (!key) return;
    var prog = loadStampProgress();
    if (prog.reads.indexOf(key) === -1) {
      prog.reads.push(key);
      saveStampProgress(prog);
      renderPassportStamps();
    }
  }

  function recordStampRegion(continent) {
    if (!continent || continent === 'World') return;
    var prog = loadStampProgress();
    if (prog.regions.indexOf(continent) === -1) {
      prog.regions.push(continent);
      saveStampProgress(prog);
      renderPassportStamps();
    }
  }

  function recordStampSubmitted() {
    var prog = loadStampProgress();
    if (!prog.submitted) {
      prog.submitted = true;
      saveStampProgress(prog);
      renderPassportStamps();
    }
  }

  function renderPassportStamps() {
    var grid = document.getElementById('passportStampsGrid');
    var progEl = document.getElementById('stampsProgress');
    if (!grid) return;
    var prog = loadStampProgress();
    var unlocked = {
      read1: prog.reads.length >= 1,
      read5: prog.reads.length >= 5,
      regions3: prog.regions.length >= 3,
      submitted: prog.submitted
    };
    var defs = t('stamps') || [];
    var earnedCount = 0;
    grid.innerHTML = defs.map(function (st) {
      var isEarned = Boolean(unlocked[st.id]);
      if (isEarned) earnedCount += 1;
      return (
        '<div class="passport-stamp-card' + (isEarned ? ' is-earned' : '') + '">' +
          '<div class="passport-stamp-seal" aria-hidden="true">' +
            '<svg viewBox="0 0 88 88" class="passport-stamp-svg">' +
              '<circle cx="44" cy="44" r="39" fill="none" stroke="currentColor" stroke-width="1.6" />' +
              '<circle cx="44" cy="44" r="33" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2.5" />' +
              '<text x="44" y="34" text-anchor="middle" font-size="8" font-weight="600" letter-spacing="1.2" fill="currentColor">ACHK · 10</text>' +
              '<text x="44" y="51" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="currentColor">' + escapeHtml(st.code) + '</text>' +
              '<text x="44" y="64" text-anchor="middle" font-size="7.5" font-weight="500" letter-spacing="1" fill="currentColor">10 YEARS</text>' +
            '</svg>' +
          '</div>' +
          '<p class="passport-stamp-title">' + escapeHtml(st.title) + '</p>' +
          '<p class="passport-stamp-desc">' + escapeHtml(st.desc) + '</p>' +
        '</div>'
      );
    }).join('');
    if (progEl && typeof t('stampsProgress') === 'function') {
      progEl.textContent = t('stampsProgress')(earnedCount, defs.length);
    }
  }

  function formatDestinationForDisplay(dot) {
    var cityObj = citiesMod.findCity(dot.destinationCode || dot.destination);
    if (cityObj) {
      return state.lang === 'zh-Hant'
        ? (cityObj.zhCity || cityObj.city)
        : cityObj.city;
    }
    return citiesMod.normalizeDestinationText(dot.destination || '');
  }

  function formatCityInputLabel(cityObj) {
    if (!cityObj) return '';
    return (state.lang === 'zh-Hant' ? (cityObj.zhCity || cityObj.city) : cityObj.city) + ' (' + cityObj.code + ')';
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang === 'zh-Hant' ? 'zh-Hant-HK' : 'en-GB';
    document.title = t('pageTitle');
    var readerPrev = document.getElementById('readerPrevBtn');
    var readerNext = document.getElementById('readerNextBtn');
    var readerClose = document.getElementById('readerCloseBtn');
    if (readerPrev) { readerPrev.setAttribute('aria-label', t('prevStory')); readerPrev.setAttribute('title', t('prevStory')); }
    if (readerNext) { readerNext.setAttribute('aria-label', t('nextStory')); readerNext.setAttribute('title', t('nextStory')); }
    if (readerClose) { readerClose.setAttribute('aria-label', t('closePanel')); readerClose.setAttribute('title', t('closePanel')); }
    var zIn = document.getElementById('zoomInBtn');
    var zOut = document.getElementById('zoomOutBtn');
    if (zIn) { zIn.setAttribute('aria-label', t('zoomIn')); zIn.setAttribute('title', t('zoomIn')); }
    if (zOut) { zOut.setAttribute('aria-label', t('zoomOut')); zOut.setAttribute('title', t('zoomOut')); }
    var aboutClose = document.getElementById('aboutModalClose');
    var privClose = document.getElementById('privacyModalClose');
    if (aboutClose) { aboutClose.setAttribute('aria-label', t('closePanel')); aboutClose.setAttribute('title', t('closePanel')); }
    if (privClose) { privClose.setAttribute('aria-label', t('closePanel')); privClose.setAttribute('title', t('closePanel')); }
    var privDet = document.getElementById('privacy');
    if (privDet) {
      var privCue = privDet.querySelector('.privacy-accordion-cue');
      if (privCue) privCue.textContent = privDet.open ? t('privacyCollapseCue') : t('privacyToggleCue');
    }
    clearFormError();

    var enBtn = document.getElementById('langEnBtn');
    var zhBtn = document.getElementById('langZhBtn');
    enBtn.classList.toggle('is-active', state.lang === 'en');
    zhBtn.classList.toggle('is-active', state.lang === 'zh-Hant');
    enBtn.setAttribute('aria-pressed', state.lang === 'en' ? 'true' : 'false');
    zhBtn.setAttribute('aria-pressed', state.lang === 'zh-Hant' ? 'true' : 'false');
    // Strictly English-only header in EN mode ("EN | TC"), Chinese toggle ("EN | 繁") in ZH mode
    zhBtn.textContent = t('langSwitchOther');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = t(key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      var val = t(key);
      if (typeof val === 'string') {
        el.placeholder = val;
      }
    });

    var ariaMap = [
      ['.header-nav', 'ariaNavPrimary'],
      ['.lang-switcher', 'ariaLangGroup'],
      ['#heroPassThemes', 'heroPaperStockLabel'],
      ['#heroMemoryDots', 'ariaSwitchMemory'],
      ['.view-mode-switch', 'ariaViewMode'],
      ['#continentSelect', 'mapViewLabel'],
      ['.map-zoom-controls', 'ariaMapZoom'],
      ['.leaflet-map-canvas', 'ariaWorldMap'],
      ['#yearFilterBar', 'ariaYearFilter'],
      ['#chapterFilterBar', 'ariaChapterFilter'],
      ['#cityClearBtn', 'ariaClearInput'],
      ['#originClearBtn', 'ariaClearInput'],
      ['#memorySparkBar', 'ariaStoryPrompts'],
      ['#capsuleSparkBar', 'ariaCapsulePrompts'],
      ['#postLayoutRow', 'customiserStyleLabel'],
      ['#modalLayoutRow', 'customiserStyleLabel'],
      ['#postVariantRow', 'customiserVariantLabel'],
      ['#modalVariantRow', 'customiserVariantLabel'],
      ['#postThemeRow', 'customiserColourLabel'],
      ['#modalThemeRow', 'customiserColourLabel'],
      ['#readerCardDock', 'readerCardDockTitle'],
      ['#readerThemeRow', 'customiserColourLabel'],
      ['#readerFormatRow', 'customiserFormatLabel'],
      ['#readerLayoutRow', 'customiserStyleLabel'],
      ['#readerVariantRow', 'customiserVariantLabel'],
      ['.steps-strip', 'ariaStepsStrip'],
      ['.manifesto-band', 'ariaManifestoBand'],
      ['.kr-footer-links', 'ariaFooterNav'],
      ['.kr-footer-socials', 'ariaSocials']
    ];
    var themeLabelMap = {
      paper: t('themePaper') || 'Cream',
      dusk: t('themeDusk') || 'Azure Blue',
      golden: t('themeGolden') || 'Kraft',
      obsidian: t('themeObsidian') || 'Charcoal'
    };
    document.querySelectorAll('[data-reader-theme], [data-card-theme], [data-modal-theme]').forEach(function (b) {
      var tk = b.getAttribute('data-reader-theme') || b.getAttribute('data-card-theme') || b.getAttribute('data-modal-theme') || 'paper';
      var tl = themeLabelMap[tk] || tk;
      b.setAttribute('title', tl);
      b.setAttribute('aria-label', tl);
    });
    var rThemeName = document.getElementById('readerThemeName');
    if (rThemeName) {
      rThemeName.textContent = themeLabelMap[readerState.color || 'paper'] || themeLabelMap.paper;
    }
    ariaMap.forEach(function (pair) {
      var node = document.querySelector(pair[0]);
      var val = t(pair[1]);
      if (node && typeof val === 'string') node.setAttribute('aria-label', val);
    });
    document.querySelectorAll('.card-format-tabs').forEach(function (el) {
      var val = t('customiserFormatLabel');
      if (typeof val === 'string') el.setAttribute('aria-label', val);
    });
    var filterToggleBtn = document.getElementById('archiveFilterToggle');
    if (filterToggleBtn && typeof t('filterSortBtn') === 'string') {
      filterToggleBtn.setAttribute('aria-label', t('filterSortBtn'));
      filterToggleBtn.setAttribute('title', t('filterSortBtn'));
    }
    var shareCloseBtn = document.getElementById('shareModalClose');
    if (shareCloseBtn) {
      shareCloseBtn.setAttribute('aria-label', t('closePanel'));
      shareCloseBtn.setAttribute('title', t('closePanel'));
    }
    var sharePrevImg = document.getElementById('shareModalPreview');
    if (sharePrevImg && typeof t('ariaPreviewAlt') === 'string') {
      sharePrevImg.setAttribute('alt', t('ariaPreviewAlt'));
    }

    document.getElementById('travelYear').placeholder = t('q1YearPlaceholder');
    document.getElementById('travelReasonDetail').placeholder = t('q2DetailPlaceholder');
    var otherReasonEl = document.getElementById('otherReasonInput');
    if (otherReasonEl) otherReasonEl.placeholder = t('q2OtherPlaceholder');
    document.getElementById('citySearchInput').placeholder = t('q4SearchPlaceholder');
    document.getElementById('otherCityInput').placeholder = t('q4OtherInputPlaceholder');
    document.getElementById('whatHappened').placeholder = t('q3Placeholder');
    document.getElementById('howItFeelsNow').placeholder = t('q3bPlaceholder');
    document.getElementById('userEmail').placeholder = t('q6Placeholder');
    var originEl = document.getElementById('originCity');
    if (originEl) {
      originEl.placeholder = t('q4FromPlaceholder');
      if (state.selectedOrigin) {
        originEl.value = formatCityInputLabel(state.selectedOrigin);
      }
    }

    // Keep selected city input strictly single-language on toggle
    var cityInput = document.getElementById('citySearchInput');
    if (state.selectedDestination && cityInput) {
      cityInput.value = formatCityInputLabel(state.selectedDestination);
    } else if (state.isOtherDestination && cityInput) {
      cityInput.value = t('q4OtherOption');
    }

    var zoomInBtn = document.getElementById('zoomInBtn');
    var zoomOutBtn = document.getElementById('zoomOutBtn');
    if (zoomInBtn) zoomInBtn.setAttribute('aria-label', t('zoomIn'));
    if (zoomOutBtn) zoomOutBtn.setAttribute('aria-label', t('zoomOut'));

    renderMemorySparks();
    renderCapsuleSparks();
    renderHeroSpecimen();
    populateMonths();
    populateReasons();
    renderContinentButtons();
    renderMediaSlot();
    renderStoriesCounter();
    if (mapCtrl) mapCtrl.render(state.dots, state.lang);
    renderArchiveInsights();
    applyViewMode();
    var rQuote = document.getElementById('readerQuoteBtn');
    var rShare = document.getElementById('readerShareBtn');
    if (rQuote) { rQuote.setAttribute('aria-label', t('cardQuoteBtn')); rQuote.setAttribute('title', t('cardQuoteBtn')); }
    if (rShare) { rShare.setAttribute('aria-label', t('shareBtn')); rShare.setAttribute('title', t('shareBtn')); }
    var sClear = document.getElementById('archiveSearchClear');
    if (sClear) sClear.setAttribute('aria-label', t('searchClearAria'));
    var colorKeyMap = { paper: 'themePaper', dusk: 'themeDusk', golden: 'themeGolden', obsidian: 'themeObsidian' };
    document.querySelectorAll('[data-card-theme], [data-modal-theme]').forEach(function (btn) {
      var ck = btn.getAttribute('data-card-theme') || btn.getAttribute('data-modal-theme');
      if (colorKeyMap[ck]) {
        var lbl = t(colorKeyMap[ck]);
        btn.setAttribute('title', lbl);
        btn.setAttribute('aria-label', lbl);
      }
    });
    renderVariantButtons('post');
    renderVariantButtons('modal');
    renderYearFilters();
    renderChapterFilters();
    updateArchiveFilterBadge();
    renderLatestList();
    refreshCompanionBannerText();
    renderPassportStamps();
    if (state.selectedCityKey) {
      openCityPanelByKey(state.selectedCityKey, false);
    }
    if (state.submittedDot) {
      renderPostSubmitCard(state.submittedDot);
    }
    if (state.modalDot) {
      renderShareModalPreview(state.modalDot);
    }
    if (state.emailTouched) {
      validateEmailField(true);
    }
    updateLiveRoutePreview();
    updateCharCounters();
  }

  function getHkDayInfo() {
    var hkMs = Date.now() + 8 * 3600 * 1000;
    var hkDate = new Date(hkMs);
    var dayNumber = Math.floor(hkMs / 86400000);
    var monthsEn = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    var m = hkDate.getUTCMonth();
    var d = hkDate.getUTCDate();
    return {
      dayNumber: dayNumber,
      labelEn: d + ' ' + monthsEn[m],
      labelZh: (m + 1) + ' 月 ' + d + ' 日'
    };
  }

  function getHeroSpecimenPool() {
    if (!state.dots.length) return [];
    var featured = state.dots.filter(function (d) { return Boolean(d && d.featured); });
    return featured.length > 0 ? featured : state.dots;
  }

  function getTodaysPaperIndex() {
    var pool = getHeroSpecimenPool();
    if (!pool.length) return -1;
    var dayInfo = getHkDayInfo();
    return dayInfo.dayNumber % pool.length;
  }

  function renderHeroSpecimen() {
    var tagEl = document.getElementById('specimenTag');
    var iataEl = document.getElementById('specimenIata');
    var destEl = document.getElementById('specimenDest');
    var metaEl = document.getElementById('specimenMeta');
    var quoteEl = document.getElementById('specimenQuote');
    var routeEl = document.getElementById('specimenRouteCode');
    var capEl = document.getElementById('specimenCapsule');
    var nextBtn = document.getElementById('specimenNextBtn');
    var stampEl = document.getElementById('specimenStamp');
    if (!destEl || !quoteEl) return;

    var specCardWrap = document.getElementById('heroSpecimenCard');
    if (!state.dots.length) {
      // Keep built-in specimen visible while live archive loads (zero blank void)
      if (specCardWrap) specCardWrap.classList.remove('is-hidden');
      if (tagEl) tagEl.textContent = t('specimenArchiveBadge');
      return;
    }
    if (specCardWrap) specCardWrap.classList.remove('is-hidden');

    var pool = getHeroSpecimenPool();
    var todaysIdx = getTodaysPaperIndex();
    if (!state.specimenInitialized) {
      state.specimenIndex = todaysIdx >= 0 ? todaysIdx : 0;
      state.specimenInitialized = true;
    }

    var idx = state.specimenIndex % pool.length;
    var dot = pool[idx];
    var isFeaturedPick = Boolean(dot && dot.featured);
    var isTodaysPick = (idx === todaysIdx) && (pool.length >= 2 || isFeaturedPick);
    var dayInfo = getHkDayInfo();
    var cityObj = citiesMod.findCity(dot.destinationCode || dot.destination);
    var destName = cityObj
      ? (state.lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
      : String(dot.destination || '').split(',')[0].trim();
    var code = cityObj ? cityObj.code : (dot.destinationCode || '');
    var reason = i18n.getReasonLabel(dot.reason, state.lang);

    var specCard = document.getElementById('heroSpecimenCard');
    if (specCard) specCard.setAttribute('data-specimen-id', dot.submissionId || '');

    if (tagEl) {
      if (isFeaturedPick) {
        tagEl.textContent = t('specimenFeaturedBadge') || 'FEATURED PAPER';
      } else if (isTodaysPick) {
        var dateLabel = state.lang === 'zh-Hant' ? dayInfo.labelZh : dayInfo.labelEn;
        tagEl.textContent = t('specimenTodayBadge') + ' · ' + dateLabel;
      } else {
        tagEl.textContent = t('specimenArchiveBadge');
      }
      tagEl.classList.toggle('is-featured', Boolean(isFeaturedPick || isTodaysPick));
    }
    if (iataEl) iataEl.textContent = code;
    destEl.textContent = destName;
    if (metaEl) metaEl.textContent = dot.year + (reason ? ' · ' + reason : '');
    var rawQuote = String(dot.whatHappened || '').trim();
    var truncQuote = rawQuote;
    if (rawQuote.length > 104) {
      var cut = rawQuote.slice(0, 104);
      var lastSpace = cut.lastIndexOf(' ');
      if (lastSpace > 60 && !/[\u4e00-\u9fff]/.test(cut.slice(-4))) {
        cut = cut.slice(0, lastSpace);
      }
      truncQuote = cut.replace(/[\s,;:.-]+$/, '') + '…';
    }
    quoteEl.textContent = state.lang === 'zh-Hant' ? ('「' + truncQuote + '」') : ('“' + truncQuote + '”');
    var stubCodeEl = document.getElementById('specimenStubCode');
    var stubYearEl = document.getElementById('specimenStubYear');
    if (stubCodeEl) stubCodeEl.textContent = code || 'HKG';
    if (stubYearEl) stubYearEl.textContent = String(dot.year || '2026');

    if (routeEl) {
      var originRaw = String(dot.origin || '').trim();
      var originObj = originRaw ? (citiesMod.findCity(originRaw) || null) : null;
      var lat = parseFloat(dot.lat);
      var lon = parseFloat(dot.lon);
      if (originObj && !isNaN(lat) && !isNaN(lon) && cardMod.haversineKm && code) {
        var km = cardMod.haversineKm(originObj.lat, originObj.lon, lat, lon);
        var kmStr = String(km).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        routeEl.textContent = km >= 50
          ? (originObj.code + ' → ' + code + ' · ' + kmStr + (state.lang === 'zh-Hant' ? ' 公里' : ' km'))
          : (code + ' · ' + dot.year);
      } else if (code) {
        routeEl.textContent = code + ' · ' + dot.year;
      } else {
        routeEl.textContent = destName + ' · ' + dot.year;
      }
    }

    if (capEl) capEl.classList.add('is-hidden');
    if (nextBtn) {
      nextBtn.classList.add('is-hidden');
    }
    var dotsBar = document.getElementById('heroMemoryDots');
    if (dotsBar) {
      var totalDots = Math.min(pool.length, 7);
      if (totalDots < 2) {
        dotsBar.classList.add('is-hidden');
        dotsBar.innerHTML = '';
      } else {
        dotsBar.classList.remove('is-hidden');
        var activePos = idx % totalDots;
        var dHtml = '';
        for (var di = 0; di < totalDots; di++) {
          var isAct = di === activePos;
          dHtml += '<button type="button" class="hero-mem-dot' + (isAct ? ' is-active' : '') + '" data-mem-idx="' + di + '" role="tab" aria-selected="' + (isAct ? 'true' : 'false') + '" aria-label="' + escapeHtml(typeof t('ariaMemoryItem') === 'function' ? t('ariaMemoryItem')(di + 1) : ('Memory ' + (di + 1))) + '"></button>';
        }
        dotsBar.innerHTML = dHtml;
      }
    }
    if (stampEl) stampEl.classList.remove('is-hidden');
  }

  function renderCapsuleSparks() {
    var bar = document.getElementById('capsuleSparkBar');
    if (!bar) return;
    var sparks = t('capsuleSparks') || [];
    bar.innerHTML = sparks.map(function (label) {
      return '<button type="button" class="spark-chip" data-capsule-spark="' + escapeHtml(label) + '">' + escapeHtml(label) + '</button>';
    }).join('');
  }

  function renderMemorySparks() {
    var bar = document.getElementById('memorySparkBar');
    if (!bar) return;
    var sparks = t('memorySparks') || [];
    bar.innerHTML = sparks.map(function (label) {
      return '<button type="button" class="spark-chip" data-spark="' + escapeHtml(label) + '">' + escapeHtml(label) + '</button>';
    }).join('');
  }

  function populateMonths() {
    var sel = document.getElementById('travelMonth');
    var prev = sel.value;
    var list = i18n.MONTHS[state.lang] || i18n.MONTHS.en;
    sel.innerHTML = list.map(function (m) {
      return '<option value="' + escapeHtml(m.value) + '">' + escapeHtml(m.label) + '</option>';
    }).join('');
    sel.value = prev;
  }

  function populateReasons() {
    var sel = document.getElementById('travelReason');
    var prev = sel.value;
    var opts = '<option value="">' + escapeHtml(t('q2Placeholder')) + '</option>';
    i18n.REASONS.forEach(function (r) {
      var label = state.lang === 'zh-Hant' ? r.zh : r.en;
      opts += '<option value="' + escapeHtml(r.id) + '">' + escapeHtml(label) + '</option>';
    });
    sel.innerHTML = opts;
    sel.value = prev;
  }

  function renderMediaSlot() {
    var slot = document.getElementById('mediaSlotSection');
    var media = cfg.MEDIA_SLOT || { mode: 'placeholder' };
    if (media.mode === 'hidden') {
      slot.classList.add('is-hidden');
      slot.innerHTML = '';
      return;
    }
    slot.classList.remove('is-hidden');
    if (media.mode === 'video' && media.src) {
      slot.innerHTML =
        '<div class="media-frame">' +
          '<video controls playsinline preload="metadata"' + (media.poster ? ' poster="' + escapeHtml(media.poster) + '"' : '') + '>' +
            '<source src="' + escapeHtml(media.src) + '" type="video/mp4">' +
          '</video>' +
        '</div>';
      return;
    }
    if (media.mode === 'image' && media.src) {
      var alt = state.lang === 'zh-Hant' ? (media.altZh || '') : (media.altEn || '');
      var credit = state.lang === 'zh-Hant' ? (media.creditZh || '') : (media.creditEn || '');
      slot.innerHTML =
        '<div class="media-frame">' +
          '<img src="' + escapeHtml(media.src) + '" alt="' + escapeHtml(alt) + '" loading="lazy">' +
        '</div>' +
        (credit ? '<p class="media-credit">' + escapeHtml(t('mediaCreditPrefix') + credit) + '</p>' : '');
      return;
    }
    slot.innerHTML = '<p class="media-placeholder-note">' + escapeHtml(t('mediaPlaceholder')) + '</p>';
  }

  function renderContinentButtons() {
    var sel = document.getElementById('continentSelect');
    var labels = t('continents');
    var order = ['World', 'Asia', 'Europe', 'North America', 'Oceania', 'South America', 'Africa'];
    if (sel) {
      sel.innerHTML = order.map(function (key) {
        var selected = state.activeContinent === key ? ' selected' : '';
        return '<option value="' + escapeHtml(key) + '"' + selected + '>' + escapeHtml(labels[key] || key) + '</option>';
      }).join('');
      sel.value = state.activeContinent || 'World';
      return;
    }
    var wrap = document.getElementById('continentButtons');
    if (!wrap) return;
    wrap.innerHTML = order.map(function (key) {
      var active = state.activeContinent === key ? ' is-active' : '';
      return '<button type="button" class="region-pill' + active + '" data-continent="' + escapeHtml(key) + '">' + escapeHtml(labels[key] || key) + '</button>';
    }).join('');
  }

  function renderStoriesCounter() {
    var el = document.getElementById('dotsCounter');
    if (!el) return;
    if (state.isLoadingDots) {
      el.classList.add('is-hidden');
      el.textContent = '';
      return;
    }
    var total = state.dots.length;
    var minThreshold = typeof cfg.STORY_COUNTER_MIN_THRESHOLD === 'number'
      ? cfg.STORY_COUNTER_MIN_THRESHOLD
      : 15;
    if (total < minThreshold) {
      el.classList.add('is-hidden');
      el.textContent = '';
      return;
    }
    el.classList.remove('is-hidden');
    var citySet = {};
    var minYear = null;
    var maxYear = null;
    state.dots.forEach(function (d) {
      var key = (d.destinationCode || d.destination || '').toLowerCase().trim();
      if (key) citySet[key] = true;
      var yr = parseInt(d.year, 10);
      if (!isNaN(yr) && yr >= 1940 && yr <= 2026) {
        if (minYear === null || yr < minYear) minYear = yr;
        if (maxYear === null || yr > maxYear) maxYear = yr;
      }
    });
    var citiesCount = Object.keys(citySet).length;
    el.textContent = t('storiesCount')(total, citiesCount, minYear, maxYear);
  }

  function findCompanionDot(dot) {
    if (!dot || !dot.submissionId) return null;
    for (var i = 0; i < state.dots.length; i++) {
      var other = state.dots[i];
      if (!other || other.submissionId === dot.submissionId) continue;
      if (dot.pairedWithId && other.submissionId === dot.pairedWithId) return other;
      if (other.pairedWithId && other.pairedWithId === dot.submissionId) return other;
    }
    return null;
  }

  function renderDotEntryHtml(dot, truncateTo140) {
    var dest = formatDestinationForDisplay(dot);
    var reason = i18n.getReasonLabel(dot.reason, state.lang);
    if (dot.reasonDetail) {
      reason += ' (' + dot.reasonDetail + ')';
    }
    var stampText = (dot.destinationCode ? dot.destinationCode + ' · ' : '') + dot.year;
    var story = truncateTo140 ? cardMod.truncateStory(dot.whatHappened, 140) : dot.whatHappened;
    var nameHtml = dot.displayName ? '<span>' + escapeHtml(dot.displayName) + '</span>' : '<span></span>';
    var featuredHtml = dot.featured ? '<span class="dot-featured-tag">' + escapeHtml(t('featuredTag')) + '</span>' : '';
    var companion = findCompanionDot(dot);
    var pairedHtml = '';
    if (companion) {
      var compDest = formatDestinationForDisplay(companion);
      var compSnippet = (cardMod && typeof cardMod.truncateStory === 'function')
        ? cardMod.truncateStory(companion.whatHappened, 96)
        : String(companion.whatHappened || '').slice(0, 96);
      var isSameTrip = companion.year === dot.year &&
        (companion.destinationCode || companion.destination) === (dot.destinationCode || dot.destination);
      var badgeText = isSameTrip ? t('pairedBadge') : t('quotedBadge');
      var jumpText = isSameTrip ? t('pairedJumpLink') : t('quotedJumpLink');
      var compMeta = compDest + (companion.year ? ' · ' + companion.year : '') + (companion.displayName ? ' · ' + companion.displayName : '');
      pairedHtml =
        '<div class="dot-quoted-card">' +
          '<div class="dot-quoted-head">' +
            '<span class="dot-paired-label">' + escapeHtml(badgeText) + '</span>' +
            '<span class="dot-quoted-meta">' + escapeHtml(compMeta) + '</span>' +
          '</div>' +
          (compSnippet ? '<p class="dot-quoted-excerpt">“' + escapeHtml(compSnippet) + '”</p>' : '') +
          '<button type="button" class="btn-link dot-paired-jump" data-jump-id="' + escapeHtml(companion.submissionId) + '">' + escapeHtml(jumpText) + '</button>' +
        '</div>';
    }
    var authorLabel = dot.displayName
      ? '<span class="dot-author">' + escapeHtml(dot.displayName) + '</span>'
      : '<span class="dot-author is-anon">' + escapeHtml(state.lang === 'zh-Hant' ? '匿名旅客' : 'Anonymous') + '</span>';
    return (
      '<article class="dot-entry' + (dot.featured ? ' is-featured-entry' : '') + '" id="dot-' + escapeHtml(dot.submissionId) + '" data-dot-id="' + escapeHtml(dot.submissionId) + '">' +
        '<div class="dot-card-head">' +
          '<div class="dot-card-place">' +
            '<div class="dot-title-row">' +
              '<span class="dot-dest">' + escapeHtml(dest) + '</span>' +
              featuredHtml +
            '</div>' +
            '<div class="dot-meta-line">' +
              '<span class="dot-stamp">' + escapeHtml(stampText) + '</span>' +
              (reason ? '<span class="dot-meta-sep" aria-hidden="true">·</span><span class="dot-reason-pill">' + escapeHtml(reason) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="dot-stamp-wrap">' +
            '<button type="button" class="dot-expand-cue" data-expand-id="' + escapeHtml(dot.submissionId) + '" aria-label="' + escapeHtml(t('readFullscreen')) + '"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2h4v4"/><path d="M6 14H2v-4"/><path d="M14 2L9.5 6.5"/><path d="M2 14l4.5-4.5"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<p class="dot-story">' + escapeHtml(story) + '</p>' +
        (dot.howItFeelsNow
          ? '<div class="dot-feeling-box"><span class="dot-feeling-lbl">' + escapeHtml(t('feelsNowLabel')) + '</span><p class="dot-feeling-text">' + escapeHtml(dot.howItFeelsNow) + '</p></div>'
          : '') +
        pairedHtml +
        '<div class="dot-footer dot-footer-main">' +
          authorLabel +
          '<div class="dot-footer-actions">' +
            '<button type="button" class="dot-action-pill dot-invite-friend" data-invite-id="' + escapeHtml(dot.submissionId) + '">' + escapeHtml(t('cardInviteShort')) + '</button>' +
            '<button type="button" class="dot-icon-btn dot-quote-btn" data-quote-id="' + escapeHtml(dot.submissionId) + '" aria-label="' + escapeHtml(t('cardQuoteBtn')) + '" title="' + escapeHtml(t('cardQuoteBtn')) + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.983 3v7.391c0 5.704-3.731 9.57-8.983 10.609l-.995-2.151c2.432-.917 3.995-3.638 3.995-5.849h-4v-10h9.983zm14.017 0v7.391c0 5.704-3.748 9.571-9 10.609l-.996-2.151c2.433-.917 3.996-3.638 3.996-5.849h-3.983v-10h9.983z"/></svg></button>' +
            '<button type="button" class="dot-icon-btn dot-icon-share share-dot-btn" data-share-id="' + escapeHtml(dot.submissionId) + '" aria-label="' + escapeHtml(t('shareBtn')) + '" title="' + escapeHtml(t('shareBtn')) + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<div class="dot-inline-status" data-invite-status="' + escapeHtml(dot.submissionId) + '" aria-live="polite"></div>' +
      '</article>'
    );
  }

  function renderArchiveInsights() {
    var block = document.getElementById('archiveInsightsBlock');
    if (block) block.classList.add('is-hidden');
    return;
    var grid = document.getElementById('archiveInsightsGrid');
    if (!block || !grid) return;
    var minThreshold = typeof cfg.STORY_COUNTER_MIN_THRESHOLD === 'number'
      ? cfg.STORY_COUNTER_MIN_THRESHOLD
      : 15;
    if (state.dots.length < minThreshold) {
      block.classList.add('is-hidden');
      grid.innerHTML = '';
      return;
    }

    var cityCounts = {};
    var reasonCounts = {};
    var minYear = null;
    var maxYear = null;
    state.dots.forEach(function (d) {
      var cityObj = citiesMod.findCity(d.destinationCode || d.destination);
      var cKey = cityObj ? cityObj.code : String(d.destination || '').split(',')[0].trim();
      var cLabel = cityObj
        ? (state.lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
        : String(d.destination || '').split(',')[0].trim();
      if (cKey) {
        if (!cityCounts[cKey]) cityCounts[cKey] = { label: cLabel, count: 0 };
        cityCounts[cKey].count += 1;
      }
      if (d.reason) {
        reasonCounts[d.reason] = (reasonCounts[d.reason] || 0) + 1;
      }
      var yr = parseInt(d.year, 10);
      if (!isNaN(yr) && yr >= 1940 && yr <= 2026) {
        if (minYear === null || yr < minYear) minYear = yr;
        if (maxYear === null || yr > maxYear) maxYear = yr;
      }
    });

    var topCity = Object.keys(cityCounts).sort(function (a, b) { return cityCounts[b].count - cityCounts[a].count; })[0];
    var topReason = Object.keys(reasonCounts).sort(function (a, b) { return reasonCounts[b] - reasonCounts[a]; })[0];
    var spanVal = (minYear && maxYear)
      ? (minYear === maxYear ? String(minYear) : minYear + '-' + maxYear)
      : String(state.dots.length);

    var cards = [];
    if (topCity) {
      cards.push({ label: t('insightTopPlaceLabel'), value: cityCounts[topCity].label });
    }
    if (topReason) {
      cards.push({ label: t('insightTopChapterLabel'), value: i18n.getReasonLabel(topReason, state.lang) });
    }
    cards.push({ label: t('insightSpanLabel'), value: spanVal });

    grid.innerHTML = cards.map(function (c) {
      return (
        '<div class="insight-tile">' +
          '<span class="insight-label">' + escapeHtml(c.label) + '</span>' +
          '<span class="insight-value">' + escapeHtml(c.value) + '</span>' +
        '</div>'
      );
    }).join('');
    block.classList.remove('is-hidden');
  }

  function renderChapterFilters() {
    var bar = document.getElementById('chapterFilterBar');
    var grp = document.getElementById('chapterFilterGroup');
    if (!bar) return;
    var counts = {};
    state.dots.forEach(function (d) {
      if (d.reason) counts[d.reason] = (counts[d.reason] || 0) + 1;
    });
    var topReasons = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a];
    }).slice(0, 8);

    if (topReasons.length < 2) {
      if (grp) grp.classList.add('is-hidden');
      bar.innerHTML = '';
      state.activeChapter = 'ALL';
      return;
    }

    if (state.activeChapter !== 'ALL' && !counts[state.activeChapter]) {
      state.activeChapter = 'ALL';
    }

    if (grp) grp.classList.remove('is-hidden');
    var html = '<button type="button" class="chapter-pill' + (state.activeChapter === 'ALL' ? ' is-active' : '') + '" data-chapter="ALL">' + escapeHtml(t('filterAllMoments')) + '</button>';
    topReasons.forEach(function (rId) {
      var active = state.activeChapter === rId ? ' is-active' : '';
      html += '<button type="button" class="chapter-pill' + active + '" data-chapter="' + escapeHtml(rId) + '">' + escapeHtml(i18n.getReasonLabel(rId, state.lang)) + '</button>';
    });
    bar.innerHTML = html;
  }

  function stopBcbpCamera() {
    if (activeCameraSession) {
      try { activeCameraSession.stop(); } catch (e) {}
      activeCameraSession = null;
    }
    var camWrap = document.getElementById('bcbpCameraWrap');
    if (camWrap) camWrap.classList.add('is-hidden');
  }

  function setPageView(view, shouldScroll) {
    var target = view === 'submit' ? 'submit' : 'explore';
    if (target !== 'submit') {
      stopBcbpCamera();
    }
    state.pageView = target;
    var exploreEl = document.getElementById('exploreView');
    var submitEl = document.getElementById('submitView');
    if (exploreEl) exploreEl.classList.toggle('is-hidden', target === 'submit');
    if (submitEl) submitEl.classList.toggle('is-hidden', target !== 'submit');

    if (target === 'explore' && mapCtrl && typeof mapCtrl.invalidateSize === 'function') {
      mapCtrl.invalidateSize();
    }
    if (shouldScroll !== false) {
      global.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function getMonthLabel(monthCode) {
    if (!monthCode) return '';
    var list = i18n.MONTHS[state.lang] || i18n.MONTHS.en;
    for (var i = 0; i < list.length; i++) {
      if (list[i].value === monthCode) return list[i].label;
    }
    return '';
  }

  var pendingBcbpName = '';

  function hideBcbpNamePrompt() {
    pendingBcbpName = '';
    var wrap = document.getElementById('bcbpNamePrompt');
    if (wrap) wrap.classList.add('is-hidden');
  }

  function showBcbpNamePrompt(name) {
    var nameInput = document.getElementById('displayName');
    var wrap = document.getElementById('bcbpNamePrompt');
    var textEl = document.getElementById('bcbpNamePromptText');
    if (!name || !wrap || !textEl || (nameInput && nameInput.value.trim())) {
      hideBcbpNamePrompt();
      return;
    }
    pendingBcbpName = name;
    textEl.textContent = t('bcbpNamePrompt')(name);
    wrap.classList.remove('is-hidden');
  }

  function setBcbpStatus(msg, isOk) {
    var statusEl = document.getElementById('bcbpStatus');
    if (!statusEl) return;
    statusEl.textContent = msg || '';
    statusEl.classList.toggle('is-ok', !!isOk);
  }

  function applyBcbpResult(result) {
    hideBcbpNamePrompt();
    if (!result || result.status === 'no_barcode') {
      setBcbpStatus(t('bcbpNotFound'), false);
      trackEvt('achk_barcode_scan', { status: 'no_barcode' });
      return;
    }
    if (result.status === 'baggage_tag') {
      setBcbpStatus(t('bcbpBaggageTag'), false);
      trackEvt('achk_barcode_scan', { status: 'baggage_tag' });
      return;
    }
    if (result.status === 'not_bcbp') {
      setBcbpStatus(t('bcbpNotBcbp'), false);
      trackEvt('achk_barcode_scan', { status: 'not_bcbp' });
      return;
    }

    var parsed = result.data || result;
    if (!parsed || !parsed.destinationCode) {
      setBcbpStatus(t('bcbpNotFound'), false);
      return;
    }

    var monthSelect = document.getElementById('travelMonth');
    if (monthSelect && parsed.month) {
      monthSelect.value = parsed.month;
    }
    var yrInput = document.getElementById('travelYear');
    if (yrInput && parsed.year) {
      yrInput.value = parsed.year;
    }
    var originInput = document.getElementById('originCity');
    if (originInput && parsed.origin) {
      var matchedOrigin = citiesMod.byCode[parsed.origin] || citiesMod.findCity(parsed.origin);
      if (matchedOrigin) {
        selectOriginByCode(matchedOrigin.code);
      } else {
        state.selectedOrigin = null;
        originInput.value = parsed.origin;
        syncOriginClearBtn();
      }
    }
    var monthLabel = getMonthLabel(parsed.month);

    var matched = citiesMod.byCode[parsed.destinationCode] || citiesMod.findCity(parsed.destinationCode);
    if (matched) {
      selectCityByCode(matched.code);
      var cityLabel = (state.lang === 'zh-Hant' ? matched.zhCity : matched.city) + ' (' + matched.code + ')';
      setBcbpStatus(t('bcbpSuccess')(cityLabel, monthLabel, parsed.year || ''), true);
      trackEvt('achk_barcode_scan', { status: 'success', destination_code: matched.code });
    } else {
      var cityInput = document.getElementById('citySearchInput');
      if (cityInput) {
        cityInput.value = parsed.destinationCode;
        syncCityClearBtn();
      }
      setBcbpStatus(t('bcbpUnknownAirport')(parsed.destinationCode, monthLabel), true);
      trackEvt('achk_barcode_scan', { status: 'unknown_airport', destination_code: parsed.destinationCode });
    }

    if (parsed.passengerName) {
      showBcbpNamePrompt(parsed.passengerName);
    }

    if (yrInput && !yrInput.value) {
      setTimeout(function () { yrInput.focus(); }, 180);
    }
  }

  function applyViewMode(fromUserClick) {
    if (fromUserClick) trackEvt('achk_view_mode_switch', { mode: state.viewMode });
    var mapWrap = document.getElementById('mapVisualWrap');
    var mapBtn = document.getElementById('viewMapBtn');
    var archBtn = document.getElementById('viewArchiveBtn');
    var heading = document.getElementById('mapHeading');
    var isArchive = state.viewMode === 'archive';
    if (mapWrap) mapWrap.classList.toggle('is-hidden', isArchive);
    if (mapBtn) mapBtn.classList.toggle('is-active', !isArchive);
    if (archBtn) archBtn.classList.toggle('is-active', isArchive);
    if (heading) heading.textContent = isArchive ? t('archiveTitle') : t('mapTitle');
    if (!isArchive && mapCtrl && typeof mapCtrl.invalidateSize === 'function') {
      mapCtrl.invalidateSize();
    }
  }

  function renderYearFilters() {
    var bar = document.getElementById('yearFilterBar');
    var grp = document.getElementById('yearFilterGroup');
    if (!bar) return;
    var yearSet = {};
    state.dots.forEach(function (d) {
      var yr = parseInt(d.year, 10);
      if (!isNaN(yr) && yr >= 1940 && yr <= 2026) {
        yearSet[String(yr)] = true;
      }
    });
    var years = Object.keys(yearSet).sort(function (a, b) {
      return parseInt(b, 10) - parseInt(a, 10);
    });
    if (years.length < 2) {
      if (grp) grp.classList.add('is-hidden');
      bar.innerHTML = '';
      state.activeYear = 'ALL';
      return;
    }
    if (state.activeYear !== 'ALL' && !yearSet[state.activeYear]) {
      state.activeYear = 'ALL';
    }
    if (grp) grp.classList.remove('is-hidden');
    var html = '<button type="button" class="year-pill' + (state.activeYear === 'ALL' ? ' is-active' : '') + '" data-year="ALL">' + escapeHtml(t('filterAllYears')) + '</button>';
    years.forEach(function (yr) {
      var active = state.activeYear === yr ? ' is-active' : '';
      html += '<button type="button" class="year-pill' + active + '" data-year="' + escapeHtml(yr) + '">' + escapeHtml(yr) + '</button>';
    });
    bar.innerHTML = html;
  }

  function updateArchiveFilterBadge() {
    var count = 0;
    if (state.activeYear !== 'ALL') count++;
    if (state.activeChapter !== 'ALL') count++;
    var badge = document.getElementById('archiveFilterBadge');
    var toggle = document.getElementById('archiveFilterToggle');
    var resetBtn = document.getElementById('archiveFilterResetBtn');
    if (badge) {
      badge.textContent = String(count);
      badge.classList.toggle('is-hidden', count === 0);
    }
    if (toggle) {
      toggle.classList.toggle('has-active', count > 0);
    }
    if (resetBtn) {
      resetBtn.classList.toggle('is-hidden', count === 0 && !state.searchQuery);
    }
  }

  function getFilteredDots() {
    var fold = (citiesMod && citiesMod.foldSearchText) ? citiesMod.foldSearchText : function (s) { return String(s || '').trim().toLowerCase(); };
    var q = fold(state.searchQuery || '');
    var out = state.dots.filter(function (d) {
      if (state.activeYear !== 'ALL' && String(d.year) !== state.activeYear) return false;
      if (state.activeChapter !== 'ALL' && d.reason !== state.activeChapter) return false;
      if (q) {
        var cityObj = citiesMod.findCity(d.destinationCode || d.destination);
        var hay = [
          d.destination || '',
          d.destinationCode || '',
          cityObj ? (cityObj.city + ' ' + cityObj.zhCity + ' ' + cityObj.code) : '',
          d.year || '',
          d.whatHappened || '',
          d.howItFeelsNow || '',
          d.displayName || '',
          i18n.getReasonLabel(d.reason, 'en') || '',
          i18n.getReasonLabel(d.reason, 'zh-Hant') || ''
        ].join(' ');
        if (fold(hay).indexOf(q) === -1) return false;
      }
      return true;
    });
    var sort = state.sortBy || 'newest';
    if (sort === 'oldest') {
      out = out.slice().reverse();
    } else if (sort === 'year_desc') {
      out = out.slice().sort(function (a, b) { return (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0); });
    } else if (sort === 'year_asc') {
      out = out.slice().sort(function (a, b) { return (parseInt(a.year, 10) || 0) - (parseInt(b.year, 10) || 0); });
    }
    return out;
  }

  function renderLatestList() {
    var listEl = document.getElementById('latestDotsList');
    var loadWrap = document.getElementById('loadMoreWrap');
    var endNote = document.getElementById('archiveEndNote');
    var countEl = document.getElementById('archiveResultsCount');
    var headingEl = document.getElementById('latestStoriesHeading');
    var randomBtn = document.getElementById('randomStoryBtn');

    if (headingEl) {
      var sortHeadings = t('sortHeadings') || {};
      headingEl.textContent = sortHeadings[state.sortBy || 'newest'] || t('latestStoriesTitle');
    }
    if (randomBtn) {
      randomBtn.classList.toggle('is-hidden', state.isLoadingDots || state.dots.length < 2);
    }
    if (state.isLoadingDots) {
      listEl.innerHTML = '<div class="archive-loading-box"><p class="archive-loading-text">' + escapeHtml(t('archiveLoading')) + '</p></div>';
      if (loadWrap) loadWrap.classList.add('is-hidden');
      if (endNote) endNote.classList.add('is-hidden');
      if (countEl) countEl.textContent = '';
      return;
    }
    if (!state.dots.length) {
      listEl.innerHTML =
        '<div class="empty-invite-box">' +
          '<p class="empty-invite-text">' + escapeHtml(t('emptyStories')) + '</p>' +
          '<button type="button" class="btn-link empty-invite-btn" data-open-submit="1">' + escapeHtml(t('emptyChapterCta')) + '</button>' +
        '</div>';
      if (loadWrap) loadWrap.classList.add('is-hidden');
      if (endNote) endNote.classList.add('is-hidden');
      if (countEl) countEl.textContent = t('resultsCount')(0, 0);
      return;
    }
    var filtered = getFilteredDots();
    if (!filtered.length) {
      var msg = t('emptyFilterStories');
      var cta = t('emptyChapterCta');
      var attrs = 'data-open-submit="1"';
      if (state.searchQuery) {
        msg = t('emptySearchPrompt');
        cta = t('emptySearchReset');
        attrs = 'data-reset-archive-filters="1"';
      } else if (state.activeYear !== 'ALL') {
        msg = t('emptyYearPrompt')(state.activeYear);
        cta = t('emptyYearCta')(state.activeYear);
        attrs = 'data-prefill-year="' + escapeHtml(state.activeYear) + '"';
      } else if (state.activeChapter !== 'ALL') {
        var chLabel = i18n.getReasonLabel(state.activeChapter, state.lang);
        msg = t('emptyChapterPrompt')(chLabel);
        attrs = 'data-prefill-reason="' + escapeHtml(state.activeChapter) + '"';
      }
      listEl.innerHTML =
        '<div class="empty-invite-box">' +
          '<p class="empty-invite-text">' + escapeHtml(msg) + '</p>' +
          '<button type="button" class="btn-link empty-invite-btn" ' + attrs + '>' + escapeHtml(cta) + '</button>' +
        '</div>';
      if (loadWrap) loadWrap.classList.add('is-hidden');
      if (endNote) endNote.classList.add('is-hidden');
      if (countEl) countEl.textContent = t('resultsCount')(0, 0);
      return;
    }
    var slice = filtered.slice(0, state.visibleCount);
    listEl.innerHTML = slice.map(function (dot) {
      return renderDotEntryHtml(dot, false);
    }).join('');
    if (countEl) countEl.textContent = t('resultsCount')(slice.length, filtered.length);
    if (filtered.length > state.visibleCount) {
      if (loadWrap) loadWrap.classList.remove('is-hidden');
      if (endNote) endNote.classList.add('is-hidden');
    } else {
      if (loadWrap) loadWrap.classList.add('is-hidden');
      if (endNote) {
        endNote.textContent = t('endOfArchive');
        endNote.classList.remove('is-hidden');
      }
    }
  }

  function openCityPanelByKey(cityKey, shouldScroll) {
    if (!mapCtrl) return;
    var groups = mapCtrl.getGroups();
    var found = null;
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].key === cityKey) {
        found = groups[i];
        break;
      }
    }
    var panel = document.getElementById('cityPanel');
    if (!found) {
      panel.classList.add('is-hidden');
      state.selectedCityKey = null;
      return;
    }
    state.selectedCityKey = found.key;
    recordStampRead('city:' + found.key);
    if (found.continent) recordStampRegion(found.continent);
    mapCtrl.setActiveCityKey(found.key);
    var cityName = state.lang === 'zh-Hant' ? found.cityZh : found.cityEn;
    document.getElementById('cityPanelTitle').textContent = t('cityPanelHeading')(found.count, cityName);
    var cpAddBtn = document.getElementById('cityPanelAddBtn');
    if (cpAddBtn) {
      cpAddBtn.textContent = t('cityPanelAddCta')(cityName);
      cpAddBtn.setAttribute('data-prefill-city', found.code || '');
    }
    var byYear = {};
    found.dots.forEach(function (dot) {
      var yr = String(dot.year || '').trim() || 'Other';
      if (!byYear[yr]) byYear[yr] = [];
      byYear[yr].push(dot);
    });
    var sortedYears = Object.keys(byYear).sort(function (a, b) {
      var na = parseInt(a, 10);
      var nb = parseInt(b, 10);
      if (isNaN(na) && isNaN(nb)) return 0;
      if (isNaN(na)) return 1;
      if (isNaN(nb)) return -1;
      return nb - na;
    });

    var useYearGroups = sortedYears.length > 1 || (sortedYears.length === 1 && byYear[sortedYears[0]].length >= 2);
    if (!useYearGroups) {
      document.getElementById('cityPanelDots').innerHTML = found.dots.map(function (dot) {
        return renderDotEntryHtml(dot, true);
      }).join('');
    } else {
      document.getElementById('cityPanelDots').innerHTML = sortedYears.map(function (yr) {
        var yrDots = byYear[yr];
        var reasonSet = {};
        yrDots.forEach(function (d) {
          if (d.reason) reasonSet[d.reason] = true;
        });
        var distinctReasons = Object.keys(reasonSet).length;
        var noteHtml = yrDots.length >= 2 && /^\d{4}$/.test(yr)
          ? '<p class="city-year-note">' + escapeHtml(t('cityYearSameNote')(yrDots.length, cityName, yr, distinctReasons)) + '</p>'
          : '';
        return (
          '<div class="city-year-group">' +
            '<div class="city-year-head">' +
              '<span class="city-year-label">' + escapeHtml(yr) + '</span>' +
              noteHtml +
            '</div>' +
            '<div class="dots-list">' +
              yrDots.map(function (dot) { return renderDotEntryHtml(dot, true); }).join('') +
            '</div>' +
          '</div>'
        );
      }).join('');
    }
    panel.classList.remove('is-hidden');
    if (shouldScroll) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function renderMapAndLists() {
    renderStoriesCounter();
    var mapStage = document.getElementById('mapStage');
    if (mapStage && !state.isLoadingDots) {
      mapStage.classList.remove('is-loading');
      mapStage.removeAttribute('data-loading-text');
    }
    var mapFallback = document.getElementById('mapFallback');
    var ok = mapCtrl && mapCtrl.render(state.dots, state.lang);
    if (!ok) {
      mapStage.classList.add('is-hidden');
      mapFallback.classList.remove('is-hidden');
    } else {
      mapStage.classList.remove('is-hidden');
      mapFallback.classList.add('is-hidden');
    }
    renderHeroSpecimen();
    renderArchiveInsights();
    applyViewMode();
    renderYearFilters();
    renderChapterFilters();
    renderLatestList();
    handleCompanionQueryParam();
    handleHashDeepLink();
  }

  function highlightStoryById(targetId) {
    if (state.activeChapter !== 'ALL' || state.activeYear !== 'ALL') {
      state.activeChapter = 'ALL';
      state.activeYear = 'ALL';
      renderYearFilters();
      renderChapterFilters();
      renderLatestList();
    }
    var idx = -1;
    for (var i = 0; i < state.dots.length; i++) {
      if (state.dots[i].submissionId === targetId) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return;
    if (idx >= state.visibleCount) {
      state.visibleCount = idx + 1;
      renderLatestList();
    }
    document.querySelectorAll('.dot-entry.is-highlighted').forEach(function (n) {
      n.classList.remove('is-highlighted');
    });
    recordStampRead('dot:' + targetId);
    var el = document.getElementById('dot-' + targetId);
    if (el) {
      el.classList.add('is-highlighted');
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function getQueryParam(name) {
    var search = (global.location && global.location.search) || '';
    if (!search) return '';
    if (typeof URLSearchParams === 'function') {
      return new URLSearchParams(search).get(name) || '';
    }
    var m = search.match(new RegExp('[?&]' + name + '=([^&]+)'));
    return m ? decodeURIComponent(m[1]) : '';
  }

  function refreshCompanionBannerText() {
    var banner = document.getElementById('companionBanner');
    if (!banner || !state.pairedWithId) return;
    var dot = findDotById(state.pairedWithId);
    if (!dot) {
      banner.classList.add('is-hidden');
      return;
    }
    var cityObj = citiesMod.findCity(dot.destinationCode || dot.destination);
    var cityName = cityObj
      ? (state.lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
      : String(dot.destination || '').split(',')[0].trim();
    var eyebrowEl = document.getElementById('companionEyebrow');
    var clearEl = document.getElementById('companionClearBtn');
    var introEl = document.getElementById('companionIntro');
    var quoteEl = document.getElementById('companionQuote');
    var hintEl = document.getElementById('companionHint');
    var isQuote = !!state.quoteMode;
    if (eyebrowEl) eyebrowEl.textContent = isQuote ? t('quoteEyebrow') : t('companionEyebrow');
    if (clearEl) clearEl.textContent = isQuote ? t('quoteClear') : t('companionClear');
    if (introEl) {
      introEl.textContent = isQuote
        ? t('quoteIntro')(dot.displayName || '', cityName, dot.year)
        : t('companionIntro')(dot.displayName || '', cityName, dot.year);
    }
    var trunc = (cardMod && typeof cardMod.truncateStory === 'function')
      ? cardMod.truncateStory(dot.whatHappened, 140)
      : String(dot.whatHappened || '').slice(0, 140);
    if (quoteEl) quoteEl.textContent = '“' + trunc + '”';
    if (hintEl) hintEl.textContent = isQuote ? t('quoteHint') : t('companionHint');
    banner.classList.remove('is-hidden');
  }

  function clearCompanionMode() {
    state.pairedWithId = '';
    state.quoteMode = false;
    var banner = document.getElementById('companionBanner');
    if (banner) banner.classList.add('is-hidden');
    if (global.history && typeof global.history.replaceState === 'function') {
      try {
        global.history.replaceState(null, '', global.location.pathname + (global.location.hash || ''));
      } catch (e) {}
    }
  }

  function openQuoteForDot(dot) {
    if (!dot) return;
    state.quoteMode = true;
    state.pairedWithId = dot.submissionId;
    refreshCompanionBannerText();
    if (dot.destinationCode && citiesMod.byCode[dot.destinationCode]) {
      selectCityByCode(dot.destinationCode);
    }
    setPageView('submit', true);
  }

  function handleCompanionQueryParam() {
    var storyId = getQueryParam('story');
    if (storyId && !state.storyDeepLinkApplied) {
      var storyDot = findDotById(storyId);
      if (storyDot) {
        state.storyDeepLinkApplied = true;
        setPageView('explore', false);
        openStoryReader(storyDot.submissionId);
        return;
      }
    }
    if (state.companionApplied) return;
    var withId = getQueryParam('with');
    if (!withId) return;
    var dot = findDotById(withId);
    if (!dot) return;
    state.companionApplied = true;
    state.quoteMode = false;
    state.pairedWithId = dot.submissionId;
    refreshCompanionBannerText();
    if (dot.destinationCode && citiesMod.byCode[dot.destinationCode]) {
      selectCityByCode(dot.destinationCode);
    }
    var yrInput = document.getElementById('travelYear');
    if (yrInput && dot.year && !yrInput.value) {
      yrInput.value = dot.year;
    }
    var detailInput = document.getElementById('travelReasonDetail');
    if (detailInput && !detailInput.value.trim() && dot.displayName && String(dot.displayName).trim()) {
      detailInput.value = t('companionAutoDetail')(String(dot.displayName).trim()).slice(0, 40);
    }
    setPageView('submit', true);
  }

  function handleHashDeepLink() {
    var hash = global.location.hash || '';
    if (hash === '#add' || hash === '#add-dot-section') {
      setPageView('submit', false);
      return;
    }
    if (hash.indexOf('#dot-') === 0) {
      setPageView('explore', false);
      highlightStoryById(hash.slice(5));
    }
  }

  /* Floating Searchable City Selector: strictly single-language display + popular HK destinations + match highlight */
  function syncCityClearBtn() {
    var input = document.getElementById('citySearchInput');
    var clearBtn = document.getElementById('cityClearBtn');
    if (input && clearBtn) {
      clearBtn.classList.toggle('is-hidden', !input.value.trim());
    }
  }

  function closeCityDropdown() {
    var dd = document.getElementById('cityDropdown');
    var input = document.getElementById('citySearchInput');
    dd.classList.add('is-hidden');
    if (input) input.setAttribute('aria-expanded', 'false');
    state.dropdownFocusIndex = -1;
  }

  function updateDropdownFocus(newIdx) {
    var dd = document.getElementById('cityDropdown');
    var opts = dd.querySelectorAll('button[data-city-code]');
    if (!opts.length) return;
    state.dropdownFocusIndex = ((newIdx % opts.length) + opts.length) % opts.length;
    opts.forEach(function (el, i) {
      el.classList.toggle('is-focused', i === state.dropdownFocusIndex);
      if (i === state.dropdownFocusIndex) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function renderCityDropdown(query) {
    var dd = document.getElementById('cityDropdown');
    var input = document.getElementById('citySearchInput');
    var q = String(query || '').trim();
    var matches = citiesMod.searchCities(q, q ? 12 : 16);
    state.dropdownFocusIndex = -1;

    var html = '';
    if (!q && matches.length) {
      html += '<div class="city-dropdown-header">' + escapeHtml(t('q4PopularHeader')) + '</div>';
    }
    if (!matches.length) {
      html += '<div class="city-option city-option-empty">' + escapeHtml(t('q4NoMatch')) + '</div>';
    } else {
      matches.forEach(function (c) {
        var sel = state.selectedDestination && state.selectedDestination.code === c.code ? ' is-selected' : '';
        var primaryName = state.lang === 'zh-Hant' ? (c.zhCity || c.city) : c.city;
        var secondaryName = state.lang === 'zh-Hant' ? (c.city && c.city !== primaryName ? c.city : '') : (c.zhCity && c.zhCity !== primaryName ? c.zhCity : '');
        var showSecondary = secondaryName && (state.lang === 'zh-Hant' || (q && secondaryName.toLowerCase().indexOf(q.toLowerCase()) !== -1));
        html +=
          '<button type="button" class="city-option' + sel + '" data-city-code="' + escapeHtml(c.code) + '" role="option">' +
            '<span class="city-opt-names">' +
              '<span class="city-opt-primary">' + highlightMatchHtml(primaryName, q) + '</span>' +
              (showSecondary ? '<span class="city-opt-secondary">' + highlightMatchHtml(secondaryName, q) + '</span>' : '') +
            '</span>' +
            '<span class="city-opt-iata">' + highlightMatchHtml(c.code, q) + '</span>' +
          '</button>';
      });
    }
    html += '<button type="button" class="city-option city-option-other" data-city-code="__OTHER__" role="option">' + escapeHtml(t('q4OtherOption')) + '</button>';
    dd.innerHTML = html;
    dd.classList.remove('is-hidden');
    if (input) input.setAttribute('aria-expanded', 'true');
  }

  function updateLiveRoutePreview() {
    var el = document.getElementById('liveRoutePreview');
    if (!el) return;
    var c = state.selectedDestination;
    if (!c || typeof c.lat !== 'number' || typeof c.lon !== 'number') {
      el.classList.add('is-hidden');
      el.innerHTML = '';
      return;
    }
    var yrEl = document.getElementById('travelYear');
    var yr = yrEl ? yrEl.value.trim() : '';
    var km = cardMod.haversineKm ? cardMod.haversineKm(22.308, 113.9185, c.lat, c.lon) : 0;
    var line = '';
    if (c.code === 'HKG' || km < 50) {
      line = t('routePreviewHome');
    } else {
      var kmStr = String(km).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      line = t('routePreviewAway')(c.code, kmStr);
    }
    if (yr && yr.length === 4) {
      line += '  ·  ' + yr;
    }
    el.innerHTML = '<span class="live-route-dot" aria-hidden="true"></span><span>' + escapeHtml(line) + '</span>';
    el.classList.remove('is-hidden');
  }

  function selectCityByCode(code) {
    var input = document.getElementById('citySearchInput');
    var otherBox = document.getElementById('otherCityBox');
    closeCityDropdown();
    input.classList.remove('is-invalid');

    if (code === '__OTHER__') {
      state.selectedDestination = null;
    state.selectedOrigin = null;
      state.isOtherDestination = true;
      input.value = t('q4OtherOption');
      syncCityClearBtn();
      otherBox.classList.remove('is-hidden');
      updateLiveRoutePreview();
      document.getElementById('otherCityInput').focus();
      return;
    }

    var cityObj = citiesMod.byCode[code];
    if (!cityObj) return;
    state.selectedDestination = cityObj;
    state.isOtherDestination = false;
    input.value = formatCityInputLabel(cityObj);
    syncCityClearBtn();
    otherBox.classList.add('is-hidden');
    updateLiveRoutePreview();
  }

  function syncOriginClearBtn() {
    var input = document.getElementById('originCity');
    var clearBtn = document.getElementById('originClearBtn');
    if (input && clearBtn) {
      clearBtn.classList.toggle('is-hidden', !input.value.trim());
    }
  }

  function closeOriginDropdown() {
    var dd = document.getElementById('originDropdown');
    var input = document.getElementById('originCity');
    if (dd) dd.classList.add('is-hidden');
    if (input) input.setAttribute('aria-expanded', 'false');
    state.originDropdownFocusIndex = -1;
  }

  function updateOriginDropdownFocus(newIdx) {
    var dd = document.getElementById('originDropdown');
    if (!dd) return;
    var opts = dd.querySelectorAll('button[data-origin-code]');
    if (!opts.length) return;
    state.originDropdownFocusIndex = ((newIdx % opts.length) + opts.length) % opts.length;
    opts.forEach(function (el, i) {
      el.classList.toggle('is-focused', i === state.originDropdownFocusIndex);
      if (i === state.originDropdownFocusIndex) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function renderOriginDropdown(query) {
    var dd = document.getElementById('originDropdown');
    var input = document.getElementById('originCity');
    if (!dd || !input) return;
    var q = String(query || '').trim();
    var matches = citiesMod.searchCities(q, q ? 12 : 16);
    state.originDropdownFocusIndex = -1;

    var html = '';
    if (!q && matches.length) {
      html += '<div class="city-dropdown-header">' + escapeHtml(t('q4PopularHeader')) + '</div>';
    }
    if (!matches.length) {
      html += '<div class="city-option city-option-empty">' + escapeHtml(t('q4NoMatch')) + '</div>';
    } else {
      matches.forEach(function (c) {
        var sel = state.selectedOrigin && state.selectedOrigin.code === c.code ? ' is-selected' : '';
        var primaryName = state.lang === 'zh-Hant' ? (c.zhCity || c.city) : c.city;
        html +=
          '<button type="button" class="city-option' + sel + '" data-origin-code="' + escapeHtml(c.code) + '" role="option">' +
            '<span class="city-opt-names">' +
              '<span class="city-opt-primary">' + highlightMatchHtml(primaryName, q) + '</span>' +
            '</span>' +
            '<span class="city-opt-iata">' + highlightMatchHtml(c.code, q) + '</span>' +
          '</button>';
      });
    }
    dd.innerHTML = html;
    dd.classList.remove('is-hidden');
    input.setAttribute('aria-expanded', 'true');
  }

  function selectOriginByCode(code) {
    var input = document.getElementById('originCity');
    closeOriginDropdown();
    var cityObj = citiesMod.byCode[code];
    if (!cityObj || !input) return;
    state.selectedOrigin = cityObj;
    input.value = formatCityInputLabel(cityObj);
    syncOriginClearBtn();
  }


  /* Validation helpers */
  var BLOCKED_EN_PATTERNS = [
    /\b(?:f+u+c+k+(?:i+n+g+|e+d+|e+r+s?|s+)?|m+o+t+h+e+r+f+u+c+k+(?:e+r+s?|i+n+g+)?|c+u+n+t+s?|b+i+t+c+h+(?:e+s+|i+n+g+)?|s+h+i+t+(?:t+y+|t+i+n+g+|s+)?|c+o+c+k+s+u+c+k+(?:e+r+s?|i+n+g+)?|b+l+o+w+j+o+b+s?|h+a+n+d+j+o+b+s?|p+o+r+n+(?:o+g+r+a+p+h+y+)?|h+e+n+t+a+i+|n+i+g+g+(?:e+r+s?|a+s?)|c+h+i+n+k+s?|f+a+g+g+o+t+s?|r+e+t+a+r+d+(?:e+d+)?|r+a+p+e+(?:d+|i+s+t+)?|a+s+s+h+o+l+e+s?|k+i+l+l+\s+y+o+u+r+s+e+l+f+|kys|nmsl|dllm|diu\s*lei(?:\s*lo\s*mo)?|pok\s*gai|ham\s*ga\s*chan)\b/i,
    /\b(?:liberate|free|stand\s*with|save|fight\s*for|reclaim)\s+(?:hong\s*kong|hkg|hk|tibet|uyghur|xinjiang)\b/i,
    /\b(?:revolution\s*of\s*our\s*times|rev\s*of\s*our\s*times|glory\s*to\s*(?:hong\s*kong|hk)|gfhksdgm|gfhk)\b/i,
    /\b(?:(?:five|5|v)\s*demands?|5d1l|fdnsnl|not\s*one\s*less)\b/i,
    /\b(?:hong\s*kong|hk|taiwan|tw|tibet|xinjiang|uyghur|canton)\s+independence\b/i,
    /\b(?:tiananmen\s*(?:square\s*)?(?:massacre|incident|protest|crackdown|1989|89|64)|june\s*(?:4th|4|fourth)\s*(?:1989|massacre|incident|tiananmen)|tank\s*man|8964|19890604|89\s*[\/\-.]\s*64)\b/i,
    /\b(?:xi\s*jin\s*ping|xijinping|winnie\s*the\s*pooh|falun\s*gong|falun\s*dafa|umbrella\s*(?:movement|revolution)|occupy\s*central|white\s*paper\s*(?:movement|revolution|protest)|national\s*security\s*law|article\s*23|anti\s*extradition|ccp|take\s*shima)\b/i
  ];

  var BLOCKED_COMPACT_EN = [
    'fivedemands', '5demands', '5d1l', 'fdnsnl', 'notoneless',
    'liberatehongkong', 'liberatehk', 'revolutionofourtimes', 'gfhksdgm',
    'glorytohongkong', 'glorytohk', 'standwithhongkong', 'standwithhk',
    'hongkongindependence', 'hkindependence', 'taiwanindependence', 'twindependence',
    'freetibet', 'freeuyghur', 'freexinjiang', 'freehongkong',
    'tiananmenmassacre', 'tiananmensquaremassacre', 'tankman', '8964', '19890604',
    'xijinping', 'winniethepooh', 'falungong', 'falundafa',
    'umbrellamovement', 'umbrellarevolution', 'occupycentral',
    'nationalsecuritylaw', 'article23', 'antiextradition',
    'motherfucker', 'cocksucker', 'killyourself', 'diuleilomo', 'takeshima'
  ];

  var BLOCKED_CENSORED_PATTERNS = [
    /\bf[\s*_.\-@#!?0-9]{1,3}c?k(?:ing|ed|er|ers|s)?\b/i,
    /\bsh[\s*_.\-@#!1]{1,2}t(?:ty|ting|s)?\b/i,
    /\bb[\s*_.\-@#!1]{1,2}tch(?:es|ing)?\b/i,
    /\bc[\s*_.\-@#!?*]{1,2}nt(?:s)?\b/i,
    /\bn[\s*_.\-@#!1]{1,2}gg(?:er|ers|a|as)\b/i,
    /\bf[\s*_.\-@#!1]{1,2}ve\s*d[\s*_.\-@#3e]{1,2}m[\s*_.\-@#4a]{1,2}nds?\b/i
  ];

  var BLOCKED_CJK_TERMS = [
    '屌', '撚', '柒', '鳩', '屄', '雞掰', '鸡掰', '靠北', '操你', '草泥馬', '草泥马', '肏',
    '幹你娘', '干你娘', '他媽的', '他妈的', '媽的逼', '妈的逼', '傻逼', '煞筆', '煞笔',
    '死全家', '全家死', '仆街', '咸家鏟', '冚家鏟', '含撚', '食屎', '色情', '約炮', '约炮', '裸聊', '支那',
    '屌你', '叼你', '吊你', '頂你個肺', '顶你个肺', '收皮', '弱智', '腦殘', '脑残', '廢青', '废青', '廢老', '废老',
    '光復香港', '光复香港', '光複香港', '時代革命', '时代革命', '光時', '光时',
    '五大訴求', '五大诉求', '5大訴求', '5大诉求', '五訴求', '5訴求', '缺一不可', '缺1不可',
    '香港獨立', '香港独立', '港獨', '港独', '台灣獨立', '台湾独立', '台獨', '台独',
    '藏獨', '藏独', '疆獨', '疆独', '粵獨', '粤独', '滬獨', '沪独',
    '反送中', '反修例', '黑暴', '黑警', '藍絲', '蓝丝', '黃絲', '黄丝',
    '願榮光歸香港', '愿荣光归香港', '榮光歸香港', '荣光归香港',
    '八九六四', '八九64', '89六四', '六四事件', '六四屠殺', '六四屠杀', '六四學運', '六四学运',
    '毋忘六四', '平反六四', '天安門事件', '天安门事件', '天安門大屠殺', '天安门大屠杀',
    '天安門屠殺', '天安门屠杀', '天安門母親', '天安门母亲', '坦克人',
    '習近平', '习近平', '習大大', '习大大', '習維尼', '习维尼', '習包子', '习包子',
    '小熊維尼', '小熊维尼', '慶豐帝', '庆丰帝', '共產黨', '共产党', '中共', '支共', '共匪',
    '毛澤東', '毛泽东', '鄧小平', '邓小平', '江澤民', '江泽民', '胡錦濤', '胡锦涛',
    '國安法', '国安法', '港區國安法', '港区国安法', '基本法23條', '基本法23条',
    '基本法二十三條', '基本法二十三条', '廿三條', '廿三条', '23條立法', '23条立法',
    '法輪功', '法轮功', '法輪大法', '法轮大法',
    '白紙革命', '白纸革命', '白紙運動', '白纸运动', '雨傘運動', '雨伞运动', '雨傘革命', '雨伞革命',
    '佔中', '占中', '佔領中環', '占领中环', '元朗721', '721元朗', '太子831', '831太子',
    '反對逃犯條例', '反对逃犯条例',
    '黎智英', '黃之鋒', '黄之锋', '周庭', '羅冠聰', '罗冠聪', '梁天琦', '戴耀廷',
    '林鄭', '林郑', '李家超', '鄧炳強', '邓炳强', '蔡英文', '賴清德', '赖清德', '竹島', '竹岛'
  ];

  function normalizeModerationBase(text) {
    var s = String(text || '');
    if (typeof s.normalize === 'function') {
      try { s = s.normalize('NFKD'); } catch (e) {}
    }
    s = s.replace(/[\u0300-\u036f]/g, '');
    s = s.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g, '');
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      if (code >= 0xFF01 && code <= 0xFF5E) {
        out += String.fromCharCode(code - 0xFEE0);
      } else if (code === 0x3000) {
        out += ' ';
      } else {
        out += s.charAt(i);
      }
    }
    return out;
  }

  function decodeLeetText(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[@4]/g, 'a')
      .replace(/[8]/g, 'b')
      .replace(/[3\u20ac]/g, 'e')
      .replace(/[69]/g, 'g')
      .replace(/[1!|]/g, 'i')
      .replace(/[0]/g, 'o')
      .replace(/[5$]/g, 's')
      .replace(/[7+]/g, 't')
      .replace(/(.)\1{2,}/g, '$1$1');
  }

  function testBlockedText(text) {
    var raw = String(text || '');
    if (!raw) return false;
    var base = normalizeModerationBase(raw);
    if (/https?:\/\/|www\./i.test(base)) return true;
    if (/\b(?:PNR|BOOKING\s*REF|RECORD\s*LOCATOR|E-?TICKET|PASSPORT)\b\s*[:#-]?\s*[A-Z0-9]{5,}/i.test(base)) return true;
    if (/^M1[A-Z]+\/[A-Z]+/i.test(base.trim())) return true;

    for (var c = 0; c < BLOCKED_CENSORED_PATTERNS.length; c++) {
      if (BLOCKED_CENSORED_PATTERNS[c].test(base)) return true;
    }

    var safeBase = base
      .replace(/\b(?:duty|tax|hassle|stress|wifi|hands|smoke|gluten|sugar|dairy|nut)\s*[- ]?\s*free\b/gi, ' ');
    var cleanSpaced = safeBase.replace(/[._\-*\u2022\u00b7|~`'^"]+/g, ' ').replace(/\s+/g, ' ');
    var joinedAcronyms = cleanSpaced.replace(/\b(?:[a-z0-9]\s+){2,}[a-z0-9]\b/gi, function (m) {
      return m.replace(/\s+/g, '');
    });
    var leetSpaced = decodeLeetText(joinedAcronyms);
    var leetSquashed = leetSpaced.replace(/(.)\1+/g, '$1');

    var enCandidates = [safeBase, cleanSpaced, joinedAcronyms, leetSpaced, leetSquashed];
    for (var k = 0; k < enCandidates.length; k++) {
      for (var i = 0; i < BLOCKED_EN_PATTERNS.length; i++) {
        if (BLOCKED_EN_PATTERNS[i].test(enCandidates[k])) return true;
      }
    }

    var compactAlphaNum = safeBase.toLowerCase().replace(/[^a-z0-9]/g, '');
    var compactLeet = decodeLeetText(safeBase).replace(/[^a-z]/g, '');
    for (var m = 0; m < BLOCKED_COMPACT_EN.length; m++) {
      var token = BLOCKED_COMPACT_EN[m];
      if (compactAlphaNum.indexOf(token) !== -1 || compactLeet.indexOf(token) !== -1) return true;
    }

    var compactCjk = base.replace(/[\s\-_.,\u00b7\u2022|/\\*!@#$%^&+=~`'"()\[\]{}<>?\uff0c\u3002\u3001\uff1b\uff1a\uff01\uff1f\u300c\u300d\u300e\u300f\uff08\uff09\u3010\u3011\u300a\u300b\u2014\u2013\u2026]+/g, '');
    for (var j = 0; j < BLOCKED_CJK_TERMS.length; j++) {
      if (compactCjk.indexOf(BLOCKED_CJK_TERMS[j]) !== -1) return true;
    }
    return false;
  }

  function containsBlockedContent(text) {
    return testBlockedText(text);
  }

  function isValidEmail(email) {
    var s = String(email || '').trim();
    if (!s || s.length > 120) return false;
    if (/\s/.test(s)) return false;
    var parts = s.split('@');
    if (parts.length !== 2) return false;
    var local = parts[0];
    var domain = parts[1];
    if (!local || local.length > 64 || local.indexOf('..') !== -1) return false;
    if (!domain || domain.length > 253 || domain.indexOf('.') === -1 || domain.indexOf('..') !== -1) return false;
    var labels = domain.split('.');
    var tld = labels[labels.length - 1];
    if (!/^[a-zA-Z]{2,24}$/.test(tld)) return false;
    for (var i = 0; i < labels.length; i++) {
      if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(labels[i])) return false;
    }
    return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local);
  }

  function validateEmailField(showFeedback) {
    var input = document.getElementById('userEmail');
    var fb = document.getElementById('emailFeedback');
    var fm = document.getElementById('futureMessage');
    if (!input || !fb) return true;

    var val = input.value.trim();
    var required = cfg.TIME_CAPSULE_ENABLED && fm && fm.value.trim().length > 0;

    input.classList.remove('is-invalid', 'is-valid');
    fb.classList.remove('is-error', 'is-ok');

    if (!val) {
      if (required && showFeedback) {
        input.classList.add('is-invalid');
        fb.classList.add('is-error');
        fb.textContent = t('emailErrEmpty');
        return false;
      }
      fb.textContent = '';
      return !required;
    }

    if (!isValidEmail(val)) {
      if (showFeedback) {
        input.classList.add('is-invalid');
        fb.classList.add('is-error');
        fb.textContent = t('emailErrFormat');
      }
      return false;
    }

    input.classList.add('is-valid');
    fb.classList.add('is-ok');
    fb.textContent = t('emailValidOk');
    return true;
  }

  function showFormError(msg, focusEl) {
    var box = document.getElementById('formErrorBox');
    if (!box) return;
    if (Array.isArray(msg)) {
      if (msg.length === 1) {
        box.textContent = msg[0];
      } else {
        box.innerHTML = '<p class="form-error-title">' + escapeHtml(t('validationSummaryTitle')) + '</p><ul class="form-error-list">' +
          msg.map(function (m) { return '<li>' + escapeHtml(m) + '</li>'; }).join('') + '</ul>';
      }
    } else {
      box.textContent = msg;
    }
    box.classList.remove('is-hidden');
    if (focusEl) {
      focusEl.classList.add('is-invalid');
      focusEl.focus();
      focusEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function clearFormError() {
    var box = document.getElementById('formErrorBox');
    box.textContent = '';
    box.classList.add('is-hidden');
  }

  function updateCharCounters() {
    var wh = document.getElementById('whatHappened');
    var hf = document.getElementById('howItFeelsNow');
    var fm = document.getElementById('futureMessage');
    document.getElementById('whatHappenedCount').textContent = t('charsRemaining')(wh.value.length, 280);
    document.getElementById('howItFeelsNowCount').textContent = t('charsRemaining')(hf.value.length, 140);
    if (fm) {
      document.getElementById('futureMessageCount').textContent = t('charsRemaining')(fm.value.length, 200);
    }
  }

  function syncEmailRequiredStar() {
    var fm = document.getElementById('futureMessage');
    var mkt = document.getElementById('consentMarketing');
    var star = document.getElementById('emailReqStar');
    var lblEl = document.getElementById('emailLabelText');
    var hasMessage = Boolean(cfg.TIME_CAPSULE_ENABLED && fm && fm.value.trim().length > 0);
    var wantsMarketing = Boolean(mkt && mkt.checked);
    var needsEmail = hasMessage || wantsMarketing;
    if (lblEl) {
      var lblKey = (hasMessage && wantsMarketing)
        ? 'q6LabelBoth'
        : (hasMessage ? 'q6LabelCapsule' : (wantsMarketing ? 'q6LabelUpdates' : 'q6Label'));
      lblEl.setAttribute('data-i18n', lblKey);
      lblEl.textContent = t(lblKey) || t('q6Label');
    }
    if (star) {
      star.classList.toggle('is-hidden', !needsEmail);
    }
    if (state.emailTouched) {
      validateEmailField(true);
    }
  }

  /* Reveal Q6 Email when visitor writes a 5-year note OR ticks optional marketing updates */
  function syncCapsuleEmailVisibility() {
    var fm = document.getElementById('futureMessage');
    var mkt = document.getElementById('consentMarketing');
    var emailWrap = document.getElementById('emailFieldWrap');
    var capsuleRow = document.getElementById('consentCapsuleRow');
    var capsuleCb = document.getElementById('consentCapsule');
    if (!emailWrap) return;

    var hasMessage = cfg.TIME_CAPSULE_ENABLED && fm && fm.value.trim().length > 0;
    var wantsMarketing = !!(mkt && mkt.checked);
    var needsEmail = hasMessage || wantsMarketing;

    if (capsuleRow && capsuleCb) {
      if (hasMessage) {
        capsuleRow.classList.remove('is-hidden');
        if (!state.capsuleEmailRevealed) {
          capsuleCb.checked = false;
          state.capsuleEmailRevealed = true;
        }
      } else {
        capsuleRow.classList.add('is-hidden');
        capsuleCb.checked = false;
        state.capsuleEmailRevealed = false;
      }
    }

    if (needsEmail) {
      emailWrap.classList.remove('is-hidden');
    } else {
      emailWrap.classList.add('is-hidden');
      state.emailTouched = false;
      var emailInput = document.getElementById('userEmail');
      var fb = document.getElementById('emailFeedback');
      if (emailInput) emailInput.classList.remove('is-invalid', 'is-valid');
      if (fb) {
        fb.textContent = '';
        fb.classList.remove('is-error', 'is-ok');
      }
    }
    syncEmailRequiredStar();
  }

  function syncSubmitAvailability() {
    var submitBtn = document.getElementById('submitBtn');
    if (submitBtn) submitBtn.disabled = Boolean(state.isSubmitting);
  }

  var VARIANT_LABELS = {
    boarding: { archival: 'variantBoardingArchival', wallet: 'variantBoardingWallet' },
    passport: { stamp: 'variantPassportStamp', sticker: 'variantPassportSticker', schengen: 'variantPassportSchengen', schengen_exit: 'variantPassportSchengenExit', maldives: 'variantPassportMaldives', adelaide: 'variantPassportAdelaide', uk: 'variantPassportUk', us: 'variantPassportUs', au: 'variantPassportAu', sg: 'variantPassportSg', hk_uv: 'variantPassportHkUv' },
    postcard: { vintage: 'variantPostcardVintage', minimal: 'variantPostcardMinimal' },
    luggage: { minimal: 'variantLuggageMinimal', airport: 'variantLuggageAirport' }
  };

  function getDefaultVariant(layout, dot) {
    if (layout === 'passport' && dot && cardMod) {
      if (cardMod.isJapanDestination && cardMod.isJapanDestination(dot)) return 'sticker';
      if (cardMod.isSchengenDestination && cardMod.isSchengenDestination(dot)) return 'schengen';
      if (cardMod.isMaldivesDestination && cardMod.isMaldivesDestination(dot)) return 'maldives';
      if (cardMod.isAdelaideDestination && cardMod.isAdelaideDestination(dot)) return 'adelaide';
      if (cardMod.isUkDestination && cardMod.isUkDestination(dot)) return 'uk';
      if (cardMod.isUsDestination && cardMod.isUsDestination(dot)) return 'us';
      if (cardMod.isAuDestination && cardMod.isAuDestination(dot)) return 'au';
      if (cardMod.isSgDestination && cardMod.isSgDestination(dot)) return 'sg';
      if (cardMod.isHongKongDestination && cardMod.isHongKongDestination(dot)) return 'hk_uv';
      if (cardMod.isSchengenOrigin && cardMod.isSchengenOrigin(dot)) return 'schengen_exit';
    }
    var defs = (cardMod && cardMod.DEFAULT_VARIANTS) || { boarding: 'wallet', passport: 'stamp', postcard: 'vintage', luggage: 'minimal' };
    return defs[layout] || 'wallet';
  }

  function getAvailableVariantsForDot(lay, activeDot) {
    var isJapan = Boolean(cardMod && cardMod.isJapanDestination && activeDot && cardMod.isJapanDestination(activeDot));
    var isSchengen = Boolean(cardMod && cardMod.isSchengenDestination && activeDot && cardMod.isSchengenDestination(activeDot));
    var isSchengenExit = Boolean(cardMod && cardMod.isSchengenOrigin && activeDot && cardMod.isSchengenOrigin(activeDot));
    var isMaldives = Boolean(cardMod && cardMod.isMaldivesDestination && activeDot && cardMod.isMaldivesDestination(activeDot));
    var isAdelaide = Boolean(cardMod && cardMod.isAdelaideDestination && activeDot && cardMod.isAdelaideDestination(activeDot));
    var isUk = Boolean(cardMod && cardMod.isUkDestination && activeDot && cardMod.isUkDestination(activeDot));
    var isUs = Boolean(cardMod && cardMod.isUsDestination && activeDot && cardMod.isUsDestination(activeDot));
    var isAu = Boolean(cardMod && cardMod.isAuDestination && activeDot && cardMod.isAuDestination(activeDot));
    var isSg = Boolean(cardMod && cardMod.isSgDestination && activeDot && cardMod.isSgDestination(activeDot));
    var isHkUv = Boolean(cardMod && cardMod.isHongKongDestination && activeDot && cardMod.isHongKongDestination(activeDot));
    var rawVariants = (cardMod && cardMod.LAYOUT_VARIANTS && cardMod.LAYOUT_VARIANTS[lay]) || [getDefaultVariant(lay, activeDot)];
    var variants = rawVariants.filter(function (v) {
      if (lay === 'passport' && v === 'sticker') return isJapan;
      if (lay === 'passport' && v === 'schengen') return isSchengen;
      if (lay === 'passport' && v === 'schengen_exit') return isSchengenExit;
      if (lay === 'passport' && v === 'maldives') return isMaldives;
      if (lay === 'passport' && v === 'adelaide') return isAdelaide;
      if (lay === 'passport' && v === 'uk') return isUk;
      if (lay === 'passport' && v === 'us') return isUs;
      if (lay === 'passport' && v === 'au') return isAu;
      if (lay === 'passport' && v === 'sg') return isSg;
      if (lay === 'passport' && v === 'hk_uv') return isHkUv;
      return true;
    });
    if (lay === 'passport') {
      var pref = isJapan ? 'sticker'
        : (isSchengen ? 'schengen'
        : (isMaldives ? 'maldives'
        : (isAdelaide ? 'adelaide'
        : (isUk ? 'uk'
        : (isUs ? 'us'
        : (isAu ? 'au'
        : (isSg ? 'sg'
        : (isHkUv ? 'hk_uv'
        : (isSchengenExit ? 'schengen_exit' : '')))))))));
      if (pref && variants.indexOf(pref) > 0) {
        variants = [pref].concat(variants.filter(function (v) { return v !== pref; }));
      }
    }
    if (!variants.length) variants = [getDefaultVariant(lay, activeDot)];
    return variants;
  }

  function renderVariantButtons(target, dotOverride) {
    var isModal = target === 'modal';
    var row = document.getElementById(isModal ? 'modalVariantRow' : 'postVariantRow');
    if (!row) return;
    var lay = isModal ? (state.modalCardLayout || 'boarding') : (state.postCardLayout || 'boarding');
    var activeDot = dotOverride || (isModal ? state.modalDot : state.submittedDot);
    var cur = isModal ? (state.modalCardVariant || getDefaultVariant(lay, activeDot)) : (state.postCardVariant || getDefaultVariant(lay, activeDot));
    var variants = getAvailableVariantsForDot(lay, activeDot);
    if (variants.indexOf(cur) === -1) {
      cur = variants[0];
      if (isModal) state.modalCardVariant = cur;
      else state.postCardVariant = cur;
    }
    var attr = isModal ? 'data-modal-variant' : 'data-card-variant';
    var labelMap = VARIANT_LABELS[lay] || {};
    var japanTag = t('japanExclusiveTag') || (state.lang === 'zh-Hant' ? '日本限定' : 'JAPAN EXCLUSIVE');
    var schengenTag = t('schengenExclusiveTag') || (state.lang === 'zh-Hant' ? '神根限定' : 'SCHENGEN EXCLUSIVE');
    var maldivesTag = t('maldivesExclusiveTag') || (state.lang === 'zh-Hant' ? '馬爾代夫限定' : 'MALDIVES EXCLUSIVE');
    var adelaideTag = t('adelaideExclusiveTag') || (state.lang === 'zh-Hant' ? '阿德萊德限定' : 'ADL EXCLUSIVE');
    var ukTag = t('ukExclusiveTag') || (state.lang === 'zh-Hant' ? '英國限定' : 'UK EXCLUSIVE');
    var usTag = t('usExclusiveTag') || (state.lang === 'zh-Hant' ? '美國限定' : 'US EXCLUSIVE');
    var auTag = t('auExclusiveTag') || (state.lang === 'zh-Hant' ? '澳洲限定' : 'AU EXCLUSIVE');
    var sgTag = t('sgExclusiveTag') || (state.lang === 'zh-Hant' ? '新加坡限定' : 'SIN EXCLUSIVE');
    var hkUvTag = t('hkUvExclusiveTag') || (state.lang === 'zh-Hant' ? '香港限定' : 'HK EXCLUSIVE');
    row.innerHTML = variants.map(function (v) {
      var lbl = labelMap[v] ? t(labelMap[v]) : v;
      var badge = '';
      if (lay === 'passport' && v === 'sticker') {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(japanTag) + '</span>';
      } else if (lay === 'passport' && (v === 'schengen' || v === 'schengen_exit')) {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(schengenTag) + '</span>';
      } else if (lay === 'passport' && v === 'maldives') {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(maldivesTag) + '</span>';
      } else if (lay === 'passport' && v === 'adelaide') {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(adelaideTag) + '</span>';
      } else if (lay === 'passport' && v === 'uk') {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(ukTag) + '</span>';
      } else if (lay === 'passport' && v === 'us') {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(usTag) + '</span>';
      } else if (lay === 'passport' && v === 'au') {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(auTag) + '</span>';
      } else if (lay === 'passport' && v === 'sg') {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(sgTag) + '</span>';
      } else if (lay === 'passport' && v === 'hk_uv') {
        badge = ' <span class="variant-excl-badge">' + escapeHtml(hkUvTag) + '</span>';
      }
      return '<button type="button" class="variant-seg-btn' + (cur === v ? ' is-active' : '') + '" ' + attr + '="' + escapeHtml(v) + '" aria-pressed="' + (cur === v ? 'true' : 'false') + '"><span class="variant-seg-lbl">' + escapeHtml(lbl) + '</span>' + badge + '</button>';
    }).join('');
  }

  function renderHkEasterBar(target, dot) {
    var isModal = target === 'modal';
    var bar = document.getElementById(isModal ? 'modalHkEasterBar' : 'postHkEasterBar');
    if (!bar) return;
    var activeLay = isModal ? (state.modalCardLayout || 'boarding') : (state.postCardLayout || 'boarding');
    var activeVnt = isModal ? (state.modalCardVariant || '') : (state.postCardVariant || '');
    if (activeLay === 'passport' && activeVnt === 'hk_uv') {
      bar.classList.add('is-hidden');
      bar.innerHTML = '';
      return;
    }
    var edition = (cardMod && cardMod.getHkHeritageEdition && dot) ? cardMod.getHkHeritageEdition(dot) : '';
    if (!edition && cardMod && cardMod.isDokdoDestination && dot && cardMod.isDokdoDestination(dot)) {
      edition = 'dokdo';
    }
    if (!edition) {
      bar.classList.add('is-hidden');
      bar.innerHTML = '';
      return;
    }
    var cur = isModal ? (state.modalHkEdition || 'special') : (state.postHkEdition || 'special');
    var specialLabel = edition === 'kaitak'
      ? (t('hkKaiTakLabel') || (state.lang === 'zh-Hant' ? '啟德' : 'Kai Tak'))
      : (edition === 'goodbye'
        ? (t('hkGoodbyeLabel') || (state.lang === 'zh-Hant' ? '再見' : 'Goodbye'))
        : (edition === 'dokdo'
          ? (t('dokdoSpecialLabel') || (state.lang === 'zh-Hant' ? '獨島' : 'Dokdo'))
          : (t('hkMoveBeyondLabel') || (state.lang === 'zh-Hant' ? '志在飛躍' : 'Move Beyond'))));
    var normLabel = edition === 'dokdo'
      ? (t('dokdoSkylineLabel') || (state.lang === 'zh-Hant' ? '城市剪影' : 'City skyline'))
      : (t('hkNormalLabel') || (state.lang === 'zh-Hant' ? '標準版' : 'Normal'));
    var attr = isModal ? 'data-modal-hk-edition' : 'data-post-hk-edition';
    var isSpecialActive = cur !== 'normal';
    bar.innerHTML =
      '<button type="button" class="hk-easter-btn' + (isSpecialActive ? ' is-active' : '') + '" ' + attr + '="special">' +
        escapeHtml(specialLabel) +
      '</button>' +
      '<button type="button" class="hk-easter-btn' + (!isSpecialActive ? ' is-active' : '') + '" ' + attr + '="normal">' +
        escapeHtml(normLabel) +
      '</button>';
    bar.classList.remove('is-hidden');
  }

  /* ==========================================================================
     Special Editions Passport Book (11 curated special stamps & HKG heritage editions)
     ========================================================================== */
  var STORAGE_SPECIAL_KEY = 'achk_special_editions_v1';
  var STORAGE_SECRET_UV_KEY = 'achk_secret_uv_v1';
  var SECRET_UV_EDITION = {
    id: 'hk_uv',
    code: 'UV',
    en: 'Hong Kong · Ultraviolet Visa Page',
    zh: '香港 · 紫外光簽證頁',
    clueEn: 'Hidden under blacklight on Hong Kong passport pages (or unlocked at 15/15)',
    clueZh: '隱藏於香港護照簽證頁的紫外光夜景（或集齊 15/15 自動解鎖）',
    accent: '#7C3AED'
  };
  function isSecretUvUnlocked() {
    try {
      if (window.localStorage.getItem(STORAGE_SECRET_UV_KEY) === '1') return true;
    } catch (e) {}
    return loadUnlockedSpecials().length >= SPECIAL_EDITIONS.length;
  }
  function unlockSecretUv(showToast) {
    var already = isSecretUvUnlocked();
    try { window.localStorage.setItem(STORAGE_SECRET_UV_KEY, '1'); } catch (e) {}
    if (!already && showToast) {
      var toast = document.getElementById('specialUnlockToast');
      var txt = document.getElementById('specialUnlockToastText');
      if (toast && txt) {
        var isZh = state.lang === 'zh-Hant';
        txt.textContent = (isZh ? '已解鎖隱藏特別版 (+1) · ' : 'Unlocked Secret (+1) · ') + (isZh ? SECRET_UV_EDITION.zh : SECRET_UV_EDITION.en);
        toast.classList.remove('is-hidden');
        if (specialToastTimer) clearTimeout(specialToastTimer);
        specialToastTimer = setTimeout(function () { toast.classList.add('is-hidden'); }, 4800);
      }
    }
    updatePassportBookBadge();
  }
  var SPECIAL_EDITIONS = [
    { id: 'japan', code: 'JP', en: 'Japan · Landing Permission', zh: '日本 · 上陸許可', clueEn: 'Mt Fuji landing permission sticker', clueZh: '富士山上陸許可貼紙', accent: '#1E6091' },
    { id: 'schengen', code: 'EU', en: 'Schengen · Entry Stamp', zh: '神根 · 入境印章', clueEn: '12 stars across 29 European borders', clueZh: '跨越 29 國的十二星入境印章', accent: '#1F2937' },
    { id: 'schengen_exit', code: 'EU←', en: 'Schengen · Exit Stamp', zh: '神根 · 出境印章', clueEn: 'Outbound from Schengen with rounded corners', clueZh: '從神根地區出發的圓角離境印章', accent: '#334155' },
    { id: 'maldives', code: 'MLE', en: 'Maldives · Marine Stamp', zh: '馬爾代夫 · 海洋印章', clueEn: 'Reef sharks, sea turtle & turquoise lagoon', clueZh: '礁鯊、海龜與熱帶環礁印章', accent: '#2B5B4E' },
    { id: 'adelaide', code: 'FTA', en: 'Adelaide · FTA Cadet Log', zh: '阿德萊德 · FTA 飛行日誌', clueEn: 'Where cadet pilots earn their wings', clueZh: '見習機師振翅高飛之地', accent: '#123E6C' },
    { id: 'uk', code: 'UK', en: 'UK · Immigration Officer', zh: '英國 · 入境官印章', clueEn: 'Double-border stamp & six months endorsement', clueZh: '雙框印章與六個月逗留批註', accent: '#181C22' },
    { id: 'us', code: 'US', en: 'US · Admitted', zh: '美國 · 入境橢圓章', clueEn: 'Royal-blue oval with bold red date', clueZh: '藍色橢圓邊框與紅色入境日期', accent: '#2254A6' },
    { id: 'au', code: 'AU', en: 'Australia · Arrival Stamp', zh: '澳洲 · 經典入境印章', clueEn: 'A classic arrival stamp from down under', clueZh: '來自南半球的經典弧形入境印章', accent: '#27272A' },
    { id: 'hk_kaitak', code: '1998', en: 'Goodbye Kai Tak and Thank You', zh: '再見啟德，謝謝你', clueEn: 'Checkerboard Hill & Runway 13, 1998', clueZh: '1998 年 · 格仔山與十三跑道', accent: '#B43B32' },
    { id: 'hk_goodbye', code: '2016', en: 'Farewell Queen of the Skies', zh: '告別空中女皇', clueEn: 'Queen of the Skies over Victoria Harbour, 2016', clueZh: '2016 年 · 空中女皇低飛維港', accent: '#0B6A88' },
    { id: 'hk_movebeyond', code: '1946+', en: 'Hong Kong · Move Beyond', zh: '香港 · 志在飛躍', clueEn: 'Betsy (VR-HDB) every 5 years since 1946', clueZh: '自 1946 年起每五年一遇的 Betsy', accent: '#006564' },
    { id: 'dokdo', code: 'DOK', en: 'Dokdo · East Sea (Donghae)', zh: '獨島 · 東海', clueEn: 'Beautiful island of Korea in the East Sea', clueZh: '東海上的韓國美麗島嶼', accent: '#1B4D7A' },
    { id: 'toulouse', code: 'TLS', en: 'Toulouse · Airbus Delivery', zh: '圖盧茲 · 空中巴士交付', clueEn: 'Widebody climbing from Blagnac hangar', clueZh: '廣體客機從布拉尼亞克廠房起飛', accent: '#1D4ED8' },
    { id: 'seattle', code: 'SEA', en: 'Seattle · Boeing Delivery', zh: '西雅圖 · 波音交付', clueEn: 'Widebody climbing past Mount Rainier', clueZh: '廣體客機掠過雷尼爾山與太空針塔', accent: '#0F4C81' },
    { id: 'sintmaarten', code: 'SXM', en: 'Sint Maarten · Maho Beach', zh: '聖馬丁 · 馬霍海灘', clueEn: 'Widebody skimming low over the beach fence', clueZh: '廣體客機貼近海灘圍欄低空掠過', accent: '#0E7490' }
  ];

  function loadUnlockedSpecials() {
    try {
      var raw = window.localStorage.getItem(STORAGE_SPECIAL_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveUnlockedSpecials(arr) {
    try {
      window.localStorage.setItem(STORAGE_SPECIAL_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  function updatePassportBookBadge() {
    var unlocked = loadUnlockedSpecials();
    var hasUv = isSecretUvUnlocked();
    var suffix = hasUv ? ' + 1' : '';
    var countEl = document.getElementById('passportBookCount');
    if (countEl) countEl.textContent = unlocked.length + '/' + SPECIAL_EDITIONS.length + suffix;
    var progEl = document.getElementById('passportBookProgress');
    if (progEl) {
      progEl.textContent = (state.lang === 'zh-Hant' ? '已解鎖 ' : 'Unlocked ') + unlocked.length + ' / ' + SPECIAL_EDITIONS.length + (hasUv ? (state.lang === 'zh-Hant' ? ' (+1 紫外光)' : ' (+1 UV)') : '');
    }
  }

  function recordSpecialEditionsForDot(dot) {
    if (!dot || !cardMod) return;
    var unlocked = loadUnlockedSpecials();
    var prevCount = unlocked.length;
    var changed = false;
    var newlyUnlocked = [];
    function unlock(id) {
      if (unlocked.indexOf(id) === -1) {
        unlocked.push(id);
        newlyUnlocked.push(id);
        changed = true;
      }
    }
    if (cardMod.isJapanDestination && cardMod.isJapanDestination(dot)) unlock('japan');
    if (cardMod.isSchengenDestination && cardMod.isSchengenDestination(dot)) unlock('schengen');
    if (cardMod.isSchengenOrigin && cardMod.isSchengenOrigin(dot)) unlock('schengen_exit');
    if (cardMod.isMaldivesDestination && cardMod.isMaldivesDestination(dot)) unlock('maldives');
    if (cardMod.isAdelaideDestination && cardMod.isAdelaideDestination(dot)) unlock('adelaide');
    if (cardMod.isUkDestination && cardMod.isUkDestination(dot)) unlock('uk');
    if (cardMod.isUsDestination && cardMod.isUsDestination(dot)) unlock('us');
    if (cardMod.isAuDestination && cardMod.isAuDestination(dot)) unlock('au');
    if (cardMod.isDokdoDestination && cardMod.isDokdoDestination(dot)) unlock('dokdo');
    if (cardMod.isToulouseDestination && cardMod.isToulouseDestination(dot)) unlock('toulouse');
    if (cardMod.isSeattleDestination && cardMod.isSeattleDestination(dot)) unlock('seattle');
    if (cardMod.isSintMaartenDestination && cardMod.isSintMaartenDestination(dot)) unlock('sintmaarten');
    if (cardMod.getHkHeritageEdition) {
      var hkEd = cardMod.getHkHeritageEdition(dot);
      if (hkEd === 'kaitak') unlock('hk_kaitak');
      else if (hkEd === 'goodbye') unlock('hk_goodbye');
      else if (hkEd === 'movebeyond') unlock('hk_movebeyond');
    }
    if (changed) {
      saveUnlockedSpecials(unlocked);
      newlyUnlocked.forEach(function (edId) {
        trackEvt('achk_special_edition_unlock', { edition_id: edId, total_unlocked: unlocked.length });
      });
      if (prevCount < SPECIAL_EDITIONS.length && unlocked.length >= SPECIAL_EDITIONS.length) {
        trackEvt('achk_collector_15_complete', { has_uv: isSecretUvUnlocked() });
        showCollectorCelebration();
      } else if (newlyUnlocked.length) {
        showSpecialUnlockToast(newlyUnlocked[0], unlocked.length);
      }
    }
    if ((cardMod.isHongKongDestination && cardMod.isHongKongDestination(dot)) || unlocked.length >= SPECIAL_EDITIONS.length) {
      unlockSecretUv(!newlyUnlocked.length);
    }
    updatePassportBookBadge();
  }

  var collectorCelebrateTimer = null;
  var collectorCelebrateHideTimer = null;
  function hideCollectorCelebration() {
    var ov = document.getElementById('collectorCelebrateOverlay');
    if (!ov) return;
    if (collectorCelebrateTimer) { clearTimeout(collectorCelebrateTimer); collectorCelebrateTimer = null; }
    if (collectorCelebrateHideTimer) { clearTimeout(collectorCelebrateHideTimer); collectorCelebrateHideTimer = null; }
    ov.classList.remove('is-fading');
    ov.classList.add('is-hidden');
  }

  function showCollectorCelebration() {
    var ov = document.getElementById('collectorCelebrateOverlay');
    if (!ov) return;
    var titleEl = document.getElementById('collectorCelebrateTitle');
    var subEl = document.getElementById('collectorCelebrateSub');
    var isZh = state.lang === 'zh-Hant';
    if (titleEl) titleEl.textContent = isZh ? '集齊全套 15 / 15 特別印章！' : 'All 15 special editions unlocked!';
    if (subEl) subEl.textContent = isZh ? '十週年典藏護照已就緒 · 點擊查看' : "Collector's Passport ready · Tap to open";
    if (collectorCelebrateTimer) clearTimeout(collectorCelebrateTimer);
    if (collectorCelebrateHideTimer) clearTimeout(collectorCelebrateHideTimer);
    ov.classList.remove('is-fading');
    ov.classList.remove('is-hidden');
    if (!ov._boundClick) {
      ov._boundClick = true;
      ov.addEventListener('click', function () {
        hideCollectorCelebration();
        openPassportBookModal();
      });
    }
    collectorCelebrateTimer = setTimeout(function () {
      ov.classList.add('is-fading');
      collectorCelebrateHideTimer = setTimeout(function () {
        ov.classList.add('is-hidden');
        ov.classList.remove('is-fading');
      }, 320);
    }, 1950);
  }

  var specialToastTimer = null;
  function showSpecialUnlockToast(editionId, totalUnlocked) {
    var toast = document.getElementById('specialUnlockToast');
    var txt = document.getElementById('specialUnlockToastText');
    if (!toast || !txt) return;
    var ed = SPECIAL_EDITIONS.find(function (item) { return item.id === editionId; });
    if (!ed) return;
    var isZh = state.lang === 'zh-Hant';
    var name = isZh ? ed.zh : ed.en;
    txt.textContent = (isZh ? '已解鎖特別版 · ' : 'Unlocked · ') + name + ' (' + totalUnlocked + '/' + SPECIAL_EDITIONS.length + ')';
    toast.classList.remove('is-hidden');
    if (specialToastTimer) clearTimeout(specialToastTimer);
    specialToastTimer = setTimeout(function () {
      toast.classList.add('is-hidden');
    }, 4800);
  }

  function dotMatchesSpecialEdition(dot, editionId) {
    if (!dot || !cardMod) return false;
    if (editionId === 'japan') return Boolean(cardMod.isJapanDestination && cardMod.isJapanDestination(dot));
    if (editionId === 'schengen') return Boolean(cardMod.isSchengenDestination && cardMod.isSchengenDestination(dot));
    if (editionId === 'schengen_exit') return Boolean(cardMod.isSchengenOrigin && cardMod.isSchengenOrigin(dot));
    if (editionId === 'maldives') return Boolean(cardMod.isMaldivesDestination && cardMod.isMaldivesDestination(dot));
    if (editionId === 'adelaide') return Boolean(cardMod.isAdelaideDestination && cardMod.isAdelaideDestination(dot));
    if (editionId === 'uk') return Boolean(cardMod.isUkDestination && cardMod.isUkDestination(dot));
    if (editionId === 'us') return Boolean(cardMod.isUsDestination && cardMod.isUsDestination(dot));
    if (editionId === 'au') return Boolean(cardMod.isAuDestination && cardMod.isAuDestination(dot));
    if (editionId === 'hk_kaitak') return Boolean(cardMod.getHkHeritageEdition && cardMod.getHkHeritageEdition(dot) === 'kaitak');
    if (editionId === 'hk_goodbye') return Boolean(cardMod.getHkHeritageEdition && cardMod.getHkHeritageEdition(dot) === 'goodbye');
    if (editionId === 'hk_movebeyond') return Boolean(cardMod.getHkHeritageEdition && cardMod.getHkHeritageEdition(dot) === 'movebeyond');
    if (editionId === 'dokdo') return Boolean(cardMod.isDokdoDestination && cardMod.isDokdoDestination(dot));
    if (editionId === 'toulouse') return Boolean(cardMod.isToulouseDestination && cardMod.isToulouseDestination(dot));
    if (editionId === 'seattle') return Boolean(cardMod.isSeattleDestination && cardMod.isSeattleDestination(dot));
    if (editionId === 'sintmaarten') return Boolean(cardMod.isSintMaartenDestination && cardMod.isSintMaartenDestination(dot));
    return false;
  }

  function renderPassportBookModal() {
    var grid = document.getElementById('passportBookGrid');
    if (!grid) return;
    var unlocked = loadUnlockedSpecials();
    var isZh = state.lang === 'zh-Hant';
    var allDots = Array.isArray(state.dots) ? state.dots : [];
    updatePassportBookBadge();
    var colBanner = document.getElementById('passportCollectorBanner');
    if (colBanner) colBanner.classList.toggle('is-hidden', unlocked.length < SPECIAL_EDITIONS.length);
    grid.innerHTML = SPECIAL_EDITIONS.map(function (ed) {
      var isOpen = unlocked.indexOf(ed.id) !== -1;
      var hasSubmitted = allDots.some(function (d) { return dotMatchesSpecialEdition(d, ed.id); });
      var title = isZh ? ed.zh : ed.en;
      var clue = isZh ? ed.clueZh : ed.clueEn;
      var statusLbl = isOpen
        ? (t('passportBookUnlocked') || (isZh ? '已解鎖' : 'Unlocked'))
        : (t('passportBookLocked') || (isZh ? '未發現' : 'Undiscovered'));
      var footerHtml = '';
      if (!isOpen) {
        if (hasSubmitted) {
          footerHtml = '<div class="passport-slot-meta">' + escapeHtml(t('passportBookInArchive') || (isZh ? '檔案庫已有故事 · 瀏覽即可解鎖' : 'In the archive · Explore to unlock')) + '</div>';
        } else {
          footerHtml = '<div class="passport-slot-meta is-empty">' + escapeHtml(t('passportBookNoneYet') || (isZh ? '尚待首位旅人解鎖' : 'No stories yet · Be the first')) + '</div>' +
            '<button type="button" class="passport-slot-cta" data-pb-submit="1">' + escapeHtml(t('passportBookSubmitCta') || (isZh ? '分享故事' : 'Share a story')) + ' &rarr;</button>';
        }
      }
      return '<div class="passport-slot' + (isOpen ? ' is-unlocked' : (' is-locked' + (hasSubmitted ? '' : ' is-unclaimed'))) + '">' +
        (isOpen && cardMod && cardMod.renderSpecialMiniStamp
          ? '<img class="passport-slot-stamp-img" src="' + cardMod.renderSpecialMiniStamp(ed, state.lang) + '" alt="' + escapeHtml(title) + '">'
          : '<div class="passport-slot-emblem" style="' + (isOpen ? ('border-color:' + ed.accent + ';color:' + ed.accent + ';') : '') + '">' + escapeHtml(isOpen ? ed.code : '?') + '</div>') +
        '<div class="passport-slot-body">' +
          '<div class="passport-slot-title">' + escapeHtml(isOpen ? title : statusLbl) + '</div>' +
          '<div class="passport-slot-clue">' + escapeHtml(clue) + '</div>' +
          footerHtml +
        '</div>' +
      '</div>';
    }).join('');
    var secretSlot = document.getElementById('passportSecretSlot');
    if (secretSlot) {
      var uvOpen = isSecretUvUnlocked();
      var showUvHint = uvOpen || unlocked.length >= 10;
      var uvTitle = isZh ? SECRET_UV_EDITION.zh : SECRET_UV_EDITION.en;
      var uvClue = isZh ? SECRET_UV_EDITION.clueZh : SECRET_UV_EDITION.clueEn;
      var uvBadge = isZh ? '+ 隱藏特別版' : '+ SECRET EDITION';
      var uvDisplayTitle = uvOpen ? uvTitle : (isZh ? '特別紫外光護照簽證頁' : 'Special UV Passport Visa Page');
      var uvClueHtml = showUvHint
        ? '<div class="passport-secret-clue">' + escapeHtml(uvClue) + '</div>'
        : '';
      var uvStatusHtml = uvOpen
        ? '<div class="passport-secret-status">' + escapeHtml(isZh ? '已解鎖 · 適用於香港護照卡及 15/15 典藏護照' : 'Unlocked · Available on Hong Kong passport cards & 15/15 Collector\'s Passport') + '</div>'
        : (showUvHint
          ? '<div class="passport-secret-status">' + escapeHtml(isZh ? '未發現 · 瀏覽或分享任何香港故事即可解鎖' : 'Undiscovered · Open or share any Hong Kong story to unlock') + '</div>'
          : '');
      var uvPreviewHtml = uvOpen
        ? '<img class="passport-secret-preview" src="assets/hk-uv-backdrop.jpg?v=51.38" alt="' + escapeHtml(uvTitle) + '">'
        : '<div class="passport-secret-emblem">UV</div>';
      secretSlot.className = 'passport-secret-slot ' + (uvOpen ? 'is-unlocked' : 'is-locked');
      secretSlot.innerHTML =
        uvPreviewHtml +
        '<div class="passport-secret-copy">' +
          '<div class="passport-secret-tag">' + escapeHtml(uvBadge) + '</div>' +
          '<div class="passport-secret-title">' + escapeHtml(uvDisplayTitle) + '</div>' +
          uvClueHtml +
          uvStatusHtml +
        '</div>';
    }
  }

  function openPassportBookModal() {
    renderPassportBookModal();
    trackEvt('achk_passport_book_open', { unlocked_count: loadUnlockedSpecials().length, has_uv: isSecretUvUnlocked() });
    var modal = document.getElementById('passportBookModal');
    if (modal) modal.classList.remove('is-hidden');
  }

  function closePassportBookModal() {
    var modal = document.getElementById('passportBookModal');
    if (modal) modal.classList.add('is-hidden');
  }

  function renderPostSubmitCard(dot) {
    var img = document.getElementById('postSubmitPreviewImg');
    var fmt = state.postCardFormat || '9:16';
    document.getElementById('postFmtStoryBtn').classList.toggle('is-active', fmt === '9:16');
    document.getElementById('postFmtFeedBtn').classList.toggle('is-active', fmt === '4:5');
    var lay = state.postCardLayout || 'boarding';
    var vnt = state.postCardVariant || getDefaultVariant(lay, dot);
    var th = state.postCardTheme || 'paper';
    document.querySelectorAll('#postLayoutRow [data-card-layout]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-card-layout') === lay);
    });
    document.querySelectorAll('#postThemeRow [data-card-theme]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-card-theme') === th);
    });
    renderVariantButtons('post', dot);
    renderHkEasterBar('post', dot);
    state.postCardBlob = null;
    state.postCardCanvas = null;
    var pSeq = (state.postRenderSeq = (state.postRenderSeq || 0) + 1);
    if (img) {
      if (img.getAttribute('src')) {
        img.classList.add('is-preview-updating');
      } else {
        var pSvg = fmt === '4:5'
          ? 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"/>'
          : 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"/>';
        img.classList.add('is-preview-loading');
        img.src = pSvg;
      }
    }
    cardMod.renderCardCanvas(dot, state.lang, fmt, { layout: lay, variant: state.postCardVariant || vnt, color: th, hkEdition: state.postHkEdition || 'movebeyond' }, function (rendered) {
      if (pSeq !== state.postRenderSeq) return;
      state.postCardCanvas = rendered;
      if (cardMod.canvasToPngBlob) {
        cardMod.canvasToPngBlob(rendered, function (blob) {
          if (pSeq !== state.postRenderSeq) return;
          state.postCardBlob = blob;
          if (img) {
            if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
              var nextUrl = URL.createObjectURL(blob);
              if (state.postPreviewUrl) {
                try { URL.revokeObjectURL(state.postPreviewUrl); } catch (e) {}
              }
              state.postPreviewUrl = nextUrl;
              img.src = nextUrl;
            } else {
              img.src = rendered.toDataURL('image/png');
            }
            img.classList.remove('is-preview-loading');
            img.classList.remove('is-preview-updating');
          }
        });
      } else if (img) {
        img.src = rendered.toDataURL('image/png');
        img.classList.remove('is-preview-loading');
        img.classList.remove('is-preview-updating');
      }
    });
  }

  function getStoryPrefKey(dot) {
    if (!dot) return '';
    if (dot.submissionId) return String(dot.submissionId).trim();
    return String(dot.destinationCode || dot.destination || '').trim().toUpperCase() + '|' + String(dot.year || '').trim();
  }

  function getDefaultCardPrefsForDot(dot) {
    var lay = getPreferredReaderLayout(dot);
    return {
      layout: lay,
      variant: getDefaultVariant(lay, dot),
      format: '9:16',
      color: 'paper',
      hkEdition: 'special'
    };
  }

  function getCardPrefsForDot(dot) {
    var def = getDefaultCardPrefsForDot(dot);
    var key = getStoryPrefKey(dot);
    var saved = key && state.cardPrefsByStory && state.cardPrefsByStory[key];
    if (!saved) return def;
    var lay = saved.layout || def.layout;
    var avail = getAvailableVariantsForDot(lay, dot);
    var vnt = (saved.variant && avail.indexOf(saved.variant) !== -1) ? saved.variant : getDefaultVariant(lay, dot);
    return {
      layout: lay,
      variant: vnt,
      format: saved.format || def.format,
      color: saved.color || def.color,
      hkEdition: saved.hkEdition || def.hkEdition
    };
  }

  function saveCardPrefsForDot(dot, patch) {
    var key = getStoryPrefKey(dot);
    if (!key) return;
    if (!state.cardPrefsByStory) state.cardPrefsByStory = {};
    var cur = getCardPrefsForDot(dot);
    var next = {
      layout: (patch && patch.layout) || cur.layout,
      variant: (patch && patch.variant) || cur.variant,
      format: (patch && patch.format) || cur.format,
      color: (patch && patch.color) || cur.color,
      hkEdition: (patch && patch.hkEdition) || cur.hkEdition
    };
    state.cardPrefsByStory[key] = next;
  }

  function openShareModal(dot) {
    state.modalDot = dot;
    recordSpecialEditionsForDot(dot);
    var prefs = getCardPrefsForDot(dot);
    state.modalCardLayout = prefs.layout;
    state.modalCardVariant = prefs.variant;
    state.modalCardFormat = prefs.format;
    state.modalCardTheme = prefs.color;
    state.modalHkEdition = prefs.hkEdition;
    if (!state.modalVariantsByLayout) state.modalVariantsByLayout = {};
    delete state.modalVariantsByLayout.passport;
    state.modalVariantsByLayout[prefs.layout] = prefs.variant;
    document.getElementById('shareModalStatus').textContent = '';
    document.getElementById('shareModal').classList.remove('is-hidden');
    renderShareModalPreview(dot);
  }

  function renderShareModalPreview(dot) {
    var img = document.getElementById('shareModalPreview');
    var mfmt = state.modalCardFormat || '9:16';
    var mlay = state.modalCardLayout || 'boarding';
    var mvnt = state.modalCardVariant || getDefaultVariant(mlay, dot);
    var mth = state.modalCardTheme || 'paper';
    var mStoryBtn = document.getElementById('modalFmtStoryBtn');
    var mFeedBtn = document.getElementById('modalFmtFeedBtn');
    if (mStoryBtn) {
      mStoryBtn.classList.toggle('is-active', mfmt === '9:16');
      mStoryBtn.setAttribute('aria-pressed', mfmt === '9:16' ? 'true' : 'false');
    }
    if (mFeedBtn) {
      mFeedBtn.classList.toggle('is-active', mfmt === '4:5');
      mFeedBtn.setAttribute('aria-pressed', mfmt === '4:5' ? 'true' : 'false');
    }
    document.querySelectorAll('#modalLayoutRow [data-modal-layout]').forEach(function (b) {
      var isAct = b.getAttribute('data-modal-layout') === mlay;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    document.querySelectorAll('#modalThemeRow [data-modal-theme]').forEach(function (b) {
      var isAct = b.getAttribute('data-modal-theme') === mth;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    renderVariantButtons('modal', dot);
    renderHkEasterBar('modal', dot);
    state.modalCardBlob = null;
    state.modalCardCanvas = null;
    var mDotId = getStoryPrefKey(dot);
    var mSameStory = mDotId && state.lastModalDotId === mDotId;
    state.lastModalDotId = mDotId;
    if (img) {
      if (mSameStory && img.getAttribute('src')) {
        img.classList.add('is-preview-updating');
      } else {
        var mSvg = mfmt === '4:5'
          ? 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"/>'
          : 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"/>';
        img.classList.add('is-preview-loading');
        img.src = mSvg;
      }
    }
    var mSeq = (state.modalRenderSeq = (state.modalRenderSeq || 0) + 1);
    cardMod.renderCardCanvas(dot, state.lang, mfmt, { layout: mlay, variant: state.modalCardVariant || mvnt, color: mth, hkEdition: state.modalHkEdition || 'movebeyond' }, function (canvas) {
      if (mSeq !== state.modalRenderSeq) return;
      if (img) {
        img.src = canvas.toDataURL('image/png');
        img.classList.remove('is-preview-loading');
        img.classList.remove('is-preview-updating');
      }
      state.modalCardCanvas = canvas;
      if (cardMod.canvasToPngBlob) {
        cardMod.canvasToPngBlob(canvas, function (blob) { state.modalCardBlob = blob; });
      }
    });
  }


  /* Fullscreen Story Reader */
  var readerState = { list: [], index: -1, dot: null, format: '9:16', layout: 'boarding', variant: '', color: 'paper', hkEdition: 'special', canvas: null, blob: null, previewUrl: '', renderSeq: 0 };

  function getPreferredReaderLayout(dot) {
    if (!dot || !cardMod) return 'boarding';
    var hasStampSpecial = Boolean(
      (cardMod.isJapanDestination && cardMod.isJapanDestination(dot)) ||
      (cardMod.isSchengenDestination && cardMod.isSchengenDestination(dot)) ||
      (cardMod.isSchengenOrigin && cardMod.isSchengenOrigin(dot)) ||
      (cardMod.isMaldivesDestination && cardMod.isMaldivesDestination(dot)) ||
      (cardMod.isAdelaideDestination && cardMod.isAdelaideDestination(dot)) ||
      (cardMod.isUkDestination && cardMod.isUkDestination(dot)) ||
      (cardMod.isUsDestination && cardMod.isUsDestination(dot)) ||
      (cardMod.isAuDestination && cardMod.isAuDestination(dot)) ||
      (cardMod.isSgDestination && cardMod.isSgDestination(dot))
    );
    return hasStampSpecial ? 'passport' : 'boarding';
  }

  var SPECIAL_STAMP_EDITION_MAP = {
    japan: 'sticker',
    schengen: 'schengen',
    schengen_exit: 'schengen_exit',
    maldives: 'maldives',
    adelaide: 'adelaide',
    uk: 'uk',
    us: 'us',
    au: 'au'
  };

  function getMatchingSpecialEditions(dot) {
    if (!dot || !cardMod) return [];
    return SPECIAL_EDITIONS.filter(function (ed) {
      return dotMatchesSpecialEdition(dot, ed.id);
    });
  }

  function renderReaderCardDock(dot) {
    var img = document.getElementById('readerCardPreview');
    if (!img || !dot || !cardMod) return;
    var lay = readerState.layout || 'boarding';
    var vnt = readerState.variant || getDefaultVariant(lay, dot);
    readerState.variant = vnt;

    var matchedSpecials = getMatchingSpecialEditions(dot);
    var hasPassportSpecial = matchedSpecials.some(function (ed) { return Boolean(SPECIAL_STAMP_EDITION_MAP[ed.id]); }) || Boolean(cardMod.isHongKongDestination && cardMod.isHongKongDestination(dot));
    var hasSkylineSpecial = matchedSpecials.some(function (ed) { return !SPECIAL_STAMP_EDITION_MAP[ed.id]; });

    document.querySelectorAll('#readerLayoutRow [data-reader-layout]').forEach(function (b) {
      var bLay = b.getAttribute('data-reader-layout');
      var isAct = bLay === lay;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      b.classList.remove('has-special');
    });

    /* Special edition toggle bar (HK Heritage / Dokdo) */
    var hkBar = document.getElementById('readerHkEasterBar');
    if (hkBar) {
      var hideForUv = (lay === 'passport' && vnt === 'hk_uv');
      var edition = (!hideForUv && cardMod.getHkHeritageEdition && dot) ? cardMod.getHkHeritageEdition(dot) : '';
      if (!edition && !hideForUv && cardMod.isDokdoDestination && cardMod.isDokdoDestination(dot)) edition = 'dokdo';
      if (!edition) {
        hkBar.classList.add('is-hidden');
        hkBar.innerHTML = '';
      } else {
        var specialLabel = edition === 'kaitak'
          ? (t('hkKaiTakLabel') || (state.lang === 'zh-Hant' ? '啟德' : 'Kai Tak'))
          : (edition === 'goodbye'
            ? (t('hkGoodbyeLabel') || (state.lang === 'zh-Hant' ? '再見' : 'Goodbye'))
            : (edition === 'dokdo'
              ? (t('dokdoSpecialLabel') || (state.lang === 'zh-Hant' ? '獨島' : 'Dokdo'))
              : (t('hkMoveBeyondLabel') || (state.lang === 'zh-Hant' ? '志在飛躍' : 'Move Beyond'))));
        var normLabel = edition === 'dokdo'
          ? (t('dokdoSkylineLabel') || (state.lang === 'zh-Hant' ? '城市剪影' : 'City skyline'))
          : (t('hkNormalLabel') || (state.lang === 'zh-Hant' ? '標準版' : 'Normal'));
        var isSp = (readerState.hkEdition || 'special') !== 'normal';
        hkBar.innerHTML =
          '<button type="button" class="hk-easter-btn' + (isSp ? ' is-active' : '') + '" data-reader-hk-edition="special">' + escapeHtml(specialLabel) + '</button>' +
          '<button type="button" class="hk-easter-btn' + (!isSp ? ' is-active' : '') + '" data-reader-hk-edition="normal">' + escapeHtml(normLabel) + '</button>';
        hkBar.classList.remove('is-hidden');
      }
    }

    /* Compact variant row (especially useful for Passport exclusive stamps) */
    var vRow = document.getElementById('readerVariantRow');
    if (vRow) {
      var list = getAvailableVariantsForDot(lay, dot);
      if (list.length && list.indexOf(vnt) === -1) {
        vnt = list[0];
        readerState.variant = vnt;
      }
      var vGroup = document.getElementById('readerVariantGroup');
      if (list.length <= 1) {
        vRow.classList.add('is-hidden');
        if (vGroup) vGroup.classList.add('is-hidden');
        vRow.innerHTML = '';
      } else {
        var rLabelMap = (VARIANT_LABELS && VARIANT_LABELS[lay]) || {};
        var rIsZh = state.lang === 'zh-Hant';
        var exclTagMap = {
          sticker: t('japanExclusiveTag') || (rIsZh ? '日本限定' : 'JAPAN EXCLUSIVE'),
          schengen: t('schengenExclusiveTag') || (rIsZh ? '神根限定' : 'SCHENGEN EXCLUSIVE'),
          schengen_exit: t('schengenExclusiveTag') || (rIsZh ? '神根限定' : 'SCHENGEN EXCLUSIVE'),
          maldives: t('maldivesExclusiveTag') || (rIsZh ? '馬爾代夫限定' : 'MALDIVES EXCLUSIVE'),
          adelaide: t('adelaideExclusiveTag') || (rIsZh ? '阿德萊德限定' : 'ADL EXCLUSIVE'),
          uk: t('ukExclusiveTag') || (rIsZh ? '英國限定' : 'UK EXCLUSIVE'),
          us: t('usExclusiveTag') || (rIsZh ? '美國限定' : 'US EXCLUSIVE'),
          au: t('auExclusiveTag') || (rIsZh ? '澳洲限定' : 'AU EXCLUSIVE'),
          sg: t('sgExclusiveTag') || (rIsZh ? '新加坡限定' : 'SIN EXCLUSIVE'),
          hk_uv: t('hkUvExclusiveTag') || (rIsZh ? '香港限定' : 'HK EXCLUSIVE')
        };
        vRow.innerHTML = list.map(function (v) {
          var key = rLabelMap[v];
          var lbl = (key && t(key)) || v;
          var exclTag = lay === 'passport' ? exclTagMap[v] : '';
          var badgeHtml = exclTag ? (' <span class="variant-excl-badge">' + escapeHtml(exclTag) + '</span>') : '';
          return '<button type="button" class="reader-variant-btn' + (vnt === v ? ' is-active' : '') + (exclTag ? ' is-special-variant' : '') + '" data-reader-variant="' + escapeHtml(v) + '" aria-pressed="' + (vnt === v ? 'true' : 'false') + '">' + escapeHtml(lbl) + badgeHtml + '</button>';
        }).join('');
        vRow.classList.remove('is-hidden');
        if (vGroup) vGroup.classList.remove('is-hidden');
      }
    }

    readerState.canvas = null;
    readerState.blob = null;
    var seq = ++readerState.renderSeq;
    var rFmt = readerState.format || '9:16';
    var rDotId = getStoryPrefKey(dot);
    var rSameStory = rDotId && readerState.lastRenderedDotId === rDotId;
    readerState.lastRenderedDotId = rDotId;
    img.setAttribute('data-fmt', rFmt);
    if (rSameStory && img.getAttribute('src')) {
      img.classList.add('is-preview-updating');
    } else {
      var rSvg = rFmt === '4:5'
        ? 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"/>'
        : 'data:image/svg+xml;charset=utf-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"/>';
      img.classList.add('is-preview-loading');
      img.src = rSvg;
    }
    var rColor = readerState.color || 'paper';
    document.querySelectorAll('#readerFormatRow [data-reader-format]').forEach(function (b) {
      var isAct = b.getAttribute('data-reader-format') === rFmt;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    var rThemeNames = {
      paper: t('themePaper') || 'Cream',
      dusk: t('themeDusk') || 'Azure Blue',
      golden: t('themeGolden') || 'Kraft',
      obsidian: t('themeObsidian') || 'Charcoal'
    };
    document.querySelectorAll('#readerThemeRow [data-reader-theme]').forEach(function (b) {
      var tk = b.getAttribute('data-reader-theme');
      var isAct = tk === rColor;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      if (rThemeNames[tk]) {
        b.setAttribute('title', rThemeNames[tk]);
        b.setAttribute('aria-label', rThemeNames[tk]);
      }
    });
    var rThemeNameEl = document.getElementById('readerThemeName');
    if (rThemeNameEl) {
      rThemeNameEl.textContent = rThemeNames[rColor] || rThemeNames.paper;
    }
    cardMod.renderCardCanvas(dot, state.lang, rFmt, {
      layout: lay,
      variant: vnt,
      color: rColor,
      hkEdition: readerState.hkEdition || 'special'
    }, function (canvas) {
      if (seq !== readerState.renderSeq) return;
      readerState.canvas = canvas;
      if (cardMod.canvasToPngBlob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        cardMod.canvasToPngBlob(canvas, function (blob) {
          if (seq !== readerState.renderSeq) return;
          readerState.blob = blob;
          if (blob) {
            var nextUrl = URL.createObjectURL(blob);
            if (readerState.previewUrl) {
              try { URL.revokeObjectURL(readerState.previewUrl); } catch (e) {}
            }
            readerState.previewUrl = nextUrl;
            img.src = nextUrl;
            img.classList.remove('is-preview-loading');
            img.classList.remove('is-preview-updating');
          } else {
            img.src = canvas.toDataURL('image/png');
            img.classList.remove('is-preview-loading');
            img.classList.remove('is-preview-updating');
          }
        });
      } else {
        img.src = canvas.toDataURL('image/png');
        img.classList.remove('is-preview-loading');
        img.classList.remove('is-preview-updating');
      }
    });
  }

  function renderStoryReader() {
    var modal = document.getElementById('storyReaderModal');
    var dot = readerState.dot;
    if (!modal || !dot) return;
    var cityObj = citiesMod.findCity(dot.destinationCode || dot.destination);
    var dest = cityObj
      ? (state.lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
      : String(dot.destination || '').split(',')[0].trim();
    var code = (cityObj && cityObj.code) || (dot.destinationCode ? String(dot.destinationCode).toUpperCase() : '');
    var reason = i18n.getReasonLabel(dot.reason, state.lang);

    document.getElementById('readerDestTitle').textContent = dest;
    document.getElementById('readerReasonPill').textContent = reason;
    document.getElementById('readerFeaturedBadge').classList.toggle('is-hidden', !dot.featured);
    document.getElementById('readerStamp').textContent = (code ? code + ' · ' : '') + (dot.year || '');
    var stubCodeEl = document.getElementById('readerStubCode');
    var stubYearEl = document.getElementById('readerStubYear');
    var stubRouteEl = document.getElementById('readerStubRoute');
    var stubSerialEl = document.getElementById('readerStubSerial');
    if (stubCodeEl) stubCodeEl.textContent = code || (dest || '').slice(0, 3).toUpperCase();
    if (stubYearEl) stubYearEl.textContent = String(dot.year || '');
    if (stubRouteEl) {
      var origRaw = String(dot.originCode || dot.origin || '').trim();
      var origObj = origRaw && citiesMod.findCity ? citiesMod.findCity(origRaw) : null;
      var origCode = (origObj && origObj.code) || (dot.originCode ? String(dot.originCode).toUpperCase() : '');
      if (origCode && code && origCode !== code) {
        stubRouteEl.textContent = origCode + ' → ' + code;
        stubRouteEl.classList.remove('is-hidden');
      } else {
        stubRouteEl.textContent = '';
        stubRouteEl.classList.add('is-hidden');
      }
    }
    if (stubSerialEl) {
      stubSerialEl.textContent = 'ACHK · 10 · ' + String(dot.year || '2026');
    }
    document.getElementById('readerStoryText').textContent = dot.whatHappened || '';

    var feelBox = document.getElementById('readerFeelingBox');
    var feelTxt = document.getElementById('readerFeelingText');
    if (dot.howItFeelsNow) {
      feelBox.classList.remove('is-hidden');
      feelTxt.textContent = dot.howItFeelsNow;
    } else {
      feelBox.classList.add('is-hidden');
      feelTxt.textContent = '';
    }

    var pairedWrap = document.getElementById('readerPairedWrap');
    pairedWrap.innerHTML = '';
    var companion = findCompanionDot(dot);
    if (companion) {
      var cObj = citiesMod.findCity(companion.destinationCode || companion.destination);
      var compDest = cObj
        ? (state.lang === 'zh-Hant' ? cObj.zhCity : cObj.city)
        : String(companion.destination || '').split(',')[0].trim();
      var compSnippet = (cardMod && cardMod.truncateStory)
        ? cardMod.truncateStory(companion.whatHappened || '', 120)
        : String(companion.whatHappened || '').slice(0, 120);
      var isSameTrip = companion.year === dot.year &&
        (companion.destinationCode || companion.destination) === (dot.destinationCode || dot.destination);
      var badgeText = isSameTrip ? t('pairedBadge') : t('quotedBadge');
      var jumpText = isSameTrip ? t('pairedJumpLink') : t('quotedJumpLink');
      var compMeta = compDest + (companion.year ? ' · ' + companion.year : '') + (companion.displayName ? ' · ' + companion.displayName : '');
      pairedWrap.innerHTML =
        '<div class="dot-quoted-card">' +
          '<div class="dot-quoted-head">' +
            '<span class="dot-paired-label">' + escapeHtml(badgeText) + '</span>' +
            '<span class="dot-quoted-meta">' + escapeHtml(compMeta) + '</span>' +
          '</div>' +
          (compSnippet ? '<p class="dot-quoted-excerpt">“' + escapeHtml(compSnippet) + '”</p>' : '') +
          '<button type="button" class="btn-link reader-paired-jump" data-jump-id="' + escapeHtml(companion.submissionId) + '">' + escapeHtml(jumpText) + '</button>' +
        '</div>';
      var jumpBtn = pairedWrap.querySelector('.reader-paired-jump');
      if (jumpBtn) {
        jumpBtn.addEventListener('click', function () {
          openStoryReader(companion.submissionId);
        });
      }
    }

    var authorEl = document.getElementById('readerAuthor');
    authorEl.textContent = dot.displayName
      ? dot.displayName
      : (state.lang === 'zh-Hant' ? '匿名旅客' : 'Anonymous');
    authorEl.classList.toggle('is-anon', !dot.displayName);

    var total = readerState.list.length || 1;
    var idx = readerState.index >= 0 ? readerState.index : 0;
    document.getElementById('readerCounter').textContent = (idx + 1) + ' / ' + total;
    document.getElementById('readerPrevBtn').disabled = total <= 1;
    document.getElementById('readerNextBtn').disabled = total <= 1;
    document.getElementById('readerInlineStatus').textContent = '';
    var dockStatusEl = document.getElementById('readerDockStatus');
    if (dockStatusEl) dockStatusEl.textContent = '';
    var rPrefs = getCardPrefsForDot(dot);
    readerState.layout = rPrefs.layout;
    readerState.variant = rPrefs.variant;
    readerState.format = rPrefs.format;
    readerState.color = rPrefs.color;
    readerState.hkEdition = rPrefs.hkEdition;
    renderReaderCardDock(dot);
  }

  function openStoryReader(dotId, statusMsg) {
    var target = String(dotId || '').trim();
    var list = state.dots && state.dots.length ? state.dots : [];
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].submissionId || '').trim() === target) { idx = i; break; }
    }
    if (idx === -1) return;
    state.lastReaderScrollY = global.scrollY || global.pageYOffset || 0;
    state.lastReaderDotId = target;
    readerState.list = list;
    readerState.index = idx;
    readerState.dot = list[idx];
    trackEvt('achk_story_open', { destination_code: readerState.dot.destinationCode || '', is_featured: Boolean(readerState.dot.featured), year: readerState.dot.year || '' });
    try { recordSpecialEditionsForDot(readerState.dot); } catch (e) {}
    try { renderStoryReader(); } catch (e) {}
    var statusEl = document.getElementById('readerInlineStatus');
    if (statusEl) statusEl.textContent = statusMsg || '';
    var modal = document.getElementById('storyReaderModal');
    if (modal) {
      modal.classList.remove('is-hidden');
      document.body.classList.add('is-reader-open');
    }
  }

  function buildStoryShareMeta(dot) {
    if (!dot) return { title: 'Some Paper Still Travels', text: '', url: getShareBaseUrl() };
    var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
    var dest = cityObj ? (state.lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city) : String(dot.destination || '').split(',')[0].trim();
    var title = (state.lang === 'zh-Hant' ? '紙上重逢' : 'Some Paper Still Travels') + ' | ' + dest + (dot.year ? ' (' + dot.year + ')' : '');
    var url = getShareBaseUrl() + (dot.submissionId ? ('#dot-' + dot.submissionId) : '');
    return {
      title: title,
      text: String(dot.whatHappened || '').slice(0, 140),
      url: url
    };
  }

  function shareReaderCardDirectly() {
    if (!readerState.dot || !cardMod) return;
    var fmt = readerState.format || '9:16';
    var lay = readerState.layout || 'boarding';
    var fmtSlug = (fmt === '9:16') ? '9x16' : '4x5';
    var name = 'achk-' + lay + '-' + (readerState.dot.destinationCode || 'story').toLowerCase() + '-' + (readerState.dot.year || '2026') + '-' + fmtSlug + '.png';
    var btn = document.getElementById('readerDockShareBtn');
    var prevTxt = btn ? btn.textContent : '';
    var inlineStatus = document.getElementById('readerInlineStatus');
    var dockStatus = document.getElementById('readerDockStatus');
    var shareMeta = buildStoryShareMeta(readerState.dot);
    var restored = false;
    var restoreBtn = function (outcome) {
      if (!restored) {
        restored = true;
        if (btn) {
          btn.classList.remove('is-busy');
          btn.textContent = prevTxt;
        }
      }
      if (outcome === 'retry' && dockStatus) {
        dockStatus.textContent = state.lang === 'zh-Hant'
          ? '旅行卡已準備好，請再按一次分享。'
          : 'Card ready. Tap Share again.';
      }
    };
    var onFallback = function () {
      restoreBtn('downloaded');
      var fallbackMsg = t('shareStoryFallback');
      if (dockStatus) dockStatus.textContent = fallbackMsg;
      if (inlineStatus) inlineStatus.textContent = '';
      try {
        if (shareMeta.url && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareMeta.url).catch(function () {});
        }
      } catch (e) {}
    };
    if ((readerState.blob || readerState.canvas) && cardMod.shareBlobOrFallback) {
      cardMod.shareBlobOrFallback(readerState.blob, name, readerState.canvas, onFallback, shareMeta, restoreBtn);
      return;
    }
    if (btn) {
      btn.classList.add('is-busy');
      btn.textContent = state.lang === 'zh-Hant' ? '準備中…' : 'Preparing…';
    }
    setTimeout(function () { restoreBtn(); }, 1600);
    if (cardMod.shareToStoryOrFallback) {
      cardMod.shareToStoryOrFallback(readerState.dot, state.lang, {
        layout: lay,
        variant: readerState.variant || getDefaultVariant(lay, readerState.dot),
        color: readerState.color || 'paper',
        hkEdition: readerState.hkEdition || 'special'
      }, fmt, onFallback, shareMeta, restoreBtn);
      return;
    }
    restoreBtn();
  }

  function closeStoryReader(skipRestoreScroll) {
    var modal = document.getElementById('storyReaderModal');
    if (modal) modal.classList.add('is-hidden');
    document.body.classList.remove('is-reader-open');
    if (!skipRestoreScroll && typeof state.lastReaderScrollY === 'number') {
      global.scrollTo({ top: state.lastReaderScrollY, behavior: 'auto' });
    }
  }

  function stepStoryReader(delta) {
    if (!readerState.list.length) return;
    var n = readerState.list.length;
    readerState.index = (readerState.index + delta + n) % n;
    readerState.dot = readerState.list[readerState.index];
    try { recordSpecialEditionsForDot(readerState.dot); } catch (e) {}
    try { renderStoryReader(); } catch (e) {}
  }

  function initStoryReader() {
    var modal = document.getElementById('storyReaderModal');
    if (!modal) return;
    var closeBtn = document.getElementById('readerCloseBtn');
    var prevBtn = document.getElementById('readerPrevBtn');
    var nextBtn = document.getElementById('readerNextBtn');
    var shareBtn = document.getElementById('readerShareBtn');
    var quoteBtn = document.getElementById('readerQuoteBtn');
    var inviteBtn = document.getElementById('readerInviteBtn');

    if (closeBtn) closeBtn.addEventListener('click', closeStoryReader);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeStoryReader();
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { stepStoryReader(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepStoryReader(1); });

    if (shareBtn) {
      shareBtn.addEventListener('click', shareReaderCardDirectly);
    }
    if (quoteBtn) {
      quoteBtn.addEventListener('click', function () {
        if (!readerState.dot) return;
        var targetDot = readerState.dot;
        closeStoryReader(true);
        openQuoteForDot(targetDot);
      });
    }
    if (inviteBtn) {
      inviteBtn.addEventListener('click', function () {
        if (!readerState.dot) return;
        inviteFriendForDot(readerState.dot, document.getElementById('readerInlineStatus'));
      });
    }

    document.addEventListener('keydown', function (e) {
      if (modal.classList.contains('is-hidden')) return;
      if (e.key === 'Escape') closeStoryReader();
      else if (e.key === 'ArrowLeft') stepStoryReader(-1);
      else if (e.key === 'ArrowRight') stepStoryReader(1);
    });

    /* Delegate clicks on story cards & expand icon */
    document.addEventListener('click', function (e) {
      var target = e.target && e.target.closest ? e.target : (e.target && e.target.parentElement);
      if (!target || !target.closest) return;
      var expandBtn = target.closest('.dot-expand-cue, .dot-fullscreen-btn');
      if (expandBtn) {
        e.preventDefault();
        e.stopPropagation();
        var expId = expandBtn.getAttribute('data-expand-id') || expandBtn.getAttribute('data-read-id');
        if (!expId) {
          var parentCard = expandBtn.closest('.dot-entry');
          if (parentCard) expId = parentCard.getAttribute('data-dot-id');
        }
        if (expId) openStoryReader(expId);
        return;
      }
      var card = target.closest('.dot-entry');
      if (card && !target.closest('button, a, input, select, textarea')) {
        var dotId = card.getAttribute('data-dot-id');
        if (dotId) openStoryReader(dotId);
      }
    });
  }

  function closeShareModal() {
    state.modalDot = null;
    document.getElementById('shareModal').classList.add('is-hidden');
  }

  function findDotById(id) {
    var target = String(id || '').trim();
    for (var i = 0; i < state.dots.length; i++) {
      if (String(state.dots[i].submissionId || '').trim() === target) return state.dots[i];
    }
    return null;
  }

  function copyTextToClipboard(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        if (onDone) onDone();
      }).catch(function () {
        fallbackCopy(text, onDone);
      });
      return;
    }
    fallbackCopy(text, onDone);
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    if (onDone) onDone();
  }

  function getShareBaseUrl() {
    if (cfg.SITE_DISPLAY_DOMAIN && String(cfg.SITE_DISPLAY_DOMAIN).trim()) {
      var host = String(cfg.SITE_DISPLAY_DOMAIN).trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
      return 'https://' + host + '/';
    }
    if (cfg.BASE_URL && String(cfg.BASE_URL).trim()) {
      return String(cfg.BASE_URL).trim().replace(/\/+$/, '') + '/';
    }
    var origin = (global.location && global.location.origin && global.location.origin !== 'null')
      ? global.location.origin
      : '';
    var path = (global.location && global.location.pathname) ? global.location.pathname : '/';
    return origin + path;
  }

  function inviteFriendForDot(dot, statusEl) {
    if (!dot) return;
    var cityObj = citiesMod.findCity(dot.destinationCode || dot.destination);
    var cityName = cityObj
      ? (state.lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
      : String(dot.destination || '').split(',')[0].trim();
    var shareUrl = getShareBaseUrl() + '?with=' + encodeURIComponent(dot.submissionId) + '#add-dot-section';
    var copyText = t('inviteFriendText')(cityName, dot.year, shareUrl);

    if (navigator.share) {
      navigator.share({
        title: t('pageTitle'),
        text: t('inviteFriendShareText')(cityName, dot.year),
        url: shareUrl
      }).then(function () {
        if (statusEl) statusEl.textContent = t('inviteFriendShared');
      }).catch(function () {
        copyTextToClipboard(copyText, function () {
          if (statusEl) statusEl.textContent = t('shareLinkCopied');
        });
      });
      return;
    }

    copyTextToClipboard(copyText, function () {
      if (statusEl) statusEl.textContent = t('shareLinkCopied');
    });
  }

  function resetFormForAnotherStory() {
    var form = document.getElementById('dotForm');
    form.reset();
    state.isSubmitting = false;
    state.submittedDot = null;
    state.selectedDestination = null;
    state.selectedOrigin = null;
    state.isOtherDestination = false;
    state.capsuleEmailRevealed = false;
    var bcbpBox = document.getElementById('bcbpBox');
    if (bcbpBox) bcbpBox.open = false;
    closeCityDropdown();
    closeOriginDropdown();
    state.emailTouched = false;
    clearCompanionMode();
    document.getElementById('otherCityBox').classList.add('is-hidden');
    document.getElementById('thankYouBox').classList.add('is-hidden');
    document.getElementById('postCardStatus').textContent = '';
    form.classList.remove('is-hidden');
    var reqLegReset = document.querySelector('#add-dot-section .required-legend');
    if (reqLegReset) reqLegReset.classList.remove('is-hidden');
    form.querySelectorAll('.is-invalid, .is-valid').forEach(function (el) {
      el.classList.remove('is-invalid', 'is-valid');
    });
    document.getElementById('submitBtn').textContent = t('submitBtn');
    clearFormError();
    syncCityClearBtn();
    syncOriginClearBtn();
    syncCapsuleEmailVisibility();
    syncSubmitAvailability();
    syncOtherReasonVisibility();
    updateCharCounters();
    var bcbpStatus = document.getElementById('bcbpStatus');
    if (bcbpStatus) { bcbpStatus.textContent = ''; bcbpStatus.classList.remove('is-ok'); }
    hideBcbpNamePrompt();
    stopBcbpCamera();
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* Data loading: show examples ONLY on localhost when WEB_APP_URL is empty */
  function fetchDotsFromBackend() {
    state.isLoadingDots = true;
    var mapStageEl = document.getElementById('mapStage');
    if (mapStageEl) {
      mapStageEl.classList.add('is-loading');
      mapStageEl.setAttribute('data-loading-text', t('archiveLoading') || (state.lang === 'zh-Hant' ? '正在載入故事…' : 'Loading stories…'));
    }
    renderStoriesCounter();
    renderLatestList();
    if (!cfg.WEB_APP_URL) {
      state.dots = isLocalhostPreview() ? (global.ACHK_SEED_EXAMPLES || []).slice() : [];
      state.isLoadingDots = false;
      renderMapAndLists();
      return;
    }

    var url = cfg.WEB_APP_URL + (cfg.WEB_APP_URL.indexOf('?') === -1 ? '?action=list' : '&action=list');
    fetch(url, { method: 'GET', redirect: 'follow' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && data.ok && Array.isArray(data.dots)) {
          state.dots = data.dots.map(function (d, rowIdx) {
            return {
              submissionId: String(d.submissionId || '').trim() || ('story-row-' + rowIdx),
              year: String(d.year || ''),
              reason: d.reason || '',
              reasonDetail: d.reasonDetail || '',
              whatHappened: d.whatHappened || '',
              howItFeelsNow: d.howItFeelsNow || '',
              destination: citiesMod.normalizeDestinationText(d.destination || ''),
              destinationCode: d.destinationCode || '',
              origin: d.origin || '',
              lat: d.lat === '' || d.lat === null || typeof d.lat === 'undefined' ? '' : parseFloat(d.lat),
              lon: d.lon === '' || d.lon === null || typeof d.lon === 'undefined' ? '' : parseFloat(d.lon),
              displayName: d.displayName || '',
              featured: Boolean(d.featured),
              pairedWithId: d.pairedWithId || '',
              timestamp: d.timestamp || ''
            };
          });
          state.isLoadingDots = false;
          renderMapAndLists();
        } else {
          state.isLoadingDots = false;
          renderMapAndLists();
        }
      })
      .catch(function () {
        state.isLoadingDots = false;
        renderMapAndLists();
      });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (state.isSubmitting) return;
    clearFormError();

    var formEl = document.getElementById('dotForm');
    formEl.querySelectorAll('.is-invalid').forEach(function (el) {
      el.classList.remove('is-invalid');
    });

    var displayName = document.getElementById('displayName').value.trim();
    var cityInput = document.getElementById('citySearchInput');
    var otherCityInput = document.getElementById('otherCityInput');
    var yearInput = document.getElementById('travelYear');
    var reasonInput = document.getElementById('travelReason');
    var whatInput = document.getElementById('whatHappened');
    var feelsInput = document.getElementById('howItFeelsNow');
    var futureInput = document.getElementById('futureMessage');
    var emailInput = document.getElementById('userEmail');
    var capsuleCb = document.getElementById('consentCapsule');

    var yearVal = parseInt(yearInput.value, 10);
    var monthVal = document.getElementById('travelMonth').value;
    var reasonVal = reasonInput.value;
    var reasonDetailRaw = document.getElementById('travelReasonDetail').value.trim();
    var otherReasonInput = document.getElementById('otherReasonInput');
    var otherReasonVal = otherReasonInput ? otherReasonInput.value.trim() : '';
    var reasonDetail = reasonVal === 'Other'
      ? (reasonDetailRaw ? (otherReasonVal + ' · ' + reasonDetailRaw) : otherReasonVal)
      : reasonDetailRaw;
    var whatHappened = whatInput.value.trim();
    var howItFeelsNow = feelsInput.value.trim();
    var futureMessage = futureInput.value.trim();
    var emailVal = emailInput.value.trim();
    var consentPublish = document.getElementById('consentPublish').checked;
    var hasCapsuleMessage = cfg.TIME_CAPSULE_ENABLED && futureMessage.length > 0;
    var consentCapsule = hasCapsuleMessage ? capsuleCb.checked : false;
    var marketingCb = document.getElementById('consentMarketing');
    var consentMarketing = !!(marketingCb && marketingCb.checked);
    var originInput = document.getElementById('originCity');
    var originVal = originInput ? originInput.value.trim() : '';
    var needsEmail = hasCapsuleMessage || consentMarketing;
    var consentShowName = displayName.length > 0;
    var websiteHp = document.getElementById('websiteField').value;

    // Collect all validation errors in top-to-bottom form order
    var errors = [];
    var firstInvalidEl = null;
    function addError(msg, el) {
      errors.push(msg);
      if (el) {
        el.classList.add('is-invalid');
        if (!firstInvalidEl) firstInvalidEl = el;
      }
    }

    var destText = '';
    var destCode = '';
    var destLat = '';
    var destLon = '';

    if (state.isOtherDestination) {
      var otherName = otherCityInput.value.trim();
      if (!otherName) {
        addError(t('errDestination'), otherCityInput);
      } else {
        destText = citiesMod.normalizeDestinationText(otherName);
        if (containsBlockedContent(destText)) addError(t('errWhatHappenedBlocked'), otherCityInput);
      }
    } else if (state.selectedDestination) {
      destText = state.selectedDestination.city + ' (' + state.selectedDestination.code + ')';
      destCode = state.selectedDestination.code;
      destLat = state.selectedDestination.lat;
      destLon = state.selectedDestination.lon;
    } else {
      var typed = cityInput.value.trim();
      var matched = citiesMod.findCity(typed);
      if (matched) {
        destText = matched.city + ' (' + matched.code + ')';
        destCode = matched.code;
        destLat = matched.lat;
        destLon = matched.lon;
      } else {
        addError(t('errDestination'), cityInput);
      }
    }

    if (isNaN(yearVal) || yearVal < 1940 || yearVal > 2026) {
      addError(t('errYear'), yearInput);
    }
    if (!reasonVal) {
      addError(t('errReason'), reasonInput);
    } else if (reasonVal === 'Other' && !otherReasonVal) {
      addError(t('errOtherReason'), otherReasonInput);
    }
    if (!whatHappened || whatHappened.length > 280) {
      addError(t('errWhatHappened'), whatInput);
    } else if (containsBlockedContent(whatHappened)) {
      addError(t('errWhatHappenedBlocked'), whatInput);
    }
    if (!howItFeelsNow || howItFeelsNow.length > 140) {
      addError(t('errFeelsNow'), feelsInput);
    } else if (containsBlockedContent(howItFeelsNow)) {
      addError(t('errWhatHappenedBlocked'), feelsInput);
    }
    if (displayName && containsBlockedContent(displayName)) {
      addError(t('errWhatHappenedBlocked'), document.getElementById('displayName'));
    }
    if (reasonDetail && containsBlockedContent(reasonDetail)) {
      addError(t('errWhatHappenedBlocked'), document.getElementById('travelReasonDetail'));
    }
    if (needsEmail) {
      state.emailTouched = true;
      if (!validateEmailField(true)) {
        addError(t('errEmailRequired'), emailInput);
      }
    }
    if (hasCapsuleMessage && !consentCapsule) {
      addError(t('errCapsuleConsentRequired'), capsuleCb);
    }
    if (!consentPublish) {
      addError(t('errConsentPublish'), document.getElementById('consentPublish'));
    }

    if (errors.length) {
      showFormError(errors, firstInvalidEl);
      return;
    }


    state.isSubmitting = true;
    var submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = t('submittingBtn');

    var submissionId = generateUuid();
    var payload = {
      action: 'submit',
      submissionId: submissionId,
      website: websiteHp,
      displayName: displayName,
      email: needsEmail ? emailVal : '',
      dateOfTravel: String(yearVal),
      monthOfTravel: monthVal,
      reason: reasonVal,
      reasonDetail: reasonDetail,
      whatHappened: whatHappened,
      howItFeelsNow: howItFeelsNow,
      destination: destText,
      destinationLat: destLat,
      destinationLon: destLon,
      theme: reasonVal,
      messageToFutureSelf: consentCapsule ? futureMessage : '',
      consentToPublish: true,
      consentToEmailIn5Years: consentCapsule,
      consentToMarketing: consentMarketing,
      origin: originVal,
      consentToShowName: consentShowName,
      pairedWithId: state.pairedWithId || ''
    };

    var publicDot = {
      submissionId: submissionId,
      year: String(yearVal),
      reason: reasonVal,
      reasonDetail: reasonDetail,
      whatHappened: whatHappened,
      howItFeelsNow: howItFeelsNow,
      destination: destText,
      destinationCode: destCode,
      lat: destLat,
      lon: destLon,
      displayName: displayName,
      hasCapsule: consentCapsule,
      origin: originVal,
      featured: false,
      pairedWithId: state.pairedWithId || '',
      timestamp: new Date().toISOString()
    };

    function finishSuccess() {
      state.isSubmitting = false;
      state.submittedDot = publicDot;
      recordSpecialEditionsForDot(publicDot);
      var postPrefs = getCardPrefsForDot(publicDot);
      state.postCardLayout = postPrefs.layout;
      state.postCardVariant = postPrefs.variant;
      state.postCardFormat = postPrefs.format;
      state.postCardTheme = postPrefs.color;
      state.postHkEdition = postPrefs.hkEdition;
      if (!state.postVariantsByLayout) state.postVariantsByLayout = {};
      delete state.postVariantsByLayout.passport;
      state.postVariantsByLayout[postPrefs.layout] = postPrefs.variant;
      state.dots.unshift(publicDot);
      trackEvt('achk_story_submit', {
        destination_code: publicDot.destinationCode || '',
        has_origin: Boolean(publicDot.originCode || publicDot.origin),
        has_capsule: Boolean(cfg.TIME_CAPSULE_ENABLED && consentCapsule),
        has_marketing_optin: Boolean(consentMarketing),
        is_companion_reply: Boolean(publicDot.pairedWithId),
        year: publicDot.year || ''
      });
      try { recordStampSubmitted(); } catch (e) {}
      try { renderMapAndLists(); } catch (e) {}

      document.getElementById('dotForm').classList.add('is-hidden');
      var reqLeg = document.querySelector('#add-dot-section .required-legend');
      if (reqLeg) reqLeg.classList.add('is-hidden');
      var ty = document.getElementById('thankYouBox');
      ty.classList.remove('is-hidden');
      document.getElementById('thankYouMessage').textContent = (cfg.TIME_CAPSULE_ENABLED && consentCapsule)
        ? t('thankYouCapsule')
        : t('thankYouNoCapsule');
      try { renderPostSubmitCard(publicDot); } catch (e) {}
      ty.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function finishError(customMsg) {
      state.isSubmitting = false;
      submitBtn.textContent = t('submitBtn');
      syncSubmitAvailability();
      showFormError(customMsg || t('submitError'));
    }

    if (!cfg.WEB_APP_URL) {
      if (isLocalhostPreview()) {
        finishSuccess();
      } else {
        finishError(t('submitError'));
      }
      return;
    }

    fetch(cfg.WEB_APP_URL + '?', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (result) {
        if (result && result.ok) {
          finishSuccess();
        } else if (result && result.error && result.error.indexOf('too many') !== -1) {
          finishError(t('errRateLimit'));
        } else if (result && result.error && result.error.indexOf('blocked') !== -1) {
          finishError(t('errWhatHappenedBlocked'));
        } else {
          finishError(t('submitError'));
        }
      })
      .catch(function () {
        finishError(t('submitError'));
      });
  }

  function applyFallbackFormSwitch() {
    if (!cfg.FALLBACK_GOOGLE_FORM_URL) return;
    var heroBtn = document.getElementById('heroCtaBtn');
    var navAdd = document.getElementById('navAddLink');
    heroBtn.href = cfg.FALLBACK_GOOGLE_FORM_URL;
    heroBtn.target = '_blank';
    heroBtn.rel = 'noopener noreferrer';
    navAdd.href = cfg.FALLBACK_GOOGLE_FORM_URL;
    navAdd.target = '_blank';
    navAdd.rel = 'noopener noreferrer';
    document.getElementById('add-dot-section').classList.add('is-hidden');
  }

  function applyTimeCapsuleFlag() {
    if (cfg.TIME_CAPSULE_ENABLED) return;
    var introSec = document.getElementById('capsule-intro-section'); if (introSec) introSec.classList.add('is-hidden');
    document.getElementById('groupCapsuleHeading').classList.add('is-hidden');
    document.getElementById('capsuleFieldsWrap').classList.add('is-hidden');
    document.getElementById('consentCapsuleRow').classList.add('is-hidden');
    document.getElementById('privacyCapsulePara').classList.add('is-hidden');
  }

  function bindEvents() {
    document.getElementById('langEnBtn').addEventListener('click', function () {
      state.lang = 'en';
      saveLang('en');
      applyLanguage();
    });
    document.getElementById('langZhBtn').addEventListener('click', function () {
      state.lang = 'zh-Hant';
      saveLang('zh-Hant');
      applyLanguage();
    });

    // Top-level Explore vs Add a story view navigation (fresh form reset!)
    ['navAddLink', 'heroCtaBtn'].forEach(function (btnId) {
      var el = document.getElementById(btnId);
      if (!el) return;
      el.addEventListener('click', function (e) {
        if (cfg.FALLBACK_GOOGLE_FORM_URL) return;
        e.preventDefault();
        resetFormForAnotherStory();
        setPageView('submit', true);
      });
    });

    document.querySelectorAll('footer a[href="#add-dot-section"]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (cfg.FALLBACK_GOOGLE_FORM_URL) return;
        e.preventDefault();
        resetFormForAnotherStory();
        setPageView('submit', true);
      });
    });

    var backBtn = document.getElementById('backToExploreBtn');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        setPageView('explore', false);
        var mapSec = document.getElementById('map-section');
        if (mapSec) mapSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    var viewOnMapBtn = document.getElementById('viewOnMapBtn');
    if (viewOnMapBtn) {
      viewOnMapBtn.addEventListener('click', function () {
        var dot = state.submittedDot;
        var sid = dot && dot.submissionId;
        state.viewMode = 'map';
        applyViewMode(false);
        setPageView('explore', false);
        var mapSec = document.getElementById('map-section');
        if (mapSec) mapSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (dot) {
          var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
          var targetLat = cityObj ? cityObj.lat : parseFloat(dot.lat);
          var targetLon = cityObj ? cityObj.lon : parseFloat(dot.lon);
          var targetKey = cityObj ? cityObj.code : (!isNaN(targetLat) && !isNaN(targetLon) ? (targetLat.toFixed(2) + ',' + targetLon.toFixed(2)) : null);
          setTimeout(function () {
            if (mapCtrl && typeof mapCtrl.focusCity === 'function' && !isNaN(targetLat) && !isNaN(targetLon)) {
              mapCtrl.focusCity(targetLat, targetLon, targetKey);
            } else if (mapCtrl && typeof mapCtrl.invalidateSize === 'function') {
              mapCtrl.invalidateSize();
            }
            if (targetKey && typeof openCityPanelByKey === 'function') {
              openCityPanelByKey(targetKey, false);
            }
            if (sid) {
              document.querySelectorAll('.dot-entry.is-highlighted').forEach(function (n) {
                n.classList.remove('is-highlighted');
              });
              var cardEl = document.getElementById('dot-' + sid);
              if (cardEl) cardEl.classList.add('is-highlighted');
            }
          }, 80);
        }
      });
    }

    document.querySelectorAll('a[href="#map-section"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        setPageView('explore', false);
        var mapSec = document.getElementById('map-section');
        if (mapSec) mapSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    document.querySelectorAll('a[href="#top"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (state.pageView === 'submit') {
          e.preventDefault();
          setPageView('explore', true);
        }
      });
    });

    // Local-only IATA BCBP boarding pass barcode scanner & photo/screenshot import
    var bcbpPhotoBtn = document.getElementById('bcbpPhotoBtn');
    var bcbpFileInput = document.getElementById('bcbpFileInput');
    var bcbpCameraBtn = document.getElementById('bcbpCameraBtn');
    var bcbpStopBtn = document.getElementById('bcbpStopCameraBtn');
    var bcbpStatus = document.getElementById('bcbpStatus');

    if (bcbpPhotoBtn && bcbpFileInput && bcbpMod) {
      bcbpPhotoBtn.addEventListener('click', function () {
        stopBcbpCamera();
        bcbpFileInput.value = '';
        bcbpFileInput.click();
      });
      bcbpFileInput.addEventListener('change', function () {
        var file = bcbpFileInput.files && bcbpFileInput.files[0];
        if (!file) return;
        if (bcbpStatus) {
          bcbpStatus.textContent = t('bcbpReading');
          bcbpStatus.classList.remove('is-ok');
        }
        bcbpMod.decodeImageFile(file).then(function (parsed) {
          bcbpFileInput.value = '';
          applyBcbpResult(parsed);
        });
      });
    }

    if (bcbpCameraBtn && bcbpMod) {
      bcbpCameraBtn.addEventListener('click', function () {
        stopBcbpCamera();
        var camWrap = document.getElementById('bcbpCameraWrap');
        var videoEl = document.getElementById('bcbpVideo');
        if (!camWrap || !videoEl) return;
        camWrap.classList.remove('is-hidden');
        if (bcbpStatus) {
          bcbpStatus.textContent = t('bcbpCameraHint');
          bcbpStatus.classList.remove('is-ok');
        }
        activeCameraSession = bcbpMod.startCameraScan(videoEl, {
          onParsed: function (result) {
            stopBcbpCamera();
            applyBcbpResult(result);
          },
          onStatus: function (statusCode) {
            if (statusCode === 'searching') {
              setBcbpStatus(t('bcbpCameraHint'), false);
            } else if (statusCode === 'no_barcode_yet') {
              setBcbpStatus(t('bcbpCameraNoBarcodeYet'), false);
            } else if (statusCode === 'baggage_tag') {
              setBcbpStatus(t('bcbpBaggageTag'), false);
            } else if (statusCode === 'not_bcbp') {
              setBcbpStatus(t('bcbpNotBcbp'), false);
            }
          },
          onError: function () {
            stopBcbpCamera();
            setBcbpStatus(t('bcbpCameraError'), false);
          }
        });
      });
    }

    if (bcbpStopBtn) {
      bcbpStopBtn.addEventListener('click', function () {
        stopBcbpCamera();
        setBcbpStatus('', false);
      });
    }

    var bcbpUseNameBtn = document.getElementById('bcbpUseNameBtn');
    var bcbpSkipNameBtn = document.getElementById('bcbpSkipNameBtn');
    if (bcbpUseNameBtn) {
      bcbpUseNameBtn.addEventListener('click', function () {
        var nameInput = document.getElementById('displayName');
        if (nameInput && pendingBcbpName) {
          nameInput.value = pendingBcbpName;
        }
        hideBcbpNamePrompt();
      });
    }
    if (bcbpSkipNameBtn) {
      bcbpSkipNameBtn.addEventListener('click', function () {
        hideBcbpNamePrompt();
      });
    }

    var marketingCbEl = document.getElementById('consentMarketing');
    if (marketingCbEl) {
      marketingCbEl.addEventListener('change', function () {
        syncCapsuleEmailVisibility();
      });
    }

    var zInEl = document.getElementById('zoomInBtn');
    if (zInEl) {
      zInEl.addEventListener('click', function () {
        if (mapCtrl) mapCtrl.zoomIn();
      });
    }
    var zOutEl = document.getElementById('zoomOutBtn');
    if (zOutEl) {
      zOutEl.addEventListener('click', function () {
        if (mapCtrl) mapCtrl.zoomOut();
      });
    }
    document.getElementById('zoomResetBtn').addEventListener('click', function () {
      state.activeContinent = 'World';
      renderContinentButtons();
      if (mapCtrl) mapCtrl.reset();
    });

    var contSel = document.getElementById('continentSelect');
    if (contSel) {
      contSel.addEventListener('change', function () {
        if (!mapCtrl) return;
        var cont = contSel.value || 'World';
        state.activeContinent = cont;
        recordStampRegion(cont);
        mapCtrl.zoomToContinent(cont);
      });
    }
    var contBtns = document.getElementById('continentButtons');
    if (contBtns) {
      contBtns.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-continent]');
        if (!btn || !mapCtrl) return;
        var cont = btn.getAttribute('data-continent');
        state.activeContinent = cont;
        renderContinentButtons();
        recordStampRegion(cont);
        mapCtrl.zoomToContinent(cont);
      });
    }

    var specNext = document.getElementById('specimenNextBtn');
    if (specNext) {
      specNext.addEventListener('click', function (e) {
        e.stopPropagation();
        var pool = getHeroSpecimenPool();
        if (pool.length < 2) return;
        state.specimenIndex = (state.specimenIndex + 1) % pool.length;
        renderHeroSpecimen();
      });
    }
    var memDotsBar = document.getElementById('heroMemoryDots');
    if (memDotsBar) {
      memDotsBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-mem-idx]');
        var pool = getHeroSpecimenPool();
        if (!btn || !pool.length) return;
        var nextIdx = parseInt(btn.getAttribute('data-mem-idx'), 10);
        if (!isNaN(nextIdx)) {
          state.specimenIndex = nextIdx % pool.length;
          renderHeroSpecimen();
        }
      });
    }

    var specCard = document.getElementById('heroSpecimenCard');
    if (specCard) {
      specCard.addEventListener('click', function (e) {
        if (e.target.closest('#specimenNextBtn')) return;
        var sid = specCard.getAttribute('data-specimen-id');
        if (sid) highlightStoryById(sid);
      });
    }

    var viewMapBtn = document.getElementById('viewMapBtn');
    var viewArchiveBtn = document.getElementById('viewArchiveBtn');
    if (viewMapBtn) {
      viewMapBtn.addEventListener('click', function () {
        var changed = state.viewMode !== 'map';
        state.viewMode = 'map';
        applyViewMode(changed);
        if (mapCtrl) mapCtrl.render(state.dots, state.lang);
      });
    }
    if (viewArchiveBtn) {
      viewArchiveBtn.addEventListener('click', function () {
        var changed = state.viewMode !== 'archive';
        state.viewMode = 'archive';
        applyViewMode(changed);
      });
    }

    var yearBar = document.getElementById('yearFilterBar');
    if (yearBar) {
      yearBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-year]');
        if (!btn) return;
        var val = btn.getAttribute('data-year') || 'ALL';
        state.activeYear = (val !== 'ALL' && state.activeYear === val) ? 'ALL' : val;
        state.visibleCount = PAGE_SIZE;
        renderYearFilters();
        updateArchiveFilterBadge();
        renderLatestList();
      });
    }

    var compClear = document.getElementById('companionClearBtn');
    if (compClear) {
      compClear.addEventListener('click', clearCompanionMode);
    }

    var cpAdd = document.getElementById('cityPanelAddBtn');
    if (cpAdd) {
      cpAdd.addEventListener('click', function () {
        var code = cpAdd.getAttribute('data-prefill-city');
        if (code && citiesMod.byCode[code]) {
          selectCityByCode(code);
        }
        setPageView('submit', true);
        var yrInput = document.getElementById('travelYear');
        if (yrInput) setTimeout(function () { yrInput.focus(); }, 280);
      });
    }



    var postLayoutRow = document.getElementById('postLayoutRow');
    if (postLayoutRow) {
      postLayoutRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-card-layout]');
        if (!btn || !state.submittedDot) return;
        var nextLay = btn.getAttribute('data-card-layout') || 'boarding';
        state.postCardLayout = nextLay;
        state.postCardVariant = state.postVariantsByLayout[nextLay] || getDefaultVariant(nextLay, state.submittedDot);
        saveCardPrefsForDot(state.submittedDot, { layout: state.postCardLayout, variant: state.postCardVariant });
        renderPostSubmitCard(state.submittedDot);
      });
    }

    var postVariantRow = document.getElementById('postVariantRow');
    if (postVariantRow) {
      postVariantRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-card-variant]');
        if (!btn || !state.submittedDot) return;
        var v = btn.getAttribute('data-card-variant') || getDefaultVariant(state.postCardLayout, state.submittedDot);
        state.postCardVariant = v;
        state.postVariantsByLayout[state.postCardLayout] = v;
        saveCardPrefsForDot(state.submittedDot, { layout: state.postCardLayout, variant: v });
        renderPostSubmitCard(state.submittedDot);
      });
    }

    var postThemeRow = document.getElementById('postThemeRow');
    if (postThemeRow) {
      postThemeRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-card-theme]');
        if (!btn || !state.submittedDot) return;
        state.postCardTheme = btn.getAttribute('data-card-theme') || 'paper';
        saveCardPrefsForDot(state.submittedDot, { color: state.postCardTheme });
        renderPostSubmitCard(state.submittedDot);
      });
    }

    var modalLayoutRow = document.getElementById('modalLayoutRow');
    if (modalLayoutRow) {
      modalLayoutRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-modal-layout]');
        if (!btn || !state.modalDot) return;
        var nextLay = btn.getAttribute('data-modal-layout') || 'boarding';
        state.modalCardLayout = nextLay;
        state.modalCardVariant = state.modalVariantsByLayout[nextLay] || getDefaultVariant(nextLay, state.modalDot);
        saveCardPrefsForDot(state.modalDot, { layout: state.modalCardLayout, variant: state.modalCardVariant });
        renderShareModalPreview(state.modalDot);
      });
    }

    var modalVariantRow = document.getElementById('modalVariantRow');
    if (modalVariantRow) {
      modalVariantRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-modal-variant]');
        if (!btn || !state.modalDot) return;
        var v = btn.getAttribute('data-modal-variant') || getDefaultVariant(state.modalCardLayout, state.modalDot);
        state.modalCardVariant = v;
        state.modalVariantsByLayout[state.modalCardLayout] = v;
        saveCardPrefsForDot(state.modalDot, { layout: state.modalCardLayout, variant: v });
        renderShareModalPreview(state.modalDot);
      });
    }

    var postHkBar = document.getElementById('postHkEasterBar');
    if (postHkBar) {
      postHkBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-post-hk-edition]');
        if (!btn || !state.submittedDot) return;
        state.postHkEdition = btn.getAttribute('data-post-hk-edition') || 'special';
        saveCardPrefsForDot(state.submittedDot, { hkEdition: state.postHkEdition });
        renderPostSubmitCard(state.submittedDot);
      });
    }
    var modalHkBar = document.getElementById('modalHkEasterBar');
    if (modalHkBar) {
      modalHkBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-modal-hk-edition]');
        if (!btn || !state.modalDot) return;
        state.modalHkEdition = btn.getAttribute('data-modal-hk-edition') || 'special';
        saveCardPrefsForDot(state.modalDot, { hkEdition: state.modalHkEdition });
        renderShareModalPreview(state.modalDot);
      });
    }

    var modalThemeRow = document.getElementById('modalThemeRow');
    if (modalThemeRow) {
      modalThemeRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-modal-theme]');
        if (!btn || !state.modalDot) return;
        state.modalCardTheme = btn.getAttribute('data-modal-theme') || 'paper';
        saveCardPrefsForDot(state.modalDot, { color: state.modalCardTheme });
        renderShareModalPreview(state.modalDot);
      });
    }

    document.getElementById('cityPanelClose').addEventListener('click', function () {
      document.getElementById('cityPanel').classList.add('is-hidden');
      state.selectedCityKey = null;
      if (mapCtrl) mapCtrl.setActiveCityKey(null);
    });



    function resetArchiveFilters() {
      state.activeYear = 'ALL';
      state.activeChapter = 'ALL';
      state.searchQuery = '';
      state.sortBy = 'newest';
      state.visibleCount = PAGE_SIZE;
      var sIn = document.getElementById('archiveSearchInput');
      var sClr = document.getElementById('archiveSearchClear');
      var sortSel = document.getElementById('archiveSortSelect');
      if (sIn) sIn.value = '';
      if (sClr) sClr.classList.add('is-hidden');
      if (sortSel) sortSel.value = 'newest';
      renderYearFilters();
      renderChapterFilters();
      updateArchiveFilterBadge();
      renderLatestList();
    }

    var chapBarEl = document.getElementById('chapterFilterBar');
    if (chapBarEl) {
      chapBarEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-chapter]');
        if (!btn) return;
        var val = btn.getAttribute('data-chapter') || 'ALL';
        state.activeChapter = (val !== 'ALL' && state.activeChapter === val) ? 'ALL' : val;
        state.visibleCount = PAGE_SIZE;
        renderChapterFilters();
        updateArchiveFilterBadge();
        renderLatestList();
      });
    }

    var searchInput = document.getElementById('archiveSearchInput');
    var searchClear = document.getElementById('archiveSearchClear');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.searchQuery = searchInput.value || '';
        state.visibleCount = PAGE_SIZE;
        if (searchClear) searchClear.classList.toggle('is-hidden', !state.searchQuery);
        updateArchiveFilterBadge();
        renderLatestList();
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', function () {
        state.searchQuery = '';
        state.visibleCount = PAGE_SIZE;
        if (searchInput) { searchInput.value = ''; searchInput.focus(); }
        searchClear.classList.add('is-hidden');
        updateArchiveFilterBadge();
        renderLatestList();
      });
    }
    var filterToggle = document.getElementById('archiveFilterToggle');
    var filterDrawer = document.getElementById('archiveFilterDrawer');
    if (filterToggle && filterDrawer) {
      filterToggle.addEventListener('click', function () {
        var open = filterDrawer.classList.toggle('is-hidden');
        filterToggle.setAttribute('aria-expanded', open ? 'false' : 'true');
        filterToggle.classList.toggle('is-open', !open);
      });
    }
    var sortSelect = document.getElementById('archiveSortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sortBy = sortSelect.value || 'newest';
        state.visibleCount = PAGE_SIZE;
        updateArchiveFilterBadge();
        renderLatestList();
      });
    }
    var filterResetBtn = document.getElementById('archiveFilterResetBtn');
    if (filterResetBtn) {
      filterResetBtn.addEventListener('click', resetArchiveFilters);
    }

    document.getElementById('randomStoryBtn').addEventListener('click', function () {
      var pool = getFilteredDots();
      if (!pool.length) pool = state.dots;
      if (!pool.length) return;
      var idx = Math.floor(Math.random() * pool.length);
      openStoryReader(pool[idx].submissionId, t('randomStoryOpened'));
    });

    document.getElementById('loadMoreBtn').addEventListener('click', function () {
      state.visibleCount += PAGE_SIZE;
      renderLatestList();
    });

    // Floating searchable city picker with 150ms debounce + keyboard navigation + clear button
    var cityInput = document.getElementById('citySearchInput');
    var cityDropdown = document.getElementById('cityDropdown');
    var cityClearBtn = document.getElementById('cityClearBtn');

    cityInput.addEventListener('focus', function () {
      var query = state.selectedDestination || state.isOtherDestination ? '' : cityInput.value;
      renderCityDropdown(query);
    });
    cityInput.addEventListener('input', function () {
      state.selectedDestination = null;
      state.isOtherDestination = false;
      cityInput.classList.remove('is-invalid');
      syncCityClearBtn();
      document.getElementById('otherCityBox').classList.add('is-hidden');
      updateLiveRoutePreview();
      clearTimeout(citySearchTimer);
      renderCityDropdown(cityInput.value);
    });
    cityInput.addEventListener('keydown', function (e) {
      if (cityDropdown.classList.contains('is-hidden')) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateDropdownFocus(state.dropdownFocusIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateDropdownFocus(state.dropdownFocusIndex - 1);
      } else if (e.key === 'Enter') {
        var opts = cityDropdown.querySelectorAll('button[data-city-code]');
        if (state.dropdownFocusIndex >= 0 && opts[state.dropdownFocusIndex]) {
          e.preventDefault();
          selectCityByCode(opts[state.dropdownFocusIndex].getAttribute('data-city-code'));
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeCityDropdown();
      }
    });
    cityClearBtn.addEventListener('click', function () {
      cityInput.value = '';
      state.selectedDestination = null;
      state.isOtherDestination = false;
      document.getElementById('otherCityBox').classList.add('is-hidden');
      syncCityClearBtn();
      updateLiveRoutePreview();
      cityInput.focus();
      renderCityDropdown('');
    });
    cityDropdown.addEventListener('click', function (e) {
      var opt = e.target.closest('[data-city-code]');
      if (!opt) return;
      selectCityByCode(opt.getAttribute('data-city-code'));
    });
    var originInput = document.getElementById('originCity');
    var originDropdown = document.getElementById('originDropdown');
    var originClearBtn = document.getElementById('originClearBtn');
    var originSearchTimer = null;

    if (originInput && originDropdown) {
      originInput.addEventListener('focus', function () {
        var query = state.selectedOrigin ? '' : originInput.value;
        renderOriginDropdown(query);
      });
      originInput.addEventListener('input', function () {
        state.selectedOrigin = null;
        syncOriginClearBtn();
        clearTimeout(originSearchTimer);
        renderOriginDropdown(originInput.value);
      });
      originInput.addEventListener('keydown', function (e) {
        if (originDropdown.classList.contains('is-hidden')) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          updateOriginDropdownFocus(state.originDropdownFocusIndex + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          updateOriginDropdownFocus(state.originDropdownFocusIndex - 1);
        } else if (e.key === 'Enter') {
          var opts = originDropdown.querySelectorAll('button[data-origin-code]');
          if (state.originDropdownFocusIndex >= 0 && opts[state.originDropdownFocusIndex]) {
            e.preventDefault();
            selectOriginByCode(opts[state.originDropdownFocusIndex].getAttribute('data-origin-code'));
          }
        } else if (e.key === 'Escape') {
          closeOriginDropdown();
        }
      });
      if (originClearBtn) {
        originClearBtn.addEventListener('click', function () {
          originInput.value = '';
          state.selectedOrigin = null;
          syncOriginClearBtn();
          originInput.focus();
          renderOriginDropdown('');
        });
      }
      originDropdown.addEventListener('click', function (e) {
        var opt = e.target.closest('[data-origin-code]');
        if (!opt) return;
        selectOriginByCode(opt.getAttribute('data-origin-code'));
      });
    }

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.city-picker')) {
        closeCityDropdown();
        closeOriginDropdown();
      } else if (!e.target.closest('.origin-picker')) {
        closeOriginDropdown();
      } else {
        closeCityDropdown();
      }
    });

    // Dynamic email reveal + inline email validation
    var fmEl = document.getElementById('futureMessage');
    if (fmEl) {
      fmEl.addEventListener('input', syncCapsuleEmailVisibility);
    }

    var emailEl = document.getElementById('userEmail');
    if (emailEl) {
      emailEl.addEventListener('blur', function () {
        state.emailTouched = true;
        validateEmailField(true);
      });
      emailEl.addEventListener('input', function () {
        if (state.emailTouched || isValidEmail(emailEl.value)) {
          validateEmailField(true);
        }
      });
    }

    var capsuleCb = document.getElementById('consentCapsule');
    if (capsuleCb) {
      capsuleCb.addEventListener('change', syncEmailRequiredStar);
    }

    var privacyCb = document.getElementById('consentPrivacy');
    if (privacyCb) {
      privacyCb.addEventListener('change', syncSubmitAvailability);
    }

    var reasonSelectEl = document.getElementById('travelReason');
    if (reasonSelectEl) reasonSelectEl.addEventListener('change', syncOtherReasonVisibility);
    ['travelYear', 'travelReason', 'otherReasonInput', 'whatHappened', 'howItFeelsNow', 'otherCityInput'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', function () {
          el.classList.remove('is-invalid');
          if (id === 'travelYear') updateLiveRoutePreview();
        });
      }
    });

    var sparkBar = document.getElementById('memorySparkBar');
    if (sparkBar) {
      sparkBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-spark]');
        if (!btn) return;
        var promptText = btn.getAttribute('data-spark');
        var wh = document.getElementById('whatHappened');
        if (!wh) return;
        var cur = wh.value.trim();
        var nextVal = cur ? (cur + ' ' + promptText) : (promptText + ': ');
        wh.value = nextVal.slice(0, 280);
        wh.classList.remove('is-invalid');
        updateCharCounters();
        wh.focus();
      });
    }
    var capSparkBar = document.getElementById('capsuleSparkBar');
    if (capSparkBar) {
      capSparkBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-capsule-spark]');
        if (!btn) return;
        var promptText = btn.getAttribute('data-capsule-spark');
        var fm = document.getElementById('futureMessage');
        if (!fm) return;
        var cur = fm.value.trim();
        var nextVal = cur ? (cur + ' ' + promptText) : (promptText + ' ');
        fm.value = nextVal.slice(0, 200);
        updateCharCounters();
        syncCapsuleEmailVisibility();
        fm.focus();
      });
    }

    ['whatHappened', 'howItFeelsNow', 'futureMessage'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', updateCharCounters);
    });

    document.getElementById('dotForm').addEventListener('submit', handleFormSubmit);

    // Post-submit card format toggle & viral share actions
    document.getElementById('postFmtStoryBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      state.postCardFormat = '9:16';
      saveCardPrefsForDot(state.submittedDot, { format: '9:16' });
      renderPostSubmitCard(state.submittedDot);
    });
    document.getElementById('postFmtFeedBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      state.postCardFormat = '4:5';
      saveCardPrefsForDot(state.submittedDot, { format: '4:5' });
      renderPostSubmitCard(state.submittedDot);
    });
    document.getElementById('postShareStoryBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      var fmt = state.postCardFormat || '9:16';
      var suffix = fmt === '4:5' ? '4x5' : '9x16';
      var lay = state.postCardLayout || 'boarding';
      var name = 'achk-' + lay + '-' + (state.submittedDot.destinationCode || 'story').toLowerCase() + '-' + (state.submittedDot.year || '2026') + '-' + suffix + '.png';
      var postMeta = buildStoryShareMeta(state.submittedDot);
      var postStatus = document.getElementById('postCardStatus');
      var onPostDone = function (outcome) {
        if (outcome === 'retry' && postStatus) {
          postStatus.textContent = state.lang === 'zh-Hant'
            ? '旅行卡已準備好，請再按一次分享。'
            : 'Card ready. Tap Share again.';
        }
      };
      if ((state.postCardBlob || state.postCardCanvas) && cardMod.shareBlobOrFallback) {
        cardMod.shareBlobOrFallback(state.postCardBlob, name, state.postCardCanvas, function () {
          if (postStatus) postStatus.textContent = t('shareStoryFallback');
        }, postMeta, onPostDone);
        return;
      }
      cardMod.shareToStoryOrFallback(state.submittedDot, state.lang, { layout: lay, variant: state.postCardVariant || getDefaultVariant(lay, state.submittedDot), color: state.postCardTheme || 'paper', hkEdition: state.postHkEdition || 'movebeyond' }, fmt, function () {
        if (postStatus) postStatus.textContent = t('shareStoryFallback');
      }, postMeta, onPostDone);
    });
    document.getElementById('postInviteFriendBtn').addEventListener('click', function () {
      inviteFriendForDot(state.submittedDot, document.getElementById('postCardStatus'));
    });
    var postCopyImgBtn = document.getElementById('postCopyImageBtn');
    if (postCopyImgBtn) {
      postCopyImgBtn.addEventListener('click', function () {
        if (!state.submittedDot) return;
        var statusEl = document.getElementById('postCardStatus');
        var fmt = state.postCardFormat || '9:16';
        var suffix = fmt === '4:5' ? '4x5' : '9x16';
        var lay = state.postCardLayout || 'boarding';
        var name = 'achk-' + lay + '-' + (state.submittedDot.destinationCode || 'story').toLowerCase() + '-' + (state.submittedDot.year || '2026') + '-' + suffix + '.png';
        function doCopy(canvas) {
          if (cardMod.copyCardImage) {
            cardMod.copyCardImage(canvas, name, function (outcome) {
              if (statusEl) statusEl.textContent = outcome === 'copied' ? t('cardImageCopied') : t('cardCopyUnsupported');
            });
          } else {
            cardMod.downloadCanvas(canvas, name);
            if (statusEl) statusEl.textContent = t('cardDownloadStarted');
          }
        }
        if (state.postCardCanvas) {
          doCopy(state.postCardCanvas);
        } else {
          cardMod.renderCardCanvas(state.submittedDot, state.lang, fmt, { layout: lay, variant: state.postCardVariant || getDefaultVariant(lay, state.submittedDot), color: state.postCardTheme || 'paper', hkEdition: state.postHkEdition || 'movebeyond' }, doCopy);
        }
      });
    }
    var postCopyLinkBtn = document.getElementById('postCopyLinkBtn');
    if (postCopyLinkBtn) {
      postCopyLinkBtn.addEventListener('click', function () {
        if (!state.submittedDot) return;
        var shareUrl = getShareBaseUrl() + '#dot-' + state.submittedDot.submissionId;
        copyTextToClipboard(shareUrl, function () {
          var statusEl = document.getElementById('postCardStatus');
          if (statusEl) statusEl.textContent = t('shareLinkCopied');
        });
      });
    }
    document.getElementById('postDownloadBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      var statusEl = document.getElementById('postCardStatus');
      var fmt = state.postCardFormat || '9:16';
      var suffix = fmt === '4:5' ? '4x5' : '9x16';
      var lay = state.postCardLayout || 'boarding';
      var name = 'achk-' + lay + '-' + (state.submittedDot.destinationCode || 'story').toLowerCase() + '-' + (state.submittedDot.year || '2026') + '-' + suffix + '.png';
      if (state.postCardBlob && cardMod.downloadBlob) {
        cardMod.downloadBlob(state.postCardBlob, name, state.postCardCanvas);
        if (statusEl) statusEl.textContent = t('cardDownloadStarted');
        return;
      }
      cardMod.renderCardCanvas(state.submittedDot, state.lang, fmt, { layout: lay, variant: state.postCardVariant || getDefaultVariant(lay, state.submittedDot), color: state.postCardTheme || 'paper', hkEdition: state.postHkEdition || 'movebeyond' }, function (canvas) {
        cardMod.downloadCanvas(canvas, name);
        if (statusEl) statusEl.textContent = t('cardDownloadStarted');
      });
    });
    var postCopyBtn = document.getElementById('postCopyBtn');
    if (postCopyBtn) {
      postCopyBtn.addEventListener('click', function () {
        if (!state.submittedDot) return;
        var text = cardMod.formatCardCopyText(state.submittedDot, state.lang);
        copyTextToClipboard(text, function () {
          document.getElementById('postCardStatus').textContent = t('cardCopied');
        });
      });
    }
    document.getElementById('addAnotherBtn').addEventListener('click', resetFormForAnotherStory);

    document.addEventListener('click', function (e) {
      var aboutLink = e.target.closest('[data-open-about]');
      if (aboutLink) {
        e.preventDefault();
        var am = document.getElementById('aboutModal');
        if (am) am.classList.remove('is-hidden');
        return;
      }
      var privLink = e.target.closest('[data-open-privacy]');
      if (privLink) {
        e.preventDefault();
        var pm = document.getElementById('privacyModal');
        if (pm) pm.classList.remove('is-hidden');
        return;
      }
      var jumpBtn = e.target.closest('[data-jump-id]');
      if (jumpBtn) {
        highlightStoryById(jumpBtn.getAttribute('data-jump-id'));
        return;
      }
      var quoteBtn = e.target.closest('[data-quote-id]');
      if (quoteBtn) {
        var qDot = findDotById(quoteBtn.getAttribute('data-quote-id'));
        if (qDot) openQuoteForDot(qDot);
        return;
      }
      var inviteBtn = e.target.closest('[data-invite-id]');
      if (inviteBtn) {
        var invId = inviteBtn.getAttribute('data-invite-id');
        var invDot = findDotById(invId);
        var invStatus = document.querySelector('[data-invite-status="' + invId + '"]');
        if (invDot) inviteFriendForDot(invDot, invStatus);
        return;
      }
      var preCityBtn = e.target.closest('.dot-invite-city[data-prefill-city]');
      if (preCityBtn) {
        var pCode = preCityBtn.getAttribute('data-prefill-city');
        setPageView('submit', true);
        if (pCode) selectCityByCode(pCode);
        return;
      }
      var preYearBtn = e.target.closest('[data-prefill-year]');
      if (preYearBtn) {
        var pYr = preYearBtn.getAttribute('data-prefill-year');
        setPageView('submit', true);
        var yrEl = document.getElementById('travelYear');
        if (yrEl && pYr) yrEl.value = pYr;
        return;
      }
      var preReasonBtn = e.target.closest('[data-prefill-reason]');
      if (preReasonBtn) {
        var pR = preReasonBtn.getAttribute('data-prefill-reason');
        setPageView('submit', true);
        var rEl = document.getElementById('travelReason');
        if (rEl && pR) rEl.value = pR;
        return;
      }
      var resetArchBtn = e.target.closest('[data-reset-archive-filters]');
      if (resetArchBtn) {
        resetArchiveFilters();
        return;
      }
      var openSubBtn = e.target.closest('[data-open-submit]');
      if (openSubBtn) {
        setPageView('submit', true);
        return;
      }
      var btn = e.target.closest('[data-share-id]');
      if (!btn) return;
      var dot = findDotById(btn.getAttribute('data-share-id'));
      if (dot) openShareModal(dot);
    });

    document.getElementById('shareModalClose').addEventListener('click', closeShareModal);
    document.getElementById('shareModal').addEventListener('click', function (e) {
      if (e.target.id === 'shareModal') closeShareModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.modalDot) closeShareModal();
    });

    document.getElementById('modalShareStoryBtn').addEventListener('click', function () {
      if (!state.modalDot) return;
      var mfmt = state.modalCardFormat || '9:16';
      var msuf = mfmt === '4:5' ? '4x5' : '9x16';
      var mlay = state.modalCardLayout || 'boarding';
      var name = 'achk-' + mlay + '-' + (state.modalDot.destinationCode || 'story').toLowerCase() + '-' + (state.modalDot.year || '2026') + '-' + msuf + '.png';
      var modalMeta = buildStoryShareMeta(state.modalDot);
      var modalStatus = document.getElementById('shareModalStatus');
      var onModalDone = function (outcome) {
        if (outcome === 'retry' && modalStatus) {
          modalStatus.textContent = state.lang === 'zh-Hant'
            ? '旅行卡已準備好，請再按一次分享。'
            : 'Card ready. Tap Share again.';
        }
      };
      if ((state.modalCardBlob || state.modalCardCanvas) && cardMod.shareBlobOrFallback) {
        cardMod.shareBlobOrFallback(state.modalCardBlob, name, state.modalCardCanvas, function () {
          if (modalStatus) modalStatus.textContent = t('shareStoryFallback');
        }, modalMeta, onModalDone);
        return;
      }
      cardMod.shareToStoryOrFallback(state.modalDot, state.lang, { layout: mlay, variant: state.modalCardVariant || getDefaultVariant(mlay, state.modalDot), color: state.modalCardTheme || 'paper', hkEdition: state.modalHkEdition || 'movebeyond' }, mfmt, function () {
        if (modalStatus) modalStatus.textContent = t('shareStoryFallback');
      }, modalMeta, onModalDone);
    });

    var mFmtStory = document.getElementById('modalFmtStoryBtn');
    var mFmtFeed = document.getElementById('modalFmtFeedBtn');
    if (mFmtStory) {
      mFmtStory.addEventListener('click', function () {
        if (!state.modalDot) return;
        state.modalCardFormat = '9:16';
        saveCardPrefsForDot(state.modalDot, { format: '9:16' });
        renderShareModalPreview(state.modalDot);
      });
    }
    if (mFmtFeed) {
      mFmtFeed.addEventListener('click', function () {
        if (!state.modalDot) return;
        state.modalCardFormat = '4:5';
        saveCardPrefsForDot(state.modalDot, { format: '4:5' });
        renderShareModalPreview(state.modalDot);
      });
    }

    var mCopyImgBtn = document.getElementById('modalCopyImageBtn');
    if (mCopyImgBtn) {
      mCopyImgBtn.addEventListener('click', function () {
        if (!state.modalDot) return;
        var statusEl = document.getElementById('shareModalStatus');
        var mfmt = state.modalCardFormat || '9:16';
        var suffix = mfmt === '4:5' ? '4x5' : '9x16';
        var mlay = state.modalCardLayout || 'boarding';
        var name = 'achk-' + mlay + '-' + (state.modalDot.destinationCode || 'story').toLowerCase() + '-' + (state.modalDot.year || '2026') + '-' + suffix + '.png';
        function doCopy(canvas) {
          if (cardMod.copyCardImage) {
            cardMod.copyCardImage(canvas, name, function (outcome) {
              if (statusEl) statusEl.textContent = outcome === 'copied' ? t('cardImageCopied') : t('cardCopyUnsupported');
            });
          } else {
            cardMod.downloadCanvas(canvas, name);
            if (statusEl) statusEl.textContent = t('cardDownloadStarted');
          }
        }
        if (state.modalCardCanvas) {
          doCopy(state.modalCardCanvas);
        } else {
          cardMod.renderCardCanvas(state.modalDot, state.lang, mfmt, { layout: mlay, variant: state.modalCardVariant || getDefaultVariant(mlay, state.modalDot), color: state.modalCardTheme || 'paper', hkEdition: state.modalHkEdition || 'movebeyond' }, doCopy);
        }
      });
    }

    var mDownloadBtn = document.getElementById('modalDownloadBtn');
    if (mDownloadBtn) {
      mDownloadBtn.addEventListener('click', function () {
        if (!state.modalDot) return;
        var statusEl = document.getElementById('shareModalStatus');
        var mfmt = state.modalCardFormat || '9:16';
        var suffix = mfmt === '4:5' ? '4x5' : '9x16';
        var mlay = state.modalCardLayout || 'boarding';
        var name = 'achk-' + mlay + '-' + (state.modalDot.destinationCode || 'story').toLowerCase() + '-' + (state.modalDot.year || '2026') + '-' + suffix + '.png';
        if (state.modalCardBlob && cardMod.downloadBlob) {
          cardMod.downloadBlob(state.modalCardBlob, name, state.modalCardCanvas);
          if (statusEl) statusEl.textContent = t('cardDownloadStarted');
          return;
        }
        cardMod.renderCardCanvas(state.modalDot, state.lang, mfmt, { layout: mlay, variant: state.modalCardVariant || getDefaultVariant(mlay, state.modalDot), color: state.modalCardTheme || 'paper', hkEdition: state.modalHkEdition || 'movebeyond' }, function (canvas) {
          cardMod.downloadCanvas(canvas, name);
          if (statusEl) statusEl.textContent = t('cardDownloadStarted');
        });
      });
    }

    // Map +/- zoom buttons
    var zoomInBtn = document.getElementById('zoomInBtn');
    var zoomOutBtn = document.getElementById('zoomOutBtn');
    if (zoomInBtn) zoomInBtn.addEventListener('click', function () { if (mapCtrl && mapCtrl.zoomIn) mapCtrl.zoomIn(); });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', function () { if (mapCtrl && mapCtrl.zoomOut) mapCtrl.zoomOut(); });

    function closeEditorialModal(mid) {
      var m = document.getElementById(mid);
      if (m) m.classList.add('is-hidden');
      if ((mid === 'privacyModal' && global.location.hash === '#privacy') ||
          (mid === 'aboutModal' && global.location.hash === '#about')) {
        if (global.history && global.history.replaceState) {
          global.history.replaceState(null, '', global.location.pathname + global.location.search);
        }
      }
    }
    function handleEditorialHash() {
      var h = (global.location && global.location.hash || '').toLowerCase();
      if (h === '#privacy') {
        var pm = document.getElementById('privacyModal');
        if (pm) pm.classList.remove('is-hidden');
      } else if (h === '#about') {
        var am = document.getElementById('aboutModal');
        if (am) am.classList.remove('is-hidden');
      }
    }
    // Standalone About & Privacy modal close handlers + deep links
    ['aboutModal', 'privacyModal'].forEach(function (mid) {
      var m = document.getElementById(mid);
      var closeBtn = document.getElementById(mid + 'Close');
      if (closeBtn && m) closeBtn.addEventListener('click', function () { closeEditorialModal(mid); });
      if (m) m.addEventListener('click', function (e) { if (e.target === m) closeEditorialModal(mid); });
    });
    global.addEventListener('hashchange', handleEditorialHash);
    handleEditorialHash();
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      ['aboutModal', 'privacyModal', 'shareModal'].forEach(function (mid) {
        var m = document.getElementById(mid);
        if (m && !m.classList.contains('is-hidden')) {
          if (mid === 'shareModal') closeShareModal();
          else closeEditorialModal(mid);
        }
      });
      closeCityDropdown();
      closeOriginDropdown();
    });

    // Clear stale field errors as user fixes fields
    var dotFormEl = document.getElementById('dotForm');
    if (dotFormEl) {
      dotFormEl.addEventListener('input', function (e) {
        if (e.target && e.target.classList) e.target.classList.remove('is-invalid');
        clearFormError();
      });
      dotFormEl.addEventListener('change', function (e) {
        if (e.target && e.target.classList) e.target.classList.remove('is-invalid');
        clearFormError();
      });
    }

    // Privacy accordion Expand / Collapse cue sync
    var privDetEl = document.getElementById('privacy');
    if (privDetEl) {
      privDetEl.addEventListener('toggle', function () {
        var cue = privDetEl.querySelector('.privacy-accordion-cue');
        if (cue) cue.textContent = privDetEl.open ? t('privacyCollapseCue') : t('privacyToggleCue');
      });
    }

    var modalInviteBtn = document.getElementById('modalInviteFriendBtn');
    if (modalInviteBtn) {
      modalInviteBtn.addEventListener('click', function () {
        inviteFriendForDot(state.modalDot, document.getElementById('shareModalStatus'));
      });
    }

    document.getElementById('modalCopyLinkBtn').addEventListener('click', function () {
      if (!state.modalDot) return;
      var shareUrl = getShareBaseUrl() + '#dot-' + state.modalDot.submissionId;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(function () {
          document.getElementById('shareModalStatus').textContent = t('shareLinkCopied');
        });
      }
    });
  }



  function syncOtherReasonVisibility() {
    var sel = document.getElementById('travelReason');
    var box = document.getElementById('otherReasonBox');
    var inp = document.getElementById('otherReasonInput');
    if (!sel || !box) return;
    var isOther = sel.value === 'Other';
    box.classList.toggle('is-hidden', !isOther);
    if (inp) {
      inp.required = isOther;
      if (!isOther) {
        inp.value = '';
        inp.classList.remove('is-invalid');
      }
    }
  }

  function initFooterAccordions() {
    var sections = document.querySelectorAll('#siteFooter [data-footer-accordion]');
    sections.forEach(function (section) {
      var trigger = section.querySelector('.achk-footer-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', function () {
        var isOpen = section.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  }



  function initRotatableHeroTicket() {
    var card = document.getElementById('heroPassCard');
    var flipBtn = document.getElementById('heroFlipBtn');
    if (!card || card._achkRotateBound) return;
    card._achkRotateBound = true;

    var baseRotY = 0;
    var curRotY = 0;
    var curRotX = 0;
    var dragging = false;
    var hovered = false;
    var moved = false;
    var startX = 0;
    var startY = 0;
    var startRotY = 0;
    var pauseUntil = 0;
    var lastFrameTs = 0;
    var AUTO_DEG_PER_SEC = 14;
    var reduceMotion = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function applyTransform(rx, ry, instant) {
      card.style.transition = instant ? 'none' : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
      card.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      var normY = ((ry % 360) + 360) % 360;
      var sheenPct = 50 + Math.sin(normY * Math.PI / 180) * 35;
      card.style.setProperty('--sheen-x', sheenPct.toFixed(1) + '%');
      card.style.setProperty('--sheen-y', (50 - rx * 2).toFixed(1) + '%');
    }

    function autoTick(ts) {
      if (!lastFrameTs) lastFrameTs = ts;
      var dt = Math.min(0.05, Math.max(0, (ts - lastFrameTs) / 1000));
      lastFrameTs = ts;
      if (!dragging && !hovered && !document.hidden && ts >= pauseUntil) {
        curRotY += AUTO_DEG_PER_SEC * dt;
        baseRotY = curRotY;
        curRotX = Math.sin(curRotY * Math.PI / 180) * 2.2;
        applyTransform(curRotX, curRotY, true);
      }
      if (global.requestAnimationFrame) {
        global.requestAnimationFrame(autoTick);
      }
    }

    if (!reduceMotion && global.requestAnimationFrame) {
      global.requestAnimationFrame(autoTick);
    }

    if (flipBtn) {
      flipBtn.addEventListener('click', function () {
        baseRotY = Math.round(curRotY / 180) * 180 + 180;
        curRotY = baseRotY;
        curRotX = 0;
        pauseUntil = (global.performance ? global.performance.now() : Date.now()) + 1400;
        applyTransform(0, baseRotY, false);
      });
    }

    card.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') {
        hovered = true;
        baseRotY = curRotY;
      }
    });

    card.addEventListener('dragstart', function (e) { e.preventDefault(); });
    card.addEventListener('selectstart', function (e) { e.preventDefault(); });

    card.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      if (e.pointerType !== 'touch') e.preventDefault();
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      startRotY = curRotY;
      card.classList.add('is-tilting');
      if (document.body) document.body.classList.add('is-hero-dragging');
      if (global.getSelection) {
        try { global.getSelection().removeAllRanges(); } catch (err) {}
      }
      if (card.setPointerCapture) {
        try { card.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });

    card.addEventListener('pointermove', function (e) {
      if (dragging) {
        if (e.cancelable) e.preventDefault();
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
        curRotY = startRotY + dx * 0.65;
        curRotX = Math.max(-14, Math.min(14, -dy * 0.14));
        applyTransform(curRotX, curRotY, true);
        return;
      }
      if (e.pointerType === 'mouse') {
        hovered = true;
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        var py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        var hoverX = (0.5 - py) * 9;
        var hoverY = baseRotY + (px - 0.5) * 11;
        card.style.setProperty('--sheen-x', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--sheen-y', (py * 100).toFixed(1) + '%');
        card.classList.add('is-tilting');
        applyTransform(hoverX, hoverY, true);
      }
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      if (document.body) document.body.classList.remove('is-hero-dragging');
      if (card.releasePointerCapture && e && e.pointerId != null) {
        try { card.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      if (moved) {
        baseRotY = curRotY;
        curRotX = 0;
        card.classList.remove('is-tilting');
        pauseUntil = (global.performance ? global.performance.now() : Date.now()) + 1200;
        applyTransform(0, curRotY, false);
      } else {
        baseRotY = Math.round(curRotY / 180) * 180 + 180;
        curRotY = baseRotY;
        curRotX = 0;
        card.classList.remove('is-tilting');
        pauseUntil = (global.performance ? global.performance.now() : Date.now()) + 1600;
        applyTransform(0, baseRotY, false);
      }
    }

    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);
    card.addEventListener('pointerleave', function () {
      hovered = false;
      if (!dragging) {
        card.classList.remove('is-tilting');
        curRotY = baseRotY;
        curRotX = 0;
        applyTransform(0, baseRotY, false);
      }
    });
  }

  function attachTicketTilt(el, maxDeg) {
    if (!el || el._achkTiltBound) return;
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el._achkTiltBound = true;
    var deg = maxDeg || 7;

    function handleMove(clientX, clientY) {
      var rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      var py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      var rx = (0.5 - py) * deg * 2;
      var ry = (px - 0.5) * deg * 2;
      el.style.transform = 'perspective(1100px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateZ(0)';
      el.style.setProperty('--sheen-x', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--sheen-y', (py * 100).toFixed(1) + '%');
      el.classList.add('is-tilting');
    }

    function resetTilt() {
      el.style.transform = '';
      el.classList.remove('is-tilting');
    }

    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' && !e.pressure) return;
      handleMove(e.clientX, e.clientY);
    });
    el.addEventListener('pointerleave', resetTilt);
    el.addEventListener('pointercancel', resetTilt);
  }

  function initHeroPassThemes() {
    var group = document.getElementById('heroPassThemes');
    var card = document.querySelector('.hero-pass-card');
    if (!group || !card || group._achkBound) return;
    group._achkBound = true;
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-hero-theme]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var th = btn.getAttribute('data-hero-theme') || 'paper';
      card.classList.remove('is-theme-paper', 'is-theme-dusk', 'is-theme-golden', 'is-theme-obsidian');
      card.classList.add('is-theme-' + th);
      group.querySelectorAll('[data-hero-theme]').forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      state.postCardTheme = th;
      state.modalCardTheme = th;
    });
  }

  function initScrollProgress() {
    var bar = document.getElementById('scrollProgressBar');
    if (!bar) return;
    function updateBar() {
      var doc = document.documentElement;
      var maxScroll = (doc.scrollHeight || 0) - (global.innerHeight || 0);
      var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (global.scrollY / maxScroll) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + '%';
    }
    global.addEventListener('scroll', updateBar, { passive: true });
    global.addEventListener('resize', updateBar, { passive: true });
    updateBar();
  }

  function init() {
    state.lang = getSavedLang();
    if (cfg.RESOURCE_HUB_URL) document.getElementById('footerHubLink').href = cfg.RESOURCE_HUB_URL;
    if (cfg.ACHK_SITE_URL) document.getElementById('footerSiteLink').href = cfg.ACHK_SITE_URL;

    applyFallbackFormSwitch();
    applyTimeCapsuleFlag();
    syncCityClearBtn();
    syncCapsuleEmailVisibility();
    syncSubmitAvailability();

    mapCtrl = global.ACHK_MAP.createMapController(document.getElementById('mapStage'), {
      onSelectCity: function (group) {
        openCityPanelByKey(group.key, true);
      },
      onZoomChange: function (zoom, minZ, maxZ) {
        var zin = document.getElementById('zoomInBtn');
        var zout = document.getElementById('zoomOutBtn');
        if (zin) zin.disabled = zoom >= maxZ;
        if (zout) zout.disabled = zoom <= minZ;
      }
    });

    bindEvents();
    initScrollProgress();
    initHeroPassThemes();
    initRotatableHeroTicket();
    initStoryReader();
    attachTicketTilt(document.getElementById('postSubmitPreviewImg'), 5.5);
    attachTicketTilt(document.getElementById('shareModalPreview'), 5.5);
    initFooterAccordions();
    updatePassportBookBadge();
    var toastViewBtn = document.getElementById('specialUnlockToastBtn');
    if (toastViewBtn) {
      toastViewBtn.addEventListener('click', function () {
        var tEl = document.getElementById('specialUnlockToast');
        if (tEl) tEl.classList.add('is-hidden');
        closeStoryReader(true);
        openPassportBookModal();
      });
    }
    var collectorFmtRow = document.getElementById('collectorFmtRow');
    if (collectorFmtRow) {
      collectorFmtRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-collector-format]');
        if (!btn) return;
        state.collectorFormat = btn.getAttribute('data-collector-format') === '9:16' ? '9:16' : '4:5';
        collectorFmtRow.querySelectorAll('[data-collector-format]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-collector-format') === state.collectorFormat);
        });
      });
    }
    var collectorThemeRow = document.getElementById('collectorThemeRow');
    if (collectorThemeRow) {
      collectorThemeRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-collector-theme]');
        if (!btn) return;
        state.collectorTheme = btn.getAttribute('data-collector-theme') === 'uv' ? 'uv' : 'paper';
        collectorThemeRow.querySelectorAll('[data-collector-theme]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-collector-theme') === state.collectorTheme);
        });
      });
    }
    var dlCollectorBtn = document.getElementById('downloadCollectorPassportBtn');
    if (dlCollectorBtn) {
      dlCollectorBtn.addEventListener('click', function () {
        if (!cardMod || !cardMod.renderCollectorPassportCanvas) return;
        var nameInput = document.getElementById('collectorNameInput');
        var holderName = nameInput ? nameInput.value.trim() : '';
        var fmt = state.collectorFormat === '9:16' ? '9:16' : '4:5';
        var themeMode = state.collectorTheme === 'uv' ? 'uv' : 'paper';
        var suffix = (themeMode === 'uv' ? 'uv-' : '') + (fmt === '9:16' ? 'story-9x16' : 'feed-4x5');
        cardMod.renderCollectorPassportCanvas(holderName, state.lang, SPECIAL_EDITIONS, fmt, themeMode, function (canvas) {
          if (cardMod.downloadCanvas) {
            cardMod.downloadCanvas(canvas, 'achk-10th-collectors-passport-15of15-' + suffix + '.png');
          }
        });
      });
    }
    /* Side-by-side Story Reader Travel Card Dock controls */
    var rThemeRow = document.getElementById('readerThemeRow');
    if (rThemeRow) {
      rThemeRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-reader-theme]');
        if (!btn || !readerState.dot) return;
        readerState.color = btn.getAttribute('data-reader-theme') || 'paper';
        saveCardPrefsForDot(readerState.dot, { color: readerState.color });
        renderReaderCardDock(readerState.dot);
      });
    }
    var rFmtRow = document.getElementById('readerFormatRow');
    if (rFmtRow) {
      rFmtRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-reader-format]');
        if (!btn || !readerState.dot) return;
        readerState.format = btn.getAttribute('data-reader-format') || '9:16';
        saveCardPrefsForDot(readerState.dot, { format: readerState.format });
        renderReaderCardDock(readerState.dot);
      });
    }
    var rLayoutRow = document.getElementById('readerLayoutRow');
    if (rLayoutRow) {
      rLayoutRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-reader-layout]');
        if (!btn || !readerState.dot) return;
        readerState.layout = btn.getAttribute('data-reader-layout') || 'boarding';
        readerState.variant = getDefaultVariant(readerState.layout, readerState.dot);
        saveCardPrefsForDot(readerState.dot, { layout: readerState.layout, variant: readerState.variant });
        renderReaderCardDock(readerState.dot);
      });
    }
    var rVarRow = document.getElementById('readerVariantRow');
    if (rVarRow) {
      rVarRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-reader-variant]');
        if (!btn || !readerState.dot) return;
        readerState.variant = btn.getAttribute('data-reader-variant') || getDefaultVariant(readerState.layout, readerState.dot);
        saveCardPrefsForDot(readerState.dot, { layout: readerState.layout, variant: readerState.variant });
        renderReaderCardDock(readerState.dot);
      });
    }
    var rHkBar = document.getElementById('readerHkEasterBar');
    if (rHkBar) {
      rHkBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-reader-hk-edition]');
        if (!btn || !readerState.dot) return;
        readerState.hkEdition = btn.getAttribute('data-reader-hk-edition') || 'special';
        saveCardPrefsForDot(readerState.dot, { hkEdition: readerState.hkEdition });
        renderReaderCardDock(readerState.dot);
      });
    }
    var rDockShareBtn = document.getElementById('readerDockShareBtn');
    if (rDockShareBtn) {
      rDockShareBtn.addEventListener('click', shareReaderCardDirectly);
    }
    var rDlBtn = document.getElementById('readerDownloadCardBtn');
    if (rDlBtn) {
      rDlBtn.addEventListener('click', function () {
        if (!readerState.dot || !cardMod) return;
        var lay = readerState.layout || 'boarding';
        var fmtSlug = (readerState.format === '9:16') ? '9x16' : '4x5';
        var name = 'achk-' + lay + '-' + (readerState.dot.destinationCode || 'story').toLowerCase() + '-' + (readerState.dot.year || '2026') + '-' + fmtSlug + '.png';
        if (readerState.blob && cardMod.downloadBlob) {
          cardMod.downloadBlob(readerState.blob, name, readerState.canvas);
          return;
        }
        if (readerState.canvas && cardMod.downloadCanvas) {
          cardMod.downloadCanvas(readerState.canvas, name);
        }
      });
    }

    var openPbBtn = document.getElementById('openPassportBookBtn');
    if (openPbBtn) openPbBtn.addEventListener('click', openPassportBookModal);
    var closePbBtn = document.getElementById('passportBookClose');
    if (closePbBtn) closePbBtn.addEventListener('click', closePassportBookModal);
    var pbModal = document.getElementById('passportBookModal');
    if (pbModal) {
      pbModal.addEventListener('click', function (e) {
        if (e.target === pbModal) {
          closePassportBookModal();
          return;
        }
        var subBtn = e.target.closest('[data-pb-submit]');
        if (subBtn) {
          closePassportBookModal();
          if (typeof setPageView === 'function') {
            setPageView('submit', { scrollToTop: true });
          } else {
            var sec = document.getElementById('add-dot-section');
            if (sec) sec.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    }
    syncOtherReasonVisibility();
    applyLanguage();
    fetchDotsFromBackend();

    if (cfg.WEB_APP_URL && cfg.REFRESH_INTERVAL_MS >= 60000) {
      global.setInterval(fetchDotsFromBackend, cfg.REFRESH_INTERVAL_MS);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
