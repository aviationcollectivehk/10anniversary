/* Aviation Collective HK - Portal Configuration
   Update WEB_APP_URL after deploying apps-script/Code.gs as a Web App. */
(function (global) {
  'use strict';

  global.ACHK_PORTAL_CONFIG = {
    /* Replace with your deployed Google Apps Script Web App URL:
       e.g. 'https://script.google.com/macros/s/AKfycb.../exec'
       Leave empty '' to preview locally with the 3 example seed rows (localhost only). */
    WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbyl6_Dsd9PAgg2oV2mOUE1kOB1VD2cLBfzGSo5G-CN3oAjkBrnQ1qbxZk8tDQ3XBiVU/exec',

    /* Launch-day fallback: if the portal form fails during a traffic spike,
       paste a Google Form URL pointed at the same Sheet here.
       When non-empty, "Add your dot" links directly to this form while the map stays live. */
    FALLBACK_GOOGLE_FORM_URL: '',

    /* Map refresh interval in milliseconds (max once per 5 minutes). */
    REFRESH_INTERVAL_MS: 5 * 60 * 1000,

    /* Flexible multimedia slot below the hero button, above the map.
       mode:
         'placeholder' -> shows a small plain text note "Video invitation coming soon" / "影片邀請即將推出"
         'video'       -> plays a vertical 9:16 video (no autoplay, muted=false, controls=true)
         'image'       -> shows a 4:5 or 9:16 photo with credit line
         'hidden'      -> removes the slot cleanly with no empty box on launch day */
    MEDIA_SLOT: {
      mode: 'placeholder',
      src: '',
      poster: '',
      aspect: '9/16',
      altEn: 'Some Paper Still Travels invitation',
      altZh: '紙上重逢邀請',
      creditEn: '',
      creditZh: ''
    },

    /* Exact ACHK master logo + 10th anniversary mark for shareable canvas cards (native aspect ratio preserved). */
    CARD_LOGO: {
      src: 'assets/achk-logo-coloured-cropped.png',
      fallbackSrc: 'assets/achk-logo.png',
      width: 186,
      height: 48,
      x: 84,
      y: 72
    },
    CARD_ANNI_MARK: {
      src: 'assets/10-anni-aviation-blue.png',
      size: 48
    },

    /* Public links */
    RESOURCE_HUB_URL: 'https://achk-resourcehub.vercel.app',
    ACHK_SITE_URL: 'https://aviationcollective.wixsite.com/achk/',
    CONTACT_EMAIL: 'enquiries.aviationcollective@gmail.com',

    /* Hide the story counter ticker until total published stories reach this threshold.
       Set to 0 to always show, or raise/lower anytime. */
    STORY_COUNTER_MIN_THRESHOLD: 15,

    /* Feature flags */
    TIME_CAPSULE_ENABLED: true
  };
})(window);
