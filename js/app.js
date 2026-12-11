/* Main controller for Some Paper Still Travels / 紙上重逢 */
(function (global) {
  'use strict';

  var STORAGE_LANG_KEY = 'achk_lang';
  var PAGE_SIZE = 10;

  var state = {
    lang: 'en',
    dots: [],
    visibleCount: PAGE_SIZE,
    selectedCityKey: null,
    selectedDestination: null,
    isOtherDestination: false,
    activeContinent: 'World',
    isSubmitting: false,
    submittedDot: null,
    modalDot: null,
    capsuleEmailRevealed: false
  };

  var mapCtrl = null;
  var citySearchTimer = null;
  var cfg = global.ACHK_PORTAL_CONFIG || {};
  var i18n = global.ACHK_I18N;
  var citiesMod = global.ACHK_CITIES;
  var cardMod = global.ACHK_CARD;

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

  function getSavedLang() {
    try {
      var v = global.localStorage.getItem(STORAGE_LANG_KEY);
      if (v === 'zh-Hant' || v === 'en') return v;
    } catch (e) {}
    return 'en';
  }

  function saveLang(lang) {
    try {
      global.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch (e) {}
  }

  function formatDestinationForDisplay(dot) {
    var cityObj = citiesMod.findCity(dot.destinationCode || dot.destination);
    if (cityObj) {
      return state.lang === 'zh-Hant'
        ? cityObj.zhCity + '，' + cityObj.zhRegion
        : cityObj.city + ', ' + cityObj.region;
    }
    return citiesMod.normalizeDestinationText(dot.destination || '');
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang === 'zh-Hant' ? 'zh-Hant-HK' : 'en-GB';
    document.title = t('pageTitle');

    document.getElementById('langEnBtn').classList.toggle('is-active', state.lang === 'en');
    document.getElementById('langZhBtn').classList.toggle('is-active', state.lang === 'zh-Hant');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = t(key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });

    document.getElementById('travelYear').placeholder = t('q1YearPlaceholder');
    document.getElementById('travelReasonDetail').placeholder = t('q2DetailPlaceholder');
    document.getElementById('citySearchInput').placeholder = t('q4SearchPlaceholder');
    document.getElementById('otherCityInput').placeholder = t('q4OtherInputPlaceholder');

    var zoomInBtn = document.getElementById('zoomInBtn');
    var zoomOutBtn = document.getElementById('zoomOutBtn');
    if (zoomInBtn) zoomInBtn.setAttribute('aria-label', t('zoomIn'));
    if (zoomOutBtn) zoomOutBtn.setAttribute('aria-label', t('zoomOut'));

    populateMonths();
    populateReasons();
    renderContinentButtons();
    renderMediaSlot();
    renderStoriesCounter();
    renderTopCities();
    renderLatestList();
    if (state.selectedCityKey) {
      openCityPanelByKey(state.selectedCityKey);
    }
    if (state.submittedDot) {
      renderPostSubmitCard(state.submittedDot);
    }
    if (state.modalDot) {
      renderShareModalPreview(state.modalDot);
    }
    updateCharCounters();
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
    el.textContent = t('storiesCount')(state.dots.length);
  }

  function renderDotEntryHtml(dot, truncateTo140) {
    var dest = formatDestinationForDisplay(dot);
    var reason = i18n.getReasonLabel(dot.reason, state.lang);
    if (dot.reasonDetail) {
      reason += ' (' + dot.reasonDetail + ')';
    }
    var story = truncateTo140 ? cardMod.truncateStory(dot.whatHappened, 140) : dot.whatHappened;
    var nameHtml = dot.displayName ? '<span>' + escapeHtml(dot.displayName) + '</span>' : '<span></span>';
    return (
      '<article class="dot-entry" id="dot-' + escapeHtml(dot.submissionId) + '" data-dot-id="' + escapeHtml(dot.submissionId) + '">' +
        '<div class="dot-meta">' +
          '<span class="dot-dest">' + escapeHtml(dest) + '</span>' +
          '<span class="dot-year">' + escapeHtml(dot.year) + '</span>' +
          '<span>' + escapeHtml(reason) + '</span>' +
        '</div>' +
        '<p class="dot-story">' + escapeHtml(story) + '</p>' +
        (dot.howItFeelsNow ? '<p class="dot-feeling"><strong>' + escapeHtml(t('feelsNowLabel')) + '</strong> ' + escapeHtml(dot.howItFeelsNow) + '</p>' : '') +
        '<div class="dot-footer">' +
          nameHtml +
          '<button type="button" class="btn-link share-dot-btn" data-share-id="' + escapeHtml(dot.submissionId) + '">' + escapeHtml(t('shareBtn')) + '</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderTopCities() {
    var block = document.getElementById('mostDotsBlock');
    var listEl = document.getElementById('topCitiesList');
    if (!mapCtrl) {
      block.classList.add('is-hidden');
      return;
    }
    var groups = mapCtrl.getGroups().slice().sort(function (a, b) {
      return b.count - a.count;
    }).slice(0, 5);
    if (!groups.length) {
      block.classList.add('is-hidden');
      return;
    }
    block.classList.remove('is-hidden');
    listEl.innerHTML = groups.map(function (g) {
      var label = state.lang === 'zh-Hant' ? g.cityZh : g.cityEn;
      return (
        '<li>' +
          '<button type="button" class="top-city-chip" data-top-city="' + escapeHtml(g.key) + '">' +
            escapeHtml(label) + ' <span class="top-city-count">' + g.count + '</span>' +
          '</button>' +
        '</li>'
      );
    }).join('');
  }

  function renderLatestList() {
    var listEl = document.getElementById('latestDotsList');
    var loadWrap = document.getElementById('loadMoreWrap');
    if (!state.dots.length) {
      listEl.innerHTML = '<p class="form-hint">' + escapeHtml(t('emptyStories')) + '</p>';
      loadWrap.classList.add('is-hidden');
      return;
    }
    var slice = state.dots.slice(0, state.visibleCount);
    listEl.innerHTML = slice.map(function (dot) {
      return renderDotEntryHtml(dot, false);
    }).join('');
    if (state.dots.length > state.visibleCount) {
      loadWrap.classList.remove('is-hidden');
    } else {
      loadWrap.classList.add('is-hidden');
    }
  }

  function openCityPanelByKey(cityKey) {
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
    mapCtrl.setActiveCityKey(found.key);
    var cityName = state.lang === 'zh-Hant' ? found.cityZh : found.cityEn;
    document.getElementById('cityPanelTitle').textContent = t('cityPanelHeading')(found.count, cityName);
    document.getElementById('cityPanelDots').innerHTML = found.dots.map(function (dot) {
      return renderDotEntryHtml(dot, true);
    }).join('');
    panel.classList.remove('is-hidden');
  }

  function renderMapAndLists() {
    renderStoriesCounter();
    var mapStage = document.getElementById('mapStage');
    var mapFallback = document.getElementById('mapFallback');
    var ok = mapCtrl && mapCtrl.render(state.dots);
    if (!ok) {
      mapStage.classList.add('is-hidden');
      mapFallback.classList.remove('is-hidden');
    } else {
      mapStage.classList.remove('is-hidden');
      mapFallback.classList.add('is-hidden');
    }
    renderTopCities();
    renderLatestList();
    handleHashDeepLink();
  }

  function handleHashDeepLink() {
    var hash = global.location.hash || '';
    if (hash.indexOf('#dot-') !== 0) return;
    var targetId = hash.slice(5);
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
    var el = document.getElementById('dot-' + targetId);
    if (el) {
      el.classList.add('is-highlighted');
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* Large Searchable City Selector: city EN (18px), city ZH (16px), IATA (14px), top 10 only */
  function renderCityDropdown(query) {
    var dd = document.getElementById('cityDropdown');
    var matches = citiesMod.searchCities(query, 10);

    var html = '';
    if (!matches.length) {
      html += '<div class="city-option city-option-empty">' + escapeHtml(t('q4NoMatch')) + '</div>';
    } else {
      matches.forEach(function (c) {
        var sel = state.selectedDestination && state.selectedDestination.code === c.code ? ' is-selected' : '';
        html +=
          '<button type="button" class="city-option' + sel + '" data-city-code="' + escapeHtml(c.code) + '" role="option">' +
            '<span class="city-opt-names">' +
              '<span class="city-opt-en">' + escapeHtml(c.city) + '</span>' +
              '<span class="city-opt-zh">' + escapeHtml(c.zhCity) + '</span>' +
            '</span>' +
            '<span class="city-opt-iata">' + escapeHtml(c.code) + '</span>' +
          '</button>';
      });
    }
    html += '<button type="button" class="city-option city-option-other" data-city-code="__OTHER__" role="option">' + escapeHtml(t('q4OtherOption')) + '</button>';
    dd.innerHTML = html;
    dd.classList.remove('is-hidden');
  }

  function selectCityByCode(code) {
    var input = document.getElementById('citySearchInput');
    var otherBox = document.getElementById('otherCityBox');
    var dd = document.getElementById('cityDropdown');
    dd.classList.add('is-hidden');

    if (code === '__OTHER__') {
      state.selectedDestination = null;
      state.isOtherDestination = true;
      input.value = t('q4OtherOption');
      otherBox.classList.remove('is-hidden');
      document.getElementById('otherCityInput').focus();
      return;
    }

    var cityObj = citiesMod.byCode[code];
    if (!cityObj) return;
    state.selectedDestination = cityObj;
    state.isOtherDestination = false;
    input.value = citiesMod.formatDropdownOption(cityObj);
    otherBox.classList.add('is-hidden');
  }

  /* Validation helpers */
  function containsBlockedContent(text) {
    var s = String(text || '');
    if (/https?:\/\/|www\./i.test(s)) return true;
    if (/\b(?:PNR|BOOKING\s*REF|RECORD\s*LOCATOR|E-?TICKET|PASSPORT)\b\s*[:#-]?\s*[A-Z0-9]{5,}/i.test(s)) return true;
    if (/^M1[A-Z]+\/[A-Z]+/i.test(s.trim())) return true;
    return false;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function showFormError(msg) {
    var box = document.getElementById('formErrorBox');
    box.textContent = msg;
    box.classList.remove('is-hidden');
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
    var cb = document.getElementById('consentCapsule');
    var star = document.getElementById('emailReqStar');
    if (cb && star) {
      star.classList.toggle('is-hidden', !cb.checked);
    }
  }

  /* Reveal Q6 Email + capsule opt-in ONLY when visitor enters text in Q5 (2031 message) */
  function syncCapsuleEmailVisibility() {
    if (!cfg.TIME_CAPSULE_ENABLED) return;
    var fm = document.getElementById('futureMessage');
    var emailWrap = document.getElementById('emailFieldWrap');
    var capsuleRow = document.getElementById('consentCapsuleRow');
    var capsuleCb = document.getElementById('consentCapsule');
    if (!fm || !emailWrap || !capsuleRow || !capsuleCb) return;

    var hasMessage = fm.value.trim().length > 0;
    if (hasMessage) {
      emailWrap.classList.remove('is-hidden');
      capsuleRow.classList.remove('is-hidden');
      if (!state.capsuleEmailRevealed) {
        capsuleCb.checked = true;
        state.capsuleEmailRevealed = true;
      }
    } else {
      emailWrap.classList.add('is-hidden');
      capsuleRow.classList.add('is-hidden');
      capsuleCb.checked = false;
      state.capsuleEmailRevealed = false;
    }
    syncEmailRequiredStar();
  }

  /* Submit button disabled until Privacy-read checkbox is checked (Change 9) */
  function syncSubmitAvailability() {
    var privacyCb = document.getElementById('consentPrivacy');
    var submitBtn = document.getElementById('submitBtn');
    if (!privacyCb || !submitBtn) return;
    submitBtn.disabled = state.isSubmitting || !privacyCb.checked;
  }

  function renderPostSubmitCard(dot) {
    var canvas = document.getElementById('postSubmitCanvas');
    cardMod.renderCardCanvas(dot, state.lang, '4:5', function (rendered) {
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
    cardMod.renderCardCanvas(dot, state.lang, '9:16', function (canvas) {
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
              lat: d.lat === '' || d.lat === null || typeof d.lat === 'undefined' ? '' : parseFloat(d.lat),
              lon: d.lon === '' || d.lon === null || typeof d.lon === 'undefined' ? '' : parseFloat(d.lon),
              displayName: d.displayName || '',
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

    var displayName = document.getElementById('displayName').value.trim();
    var yearVal = parseInt(document.getElementById('travelYear').value, 10);
    var monthVal = document.getElementById('travelMonth').value;
    var reasonVal = document.getElementById('travelReason').value;
    var reasonDetail = document.getElementById('travelReasonDetail').value.trim();
    var whatHappened = document.getElementById('whatHappened').value.trim();
    var howItFeelsNow = document.getElementById('howItFeelsNow').value.trim();
    var futureMessage = document.getElementById('futureMessage').value.trim();
    var emailVal = document.getElementById('userEmail').value.trim();
    var consentPublish = document.getElementById('consentPublish').checked;
    var consentCapsule = cfg.TIME_CAPSULE_ENABLED && futureMessage.length > 0
      ? document.getElementById('consentCapsule').checked
      : false;
    var consentPrivacy = document.getElementById('consentPrivacy').checked;
    var consentShowName = displayName.length > 0;
    var websiteHp = document.getElementById('websiteField').value;

    if (isNaN(yearVal) || yearVal < 1940 || yearVal > 2026) {
      showFormError(t('errYear'));
      return;
    }
    if (!reasonVal) {
      showFormError(t('errReason'));
      return;
    }
    if (!whatHappened || whatHappened.length > 280) {
      showFormError(t('errWhatHappened'));
      return;
    }
    if (containsBlockedContent(whatHappened) || containsBlockedContent(howItFeelsNow)) {
      showFormError(t('errWhatHappenedBlocked'));
      return;
    }
    if (!howItFeelsNow || howItFeelsNow.length > 140) {
      showFormError(t('errFeelsNow'));
      return;
    }

    var destText = '';
    var destCode = '';
    var destLat = '';
    var destLon = '';

    if (state.isOtherDestination) {
      var otherName = document.getElementById('otherCityInput').value.trim();
      if (!otherName) {
        showFormError(t('errDestination'));
        return;
      }
      destText = citiesMod.normalizeDestinationText(otherName);
    } else if (state.selectedDestination) {
      destText = state.selectedDestination.city + ', ' + state.selectedDestination.region + ' (' + state.selectedDestination.code + ')';
      destCode = state.selectedDestination.code;
      destLat = state.selectedDestination.lat;
      destLon = state.selectedDestination.lon;
    } else {
      var typed = document.getElementById('citySearchInput').value.trim();
      var matched = citiesMod.findCity(typed);
      if (matched) {
        destText = matched.city + ', ' + matched.region + ' (' + matched.code + ')';
        destCode = matched.code;
        destLat = matched.lat;
        destLon = matched.lon;
      } else {
        showFormError(t('errDestination'));
        return;
      }
    }

    if (!consentPublish) {
      showFormError(t('errConsentPublish'));
      return;
    }
    if (!consentPrivacy) {
      showFormError(t('errPrivacyAck'));
      return;
    }
    if (consentCapsule) {
      if (!isValidEmail(emailVal)) {
        showFormError(t('errEmailRequired'));
        return;
      }
      if (!futureMessage) {
        showFormError(t('errCapsuleNeedsMessage'));
        return;
      }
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
      email: consentCapsule ? emailVal : '',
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
      consentToShowName: consentShowName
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
      timestamp: new Date().toISOString()
    };

    function finishSuccess() {
      state.submittedDot = publicDot;
      state.dots.unshift(publicDot);
      renderMapAndLists();

      document.getElementById('dotForm').classList.add('is-hidden');
      document.getElementById('thankYouBox').classList.remove('is-hidden');
      document.getElementById('thankYouMessage').textContent = (cfg.TIME_CAPSULE_ENABLED && consentCapsule)
        ? t('thankYouCapsule')
        : t('thankYouNoCapsule');
      renderPostSubmitCard(publicDot);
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
    document.getElementById('capsule-intro-section').classList.add('is-hidden');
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

    document.getElementById('zoomInBtn').addEventListener('click', function () {
      if (mapCtrl) mapCtrl.zoomIn();
    });
    document.getElementById('zoomOutBtn').addEventListener('click', function () {
      if (mapCtrl) mapCtrl.zoomOut();
    });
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
      mapCtrl.zoomToContinent(cont);
    });

    document.getElementById('cityPanelClose').addEventListener('click', function () {
      document.getElementById('cityPanel').classList.add('is-hidden');
      state.selectedCityKey = null;
      if (mapCtrl) mapCtrl.setActiveCityKey(null);
    });

    document.getElementById('topCitiesList').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-top-city]');
      if (!btn) return;
      openCityPanelByKey(btn.getAttribute('data-top-city'));
    });

    document.getElementById('loadMoreBtn').addEventListener('click', function () {
      state.visibleCount += PAGE_SIZE;
      renderLatestList();
    });

    // Searchable city picker with 150ms debounce
    var cityInput = document.getElementById('citySearchInput');
    var cityDropdown = document.getElementById('cityDropdown');
    cityInput.addEventListener('focus', function () {
      renderCityDropdown(state.isOtherDestination ? '' : cityInput.value);
    });
    cityInput.addEventListener('input', function () {
      state.selectedDestination = null;
      state.isOtherDestination = false;
      document.getElementById('otherCityBox').classList.add('is-hidden');
      clearTimeout(citySearchTimer);
      citySearchTimer = setTimeout(function () {
        renderCityDropdown(cityInput.value);
      }, 150);
    });
    cityDropdown.addEventListener('click', function (e) {
      var opt = e.target.closest('[data-city-code]');
      if (!opt) return;
      selectCityByCode(opt.getAttribute('data-city-code'));
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.city-picker')) {
        cityDropdown.classList.add('is-hidden');
      }
    });

    // Dynamic email reveal when 2031 message has input
    var fmEl = document.getElementById('futureMessage');
    if (fmEl) {
      fmEl.addEventListener('input', syncCapsuleEmailVisibility);
    }

    var capsuleCb = document.getElementById('consentCapsule');
    if (capsuleCb) {
      capsuleCb.addEventListener('change', syncEmailRequiredStar);
    }

    var privacyCb = document.getElementById('consentPrivacy');
    if (privacyCb) {
      privacyCb.addEventListener('change', syncSubmitAvailability);
    }

    ['whatHappened', 'howItFeelsNow', 'futureMessage'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', updateCharCounters);
    });

    document.getElementById('dotForm').addEventListener('submit', handleFormSubmit);

    document.getElementById('postDownloadBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      cardMod.renderCardCanvas(state.submittedDot, state.lang, '4:5', function (canvas) {
        var name = 'achk-paper-' + (state.submittedDot.destinationCode || 'story').toLowerCase() + '-' + state.submittedDot.year + '-4x5.png';
        cardMod.downloadCanvas(canvas, name);
      });
    });
    document.getElementById('postCopyBtn').addEventListener('click', function () {
      if (!state.submittedDot) return;
      var text = cardMod.formatCardCopyText(state.submittedDot, state.lang);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          document.getElementById('postCardStatus').textContent = t('cardCopied');
        });
      }
    });

    document.addEventListener('click', function (e) {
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
      cardMod.shareToStoryOrFallback(state.modalDot, state.lang, function () {
        document.getElementById('shareModalStatus').textContent = t('shareStoryFallback');
      });
    });

    document.getElementById('modalDownloadStoryBtn').addEventListener('click', function () {
      if (!state.modalDot) return;
      cardMod.renderCardCanvas(state.modalDot, state.lang, '9:16', function (canvas) {
        var name = 'achk-paper-' + (state.modalDot.destinationCode || 'story').toLowerCase() + '-' + state.modalDot.year + '-9x16.png';
        cardMod.downloadCanvas(canvas, name);
      });
    });

    document.getElementById('modalDownloadFeedBtn').addEventListener('click', function () {
      if (!state.modalDot) return;
      cardMod.renderCardCanvas(state.modalDot, state.lang, '4:5', function (canvas) {
        var name = 'achk-paper-' + (state.modalDot.destinationCode || 'story').toLowerCase() + '-' + state.modalDot.year + '-4x5.png';
        cardMod.downloadCanvas(canvas, name);
      });
    });

    document.getElementById('modalCopyLinkBtn').addEventListener('click', function () {
      if (!state.modalDot) return;
      var shareUrl = global.location.origin + global.location.pathname + '#dot-' + state.modalDot.submissionId;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(function () {
          document.getElementById('shareModalStatus').textContent = t('shareLinkCopied');
        });
      }
    });
  }

  function init() {
    state.lang = getSavedLang();
    if (cfg.RESOURCE_HUB_URL) document.getElementById('footerHubLink').href = cfg.RESOURCE_HUB_URL;
    if (cfg.ACHK_SITE_URL) document.getElementById('footerSiteLink').href = cfg.ACHK_SITE_URL;

    applyFallbackFormSwitch();
    applyTimeCapsuleFlag();
    syncCapsuleEmailVisibility();
    syncSubmitAvailability();

    mapCtrl = global.ACHK_MAP.createMapController(document.getElementById('mapStage'), {
      onSelectCity: function (group) {
        openCityPanelByKey(group.key);
      }
    });

    bindEvents();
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
