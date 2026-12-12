/* Main controller for Some Paper Still Travels */
(function (global) {
  'use strict';

  var STORAGE_LANG_KEY = 'achk_lang';
  var STORAGE_STAMPS_KEY = 'achk_stamps_v1';
  var PAGE_SIZE = 10;

  var state = {
    lang: 'en',
    dots: [],
    visibleCount: PAGE_SIZE,
    activeChapter: 'ALL',
    activeYear: 'ALL',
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
    postCardTheme: 'paper',
    modalCardTheme: 'paper',
    specimenIndex: 0,
    modalDot: null,
    capsuleEmailRevealed: false,
    emailTouched: false,
    dropdownFocusIndex: -1
  };

  var mapCtrl = null;
  var citySearchTimer = null;
  var cfg = global.ACHK_PORTAL_CONFIG || {};
  var i18n = global.ACHK_I18N;
  var citiesMod = global.ACHK_CITIES;
  var cardMod = global.ACHK_CARD;
  var bcbpMod = global.ACHK_BCBP;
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
    renderYearFilters();
    renderChapterFilters();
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

  function getTodaysPaperIndex() {
    if (!state.dots.length) return -1;
    var featuredIndices = [];
    for (var fi = 0; fi < state.dots.length; fi++) {
      if (state.dots[fi].featured) featuredIndices.push(fi);
    }
    var dayInfo = getHkDayInfo();
    if (featuredIndices.length > 0) {
      return featuredIndices[dayInfo.dayNumber % featuredIndices.length];
    }
    return dayInfo.dayNumber % state.dots.length;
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

    var todaysIdx = getTodaysPaperIndex();
    if (!state.specimenInitialized) {
      state.specimenIndex = todaysIdx >= 0 ? todaysIdx : 0;
      state.specimenInitialized = true;
    }

    var idx = state.specimenIndex % state.dots.length;
    var dot = state.dots[idx];
    var isTodaysPick = (idx === todaysIdx) && (state.dots.length >= 2 || Boolean(dot.featured));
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
      if (isTodaysPick) {
        var dateLabel = state.lang === 'zh-Hant' ? dayInfo.labelZh : dayInfo.labelEn;
        tagEl.textContent = t('specimenTodayBadge') + ' · ' + dateLabel;
      } else {
        tagEl.textContent = t('specimenArchiveBadge');
      }
      tagEl.classList.toggle('is-featured', Boolean(isTodaysPick));
    }
    if (iataEl) iataEl.textContent = code;
    destEl.textContent = destName;
    if (metaEl) metaEl.textContent = dot.year + (reason ? ' · ' + reason : '');
    var truncFn = (cardMod && typeof cardMod.truncateStory === 'function') ? cardMod.truncateStory : function (s, m) { var str = String(s || '').trim(); return str.length <= m ? str : str.slice(0, m - 1).trim() + '…'; };
    quoteEl.textContent = '“' + truncFn(dot.whatHappened, 110) + '”';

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
      nextBtn.textContent = t('specimenNextBtn');
      nextBtn.classList.toggle('is-hidden', state.dots.length < 2);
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
    var wrap = document.getElementById('continentButtons');
    var labels = t('continents');
    var order = ['World', 'Asia', 'Europe', 'North America', 'Oceania', 'South America', 'Africa'];
    wrap.innerHTML = order.map(function (key) {
      var active = state.activeContinent === key ? ' is-active' : '';
      return '<button type="button" class="region-pill' + active + '" data-continent="' + escapeHtml(key) + '">' + escapeHtml(labels[key] || key) + '</button>';
    }).join('');
  }

  function renderStoriesCounter() {
    var el = document.getElementById('dotsCounter');
    if (!el) return;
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
    var cityInviteHtml = dot.destinationCode
      ? (
          '<div class="dot-city-invite-bar">' +
            '<span class="dot-city-invite-prompt">' + escapeHtml(t('cardCityPromptLabel')(dest)) + '</span>' +
            '<button type="button" class="btn-link dot-invite-city" data-prefill-city="' + escapeHtml(dot.destinationCode) + '">' + escapeHtml(t('cardAddCityLink')(dest)) + '</button>' +
          '</div>'
        )
      : '';
    return (
      '<article class="dot-entry' + (dot.featured ? ' is-featured-entry' : '') + '" id="dot-' + escapeHtml(dot.submissionId) + '" data-dot-id="' + escapeHtml(dot.submissionId) + '">' +
        '<div class="dot-meta">' +
          '<span class="dot-stamp">' + escapeHtml(stampText) + '</span>' +
          '<span class="dot-dest">' + escapeHtml(dest) + '</span>' +
          '<span>' + escapeHtml(reason) + '</span>' +
          featuredHtml +
        '</div>' +
        '<p class="dot-story">' + escapeHtml(story) + '</p>' +
        (dot.howItFeelsNow ? '<p class="dot-feeling"><strong>' + escapeHtml(t('feelsNowLabel')) + '</strong> ' + escapeHtml(dot.howItFeelsNow) + '</p>' : '') +
        pairedHtml +
        '<div class="dot-footer dot-footer-main">' +
          nameHtml +
          '<div class="dot-footer-actions">' +
            '<button type="button" class="btn-link dot-quote-btn" data-quote-id="' + escapeHtml(dot.submissionId) + '">' + escapeHtml(t('cardQuoteBtn')) + '</button>' +
            '<button type="button" class="btn-link dot-invite-friend" data-invite-id="' + escapeHtml(dot.submissionId) + '">' + escapeHtml(t('cardInviteShort')) + '</button>' +
            '<button type="button" class="btn-link share-dot-btn" data-share-id="' + escapeHtml(dot.submissionId) + '">' + escapeHtml(t('shareBtn')) + '</button>' +
          '</div>' +
        '</div>' +
        cityInviteHtml +
        '<div class="dot-inline-status" data-invite-status="' + escapeHtml(dot.submissionId) + '" aria-live="polite"></div>' +
      '</article>'
    );
  }

  function renderArchiveInsights() {
    var block = document.getElementById('archiveInsightsBlock');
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
    if (!bar) return;
    if (state.dots.length < 3) {
      bar.classList.add('is-hidden');
      bar.innerHTML = '';
      state.activeChapter = 'ALL';
      return;
    }
    var counts = {};
    state.dots.forEach(function (d) {
      if (d.reason) counts[d.reason] = (counts[d.reason] || 0) + 1;
    });
    var topReasons = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a];
    }).slice(0, 5);

    if (topReasons.length < 2) {
      bar.classList.add('is-hidden');
      bar.innerHTML = '';
      state.activeChapter = 'ALL';
      return;
    }

    if (state.activeChapter !== 'ALL' && !counts[state.activeChapter]) {
      state.activeChapter = 'ALL';
    }

    bar.classList.remove('is-hidden');
    var html = '<button type="button" class="chapter-pill' + (state.activeChapter === 'ALL' ? ' is-active' : '') + '" data-chapter="ALL">' + escapeHtml(t('filterAll')) + '</button>';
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
      return;
    }
    if (result.status === 'baggage_tag') {
      setBcbpStatus(t('bcbpBaggageTag'), false);
      return;
    }
    if (result.status === 'not_bcbp') {
      setBcbpStatus(t('bcbpNotBcbp'), false);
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
    } else {
      var cityInput = document.getElementById('citySearchInput');
      if (cityInput) {
        cityInput.value = parsed.destinationCode;
        syncCityClearBtn();
      }
      setBcbpStatus(t('bcbpUnknownAirport')(parsed.destinationCode, monthLabel), true);
    }

    if (parsed.passengerName) {
      showBcbpNamePrompt(parsed.passengerName);
    }

    if (yrInput && !yrInput.value) {
      setTimeout(function () { yrInput.focus(); }, 180);
    }
  }

  function applyViewMode() {
    var mapWrap = document.getElementById('mapVisualWrap');
    var mapBtn = document.getElementById('viewMapBtn');
    var archBtn = document.getElementById('viewArchiveBtn');
    var heading = document.getElementById('mapHeading');
    var isArchive = state.viewMode === 'archive';
    if (mapWrap) mapWrap.classList.toggle('is-hidden', isArchive);
    if (mapBtn) mapBtn.classList.toggle('is-active', !isArchive);
    if (archBtn) archBtn.classList.toggle('is-active', isArchive);
    if (heading) heading.textContent = isArchive ? t('archiveTitle') : t('mapTitle');
  }

  function renderYearFilters() {
    var bar = document.getElementById('yearFilterBar');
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
      bar.classList.add('is-hidden');
      bar.innerHTML = '';
      state.activeYear = 'ALL';
      return;
    }
    if (state.activeYear !== 'ALL' && !yearSet[state.activeYear]) {
      state.activeYear = 'ALL';
    }
    bar.classList.remove('is-hidden');
    var html = '<button type="button" class="year-pill' + (state.activeYear === 'ALL' ? ' is-active' : '') + '" data-year="ALL">' + escapeHtml(t('filterAllYears')) + '</button>';
    years.forEach(function (yr) {
      var active = state.activeYear === yr ? ' is-active' : '';
      html += '<button type="button" class="year-pill' + active + '" data-year="' + escapeHtml(yr) + '">' + escapeHtml(yr) + '</button>';
    });
    bar.innerHTML = html;
  }

  function getFilteredDots() {
    return state.dots.filter(function (d) {
      if (state.activeYear !== 'ALL' && String(d.year) !== state.activeYear) return false;
      if (state.activeChapter !== 'ALL' && d.reason !== state.activeChapter) return false;
      return true;
    });
  }

  function renderLatestList() {
    var listEl = document.getElementById('latestDotsList');
    var loadWrap = document.getElementById('loadMoreWrap');
    var randomBtn = document.getElementById('randomStoryBtn');
    if (randomBtn) {
      randomBtn.classList.toggle('is-hidden', state.dots.length < 2);
    }
    if (!state.dots.length) {
      listEl.innerHTML =
        '<div class="empty-invite-box">' +
          '<p class="empty-invite-text">' + escapeHtml(t('emptyStories')) + '</p>' +
          '<button type="button" class="btn-link empty-invite-btn" data-open-submit="1">' + escapeHtml(t('emptyChapterCta')) + '</button>' +
        '</div>';
      loadWrap.classList.add('is-hidden');
      return;
    }
    var filtered = getFilteredDots();
    if (!filtered.length) {
      var msg = t('emptyFilterStories');
      var cta = t('emptyChapterCta');
      var attrs = 'data-open-submit="1"';
      if (state.activeYear !== 'ALL') {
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
      loadWrap.classList.add('is-hidden');
      return;
    }
    var slice = filtered.slice(0, state.visibleCount);
    listEl.innerHTML = slice.map(function (dot) {
      return renderDotEntryHtml(dot, false);
    }).join('');
    if (filtered.length > state.visibleCount) {
      loadWrap.classList.remove('is-hidden');
    } else {
      loadWrap.classList.add('is-hidden');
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
        html +=
          '<button type="button" class="city-option' + sel + '" data-city-code="' + escapeHtml(c.code) + '" role="option">' +
            '<span class="city-opt-names">' +
              '<span class="city-opt-primary">' + highlightMatchHtml(primaryName, q) + '</span>' +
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
    /\b(?:fuck(?:ing|ed|er|ers|s)?|motherfuck(?:er|ers|ing)?|cunt(?:s)?|bitch(?:es|ing)?|cocksuck(?:er|ers|ing)?|blowjob(?:s)?|handjob(?:s)?|porn(?:ography)?|hentai|nigg(?:er|ers|a|as)|chink(?:s)?|faggot(?:s)?|retard(?:ed)?|rape(?:d|ist)?|kill\s+yourself|kys)\b/i,
    /\b(?:liberate\s+hong\s*kong|revolution\s+of\s+our\s+times|five\s+demands|hong\s*kong\s+independence|free\s+hong\s*kong|stand\s+with\s+hong\s*kong|taiwan\s+independence|free\s+tibet|free\s+uyghur|tiananmen\s+(?:square\s+)?massacre|tank\s+man|xi\s+jinping|winnie\s+the\s+pooh|falun\s+gong|umbrella\s+(?:movement|revolution)|occupy\s+central|ccp)\b/i
  ];

  var BLOCKED_CJK_TERMS = [
    '屌', '撚', '柒', '鳩', '屄', '雞掰', '靠北', '操你', '草泥馬', '草泥马', '肏',
    '幹你娘', '干你娘', '他媽的', '他妈的', '媽的逼', '妈的逼', '傻逼', '煞筆', '煞笔',
    '死全家', '仆街', '咸家鏟', '冚家鏟', '含撚', '食屎', '色情', '約炮', '约炮', '裸聊', '支那',
    '光復香港', '光复香港', '時代革命', '时代革命', '五大訴求', '五大诉求', '缺一不可',
    '香港獨立', '香港独立', '港獨', '港独', '台灣獨立', '台湾独立', '台獨', '台独',
    '藏獨', '藏独', '疆獨', '疆独', '反送中', '黑暴', '願榮光歸香港', '愿荣光归香港',
    '八九六四', '六四事件', '天安門事件', '天安门事件', '天安門大屠殺', '天安门大屠杀',
    '習近平', '习近平', '小熊維尼', '小熊维尼', '共產黨', '共产党', '中共',
    '國安法', '国安法', '基本法23條', '基本法23条', '法輪功', '法轮功',
    '白紙革命', '白纸革命', '雨傘運動', '雨伞运动', '雨傘革命', '雨伞革命',
    '佔中', '占中', '黎智英', '黃之鋒', '黄之锋', '周庭', '林鄭', '林郑', '李家超'
  ];

  function containsBlockedContent(text) {
    var s = String(text || '');
    if (!s) return false;
    if (/https?:\/\/|www\./i.test(s)) return true;
    if (/\b(?:PNR|BOOKING\s*REF|RECORD\s*LOCATOR|E-?TICKET|PASSPORT)\b\s*[:#-]?\s*[A-Z0-9]{5,}/i.test(s)) return true;
    if (/^M1[A-Z]+\/[A-Z]+/i.test(s.trim())) return true;
    for (var i = 0; i < BLOCKED_EN_PATTERNS.length; i++) {
      if (BLOCKED_EN_PATTERNS[i].test(s)) return true;
    }
    var compact = s.replace(/[\s\-_.,·•|/\\*]+/g, '');
    for (var j = 0; j < BLOCKED_CJK_TERMS.length; j++) {
      if (compact.indexOf(BLOCKED_CJK_TERMS[j]) !== -1) return true;
    }
    return false;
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
    box.textContent = msg;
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
    var needsEmail = (cfg.TIME_CAPSULE_ENABLED && fm && fm.value.trim().length > 0) || !!(mkt && mkt.checked);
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
          capsuleCb.checked = true;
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

  function renderPostSubmitCard(dot) {
    var canvas = document.getElementById('postSubmitCanvas');
    var fmt = state.postCardFormat || '9:16';
    canvas.width = 1080;
    canvas.height = fmt === '4:5' ? 1350 : 1920;
    document.getElementById('postFmtStoryBtn').classList.toggle('is-active', fmt === '9:16');
    document.getElementById('postFmtFeedBtn').classList.toggle('is-active', fmt === '4:5');
    var th = state.postCardTheme || 'paper';
    document.querySelectorAll('#postThemeRow [data-card-theme]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-card-theme') === th);
    });
    cardMod.renderCardCanvas(dot, state.lang, fmt, th, function (rendered) {
      var ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(rendered, 0, 0);
    });
  }

  function openShareModal(dot) {
    state.modalDot = dot;
    document.getElementById('shareModalStatus').textContent = '';
    document.getElementById('shareModal').classList.remove('is-hidden');
    renderShareModalPreview(dot);
  }

  function renderShareModalPreview(dot) {
    var img = document.getElementById('shareModalPreview');
    var mth = state.modalCardTheme || 'paper';
    document.querySelectorAll('#modalThemeRow [data-modal-theme]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-modal-theme') === mth);
    });
    cardMod.renderCardCanvas(dot, state.lang, '9:16', mth, function (canvas) {
      img.src = canvas.toDataURL('image/png');
    });
  }

  function closeShareModal() {
    state.modalDot = null;
    document.getElementById('shareModal').classList.add('is-hidden');
  }

  function findDotById(id) {
    for (var i = 0; i < state.dots.length; i++) {
      if (state.dots[i].submissionId === id) return state.dots[i];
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
      var shareTitle = state.lang === 'zh-Hant'
        ? '紙上重逢 · Aviation Collective HK'
        : 'Some Paper Still Travels · Aviation Collective HK';
      navigator.share({
        title: shareTitle,
        text: t('inviteFriendShareText')(cityName, dot.year),
        url: shareUrl
      }).then(function () {
        if (statusEl) statusEl.textContent = t('inviteFriendShared');
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyTextToClipboard(copyText, function () {
          if (statusEl) statusEl.textContent = t('inviteFriendCopied');
        });
      });
      return;
    }

    copyTextToClipboard(copyText, function () {
      if (statusEl) statusEl.textContent = t('inviteFriendCopied');
    });
  }

  function resetFormForAnotherStory() {
    var form = document.getElementById('dotForm');
    form.reset();
    state.isSubmitting = false;
    state.submittedDot = null;
    state.selectedDestination = null;
    state.isOtherDestination = false;
    state.capsuleEmailRevealed = false;
    state.emailTouched = false;
    clearCompanionMode();
    document.getElementById('otherCityBox').classList.add('is-hidden');
    document.getElementById('thankYouBox').classList.add('is-hidden');
    document.getElementById('postCardStatus').textContent = '';
    form.classList.remove('is-hidden');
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
    if (!cfg.WEB_APP_URL) {
      state.dots = isLocalhostPreview() ? (global.ACHK_SEED_EXAMPLES || []).slice() : [];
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
          state.dots = data.dots.map(function (d) {
            return {
              submissionId: d.submissionId || '',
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
          renderMapAndLists();
        }
      })
      .catch(function () {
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
    if (reasonVal === 'Other' && !otherReasonVal) {
      if (otherReasonInput) {
        otherReasonInput.classList.add('is-invalid');
        otherReasonInput.focus();
      }
      showFormError(t('errOtherReason'));
      return;
    }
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

    // Validate in top-to-bottom form order
    var destText = '';
    var destCode = '';
    var destLat = '';
    var destLon = '';

    if (state.isOtherDestination) {
      var otherName = otherCityInput.value.trim();
      if (!otherName) {
        showFormError(t('errDestination'), otherCityInput);
        return;
      }
      destText = citiesMod.normalizeDestinationText(otherName);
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
        showFormError(t('errDestination'), cityInput);
        return;
      }
    }

    if (isNaN(yearVal) || yearVal < 1940 || yearVal > 2026) {
      showFormError(t('errYear'), yearInput);
      return;
    }
    if (!reasonVal) {
      showFormError(t('errReason'), reasonInput);
      return;
    }
    if (!whatHappened || whatHappened.length > 280) {
      showFormError(t('errWhatHappened'), whatInput);
      return;
    }
    if (containsBlockedContent(whatHappened)) {
      showFormError(t('errWhatHappenedBlocked'), whatInput);
      return;
    }
    if (!howItFeelsNow || howItFeelsNow.length > 140) {
      showFormError(t('errFeelsNow'), feelsInput);
      return;
    }
    if (containsBlockedContent(howItFeelsNow)) {
      showFormError(t('errWhatHappenedBlocked'), feelsInput);
      return;
    }
    if (displayName && containsBlockedContent(displayName)) {
      showFormError(t('errWhatHappenedBlocked'), document.getElementById('displayName'));
      return;
    }
    if (reasonDetail && containsBlockedContent(reasonDetail)) {
      showFormError(t('errWhatHappenedBlocked'), document.getElementById('travelReasonDetail'));
      return;
    }
    if (state.isOtherDestination && containsBlockedContent(destText)) {
      showFormError(t('errWhatHappenedBlocked'), otherCityInput);
      return;
    }

    // If visitor entered a 5-year capsule message, BOTH valid email AND capsule consent are mandatory
    if (needsEmail) {
      state.emailTouched = true;
      if (!validateEmailField(true)) {
        showFormError(t('errEmailRequired'), emailInput);
        return;
      }
    }
    if (hasCapsuleMessage && !consentCapsule) {
      showFormError(t('errCapsuleConsentRequired'), capsuleCb);
      return;
    }

    if (!consentPublish) {
      showFormError(t('errConsentPublish'), document.getElementById('consentPublish'));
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
      state.postCardFormat = '9:16';
      state.dots.unshift(publicDot);
      try { recordStampSubmitted(); } catch (e) {}
      try { renderMapAndLists(); } catch (e) {}

      document.getElementById('dotForm').classList.add('is-hidden');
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

    // Top-level Explore vs Add a story view navigation
    ['navAddLink', 'heroCtaBtn'].forEach(function (btnId) {
      var el = document.getElementById(btnId);
      if (!el) return;
      el.addEventListener('click', function (e) {
        if (cfg.FALLBACK_GOOGLE_FORM_URL) return;
        e.preventDefault();
        setPageView('submit', true);
      });
    });

    var backBtn = document.getElementById('backToExploreBtn');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        setPageView('explore', true);
      });
    }

    var viewOnMapBtn = document.getElementById('viewOnMapBtn');
    if (viewOnMapBtn) {
      viewOnMapBtn.addEventListener('click', function () {
        var sid = state.submittedDot && state.submittedDot.submissionId;
        setPageView('explore', false);
        if (sid) {
          setTimeout(function () { highlightStoryById(sid); }, 100);
        } else {
          global.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    document.querySelectorAll('a[href="#map-section"], a[href="#top"]').forEach(function (link) {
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

    document.getElementById('continentButtons').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-continent]');
      if (!btn || !mapCtrl) return;
      var cont = btn.getAttribute('data-continent');
      state.activeContinent = cont;
      renderContinentButtons();
      recordStampRegion(cont);
      mapCtrl.zoomToContinent(cont);
    });

    var specNext = document.getElementById('specimenNextBtn');
    if (specNext) {
      specNext.addEventListener('click', function (e) {
        e.stopPropagation();
        if (state.dots.length < 2) return;
        state.specimenIndex = (state.specimenIndex + 1) % state.dots.length;
        renderHeroSpecimen();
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
        state.viewMode = 'map';
        applyViewMode();
        if (mapCtrl) mapCtrl.render(state.dots, state.lang);
      });
    }
    if (viewArchiveBtn) {
      viewArchiveBtn.addEventListener('click', function () {
        state.viewMode = 'archive';
        applyViewMode();
      });
    }

    var yearBar = document.getElementById('yearFilterBar');
    if (yearBar) {
      yearBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-year]');
        if (!btn) return;
        state.activeYear = btn.getAttribute('data-year') || 'ALL';
        state.visibleCount = PAGE_SIZE;
        renderYearFilters();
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

    var capSparkBar = document.getElementById('capsuleSparkBar');
    if (capSparkBar) {
      capSparkBar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-capsule-spark]');
        if (!btn) return;
        var promptText = btn.getAttribute('data-capsule-spark');
        var fm = document.getElementById('futureMessage');
        if (!fm) return;
        if (!fm.value.trim()) {
          fm.value = promptText + ' ';
          updateCharCounters();
          syncCapsuleEmailVisibility();
        } else {
          fm.placeholder = promptText;
        }
        fm.focus();
      });
    }

    var postThemeRow = document.getElementById('postThemeRow');
    if (postThemeRow) {
      postThemeRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-card-theme]');
        if (!btn || !state.submittedDot) return;
        state.postCardTheme = btn.getAttribute('data-card-theme') || 'paper';
        renderPostSubmitCard(state.submittedDot);
      });
    }

    var modalThemeRow = document.getElementById('modalThemeRow');
    if (modalThemeRow) {
      modalThemeRow.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-modal-theme]');
        if (!btn || !state.modalDot) return;
        state.modalCardTheme = btn.getAttribute('data-modal-theme') || 'paper';
        renderShareModalPreview(state.modalDot);
      });
    }

    document.getElementById('cityPanelClose').addEventListener('click', function () {
      document.getElementById('cityPanel').classList.add('is-hidden');
      state.selectedCityKey = null;
      if (mapCtrl) mapCtrl.setActiveCityKey(null);
    });



    document.getElementById('chapterFilterBar').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-chapter]');
      if (!btn) return;
      state.activeChapter = btn.getAttribute('data-chapter') || 'ALL';
      state.visibleCount = PAGE_SIZE;
      renderChapterFilters();
      renderLatestList();
    });

    document.getElementById('randomStoryBtn').addEventListener('click', function () {
      if (state.dots.length < 2) return;
      var idx = Math.floor(Math.random() * state.dots.length);
      highlightStoryById(state.dots[idx].submissionId);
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
      citySearchTimer = setTimeout(function () {
        renderCityDropdown(cityInput.value);
      }, 150);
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
        originSearchTimer = setTimeout(function () {
          renderOriginDropdown(originInput.value);
        }, 150);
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
        if (!wh.value.trim()) {
          wh.value = promptText + ': ';
          updateCharCounters();
        } else {
          wh.placeholder = promptText + '...';
        }
        wh.focus();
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
      renderPostSubmitCard(state.submittedDot);
    });
    document.getElementById('postFmtFeedBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      state.postCardFormat = '4:5';
      renderPostSubmitCard(state.submittedDot);
    });
    document.getElementById('postShareStoryBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      cardMod.shareToStoryOrFallback(state.submittedDot, state.lang, state.postCardTheme || 'paper', state.postCardFormat || '9:16', function () {
        document.getElementById('postCardStatus').textContent = t('shareStoryFallback');
      });
    });
    document.getElementById('postInviteFriendBtn').addEventListener('click', function () {
      inviteFriendForDot(state.submittedDot, document.getElementById('postCardStatus'));
    });
    document.getElementById('postDownloadBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      var fmt = state.postCardFormat || '9:16';
      var suffix = fmt === '4:5' ? '4x5' : '9x16';
      cardMod.renderCardCanvas(state.submittedDot, state.lang, fmt, state.postCardTheme || 'paper', function (canvas) {
        var name = 'achk-paper-' + (state.submittedDot.destinationCode || 'story').toLowerCase() + '-' + state.submittedDot.year + '-' + suffix + '.png';
        cardMod.downloadCanvas(canvas, name);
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
      var privLink = e.target.closest('[data-open-privacy]');
      if (privLink) {
        e.preventDefault();
        setPageView('submit', false);
        var det = document.getElementById('privacy');
        if (det) {
          det.open = true;
          setTimeout(function () {
            det.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 30);
        }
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
      cardMod.shareToStoryOrFallback(state.modalDot, state.lang, state.modalCardTheme || 'paper', '9:16', function () {
        document.getElementById('shareModalStatus').textContent = t('shareStoryFallback');
      });
    });

    document.getElementById('modalDownloadStoryBtn').addEventListener('click', function () {
      if (!state.modalDot) return;
      cardMod.renderCardCanvas(state.modalDot, state.lang, '9:16', state.modalCardTheme || 'paper', function (canvas) {
        var name = 'achk-paper-' + (state.modalDot.destinationCode || 'story').toLowerCase() + '-' + state.modalDot.year + '-9x16.png';
        cardMod.downloadCanvas(canvas, name);
      });
    });

    document.getElementById('modalDownloadFeedBtn').addEventListener('click', function () {
      if (!state.modalDot) return;
      cardMod.renderCardCanvas(state.modalDot, state.lang, '4:5', state.modalCardTheme || 'paper', function (canvas) {
        var name = 'achk-paper-' + (state.modalDot.destinationCode || 'story').toLowerCase() + '-' + state.modalDot.year + '-4x5.png';
        cardMod.downloadCanvas(canvas, name);
      });
    });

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
    attachTicketTilt(document.getElementById('heroPassCard'), 6.5);
    attachTicketTilt(document.getElementById('postSubmitCanvas'), 5.5);
    attachTicketTilt(document.getElementById('shareModalPreview'), 5.5);
    initFooterAccordions();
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
