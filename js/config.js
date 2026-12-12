/* Aviation Collective HK - Portal Configuration
   Update WEB_APP_URL after deploying apps-script/Code.gs as a Web App. */
(function (global) {
  'use strict';

  global.ACHK_PORTAL_CONFIG = {
    /* Deployed Google Apps Script Web App URL: */
    WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbyl6_Dsd9PAgg2oV2mOUE1kOB1VD2cLBfzGSo5G-CN3oAjkBrnQ1qbxZk8tDQ3XBiVU/exec',

    /* Canonical site base URL (single source of truth for QR links, share, invite, and copy link).
       Update this single constant when switching Vercel domains. */
    BASE_URL: 'https://achk10.vercel.app',

    /* Optional custom domain shown on generated travel cards.
       Leave empty '' to automatically use the live site's current domain (window.location.host). */
    SITE_DISPLAY_DOMAIN: '',

    /* Launch-day fallback: if the portal form fails during a traffic spike,
       paste a Google Form URL pointed at the same Sheet here. */
    FALLBACK_GOOGLE_FORM_URL: '',

    /* Map refresh interval in milliseconds (max once per 5 minutes). */
    REFRESH_INTERVAL_MS: 5 * 60 * 1000,

    /* Flexible multimedia slot below the hero button, above the map.
       mode: 'placeholder' | 'video' | 'image' | 'hidden' */
    MEDIA_SLOT: {
      mode: 'hidden',
      src: '',
      poster: '',
      aspect: '9/16',
      altEn: 'Some Paper Still Travels invitation',
      altZh: '紙上重逢邀請',
      creditEn: '',
      creditZh: ''
    },

    /* Master logos for shareable canvas cards (cropped, native aspect ratio preserved). */
    CARD_LOGO: {
      src: 'assets/achk-logo-coloured-cropped.png',
      fallbackSrc: 'assets/achk-logo.png',
      width: 186,
      height: 48,
      x: 84,
      y: 72
    },
    CARD_ANNI_MARK: {
      src: 'assets/10-anni-aviation-blue-cropped.png',
      size: 48
    },

    /* Public links */
    RESOURCE_HUB_URL: 'https://achk-resourcehub.vercel.app',
    ACHK_SITE_URL: 'https://aviationcollective.wixsite.com/achk/',
    CONTACT_EMAIL: 'enquiries.aviationcollective@gmail.com',

    /* Hide the story counter ticker until total published stories reach this threshold. */
    STORY_COUNTER_MIN_THRESHOLD: 15,

    /* Feature flags */
    TIME_CAPSULE_ENABLED: true
  };
})(window);
