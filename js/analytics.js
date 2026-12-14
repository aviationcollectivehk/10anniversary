/* Aviation Collective HK — 10th Anniversary Portal Analytics (GTM / GA4 dataLayer)
   All custom events push to window.dataLayer with prefix "achk_".
   Add ?debug_tracking=1 to the URL to log every event to DevTools Console. */
(function (global) {
  'use strict';

  global.dataLayer = global.dataLayer || [];
  var isDebug = false;
  try {
    isDebug = new URLSearchParams(global.location.search).get('debug_tracking') === '1';
  } catch (e) {}

  function track(eventName, params) {
    if (!eventName) return;
    var payload = {
      event: String(eventName),
      portal: 'achk10',
      lang: (document.documentElement && document.documentElement.lang) || 'en'
    };
    if (params && typeof params === 'object') {
      Object.keys(params).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
          payload[k] = params[k];
        }
      });
    }
    global.dataLayer.push(payload);
    if (isDebug && global.console && global.console.info) {
      global.console.info('[ACHK Track]', payload.event, payload);
    }
  }

  global.ACHK_TRACK = track;

  function bindDelegatedTracking() {
    var formStarted = false;
    var dotForm = document.getElementById('dotForm');
    if (dotForm) {
      var markFormStart = function () {
        if (formStarted) return;
        formStarted = true;
        track('achk_form_start');
      };
      dotForm.addEventListener('input', markFormStart, { once: true });
      dotForm.addEventListener('change', markFormStart, { once: true });
    }

    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('a, button') : null;
      if (!el) return;
      var id = el.id || '';

      // Primary CTAs & Navigation
      if (id === 'heroCtaBtn') return track('achk_cta_click', { cta_id: 'hero_leave_pass' });
      if (id === 'navAddLink') return track('achk_cta_click', { cta_id: 'nav_add_story' });
      if (el.matches('.hero-actions .btn-secondary')) return track('achk_cta_click', { cta_id: 'hero_enter_archive' });
      if (el.hasAttribute('data-open-about')) return track('achk_cta_click', { cta_id: 'nav_about' });
      if (id === 'randomStoryBtn') return track('achk_random_story_click');

      // Language Switch
      if (id === 'langEnBtn' || id === 'langZhBtn') {
        return track('achk_lang_switch', { target_lang: el.getAttribute('data-lang') || '' });
      }

      // Hero 3D Card Interaction
      if (el.hasAttribute('data-hero-theme')) {
        return track('achk_hero_card_interact', { action: 'theme_switch', value: el.getAttribute('data-hero-theme') });
      }
      if (el.classList.contains('hero-mem-dot')) {
        return track('achk_hero_card_interact', { action: 'dot_click', value: el.getAttribute('data-mem-idx') });
      }

      // Card Customisation (Reader, Share Modal, Post-Submit, Collector's Passport)
      if (el.hasAttribute('data-reader-layout')) return track('achk_card_customize', { surface: 'reader', change_type: 'layout', value: el.getAttribute('data-reader-layout') });
      if (el.hasAttribute('data-reader-theme')) return track('achk_card_customize', { surface: 'reader', change_type: 'theme', value: el.getAttribute('data-reader-theme') });
      if (el.hasAttribute('data-reader-format')) return track('achk_card_customize', { surface: 'reader', change_type: 'format', value: el.getAttribute('data-reader-format') });
      if (el.hasAttribute('data-reader-variant')) return track('achk_card_customize', { surface: 'reader', change_type: 'variant', value: el.getAttribute('data-reader-variant') });
      if (el.hasAttribute('data-modal-layout')) return track('achk_card_customize', { surface: 'share_modal', change_type: 'layout', value: el.getAttribute('data-modal-layout') });
      if (el.hasAttribute('data-modal-theme')) return track('achk_card_customize', { surface: 'share_modal', change_type: 'theme', value: el.getAttribute('data-modal-theme') });
      if (el.hasAttribute('data-modal-format')) return track('achk_card_customize', { surface: 'share_modal', change_type: 'format', value: el.getAttribute('data-modal-format') });
      if (el.hasAttribute('data-post-layout')) return track('achk_card_customize', { surface: 'post_submit', change_type: 'layout', value: el.getAttribute('data-post-layout') });
      if (el.hasAttribute('data-post-theme')) return track('achk_card_customize', { surface: 'post_submit', change_type: 'theme', value: el.getAttribute('data-post-theme') });
      if (el.hasAttribute('data-post-format')) return track('achk_card_customize', { surface: 'post_submit', change_type: 'format', value: el.getAttribute('data-post-format') });
      if (el.hasAttribute('data-collector-format')) return track('achk_card_customize', { surface: 'collector_passport', change_type: 'format', value: el.getAttribute('data-collector-format') });
      if (el.hasAttribute('data-collector-theme')) return track('achk_card_customize', { surface: 'collector_passport', change_type: 'theme', value: el.getAttribute('data-collector-theme') });

      // Downloads & Shares
      if (id === 'readerDownloadCardBtn') return track('achk_card_download', { surface: 'reader' });
      if (id === 'modalDownloadBtn') return track('achk_card_download', { surface: 'share_modal' });
      if (id === 'postSubmitDownloadBtn') return track('achk_card_download', { surface: 'post_submit' });
      if (id === 'downloadCollectorPassportBtn') {
        var nameInput = document.getElementById('collectorNameInput');
        var activeFmt = document.querySelector('#collectorFmtRow .is-active');
        var activeTheme = document.querySelector('#collectorThemeRow .is-active');
        return track('achk_collector_passport_download', {
          format: activeFmt ? activeFmt.getAttribute('data-collector-format') : '9:16',
          theme: activeTheme ? activeTheme.getAttribute('data-collector-theme') : 'paper',
          has_custom_name: Boolean(nameInput && nameInput.value && nameInput.value.trim())
        });
      }
      if (id === 'readerDockShareBtn' || id === 'readerShareBtn') return track('achk_card_share', { surface: 'reader', method: 'native_share' });
      if (id === 'modalShareBtn') return track('achk_card_share', { surface: 'share_modal', method: 'native_share' });
      if (id === 'modalCopyLinkBtn') return track('achk_card_share', { surface: 'share_modal', method: 'copy_link' });
      if (id === 'modalCopyImageBtn') return track('achk_card_share', { surface: 'share_modal', method: 'copy_image' });
      if (id === 'postSubmitShareBtn') return track('achk_card_share', { surface: 'post_submit', method: 'native_share' });

      // Companion Invite
      if (id === 'readerInviteBtn') return track('achk_companion_invite', { source: 'reader' });
      if (id === 'postSubmitInviteBtn') return track('achk_companion_invite', { source: 'post_submit' });
      if (el.classList.contains('dot-invite-btn')) return track('achk_companion_invite', { source: 'archive' });
    });

    // Archive & Map Filters
    var reasonSel = document.getElementById('archiveReasonFilter');
    if (reasonSel) {
      reasonSel.addEventListener('change', function () {
        track('achk_filter_use', { filter_type: 'reason', value: reasonSel.value || 'all' });
      });
    }
    var yearSel = document.getElementById('archiveYearFilter');
    if (yearSel) {
      yearSel.addEventListener('change', function () {
        track('achk_filter_use', { filter_type: 'year', value: yearSel.value || 'all' });
      });
    }
    var searchInp = document.getElementById('archiveSearchInput');
    if (searchInp) {
      var searchTimer = null;
      searchInp.addEventListener('input', function () {
        if (searchTimer) clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
          var q = String(searchInp.value || '').trim();
          if (q.length >= 2) track('achk_filter_use', { filter_type: 'search', query_length: q.length });
        }, 700);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindDelegatedTracking);
  } else {
    bindDelegatedTracking();
  }
})(window);
