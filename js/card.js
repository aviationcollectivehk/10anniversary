/* In-browser archival keepsake travel card generator (v43)
   Canvas 1080x1920 (9:16 Instagram Story) & 1080x1350 (4:5 Feed post).
   Separated 4 Layouts x 4 Colour Palettes (16 combinations):
   Layouts:
   - 'boarding' : 2026 Apple Wallet Boarding Pass
   - 'passport' : Passport Visa Page with Japan Landing-Permission-inspired Sticker
   - 'postcard' : Vintage Par Avion Postcard (natural P.S. reflection, no UI bar)
   - 'luggage'  : Authentic Airport Thermal-Printed Bag Tag
   Colours: 'paper' (Cream), 'dusk' (Airmail Blue), 'golden' (Kraft), 'obsidian' (Charcoal) */
(function (global) {
  'use strict';

  var cachedLogoColoured = null;
  var cachedLogoWhite = null;
  var cachedAnniBlue = null;
  var cachedAnniWhite = null;
  var cachedHkUvBackdrop = null;
  var assetsLoaded = false;
  var assetQueue = [];

  var LAYOUTS = ['boarding', 'passport', 'postcard', 'luggage'];
  var LAYOUT_VARIANTS = {
    boarding: ['wallet', 'archival'],
    passport: ['stamp', 'sticker', 'schengen', 'schengen_exit', 'maldives', 'adelaide', 'uk', 'us', 'au', 'sg', 'hk_uv'],
    postcard: ['vintage', 'minimal'],
    luggage: ['minimal', 'airport']
  };
  var DEFAULT_VARIANTS = {
    boarding: 'wallet',
    passport: 'stamp',
    postcard: 'vintage',
    luggage: 'minimal'
  };

  var THEMES = {
    paper: {
      id: 'paper',
      isDarkCard: false,
      coverBg: '#E6DFD3',
      coverBgEnd: '#D4C8B6',
      coverInk: 'rgba(58, 49, 38, 0.58)',
      coverLine: 'rgba(37, 143, 188, 0.16)',
      passBg: '#FCFBF8',
      passBgEnd: '#F5F2EB',
      passStroke: 'rgba(25, 31, 40, 0.10)',
      passShadow: 'rgba(26, 22, 16, 0.16)',
      walletHeaderBg: '#258FBC',
      walletHeaderBgEnd: '#1D6C8F',
      walletHeaderInk: '#FFFFFF',
      walletTileBg: '#F1EFEA',
      skyTop: '#EAF4FA',
      skyBot: '#D8ECF6',
      skyCodeInk: '#191F28',
      skyCityInk: '#3A586E',
      skyAccent: '#258FBC',
      skyArc: 'rgba(37, 143, 188, 0.42)',
      silhouette: 'rgba(29, 108, 143, 0.26)',
      silhouetteCut: '#DDF0F9',
      stampBg: '#1D6C8F',
      stampRed: 'rgba(164, 52, 46, 0.80)',
      guilloche: 'rgba(37, 143, 188, 0.10)',
      stickerBg: '#FAF9F4',
      stickerLine: 'rgba(37, 143, 188, 0.24)',
      tagBarBg: '#191F28',
      tagBarInk: '#FFFFFF',
      titleInk: '#191F28',
      bodyInk: '#27313E',
      subInk: '#4A5664',
      mutedInk: '#6E7A88',
      accent: '#258FBC',
      medallionBg: '#1D6C8F',
      topBar: '#258FBC',
      divider: 'rgba(25, 31, 40, 0.10)',
      barcodeInk: 'rgba(25, 31, 40, 0.88)',
      airmailTrim: false,
      grainAlpha: 0.035
    },
    dusk: {
      id: 'dusk',
      isDarkCard: false,
      coverBg: '#1D6C8F',
      coverBgEnd: '#12465E',
      coverInk: 'rgba(235, 246, 252, 0.78)',
      coverLine: 'rgba(137, 195, 225, 0.28)',
      passBg: '#EAF4FA',
      passBgEnd: '#D8EAF5',
      passStroke: 'rgba(29, 108, 143, 0.22)',
      passShadow: 'rgba(10, 36, 52, 0.44)',
      walletHeaderBg: '#165571',
      walletHeaderBgEnd: '#0E3B50',
      walletHeaderInk: '#FFFFFF',
      walletTileBg: '#D4E7F3',
      skyTop: '#CBE4F4',
      skyBot: '#B2D6EC',
      skyCodeInk: '#0D2234',
      skyCityInk: '#1E4C66',
      skyAccent: '#165571',
      skyArc: 'rgba(22, 85, 113, 0.48)',
      silhouette: 'rgba(22, 85, 113, 0.22)',
      silhouetteCut: '#BCDCEE',
      stampBg: '#1D6C8F',
      stampRed: 'rgba(166, 52, 48, 0.84)',
      guilloche: 'rgba(29, 108, 143, 0.14)',
      stickerBg: '#F4FAFD',
      stickerLine: 'rgba(29, 108, 143, 0.28)',
      tagBarBg: '#144963',
      tagBarInk: '#FFFFFF',
      titleInk: '#0E2436',
      bodyInk: '#173145',
      subInk: '#345870',
      mutedInk: '#547890',
      accent: '#1D6C8F',
      medallionBg: '#1D6C8F',
      topBar: '#1D6C8F',
      divider: 'rgba(22, 85, 113, 0.16)',
      barcodeInk: 'rgba(14, 36, 54, 0.90)',
      airmailTrim: false,
      grainAlpha: 0.035
    },
    golden: {
      id: 'golden',
      isDarkCard: false,
      coverBg: '#36291D',
      coverBgEnd: '#221911',
      coverInk: 'rgba(238, 222, 196, 0.68)',
      coverLine: 'rgba(238, 222, 196, 0.16)',
      passBg: '#F4E5CA',
      passBgEnd: '#E5CFA9',
      passStroke: 'rgba(54, 40, 26, 0.18)',
      passShadow: 'rgba(14, 9, 5, 0.44)',
      walletHeaderBg: '#7A4326',
      walletHeaderBgEnd: '#592E18',
      walletHeaderInk: '#FDF7EE',
      walletTileBg: '#E6D3B3',
      skyTop: '#E2C9A2',
      skyBot: '#D1B183',
      skyCodeInk: '#261A10',
      skyCityInk: '#5B422B',
      skyAccent: '#8C4327',
      skyArc: 'rgba(140, 67, 39, 0.44)',
      silhouette: 'rgba(84, 54, 26, 0.22)',
      silhouetteCut: '#D6B78B',
      stampBg: '#8C4327',
      stampRed: 'rgba(140, 67, 39, 0.84)',
      guilloche: 'rgba(122, 67, 38, 0.11)',
      stickerBg: '#FAF0DC',
      stickerLine: 'rgba(122, 67, 38, 0.24)',
      tagBarBg: '#362619',
      tagBarInk: '#FBF3E4',
      titleInk: '#241910',
      bodyInk: '#2E2116',
      subInk: '#594533',
      mutedInk: '#7A644E',
      accent: '#8C4327',
      medallionBg: '#7A4326',
      topBar: '#7A4326',
      divider: 'rgba(46, 33, 22, 0.15)',
      barcodeInk: 'rgba(36, 25, 16, 0.90)',
      airmailTrim: true,
      grainAlpha: 0.055
    },
    obsidian: {
      id: 'obsidian',
      isDarkCard: true,
      coverBg: '#0E1218',
      coverBgEnd: '#07090D',
      coverInk: 'rgba(226, 234, 244, 0.62)',
      coverLine: 'rgba(137, 195, 225, 0.16)',
      passBg: '#1D2430',
      passBgEnd: '#151B24',
      passStroke: 'rgba(255, 255, 255, 0.14)',
      passShadow: 'rgba(0, 0, 0, 0.68)',
      walletHeaderBg: '#10151D',
      walletHeaderBgEnd: '#0A0D13',
      walletHeaderInk: '#FFFFFF',
      walletTileBg: '#273040',
      skyTop: '#131A24',
      skyBot: '#1F2A38',
      skyCodeInk: '#F5F8FC',
      skyCityInk: '#B8C7D6',
      skyAccent: '#89C3E1',
      skyArc: 'rgba(137, 195, 225, 0.48)',
      silhouette: 'rgba(155, 208, 236, 0.34)',
      silhouetteCut: '#1B2532',
      stampBg: '#258FBC',
      stampRed: 'rgba(235, 118, 112, 0.88)',
      guilloche: 'rgba(137, 195, 225, 0.10)',
      stickerBg: '#F6F8FB',
      stickerLine: 'rgba(29, 108, 143, 0.24)',
      tagBarBg: '#0E131A',
      tagBarInk: '#FFFFFF',
      titleInk: '#F5F8FC',
      bodyInk: '#E3EAF2',
      subInk: '#B4C2D2',
      mutedInk: '#8EA0B4',
      accent: '#89C3E1',
      medallionBg: '#258FBC',
      topBar: '#258FBC',
      divider: 'rgba(255, 255, 255, 0.14)',
      barcodeInk: 'rgba(240, 245, 250, 0.90)',
      airmailTrim: false,
      grainAlpha: 0.03
    }
  };


  var JAPAN_IATA_CODES = {
    NRT: 1, HND: 1, TYO: 1, KIX: 1, ITM: 1, OSA: 1, CTS: 1, SPK: 1, FUK: 1, OKA: 1,
    HIJ: 1, NGO: 1, KOJ: 1, SDJ: 1, TAK: 1, OKJ: 1, KMQ: 1, UKB: 1, NGS: 1, OIT: 1,
    MYJ: 1, KMI: 1, KMJ: 1, AOJ: 1, AXT: 1, HKD: 1, ASJ: 1, ISG: 1, MMY: 1, TOY: 1,
    FKS: 1, NGT: 1, SHM: 1, TKS: 1, KCZ: 1, UBJ: 1, IWK: 1, YGJ: 1, TJH: 1, FSZ: 1,
    OBO: 1, AKJ: 1, KUH: 1, MMB: 1, WKJ: 1, MSJ: 1, GAJ: 1, HNA: 1, ONJ: 1, SYO: 1,
    KIJ: 1, NKM: 1, HSG: 1, TNE: 1, KUM: 1, OGN: 1, IZO: 1, IWJ: 1, TTJ: 1, OIM: 1
  };

  function isJapanDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code && JAPAN_IATA_CODES[code]) return true;
    var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(code || dot.destination);
    if (cityObj) {
      if (cityObj.code && JAPAN_IATA_CODES[String(cityObj.code).toUpperCase()]) return true;
      var reg = String(cityObj.region || '').toLowerCase();
      if (reg === 'japan' || reg.indexOf('japan') !== -1) return true;
    }
    var destRaw = String(dot.destination || '').toLowerCase();
    if (destRaw.indexOf('japan') !== -1 || destRaw.indexOf('日本') !== -1) return true;
    return false;
  }

  var SCHENGEN_IATA_TO_CODE = {
    // France (F)
    CDG: 'F', ORY: 'F', NCE: 'F', LYS: 'F', MRS: 'F', TLS: 'F', BOD: 'F', NTE: 'F', SXB: 'F',
    // Germany (D)
    FRA: 'D', MUC: 'D', BER: 'D', TXL: 'D', SXF: 'D', DUS: 'D', HAM: 'D', CGN: 'D', STR: 'D', HAJ: 'D', NUE: 'D',
    // Italy (I)
    MXP: 'I', LIN: 'I', BGY: 'I', FCO: 'I', CIA: 'I', VCE: 'I', NAP: 'I', FLR: 'I', PSA: 'I', BLQ: 'I', TRN: 'I', CTA: 'I', PMO: 'I', VRN: 'I',
    // Spain (E)
    MAD: 'E', BCN: 'E', PMI: 'E', AGP: 'E', SVQ: 'E', VLC: 'E', BIO: 'E', ALC: 'E', IBZ: 'E', TFS: 'E', LPA: 'E',
    // Netherlands (NL)
    AMS: 'NL', RTM: 'NL', EIN: 'NL',
    // Switzerland (CH)
    ZRH: 'CH', GVA: 'CH', BSL: 'CH', BRN: 'CH',
    // Austria (A)
    VIE: 'A', SZG: 'A', INN: 'A', GRZ: 'A',
    // Portugal (P)
    LIS: 'P', OPO: 'P', FAO: 'P', FNC: 'P', PDL: 'P',
    // Greece (GR)
    ATH: 'GR', SKG: 'GR', HER: 'GR', JTR: 'GR', JMK: 'GR', RHO: 'GR', CFU: 'GR',
    // Belgium (B) & Luxembourg (L)
    BRU: 'B', CRL: 'B', ANR: 'B', LUX: 'L',
    // Nordics (S, N, DK, FIN, IS)
    ARN: 'S', GOT: 'S', MMX: 'S',
    OSL: 'N', BGO: 'N', TOS: 'N', TRD: 'N', SVG: 'N',
    CPH: 'DK', BLL: 'DK', AAL: 'DK',
    HEL: 'FIN', RVN: 'FIN', TMP: 'FIN', OUL: 'FIN',
    KEF: 'IS', RKV: 'IS',
    // Central, Eastern & Baltic Schengen
    WAW: 'PL', KRK: 'PL', GDN: 'PL', WRO: 'PL', KTW: 'PL', POZ: 'PL',
    PRG: 'CZ', BRQ: 'CZ', BUD: 'H', BTS: 'SK', LJU: 'SLO',
    ZAG: 'HR', DBV: 'HR', SPU: 'HR', ZAD: 'HR',
    TLL: 'EST', RIX: 'LV', VNO: 'LT', KUN: 'LT',
    MLA: 'MT', OTP: 'RO', CLJ: 'RO', SOF: 'BG', VAR: 'BG', BOJ: 'BG'
  };

  var SCHENGEN_REGION_TO_CODE = {
    france: 'F', germany: 'D', italy: 'I', spain: 'E', netherlands: 'NL',
    switzerland: 'CH', austria: 'A', portugal: 'P', greece: 'GR', belgium: 'B',
    luxembourg: 'L', sweden: 'S', norway: 'N', denmark: 'DK', finland: 'FIN',
    iceland: 'IS', poland: 'PL', czechia: 'CZ', 'czech republic': 'CZ', hungary: 'H',
    slovakia: 'SK', slovenia: 'SLO', croatia: 'HR', estonia: 'EST', latvia: 'LV',
    lithuania: 'LT', malta: 'MT', romania: 'RO', bulgaria: 'BG', liechtenstein: 'FL'
  };

  function getSchengenCountryCode(dot) {
    if (!dot) return '';
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code && SCHENGEN_IATA_TO_CODE[code]) return SCHENGEN_IATA_TO_CODE[code];
    var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(code || dot.destination);
    if (cityObj) {
      if (cityObj.code && SCHENGEN_IATA_TO_CODE[String(cityObj.code).toUpperCase()]) {
        return SCHENGEN_IATA_TO_CODE[String(cityObj.code).toUpperCase()];
      }
      var reg = String(cityObj.region || '').trim().toLowerCase();
      if (SCHENGEN_REGION_TO_CODE[reg]) return SCHENGEN_REGION_TO_CODE[reg];
    }
    var destRaw = String(dot.destination || '').toLowerCase();
    var keys = Object.keys(SCHENGEN_REGION_TO_CODE);
    for (var i = 0; i < keys.length; i++) {
      if (destRaw.indexOf(keys[i]) !== -1) return SCHENGEN_REGION_TO_CODE[keys[i]];
    }
    return '';
  }

  function isSchengenDestination(dot) {
    return Boolean(getSchengenCountryCode(dot));
  }

  function getSchengenOriginCode(dot) {
    if (!dot || !dot.origin) return '';
    var origStr = String(dot.origin || '').trim();
    if (!origStr) return '';
    var m = origStr.match(/\(([A-Z]{3})\)/i);
    var origCode = m ? m[1].toUpperCase() : (/^[A-Z]{3}$/i.test(origStr) ? origStr.toUpperCase() : '');
    return getSchengenCountryCode({ destinationCode: origCode, destination: origStr });
  }

  function isSchengenOrigin(dot) {
    return Boolean(getSchengenOriginCode(dot));
  }

  var MALDIVES_IATA_CODES = {
    MLE: true, GAN: true, HAQ: true, FVM: true, KDO: true, VAM: true, DRV: true, KDM: true, NMF: true, IFU: true
  };

  function isMaldivesDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code && MALDIVES_IATA_CODES[code]) return true;
    var citiesMod = global.ACHK_CITIES;
    var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
    if (cityObj) {
      if (cityObj.code && MALDIVES_IATA_CODES[String(cityObj.code).toUpperCase()]) return true;
      var reg = String(cityObj.region || '').toLowerCase();
      if (reg.indexOf('maldives') !== -1) return true;
    }
    var destRaw = String(dot.destination || '').toLowerCase();
    if (typeof destRaw.normalize === 'function') {
      try { destRaw = destRaw.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    }
    return destRaw.indexOf('maldives') !== -1 || destRaw.indexOf('male') === 0 || destRaw.indexOf('馬爾代夫') !== -1 || destRaw.indexOf('馬累') !== -1;
  }

  function isAdelaideDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code === 'ADL' || code === 'YPPF') return true;
    var citiesMod = global.ACHK_CITIES;
    var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
    if (cityObj && String(cityObj.code || '').toUpperCase() === 'ADL') return true;
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('adelaide') !== -1 || destRaw.indexOf('parafield') !== -1 || destRaw.indexOf('阿德萊德') !== -1;
  }

  var UK_IATA_CODES = {
    LHR: true, LGW: true, STN: true, LTN: true, LCY: true, LON: true,
    MAN: true, EDI: true, BHX: true, BRS: true, GLA: true, BFS: true, NCL: true, LPL: true, ABZ: true, CWL: true
  };
  function isUkDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code && UK_IATA_CODES[code]) return true;
    var citiesMod = global.ACHK_CITIES;
    var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
    if (cityObj) {
      if (cityObj.code && UK_IATA_CODES[String(cityObj.code).toUpperCase()]) return true;
      var reg = String(cityObj.region || '').toLowerCase();
      if (reg.indexOf('united kingdom') !== -1) return true;
    }
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('united kingdom') !== -1 || destRaw.indexOf('london') !== -1 || destRaw.indexOf('heathrow') !== -1 || destRaw.indexOf('英國') !== -1;
  }

  var US_IATA_CODES = {
    JFK: true, EWR: true, LGA: true, NYC: true, BOS: true, LAX: true, SFO: true, SEA: true, ORD: true, MDW: true,
    DFW: true, DAL: true, IAD: true, DCA: true, ATL: true, MIA: true, HNL: true, BWI: true, PHL: true, CLT: true,
    MCO: true, FLL: true, TPA: true, IAH: true, HOU: true, DEN: true, PHX: true, LAS: true, SAN: true, PDX: true,
    MSP: true, DTW: true, SLC: true, AUS: true, BNA: true, RDU: true, MSY: true, STL: true, MCI: true, SJC: true,
    OAK: true, SNA: true, SMF: true, IND: true, CMH: true, CVG: true, PIT: true, CLE: true, SAT: true, ANC: true, OGG: true
  };
  function isUsDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code && US_IATA_CODES[code]) return true;
    var citiesMod = global.ACHK_CITIES;
    var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
    if (cityObj) {
      if (cityObj.code && US_IATA_CODES[String(cityObj.code).toUpperCase()]) return true;
      var reg = String(cityObj.region || '').toLowerCase();
      if (reg.indexOf('united states') !== -1) return true;
    }
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('united states') !== -1 || /\busa\b/i.test(destRaw) || destRaw.indexOf('美國') !== -1;
  }

  var AU_IATA_CODES = {
    SYD: true, MEL: true, BNE: true, PER: true, ADL: true, CBR: true, OOL: true, CNS: true, HBA: true, DRW: true, AVV: true, TSV: true
  };
  function isAuDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code && AU_IATA_CODES[code]) return true;
    var citiesMod = global.ACHK_CITIES;
    var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
    if (cityObj) {
      if (cityObj.code && AU_IATA_CODES[String(cityObj.code).toUpperCase()]) return true;
      var reg = String(cityObj.region || '').toLowerCase();
      if (reg.indexOf('australia') !== -1) return true;
    }
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('australia') !== -1 || destRaw.indexOf('澳洲') !== -1;
  }

  function isHongKongDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code === 'HKG') return true;
    var citiesMod = global.ACHK_CITIES;
    var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
    if (cityObj && String(cityObj.code || '').toUpperCase() === 'HKG') return true;
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('hong kong') !== -1 || destRaw.indexOf('香港') !== -1;
  }

  function getHkHeritageEdition(dot) {
    if (!isHongKongDestination(dot)) return '';
    var yr = parseInt(dot.year, 10);
    if (!yr) return '';
    if (yr === 1998) return 'kaitak';
    if (yr === 2016) return 'goodbye';
    if (yr >= 1946 && ((yr - 1946) % 5 === 0)) return 'movebeyond';
    return '';
  }

  function isHkMilestoneYear(dot) {
    return Boolean(getHkHeritageEdition(dot));
  }

  function isSgDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code === 'SIN' || code === 'XSP') return true;
    var citiesMod = global.ACHK_CITIES;
    var cityObj = citiesMod && citiesMod.findCity ? citiesMod.findCity(dot.destinationCode || dot.destination) : null;
    if (cityObj && String(cityObj.code || '').toUpperCase() === 'SIN') return true;
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('singapore') !== -1 || destRaw.indexOf('changi') !== -1 || destRaw.indexOf('新加坡') !== -1;
  }

  function isToulouseDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code === 'TLS') return true;
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('toulouse') !== -1 || destRaw.indexOf('圖盧茲') !== -1;
  }

  function isSeattleDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code === 'SEA' || code === 'PAE') return true;
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('seattle') !== -1 || destRaw.indexOf('西雅圖') !== -1;
  }

  function isSintMaartenDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code === 'SXM') return true;
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('sint maarten') !== -1 || destRaw.indexOf('st maarten') !== -1 || destRaw.indexOf('st. maarten') !== -1 || destRaw.indexOf('聖馬丁') !== -1;
  }

  function isDokdoDestination(dot) {
    if (!dot) return false;
    var code = String(dot.destinationCode || '').trim().toUpperCase();
    if (code === 'PUS' || code === 'TAE' || code === 'USN' || code === 'KPO') return true;
    var destRaw = String(dot.destination || '').toLowerCase();
    return destRaw.indexOf('busan') !== -1 || destRaw.indexOf('daegu') !== -1 || destRaw.indexOf('ulsan') !== -1 || destRaw.indexOf('pohang') !== -1 || destRaw.indexOf('dokdo') !== -1 || destRaw.indexOf('ulleung') !== -1 || destRaw.indexOf('釜山') !== -1 || destRaw.indexOf('大邱') !== -1 || destRaw.indexOf('蔚山') !== -1 || destRaw.indexOf('浦項') !== -1 || destRaw.indexOf('獨島') !== -1 || destRaw.indexOf('鬱陵') !== -1;
  }


  /* Wrap full text into lines without ANY truncation or ellipsis (handles English words + CJK chars) */
  function wrapAllLines(ctx, text, maxW) {
    var raw = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!raw) return [];
    var paragraphs = raw.split('\n');
    var allLines = [];
    for (var p = 0; p < paragraphs.length; p++) {
      var para = paragraphs[p].trim();
      if (!para) continue;
      /* Split into tokens preserving spaces for Latin words and individual CJK characters */
      var tokens = [];
      var buf = '';
      for (var i = 0; i < para.length; i++) {
        var ch = para[i];
        var code = para.charCodeAt(i);
        var isCjk = (code >= 0x2E80 && code <= 0x9FFF) || (code >= 0xF900 && code <= 0xFAFF) || (code >= 0xFF00 && code <= 0xFFEF) || (code >= 0x3000 && code <= 0x30FF);
        if (ch === ' ') {
          if (buf) { tokens.push(buf); buf = ''; }
          tokens.push(' ');
        } else if (isCjk) {
          if (buf) { tokens.push(buf); buf = ''; }
          tokens.push(ch);
        } else {
          buf += ch;
        }
      }
      if (buf) tokens.push(buf);

      var line = '';
      for (var t = 0; t < tokens.length; t++) {
        var tok = tokens[t];
        if (!line && tok === ' ') continue;
        var candidate = line + tok;
        if (ctx.measureText(candidate).width <= maxW) {
          line = candidate;
        } else if (!line) {
          /* Single long word wider than maxW: break by character */
          var piece = '';
          for (var ci = 0; ci < tok.length; ci++) {
            if (piece && ctx.measureText(piece + tok[ci]).width > maxW) {
              allLines.push(piece);
              piece = tok[ci];
            } else {
              piece += tok[ci];
            }
          }
          line = piece;
        } else {
          allLines.push(line.replace(/\s+$/, ''));
          line = tok === ' ' ? '' : tok;
        }
      }
      if (line.replace(/\s+$/, '')) allLines.push(line.replace(/\s+$/, ''));
    }
    return allLines;
  }

  /* Draw a label value (such as Passenger/Holder display name) with ZERO truncation: auto-shrinks or wraps up to maxLines */
  function drawFittedValue(ctx, text, x, y, maxW, startFs, minFs, maxLines, fontWeight, fontSans) {
    var val = String(text || '').trim();
    if (!val) return;
    var fs = startFs;
    var lines = [];
    while (fs >= minFs) {
      ctx.font = fontWeight + ' ' + fs + 'px ' + fontSans;
      lines = wrapAllLines(ctx, val, maxW);
      if (lines.length <= maxLines) break;
      fs -= 1;
    }
    if (lines.length > maxLines) {
      /* Even at minFs, keep stepping down so full text is ALWAYS visible with zero truncation */
      while (fs > 10 && lines.length > maxLines) {
        fs -= 1;
        ctx.font = fontWeight + ' ' + fs + 'px ' + fontSans;
        lines = wrapAllLines(ctx, val, maxW);
      }
    }
    var lh = Math.round(fs * 1.22);
    var offsetY = lines.length > 1 ? -Math.round((lines.length - 1) * lh * 0.35) : 0;
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, y + offsetY + i * lh);
    }
  }

  /* Dedicated blue Mount Fuji graphic for Japan Landing Permission Sticker (always Mount Fuji on Sticker) */
  function drawJapanMountFuji(ctx, x, y, w, h, accentColor) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    var baseY = y + h - 4;
    var cx = x + w * 0.5;
    var peakY = y + h * 0.16;
    /* Outer mountain body */
    ctx.fillStyle = accentColor || '#1D6C8F';
    ctx.globalAlpha = 0.20;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.06, baseY);
    ctx.quadraticCurveTo(x + w * 0.32, y + h * 0.66, cx - w * 0.08, peakY);
    ctx.lineTo(cx + w * 0.08, peakY);
    ctx.quadraticCurveTo(x + w * 0.68, y + h * 0.66, x + w * 0.94, baseY);
    ctx.closePath();
    ctx.fill();
    /* Crisp snowcap ridge */
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.08, peakY);
    ctx.lineTo(cx + w * 0.08, peakY);
    ctx.lineTo(cx + w * 0.18, peakY + h * 0.24);
    ctx.lineTo(cx + w * 0.09, peakY + h * 0.18);
    ctx.lineTo(cx, peakY + h * 0.26);
    ctx.lineTo(cx - w * 0.09, peakY + h * 0.18);
    ctx.lineTo(cx - w * 0.18, peakY + h * 0.24);
    ctx.closePath();
    ctx.fill();
    /* Crisp Fuji contour outline */
    ctx.strokeStyle = accentColor || '#1D6C8F';
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.06, baseY);
    ctx.quadraticCurveTo(x + w * 0.32, y + h * 0.66, cx - w * 0.08, peakY);
    ctx.lineTo(cx + w * 0.08, peakY);
    ctx.quadraticCurveTo(x + w * 0.68, y + h * 0.66, x + w * 0.94, baseY);
    ctx.stroke();
    ctx.restore();
  }

  /* Draw QR code with clean contrast pad on dark themes + tiny 'SCAN' label only */
  function drawQrWithScanLabel(ctx, qrX, qrY, qrSize, url, theme, fontSans, forceLightBg) {
    if (theme.isDarkCard || forceLightBg) {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRectPath(ctx, qrX - 6, qrY - 6, qrSize + 12, qrSize + 12, 8);
      ctx.fill();
      ctx.restore();
      drawQrCode(ctx, qrX, qrY, qrSize, url, '#141B24');
    } else {
      drawQrCode(ctx, qrX, qrY, qrSize, url, theme.titleInk);
    }
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = forceLightBg ? '#546474' : theme.mutedInk;
    ctx.font = '700 12px ' + fontSans;
    ctx.fillText('SCAN', qrX + qrSize / 2, qrY + qrSize + (theme.isDarkCard || forceLightBg ? 20 : 18));
    ctx.restore();
  }

  var cachedGrainCanvas = null;
  function getGrainCanvas() {
    if (cachedGrainCanvas) return cachedGrainCanvas;
    var g = document.createElement('canvas');
    g.width = 64;
    g.height = 64;
    var gctx = g.getContext('2d');
    var imgData = gctx.createImageData(64, 64);
    var d = imgData.data;
    var seed = 1337;
    for (var i = 0; i < d.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) | 0;
      var v = (seed >>> 24) & 255;
      d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
    }
    gctx.putImageData(imgData, 0, 0);
    cachedGrainCanvas = g;
    return g;
  }

  function getDisplayDomain() {
    var cfg = global.ACHK_PORTAL_CONFIG || {};
    if (cfg.SITE_DISPLAY_DOMAIN && String(cfg.SITE_DISPLAY_DOMAIN).trim()) {
      return String(cfg.SITE_DISPLAY_DOMAIN).trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    }
    if (cfg.BASE_URL && String(cfg.BASE_URL).trim()) {
      return String(cfg.BASE_URL).trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    }
    if (global.location && global.location.host && global.location.host.indexOf('localhost') === -1 && global.location.host.indexOf('127.0.0.1') === -1) {
      return global.location.host;
    }
    return 'Aviation Collective HK';
  }

  function getStoryQrUrl(dot) {
    var cfg = global.ACHK_PORTAL_CONFIG || {};
    var base = '';
    if (cfg.SITE_DISPLAY_DOMAIN && String(cfg.SITE_DISPLAY_DOMAIN).trim()) {
      var dom = String(cfg.SITE_DISPLAY_DOMAIN).trim().replace(/\/+$/, '');
      base = /^https?:\/\//i.test(dom) ? dom : ('https://' + dom);
    } else if (cfg.BASE_URL && String(cfg.BASE_URL).trim()) {
      base = String(cfg.BASE_URL).trim().replace(/\/+$/, '');
    } else if (global.location && global.location.origin && /^https?:/i.test(global.location.origin)) {
      base = global.location.origin.replace(/\/+$/, '');
    }
    if (dot && dot.submissionId) {
      return base + '/?story=' + encodeURIComponent(String(dot.submissionId));
    }
    return base;
  }

  /* Pure-JS QR Code encoder (Byte mode, ECC Level M, Versions 1-6) */
  function makeQrMatrix(text) {
    var bytes = [];
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) { bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f)); }
      else { bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f)); }
    }
    var SPECS = [
      null,
      [1, 26, 10, 1, []],
      [2, 44, 16, 1, [6, 18]],
      [3, 70, 26, 1, [6, 22]],
      [4, 100, 18, 2, [6, 26]],
      [5, 134, 24, 2, [6, 30]],
      [6, 172, 16, 4, [6, 34]]
    ];
    var spec = null;
    for (var v = 1; v <= 6; v++) {
      var dataCap = SPECS[v][1] - SPECS[v][2] * SPECS[v][3];
      if (bytes.length + 2 <= dataCap) { spec = SPECS[v]; break; }
    }
    if (!spec) spec = SPECS[6];
    var ver = spec[0], totalCW = spec[1], ecCW = spec[2], blocks = spec[3], align = spec[4];
    var dataCW = totalCW - ecCW * blocks;
    if (bytes.length > dataCW - 2) bytes = bytes.slice(0, dataCW - 2);

    var bits = [];
    function pushBits(val, len) {
      for (var b = len - 1; b >= 0; b--) bits.push((val >>> b) & 1);
    }
    pushBits(4, 4);
    pushBits(bytes.length, 8);
    for (var bi = 0; bi < bytes.length; bi++) pushBits(bytes[bi], 8);
    var maxBits = dataCW * 8;
    for (var t = 0; t < 4 && bits.length < maxBits; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var data = [];
    for (var k = 0; k < bits.length; k += 8) {
      var val = 0;
      for (var b2 = 0; b2 < 8; b2++) val = (val << 1) | bits[k + b2];
      data.push(val);
    }
    var padBytes = [0xEC, 0x11], pi = 0;
    while (data.length < dataCW) { data.push(padBytes[pi % 2]); pi++; }

    var exp = new Array(512), log = new Array(256), x = 1;
    for (var g = 0; g < 255; g++) {
      exp[g] = x; log[x] = g;
      x <<= 1; if (x & 0x100) x ^= 0x11D;
    }
    for (var g2 = 255; g2 < 512; g2++) exp[g2] = exp[g2 - 255];
    function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : exp[log[a] + log[b]]; }
    function rsGenPoly(deg) {
      var poly = [1];
      for (var d = 0; d < deg; d++) {
        var next = [];
        for (var z = 0; z < poly.length + 1; z++) next.push(0);
        for (var j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], exp[d]);
        }
        poly = next;
      }
      return poly;
    }
    function rsEncode(msg, deg) {
      var gen = rsGenPoly(deg);
      var res = msg.slice();
      for (var z2 = 0; z2 < deg; z2++) res.push(0);
      for (var m = 0; m < msg.length; m++) {
        var coef = res[m];
        if (coef !== 0) {
          for (var j = 0; j < gen.length; j++) res[m + j] ^= gfMul(gen[j], coef);
        }
      }
      return res.slice(msg.length);
    }

    var blockLen = Math.floor(dataCW / blocks);
    var dBlocks = [], eBlocks = [];
    for (var bl = 0; bl < blocks; bl++) {
      var slice = data.slice(bl * blockLen, (bl + 1) * blockLen);
      dBlocks.push(slice);
      eBlocks.push(rsEncode(slice, ecCW));
    }
    var finalCW = [];
    for (var i1 = 0; i1 < blockLen; i1++) for (var bl1 = 0; bl1 < blocks; bl1++) finalCW.push(dBlocks[bl1][i1]);
    for (var i2 = 0; i2 < ecCW; i2++) for (var bl2 = 0; bl2 < blocks; bl2++) finalCW.push(eBlocks[bl2][i2]);

    var size = ver * 4 + 17;
    var mat = [], isFunc = [];
    for (var r = 0; r < size; r++) {
      var rowArr = [], funcArr = [];
      for (var cc0 = 0; cc0 < size; cc0++) { rowArr.push(0); funcArr.push(false); }
      mat.push(rowArr); isFunc.push(funcArr);
    }
    function setFunc(r, c, val) { mat[r][c] = val ? 1 : 0; isFunc[r][c] = true; }
    function drawFinder(tr, tc) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var rr = tr + dr, cc = tc + dc;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          var inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          var dark = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(rr, cc, dark);
        }
      }
    }
    drawFinder(0, 0); drawFinder(0, size - 7); drawFinder(size - 7, 0);
    for (var ti = 8; ti < size - 8; ti++) { setFunc(6, ti, ti % 2 === 0); setFunc(ti, 6, ti % 2 === 0); }
    if (align.length) {
      for (var a1 = 0; a1 < align.length; a1++) {
        for (var a2 = 0; a2 < align.length; a2++) {
          var ar = align[a1], ac = align[a2];
          if (isFunc[ar][ac]) continue;
          for (var dr2 = -2; dr2 <= 2; dr2++) {
            for (var dc2 = -2; dc2 <= 2; dc2++) {
              setFunc(ar + dr2, ac + dc2, Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1);
            }
          }
        }
      }
    }
    setFunc(size - 8, 8, true);
    for (var f = 0; f < 9; f++) { if (!isFunc[8][f]) setFunc(8, f, false); if (!isFunc[f][8]) setFunc(f, 8, false); }
    for (var f2 = size - 8; f2 < size; f2++) { if (!isFunc[8][f2]) setFunc(8, f2, false); if (!isFunc[f2][8]) setFunc(f2, 8, false); }

    var bitIdx = 0, totalBits = finalCW.length * 8;
    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      var upward = (((size - 1 - col) >> 1) % 2 === 0);
      for (var step = 0; step < size; step++) {
        var row = upward ? (size - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var cc2 = col - dx;
          if (isFunc[row][cc2]) continue;
          var bit = 0;
          if (bitIdx < totalBits) {
            bit = (finalCW[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          if (((row + cc2) % 2) === 0) bit ^= 1;
          mat[row][cc2] = bit;
        }
      }
    }

    var fmt = 0x5412;
    for (var fb = 0; fb < 15; fb++) {
      var bval = (fmt >>> fb) & 1;
      if (fb < 6) mat[fb][8] = bval;
      else if (fb < 8) mat[fb + 1][8] = bval;
      else mat[size - 15 + fb][8] = bval;
      if (fb < 8) mat[8][size - 1 - fb] = bval;
      else if (fb === 8) mat[8][7] = bval;
      else mat[8][14 - fb] = bval;
    }
    return mat;
  }

  function drawQrCode(ctx, x, y, boxSize, url, fgColor) {
    var mat = makeQrMatrix(url);
    var n = mat.length;
    var pad = 10;
    var cell = (boxSize - pad * 2) / n;
    ctx.save();
    drawRoundedRectPath(ctx, x, y, boxSize, boxSize, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 25, 31, 0.12)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = fgColor || '#14191F';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c]) {
          ctx.fillRect(Math.floor(x + pad + c * cell), Math.floor(y + pad + r * cell), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    ctx.restore();
  }

  function loadImageOnce(src, fallbackSrc, cb) {
    if (!src) { cb(null); return; }
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () { cb(img); };
    img.onerror = function () {
      if (fallbackSrc) {
        var fb = new Image();
        fb.crossOrigin = 'anonymous';
        fb.onload = function () { cb(fb); };
        fb.onerror = function () { cb(null); };
        fb.src = fallbackSrc;
      } else { cb(null); }
    };
    img.src = src;
  }

  function loadBrandAssets(cb) {
    if (assetsLoaded) {
      cb(cachedLogoColoured, cachedLogoWhite, cachedAnniBlue, cachedAnniWhite);
      return;
    }
    assetQueue.push(cb);
    if (assetQueue.length > 1) return;

    var cfg = global.ACHK_PORTAL_CONFIG || {};
    var logoCfg = cfg.CARD_LOGO || {};
    var hasFontsApi = Boolean(global.document && global.document.fonts && typeof global.document.fonts.load === 'function');
    var pending = hasFontsApi ? 6 : 5;
    if (hasFontsApi) {
      var fontDone = false;
      function finishFonts() {
        if (fontDone) return;
        fontDone = true;
        doneOne();
      }
      Promise.all([
        global.document.fonts.load('400 24px "Garet"').catch(function () {}),
        global.document.fonts.load('700 48px "Garet"').catch(function () {})
      ]).then(finishFonts, finishFonts);
      setTimeout(finishFonts, 900);
    }
    function doneOne() {
      pending -= 1;
      if (pending <= 0) {
        assetsLoaded = true;
        assetQueue.forEach(function (fn) { fn(cachedLogoColoured, cachedLogoWhite, cachedAnniBlue, cachedAnniWhite); });
        assetQueue = [];
      }
    }
    loadImageOnce(logoCfg.src || 'assets/achk-logo-coloured-cropped.png', logoCfg.fallbackSrc || 'assets/achk-logo.png', function (img) { cachedLogoColoured = img; doneOne(); });
    loadImageOnce('assets/achk-logo-white-cropped.png', 'assets/achk-logo-white.png', function (img) { cachedLogoWhite = img; doneOne(); });
    loadImageOnce('assets/10-anni-aviation-blue-cropped.png', 'assets/10-anni-aviation-blue.png', function (img) { cachedAnniBlue = img; doneOne(); });
    loadImageOnce('assets/10-anni-white-cropped.png', 'assets/10-anni-white.png', function (img) { cachedAnniWhite = img; doneOne(); });
    loadImageOnce('assets/hk-uv-backdrop.jpg?v=51.38', 'assets/hk-uv-backdrop.jpg', function (img) { cachedHkUvBackdrop = img; doneOne(); });
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    var R = 6371, toRad = Math.PI / 180;
    var dLat = (lat2 - lat1) * toRad, dLon = (lon2 - lon1) * toRad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function formatKm(km) { return String(km).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function truncateStory(text, maxLen) {
    var s = String(text || '').trim();
    if (s.length <= maxLen) return s;
    return s.slice(0, maxLen - 1).trim() + '…';
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    var s = String(text || '').trim();
    if (!s) return [];
    var hasSpaces = /\s/.test(s);
    var tokens = hasSpaces ? s.split(/(\s+)/) : s.split('');
    var lines = [], current = '';
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i], test = current + tok;
      if (ctx.measureText(test).width > maxWidth && current.trim().length > 0) {
        lines.push(current.trim());
        current = tok.trim() ? tok : '';
        if (maxLines && lines.length >= maxLines) {
          lines[lines.length - 1] = truncateStory(lines[lines.length - 1], Math.max(4, lines[lines.length - 1].length - 1));
          return lines;
        }
      } else { current = test; }
    }
    if (current.trim()) lines.push(current.trim());
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = truncateStory(lines[maxLines - 1], Math.max(4, lines[maxLines - 1].length - 1));
    }
    return lines;
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawAirmailEdgeTrim(ctx, W, H) {
    ctx.save();
    var stripeH = 14, segW = 46, gap = 18, skew = 16;
    var colors = ['#B84B3E', '#4F91B5'];
    [0, H - stripeH].forEach(function (yPos) {
      var idx = 0;
      for (var x = -20; x < W + 40; x += segW + gap) {
        ctx.fillStyle = colors[idx % 2];
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(x + skew, yPos);
        ctx.lineTo(x + segW + skew, yPos);
        ctx.lineTo(x + segW, yPos + stripeH);
        ctx.lineTo(x, yPos + stripeH);
        ctx.closePath();
        ctx.fill();
        idx++;
      }
    });
    ctx.restore();
  }

  function drawCoverBackdrop(ctx, W, H, theme, lang, isStory) {
    var grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.coverBg);
    grad.addColorStop(1, theme.coverBgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    var grain = getGrainCanvas();
    var pattern = ctx.createPattern(grain, 'repeat');
    if (pattern) {
      ctx.save();
      ctx.globalAlpha = theme.grainAlpha || 0.045;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = theme.coverLine;
    ctx.lineWidth = 1.2;
    drawRoundedRectPath(ctx, 28, 28, W - 56, H - 56, 20);
    ctx.stroke();
    ctx.restore();

    if (theme.airmailTrim) {
      drawAirmailEdgeTrim(ctx, W, H);
    }

    var fontStack = lang === 'zh-Hant'
      ? '"Noto Sans TC", "PingFang HK", "Inter", sans-serif'
      : '"Inter", "Noto Sans TC", sans-serif';
    ctx.save();
    ctx.fillStyle = theme.coverInk;
    ctx.font = '600 18px ' + fontStack;
    ctx.textAlign = 'center';
    ctx.fillText('AVIATION COLLECTIVE HK', W / 2, isStory ? 148 : 54);
    ctx.fillText(lang === 'zh-Hant' ? '十週年紀念' : '10TH ANNIVERSARY', W / 2, isStory ? H - 108 : H - 36);
    ctx.restore();
  }

  function getCitySilhouetteKey(code) {
    var c = String(code || '').toUpperCase().trim();
    var map = {
      /* Hong Kong & Macao (2) */
      HKG: 'hongkong', MFM: 'macao',
      /* Japan (12 specific cities - Tokyo Mt Fuji unchanged) */
      NRT: 'tokyo', HND: 'tokyo', TYO: 'tokyo',
      KIX: 'osaka', ITM: 'osaka', OSA: 'osaka',
      CTS: 'sapporo', FUK: 'fukuoka', OKA: 'okinawa',
      HIJ: 'hiroshima', NGO: 'nagoya', KOJ: 'kagoshima',
      SDJ: 'sendai', TAK: 'takamatsu', KMQ: 'kanazawa', OKJ: 'okayama',
      /* Korea (3) */
      ICN: 'seoul', GMP: 'seoul', SEL: 'seoul',
      PUS: 'busan', TAE: 'eastkorea', USN: 'eastkorea', KPO: 'eastkorea', DOKDO: 'dokdo_only', CJU: 'jeju',
      /* Taiwan region (3) */
      TPE: 'taipei', TSA: 'taipei', KHH: 'kaohsiung', RMQ: 'taichung',
      /* Chinese Mainland (11) */
      PVG: 'shanghai', SHA: 'shanghai',
      PEK: 'beijing', PKX: 'beijing',
      CAN: 'guangzhou', SZX: 'shenzhen',
      CTU: 'chengdu', TFU: 'chengdu',
      CKG: 'chongqing', HGH: 'hangzhou',
      XIY: 'xian', HRB: 'harbin', XMN: 'xiamen', NKG: 'nanjing',
      /* Southeast Asia (15) */
      SIN: 'singapore', BKK: 'bangkok', DMK: 'bangkok',
      HKT: 'phuket', CNX: 'chiangmai', USM: 'kohsamui',
      KUL: 'kl', PEN: 'penang', BKI: 'kinabalu',
      SGN: 'saigon', HAN: 'hanoi', DAD: 'danang',
      MNL: 'manila', CEB: 'cebu',
      DPS: 'bali', CGK: 'jakarta',
      PNH: 'phnompenh', REP: 'siemreap',
      /* South Asia, Middle East & Africa (12) */
      DEL: 'delhi', BOM: 'mumbai', JAI: 'jaipur',
      MLE: 'maldives', KTM: 'kathmandu',
      DXB: 'dubai', AUH: 'abudhabi', DOH: 'doha',
      IST: 'istanbul', SAW: 'istanbul',
      CAI: 'cairo', CPT: 'capetown', RAK: 'marrakech',
      /* Oceania & Pacific (9) */
      SYD: 'sydney', MEL: 'melbourne', BNE: 'brisbane',
      OOL: 'goldcoast', PER: 'perth', ADL: 'adelaide', YPPF: 'adelaide',
      AKL: 'auckland', ZQN: 'queenstown', CHC: 'christchurch',
      NAN: 'nadi', PPT: 'papeete',
      /* UK & Europe (25) */
      LHR: 'london', LGW: 'london', STN: 'london', LCY: 'london', LON: 'london',
      EDI: 'edinburgh', MAN: 'manchester', DUB: 'dublin',
      CDG: 'paris', ORY: 'paris', TLS: 'toulouse', PAR: 'paris', NCE: 'nice',
      FCO: 'rome', CIA: 'rome', ROM: 'rome',
      VCE: 'venice', MXP: 'milan', LIN: 'milan',
      AMS: 'amsterdam', BRU: 'brussels',
      ZRH: 'zurich', GVA: 'geneva',
      FRA: 'frankfurt', BER: 'berlin', MUC: 'munich',
      BCN: 'barcelona', MAD: 'madrid',
      LIS: 'lisbon', OPO: 'porto',
      VIE: 'vienna', PRG: 'prague', BUD: 'budapest',
      ATH: 'athens', KEF: 'reykjavik',
      HEL: 'helsinki', ARN: 'stockholm', CPH: 'copenhagen', OSL: 'oslo',
      SVO: 'moscow', DME: 'moscow', LED: 'stpetersburg',
      /* Americas (15) */
      JFK: 'newyork', EWR: 'newyork', LGA: 'newyork', NYC: 'newyork',
      SFO: 'sanfrancisco', LAX: 'la', SEA: 'seattle', PAE: 'seattle',
      ORD: 'chicago', MDW: 'chicago',
      IAD: 'washington', DCA: 'washington', BOS: 'boston',
      HNL: 'honolulu', LAS: 'lasvegas',
      YYZ: 'toronto', YVR: 'vancouver', YYC: 'calgary', YUL: 'montreal',
      GIG: 'rio', LIM: 'lima', MEX: 'mexicocity', CUN: 'cancun',
      EZE: 'buenosaires', AEP: 'buenosaires', SXM: 'sintmaarten', USN: 'eastkorea', KPO: 'eastkorea'
    };
    return map[c] || 'window';
  }

  /* Shared architectural silhouette helpers for layered HK-benchmark city art */
  function _silHills(ctx, pts, alpha) {
    ctx.save();
    ctx.globalAlpha *= (alpha || 0.32);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], 0);
    for (var i = 0; i < pts.length; i++) {
      if (i === 0) ctx.lineTo(pts[i][0], pts[i][1]);
      else {
        var px = (pts[i - 1][0] + pts[i][0]) * 0.5;
        var py = (pts[i - 1][1] + pts[i][1]) * 0.5;
        ctx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], px, py);
      }
    }
    var last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.lineTo(last[0], 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function _silWater(ctx, yBase, cutColor) {
    ctx.save();
    ctx.fillRect(-260, yBase, 520, 4);
    ctx.strokeStyle = cutColor;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha *= 0.65;
    [[-180, -110], [-70, 20], [55, 130], [160, 220]].forEach(function (seg) {
      ctx.beginPath(); ctx.moveTo(seg[0], yBase + 2); ctx.lineTo(seg[1], yBase + 2); ctx.stroke();
    });
    ctx.restore();
  }
  function _silSkyline(ctx, blocks, alpha) {
    ctx.save();
    if (alpha) ctx.globalAlpha *= alpha;
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      ctx.fillRect(b[0], -b[2], b[1], b[2]);
      if (b[3]) {
        ctx.beginPath();
        ctx.moveTo(b[0] + b[1] * 0.5, -b[2] - b[3]);
        ctx.lineTo(b[0] + b[1] * 0.5, -b[2]);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function _silDome(ctx, x, y, r, spireH) {
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    if (spireH) {
      ctx.fillRect(x - 1.5, y - r - spireH, 3, spireH);
    }
  }
  function _silBridge(ctx, x1, x2, deckY, towers, sagY) {
    ctx.fillRect(x1, deckY, x2 - x1, 6);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x1, deckY);
    for (var i = 0; i < towers.length; i++) {
      var t = towers[i];
      ctx.fillRect(t.x - 4, t.top, 8, -t.top);
      var prevX = i === 0 ? x1 : towers[i - 1].x;
      var midX = (prevX + t.x) * 0.5;
      ctx.quadraticCurveTo(midX, sagY, t.x, t.top + 6);
    }
    var lastT = towers[towers.length - 1];
    ctx.quadraticCurveTo((lastT.x + x2) * 0.5, sagY, x2, deckY);
    ctx.stroke();
    /* Suspender lines */
    ctx.lineWidth = 1.1;
    for (var sx = x1 + 14; sx < x2 - 10; sx += 14) {
      ctx.beginPath(); ctx.moveTo(sx, deckY); ctx.lineTo(sx, deckY - 18); ctx.stroke();
    }
  }
  function _silPagoda(ctx, cx, baseY, tiers, baseW, tierH) {
    var cy = baseY;
    for (var i = 0; i < tiers; i++) {
      var tw = baseW - i * (baseW * 0.14);
      ctx.fillRect(cx - tw * 0.34, cy - tierH, tw * 0.68, tierH);
      ctx.beginPath();
      ctx.moveTo(cx - tw * 0.56, cy - tierH + 2);
      ctx.quadraticCurveTo(cx - tw * 0.38, cy - tierH - 5, cx, cy - tierH - 8);
      ctx.quadraticCurveTo(cx + tw * 0.38, cy - tierH - 5, cx + tw * 0.56, cy - tierH + 2);
      ctx.closePath();
      ctx.fill();
      cy -= tierH + 3;
    }
    ctx.fillRect(cx - 1.5, cy - 22, 3, 22);
  }
  function _silPalm(ctx, x, y, h, lean) {
    ctx.save();
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 0.4, y - h * 0.55, x + lean, y - h);
    ctx.stroke();
    var tx = x + lean, ty = y - h;
    ctx.lineWidth = 2.0;
    [[-26, -8], [-20, 6], [-10, -16], [12, -16], [24, -6], [20, 8]].forEach(function (fr) {
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + fr[0] * 0.5, ty + fr[1] - 8, tx + fr[0], ty + fr[1]); ctx.stroke();
    });
    ctx.restore();
  }

  /* Distant Dokdo islets on the East Sea horizon (scaled to remain clearly visible behind coastal skylines) */
  function _silDistantDokdo(ctx, cx, baseY, sc, cutColor) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(sc, sc);
    /* Soft full moon + halo rising above the distant volcanic peaks */
    ctx.save();
    ctx.globalAlpha *= 0.22;
    ctx.beginPath(); ctx.arc(24, -124, 23, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= 0.68;
    ctx.beginPath(); ctx.arc(24, -124, 13.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    /* Main rugged volcanic peak (Seodo / Dongdo) */
    ctx.save();
    ctx.globalAlpha *= 0.88;
    ctx.beginPath();
    ctx.moveTo(-104, 0);
    ctx.lineTo(-88, -32);
    ctx.lineTo(-74, -56);
    ctx.lineTo(-56, -72);
    ctx.lineTo(-36, -84);
    ctx.lineTo(-22, -76);
    ctx.lineTo(-4, -96);
    ctx.lineTo(14, -78);
    ctx.lineTo(30, -58);
    ctx.lineTo(42, -40);
    ctx.lineTo(50, -52);
    ctx.lineTo(58, -22);
    ctx.lineTo(74, 0);
    ctx.closePath();
    ctx.fill();
    /* Subtle ridge shadow facet */
    ctx.save();
    ctx.globalAlpha *= 0.28;
    ctx.fillStyle = cutColor;
    ctx.beginPath();
    ctx.moveTo(-36, -84); ctx.lineTo(-24, -54); ctx.lineTo(-40, -20); ctx.lineTo(-56, -72); ctx.closePath(); ctx.fill();
    ctx.restore();
    /* Small harbour shelter notch */
    ctx.save();
    ctx.fillStyle = cutColor;
    ctx.fillRect(-38, -14, 15, 10);
    ctx.fillRect(-42, -6, 26, 3);
    ctx.restore();
    /* Iconic sea stack spire */
    ctx.beginPath();
    ctx.moveTo(96, 0); ctx.lineTo(100, -24); ctx.lineTo(105, -32); ctx.lineTo(109, -20); ctx.lineTo(113, 0); ctx.closePath(); ctx.fill();
    /* Iconic sea-arch rock (Elephant / Independence Gate Rock) */
    ctx.beginPath();
    ctx.moveTo(116, 0); ctx.lineTo(122, -20); ctx.lineTo(132, -36); ctx.lineTo(144, -42); ctx.lineTo(156, -32); ctx.lineTo(166, -16); ctx.lineTo(176, 0); ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.fillStyle = cutColor;
    ctx.beginPath();
    ctx.arc(141, -7, 8.5, Math.PI, 0, false);
    ctx.lineTo(149.5, 0); ctx.lineTo(132.5, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.restore();
    ctx.restore();
  }

  function drawCitySilhouette(ctx, x, y, w, h, code, color, cutColor, yearStr, hkHeritageMode) {
    var key = getCitySilhouetteKey(code);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    var base = y + h;
    var cx = x + w * 0.5;
    var sc = Math.min(1.25, h / 190);
    ctx.translate(cx, base);
    ctx.scale(sc, sc);

    if (key === 'tokyo') {
      ctx.beginPath();
      ctx.moveTo(-250, 0); ctx.quadraticCurveTo(-102, -30, -38, -118);
      ctx.lineTo(38, -118); ctx.quadraticCurveTo(102, -30, 250, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor;
      ctx.beginPath();
      ctx.moveTo(-38, -118); ctx.lineTo(38, -118); ctx.lineTo(56, -86);
      ctx.lineTo(24, -95); ctx.lineTo(0, -82); ctx.lineTo(-24, -95); ctx.lineTo(-56, -86);
      ctx.closePath(); ctx.fill();
    } else if (key === 'hongkong') {
      /* Victoria Peak ridge backdrop */
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.moveTo(-152, 0);
      ctx.quadraticCurveTo(-96, -72, -32, -52);
      ctx.quadraticCurveTo(36, -34, 92, -62);
      ctx.quadraticCurveTo(128, -76, 154, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      /* Central Plaza (left slender tower with triangular crown & spire) */
      ctx.fillRect(-118, -96, 22, 96);
      ctx.beginPath();
      ctx.moveTo(-116, -96); ctx.lineTo(-107, -118); ctx.lineTo(-98, -96);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-108.5, -136, 3, 20);

      /* Bank of China Tower (iconic stepped geometric prism + X-bracing + twin needles) */
      ctx.beginPath();
      ctx.moveTo(-76, 0);
      ctx.lineTo(-76, -86);
      ctx.lineTo(-54, -108);
      ctx.lineTo(-54, -138);
      ctx.lineTo(-30, -114);
      ctx.lineTo(-30, 0);
      ctx.closePath();
      ctx.fill();
      /* Twin vertical antenna spires */
      ctx.fillRect(-48, -162, 2.6, 30);
      ctx.fillRect(-39, -158, 2.6, 28);
      /* Iconic Bank of China diagonal X-bracing lines */
      ctx.save();
      ctx.strokeStyle = cutColor || 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-76, -24); ctx.lineTo(-30, -70);
      ctx.moveTo(-30, -24); ctx.lineTo(-76, -70);
      ctx.moveTo(-76, -70); ctx.lineTo(-30, -114);
      ctx.moveTo(-54, -92); ctx.lineTo(-30, -68);
      ctx.moveTo(-54, -108); ctx.lineTo(-54, 0);
      ctx.stroke();
      ctx.restore();

      /* Mid-harbour high-rise accents */
      ctx.fillRect(-18, -74, 18, 74);

      /* Two IFC (tall tapered tower with stepped vertical shoulders & pinnacle crown) */
      ctx.fillRect(10, -136, 36, 136);
      ctx.fillRect(14, -148, 28, 12);
      ctx.fillRect(19, -158, 18, 10);
      ctx.save();
      ctx.fillStyle = cutColor || 'rgba(255,255,255,0.65)';
      ctx.fillRect(18, -136, 2, 130);
      ctx.fillRect(27, -148, 2, 142);
      ctx.fillRect(36, -136, 2, 130);
      ctx.restore();

      /* Harbourfront mid-rise */
      ctx.fillRect(54, -68, 22, 68);

      /* Hong Kong Heritage Aviation Trilogy:
         - 1998 ('kaitak'): Checkerboard Hill + 747 banking on iconic Runway 13 IGS approach
         - 2016 ('goodbye'): Boeing 747-400 Queen of the Skies farewell low-pass over Victoria Harbour
         - Other 5-year milestones since 1946 ('movebeyond'): Betsy (VR-HDB, Douglas DC-3) */
      var hkYr = parseInt(yearStr, 10);
      var hkMode = (typeof hkHeritageMode === 'string')
        ? hkHeritageMode
        : (hkYr === 1998 ? 'kaitak' : (hkYr === 2016 ? 'goodbye' : (hkYr >= 1946 && (hkYr - 1946) % 5 === 0 ? 'movebeyond' : '')));

      if (hkMode === 'kaitak') {
        /* Checkerboard Hill on far right hillside + banking 747 on Runway 13 approach */
        ctx.save();
        ctx.translate(182, -74);
        ctx.rotate(-0.14);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(-26, -18, 52, 30);
        ctx.fillStyle = cutColor || 'rgba(255,255,255,0.75)';
        for (var cr = 0; cr < 3; cr++) {
          for (var cc = 0; cc < 5; cc++) {
            if ((cr + cc) % 2 === 0) {
              ctx.fillRect(-24 + cc * 9.6, -16 + cr * 9, 9.6, 9);
            }
          }
        }
        ctx.restore();
        /* Iconic Runway 13 right-turn banking Boeing 747 silhouette */
        ctx.save();
        ctx.translate(122, -138);
        ctx.rotate(0.24);
        ctx.scale(0.84, 0.84);
        ctx.beginPath();
        ctx.moveTo(-74, 4);
        ctx.quadraticCurveTo(-68, -6, -50, -10);
        /* 747 upper-deck hump */
        ctx.quadraticCurveTo(-34, -20, -10, -17);
        ctx.lineTo(44, -10);
        ctx.lineTo(66, -42);
        ctx.lineTo(78, -42);
        ctx.lineTo(64, -6);
        ctx.lineTo(72, 2);
        ctx.quadraticCurveTo(22, 10, -34, 10);
        ctx.quadraticCurveTo(-62, 10, -74, 4);
        ctx.closePath();
        ctx.fill();
        /* Steeply banked swept wings + 4 engines */
        ctx.beginPath(); ctx.moveTo(-18, 6); ctx.lineTo(30, 34); ctx.lineTo(42, 30); ctx.lineTo(8, 4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(24, -26); ctx.lineTo(34, -24); ctx.lineTo(6, -2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-2, 16, 8, 4, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(16, 25, 7, 3.6, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (hkMode === 'goodbye') {
        /* 2016 Goodbye: Boeing 747-400 Queen of the Skies low-pass over Victoria Harbour */
        ctx.save();
        ctx.translate(132, -138);
        ctx.rotate(0.05);
        ctx.scale(0.92, 0.92);
        /* Unmistakable Boeing 747-400 profile (facing left, classic upper-deck hump + tall swept tail) */
        ctx.beginPath();
        ctx.moveTo(-78, 4);
        ctx.quadraticCurveTo(-72, -6, -54, -9);
        /* Iconic 747 upper-deck hump */
        ctx.quadraticCurveTo(-38, -21, -12, -18);
        ctx.lineTo(46, -11);
        ctx.lineTo(68, -44);
        ctx.lineTo(80, -44);
        ctx.lineTo(66, -7);
        ctx.lineTo(75, 1);
        ctx.quadraticCurveTo(24, 9, -36, 9);
        ctx.quadraticCurveTo(-66, 9, -78, 4);
        ctx.closePath();
        ctx.fill();
        /* Swept low wing with 747-400 winglet + twin visible underwing engines */
        ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(26, 22); ctx.lineTo(34, 14); ctx.lineTo(38, 15); ctx.lineTo(30, 26); ctx.lineTo(-4, 7); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-10, 14, 9, 4.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(10, 18, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
        /* Upper-deck & main-deck window dots + subtle 747 mark */
        ctx.fillStyle = cutColor || 'rgba(255,255,255,0.65)';
        for (var u7 = 0; u7 < 5; u7++) {
          ctx.fillRect(-46 + u7 * 6, -14, 3.2, 2.6);
        }
        for (var m7 = 0; m7 < 9; m7++) {
          ctx.fillRect(-52 + m7 * 8, -4, 3.4, 2.6);
        }
        ctx.fillStyle = color;
        ctx.restore();
      } else if (hkMode === 'movebeyond') {
        /* 5-year milestones since 1946: Betsy (VR-HDB, Douglas DC-3) over Hong Kong */
        ctx.save();
        ctx.translate(128, -138);
        ctx.rotate(0.05);
        ctx.scale(0.92, 0.92);
        ctx.beginPath();
        ctx.moveTo(-64, 3);
        ctx.quadraticCurveTo(-65, -4, -55, -7);
        ctx.lineTo(-47, -14);
        ctx.quadraticCurveTo(-24, -17, 26, -13);
        ctx.lineTo(44, -12);
        ctx.quadraticCurveTo(52, -32, 60, -34);
        ctx.quadraticCurveTo(68, -34, 67, -10);
        ctx.lineTo(74, -4);
        ctx.lineTo(66, 2);
        ctx.quadraticCurveTo(26, 7, -20, 8);
        ctx.quadraticCurveTo(-52, 8, -64, 3);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(-44, 4, 16, 9);
        ctx.beginPath(); ctx.arc(-32, 14, 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-28, 7); ctx.lineTo(14, 13); ctx.lineTo(22, 9); ctx.lineTo(-10, 4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(54, 7, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.globalAlpha = 0.55; ctx.fillRect(-47, -7, 2.2, 26); ctx.restore();
        ctx.fillStyle = cutColor || 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.moveTo(-53, -6); ctx.lineTo(-46, -12); ctx.lineTo(-42, -12); ctx.lineTo(-42, -6); ctx.closePath(); ctx.fill();
        for (var dw = 0; dw < 7; dw++) {
          ctx.fillRect(-30 + dw * 7.5, -7, 4.4, 4.2);
        }
        ctx.font = '700 6.5px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('VR-HDB', 40, 0);
        ctx.fillStyle = color;
        ctx.restore();
      }

      /* Hong Kong Observation Wheel (waterfront Ferris wheel) */
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(108, -44, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      for (var wh = 0; wh < 8; wh++) {
        var ang = (wh * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(108, -44);
        ctx.lineTo(108 + Math.cos(ang) * 28, -44 + Math.sin(ang) * 28);
        ctx.stroke();
      }
      /* Wheel A-frame legs */
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(108, -44); ctx.lineTo(94, 0);
      ctx.moveTo(108, -44); ctx.lineTo(122, 0);
      ctx.stroke();
      ctx.restore();

      /* Victoria Harbour promenade waterline */
      ctx.fillRect(-144, -4, 288, 4);
    } else if (key === 'paris') {
      /* Paris: slender concave Eiffel Tower, Montmartre Sacre-Coeur, Haussmann rooftops, Seine bridge */
      _silHills(ctx, [[-250, -32], [-170, -64], [-95, -48], [20, -36], [160, -52], [250, -28]], 0.24);
      _silDome(ctx, -165, -62, 11, 8); _silDome(ctx, -176, -60, 5, 4); _silDome(ctx, -154, -60, 5, 4);
      _silSkyline(ctx, [[-232, 34, 44], [-194, 30, 50], [-160, 36, 42], [-120, 28, 46], [88, 32, 46], [124, 36, 50], [164, 30, 42], [198, 36, 40]], 0.68);
      /* Graceful slender Eiffel Tower (true concave inward taper, crisp decks, tall needle spire) */
      ctx.beginPath();
      ctx.moveTo(-36, -8);
      ctx.bezierCurveTo(-24, -36, -12, -74, -5.5, -154);
      ctx.lineTo(5.5, -154);
      ctx.bezierCurveTo(12, -74, 24, -36, 36, -8);
      ctx.lineTo(22, -8);
      ctx.quadraticCurveTo(0, -34, -22, -8);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -154, 4.5, Math.PI, 0); ctx.fill();
      ctx.fillRect(-1.2, -184, 2.4, 30);
      ctx.fillRect(-23, -44, 46, 4.5);
      ctx.fillRect(-13.5, -82, 27, 4);
      ctx.fillRect(-7.5, -152, 15, 3.5);
      ctx.fillStyle = cutColor;
      ctx.beginPath(); ctx.moveTo(-12, -47); ctx.lineTo(12, -47); ctx.lineTo(7, -79); ctx.lineTo(-7, -79); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-5.5, -85); ctx.lineTo(5.5, -85); ctx.lineTo(2.4, -148); ctx.lineTo(-2.4, -148); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -47); ctx.lineTo(7, -79);
      ctx.moveTo(10, -47); ctx.lineTo(-7, -79);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(-245, -14, 490, 5);
      ctx.fillStyle = cutColor;
      [-150, -78, 78, 150].forEach(function (ax) { ctx.beginPath(); ctx.arc(ax, -4, 22, Math.PI, 0); ctx.fill(); });
      ctx.fillStyle = color;
      _silWater(ctx, -4, cutColor);
    } else if (key === 'milan') {
      /* Milan: Duomo di Milano full Gothic facade with spires + arches, Galleria glass dome on left, Piazza skyline */
      _silSkyline(ctx, [[-235, 36, 56], [-195, 32, 62], [140, 34, 60], [178, 36, 54], [218, 26, 46]], 0.55);
      /* Galleria Vittorio Emanuele II glass octagon dome + arch on left */
      ctx.fillRect(-158, -62, 66, 62);
      _silDome(ctx, -125, -62, 24, 10);
      ctx.fillStyle = cutColor;
      ctx.beginPath(); ctx.arc(-125, -24, 14, Math.PI, 0); ctx.fill();
      ctx.fillRect(-139, -24, 28, 24);
      ctx.fillStyle = color;
      /* Duomo di Milano full stepped Gothic cathedral */
      ctx.beginPath();
      ctx.moveTo(-78, 0); ctx.lineTo(-78, -68); ctx.lineTo(-42, -96); ctx.lineTo(0, -122);
      ctx.lineTo(42, -96); ctx.lineTo(78, -68); ctx.lineTo(78, 0); ctx.closePath(); ctx.fill();
      /* Central Madonnina spire + 11 Gothic pinnacles */
      [[-72, 68, 24], [-56, 82, 26], [-40, 96, 28], [-24, 108, 30], [-10, 116, 30], [0, 122, 46],
       [10, 116, 30], [24, 108, 30], [40, 96, 28], [56, 82, 26], [72, 68, 24]].forEach(function (sp) {
        ctx.beginPath(); ctx.moveTo(sp[0] - 3.5, -sp[1]); ctx.lineTo(sp[0], -sp[1] - sp[2]); ctx.lineTo(sp[0] + 3.5, -sp[1]); ctx.closePath(); ctx.fill();
      });
      /* 5 Gothic arched portals + rose windows cut out */
      ctx.fillStyle = cutColor;
      [-48, -24, 0, 24, 48].forEach(function (px, idx) {
        var ph = idx === 2 ? 32 : 24, pw = idx === 2 ? 12 : 8;
        ctx.beginPath(); ctx.arc(px, -ph, pw * 0.5, Math.PI, 0); ctx.fill();
        ctx.fillRect(px - pw * 0.5, -ph, pw, ph);
        ctx.beginPath(); ctx.arc(px, -ph - 22, idx === 2 ? 6.5 : 4.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = color;
    } else if (key === 'newyork') {
      /* New York: Midtown & Lower Manhattan depth, Empire State + Chrysler + One WTC + Brooklyn Bridge + harbour */
      _silSkyline(ctx, [[-238, 20, 68], [-212, 18, 92], [-186, 22, 78], [-110, 20, 88], [-44, 20, 96], [66, 22, 84], [148, 20, 74], [174, 24, 88], [204, 20, 62]], 0.48);
      /* One WTC (tapered spire left) */
      ctx.beginPath(); ctx.moveTo(-162, -6); ctx.lineTo(-154, -142); ctx.lineTo(-140, -142); ctx.lineTo(-132, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-148, -172, 3, 32);
      /* Empire State Building (centre-left, stepped Art Deco setbacks + tall mast) */
      ctx.fillRect(-94, -56, 46, 50);
      ctx.fillRect(-88, -116, 34, 62);
      ctx.fillRect(-81, -138, 20, 24);
      ctx.fillRect(-75, -152, 8, 16);
      ctx.fillRect(-72.5, -180, 3, 30);
      /* Chrysler Building (centre-right, terraced sunburst crown + needle) */
      ctx.fillRect(-14, -108, 30, 102);
      ctx.beginPath(); ctx.moveTo(-12, -108); ctx.quadraticCurveTo(1, -142, 14, -108); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.5, -166, 3, 36);
      ctx.fillStyle = cutColor;
      ctx.beginPath(); ctx.arc(1, -118, 4, Math.PI, 0); ctx.fill();
      ctx.fillStyle = color;
      /* Brooklyn Bridge on right with twin Gothic stone towers + diagonal stays */
      _silBridge(ctx, 26, 236, -26, [{ x: 82, top: -82 }, { x: 178, top: -82 }], -28);
      ctx.fillStyle = cutColor;
      [82, 178].forEach(function (tx) {
        ctx.fillRect(tx - 2.5, -68, 2, 18); ctx.fillRect(tx + 0.5, -68, 2, 18);
      });
      ctx.fillStyle = color;
      _silWater(ctx, -4, cutColor);
    } else if (key === 'london') {
      /* London: Parliament + Big Ben, London Eye, The Shard, Tower Bridge, Thames */
      _silSkyline(ctx, [[-236, 36, 44], [-116, 26, 54], [62, 24, 64], [198, 32, 48]], 0.45);
      /* Big Ben & Westminster */
      ctx.fillRect(-188, -56, 62, 50);
      ctx.fillRect(-146, -138, 22, 132);
      ctx.beginPath(); ctx.moveTo(-149, -138); ctx.lineTo(-135, -168); ctx.lineTo(-121, -138); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor; ctx.beginPath(); ctx.arc(-135, -118, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = color;
      /* London Eye */
      ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(-58, -76, 44, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1.4;
      for (var a = 0; a < 12; a++) {
        var rad = (a * Math.PI) / 6;
        ctx.beginPath(); ctx.moveTo(-58, -76); ctx.lineTo(-58 + Math.cos(rad) * 44, -76 + Math.sin(rad) * 44); ctx.stroke();
      }
      ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-58, -76); ctx.lineTo(-76, -6); ctx.moveTo(-58, -76); ctx.lineTo(-40, -6); ctx.stroke();
      /* The Shard */
      ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(26, -166); ctx.lineTo(38, -6); ctx.closePath(); ctx.fill();
      /* Tower Bridge */
      ctx.fillRect(88, -88, 18, 82); ctx.fillRect(156, -88, 18, 82);
      ctx.beginPath(); ctx.moveTo(86, -88); ctx.lineTo(97, -110); ctx.lineTo(108, -88); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(154, -88); ctx.lineTo(165, -110); ctx.lineTo(176, -88); ctx.closePath(); ctx.fill();
      ctx.fillRect(104, -78, 54, 5); ctx.fillRect(68, -32, 126, 6);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'osaka') {
      /* Osaka Castle stone ramparts + multi-tier keep + Umeda skyline + moat */
      _silSkyline(ctx, [[-230, 26, 72], [-196, 22, 92], [148, 26, 86], [180, 28, 68], [212, 22, 54]], 0.42);
      ctx.beginPath(); ctx.moveTo(-104, -6); ctx.lineTo(-80, -50); ctx.lineTo(80, -50); ctx.lineTo(104, -6); ctx.closePath(); ctx.fill();
      _silPagoda(ctx, 0, -48, 4, 134, 20);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'sapporo') {
      /* Sapporo TV Tower + Mount Moiwa snowy ridge + Clock Tower */
      _silHills(ctx, [[-250, -28], [-150, -84], [-60, -58], [70, -74], [175, -92], [250, -34]], 0.34);
      _silSkyline(ctx, [[-210, 32, 52], [-172, 28, 64], [96, 30, 62], [134, 34, 54], [176, 26, 44]], 0.55);
      /* Sapporo TV Tower */
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-10, -148); ctx.lineTo(10, -148); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-20, -104, 40, 16); ctx.fillRect(-2, -172, 4, 26);
      ctx.fillStyle = cutColor; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(0, -48); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-10, -100, 20, 8); ctx.fillStyle = color;
    } else if (key === 'fukuoka') {
      /* Fukuoka Tower triangular waterfront + Hakata Bay + skyline */
      _silHills(ctx, [[-250, -24], [-140, -54], [40, -42], [180, -64], [250, -24]], 0.28);
      _silSkyline(ctx, [[-215, 28, 56], [-180, 24, 72], [-148, 28, 60], [88, 26, 68], [120, 32, 54], [160, 24, 48]], 0.52);
      ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(-4, -158); ctx.lineTo(4, -158); ctx.lineTo(26, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-1.5, -176, 3, 20);
      ctx.fillStyle = cutColor; ctx.fillRect(-1.5, -144, 3, 128); ctx.fillStyle = color;
      _silWater(ctx, -4, cutColor);
    } else if (key === 'okinawa') {
      /* Shuri Castle gate + Ryukyu limestone wall + coral bay + palms */
      _silHills(ctx, [[-250, -20], [-140, -48], [140, -44], [250, -22]], 0.28);
      ctx.beginPath(); ctx.moveTo(-130, -8); ctx.lineTo(-116, -38); ctx.lineTo(116, -38); ctx.lineTo(130, -8); ctx.closePath(); ctx.fill();
      _silPagoda(ctx, 0, -36, 2, 136, 28);
      _silPalm(ctx, -178, -8, 68, -14); _silPalm(ctx, 174, -8, 62, 16);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'hiroshima') {
      /* Miyajima Floating Torii Gate + Seto Inland Sea hills + calm water */
      _silHills(ctx, [[-250, -30], [-160, -86], [-50, -54], [90, -78], [190, -64], [250, -26]], 0.30);
      ctx.fillRect(-66, -124, 14, 118); ctx.fillRect(52, -124, 14, 118);
      ctx.fillRect(-86, -110, 172, 10);
      ctx.beginPath();
      ctx.moveTo(-118, -138); ctx.quadraticCurveTo(0, -118, 118, -138);
      ctx.lineTo(108, -122); ctx.quadraticCurveTo(0, -108, -108, -122);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-10, -124, 20, 16);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'nagoya') {
      /* Nagoya Castle + golden shachihoko roof + JR Central Twin Towers */
      _silSkyline(ctx, [[-220, 26, 116], [-188, 26, 116], [-156, 22, 68], [134, 28, 76], [168, 24, 58]], 0.45);
      ctx.beginPath(); ctx.moveTo(-94, 0); ctx.lineTo(-72, -46); ctx.lineTo(72, -46); ctx.lineTo(94, 0); ctx.closePath(); ctx.fill();
      _silPagoda(ctx, 0, -44, 4, 126, 21);
    } else if (key === 'kagoshima') {
      /* Sakurajima active volcano plume across Kinko Bay + waterfront */
      _silHills(ctx, [[-250, -18], [-150, -36], [160, -42], [250, -18]], 0.25);
      ctx.beginPath();
      ctx.moveTo(-210, -6); ctx.quadraticCurveTo(-90, -38, -28, -112);
      ctx.lineTo(0, -98); ctx.lineTo(28, -126); ctx.quadraticCurveTo(96, -42, 210, -6);
      ctx.closePath(); ctx.fill();
      /* Subtle volcanic plume */
      ctx.save(); ctx.globalAlpha *= 0.35;
      ctx.beginPath(); ctx.arc(38, -142, 16, 0, Math.PI * 2); ctx.arc(58, -152, 22, 0, Math.PI * 2); ctx.arc(84, -156, 18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'sendai') {
      /* Sendai: Matsushima pine-clad bay islets + Zuihoden cedar temple + hills */
      _silHills(ctx, [[-250, -28], [-130, -76], [10, -52], [150, -82], [250, -28]], 0.30);
      _silPagoda(ctx, -20, -12, 2, 110, 26);
      /* Pine islets on right bay */
      ctx.beginPath(); ctx.ellipse(128, -10, 48, 16, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-150, -10, 40, 14, 0, Math.PI, 0); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'takamatsu') {
      /* Takamatsu: Ritsurin Garden curved Engetsukyo bridge + Yashima flat-top mesa + Seto Sea */
      _silHills(ctx, [[-250, -20], [-140, -66], [-40, -68], [20, -42], [130, -74], [210, -74], [250, -24]], 0.34);
      /* Curved garden bridge */
      ctx.beginPath(); ctx.arc(0, 18, 92, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 10; ctx.stroke();
      ctx.fillStyle = cutColor; ctx.beginPath(); ctx.arc(0, 22, 82, Math.PI * 1.15, Math.PI * 1.85); ctx.fill(); ctx.fillStyle = color;
      _silWater(ctx, -4, cutColor);
    } else if (key === 'kanazawa') {
      /* Kanazawa: Kenrokuen Kotoji two-legged stone lantern + castle gate + pond */
      _silHills(ctx, [[-250, -22], [-120, -58], [110, -62], [250, -22]], 0.28);
      _silPagoda(ctx, -110, -10, 2, 92, 22);
      /* Kotoji lantern */
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(28, -8); ctx.lineTo(44, -64); ctx.moveTo(64, -8); ctx.lineTo(52, -64); ctx.stroke();
      ctx.fillRect(30, -88, 36, 22);
      ctx.beginPath(); ctx.moveTo(16, -86); ctx.lineTo(48, -114); ctx.lineTo(80, -86); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'okayama') {
      /* Okayama: Black Crow Castle keep + Korakuen bridge + Asahi River */
      _silHills(ctx, [[-250, -24], [-140, -56], [130, -60], [250, -22]], 0.28);
      ctx.beginPath(); ctx.moveTo(-78, -6); ctx.lineTo(-60, -44); ctx.lineTo(60, -44); ctx.lineTo(78, -6); ctx.closePath(); ctx.fill();
      _silPagoda(ctx, 0, -42, 3, 114, 24);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'seoul') {
      /* Seoul: Namsan Hill + N Seoul Tower + Lotte World Tower + Bukhansan ridge + Han River */
      _silHills(ctx, [[-250, -28], [-150, -76], [-20, -64], [110, -48], [250, -32]], 0.36);
      _silSkyline(ctx, [[-220, 26, 56], [-186, 24, 68], [40, 26, 66], [74, 24, 58], [190, 28, 62]], 0.55);
      /* N Seoul Tower on Namsan */
      ctx.fillRect(-58, -138, 10, 84);
      ctx.fillRect(-72, -136, 38, 14);
      ctx.fillRect(-54.5, -170, 3, 34);
      /* Lotte World Tower tapered flute on right */
      ctx.beginPath(); ctx.moveTo(118, -6); ctx.lineTo(132, -168); ctx.lineTo(142, -168); ctx.lineTo(156, -6); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'busan') {
      /* Busan: Gwangan Diamond Bridge + Marine City towers + Haeundae sea (+ distant Dokdo on East Sea horizon in special mode) */
      _silHills(ctx, [[-250, -26], [-160, -66], [160, -64], [250, -24]], 0.26);
      if (hkHeritageMode === 'dokdo') {
        _silDistantDokdo(ctx, 2, -26, 0.56, cutColor);
      }
      _silSkyline(ctx, [[-224, 20, 96], [-198, 22, 118], [-170, 20, 88], [156, 22, 102], [184, 24, 82]], 0.60);
      _silBridge(ctx, -148, 148, -28, [{ x: -64, top: -98 }, { x: 64, top: -98 }], -32);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'jeju') {
      /* Jeju: Hallasan broad shield volcano + Seongsan Ilchulbong crater + coastline */
      _silHills(ctx, [[-250, -16], [-120, -44], [0, -108], [120, -44], [250, -18]], 0.55);
      /* Seongsan Sunrise Peak on right */
      ctx.beginPath(); ctx.moveTo(94, -6); ctx.lineTo(114, -76); ctx.lineTo(138, -68); ctx.lineTo(164, -78); ctx.lineTo(186, -6); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'taipei') {
      /* Taipei: Taipei 101 8-tier bamboo pagoda + Elephant Mountain ridge + Xinyi skyline */
      _silHills(ctx, [[-250, -24], [-150, -68], [-40, -44], [110, -76], [250, -28]], 0.30);
      _silSkyline(ctx, [[-216, 26, 62], [-184, 28, 76], [-148, 24, 54], [74, 28, 72], [108, 26, 86], [142, 30, 60], [180, 26, 48]], 0.54);
      ctx.fillRect(-26, -34, 52, 34);
      for (var t101 = 0; t101 < 8; t101++) {
        var by101 = -34 - t101 * 14;
        ctx.beginPath(); ctx.moveTo(-20, by101); ctx.lineTo(-24, by101 - 12); ctx.lineTo(24, by101 - 12); ctx.lineTo(20, by101); ctx.closePath(); ctx.fill();
      }
      ctx.fillRect(-10, -158, 20, 14); ctx.fillRect(-2, -182, 4, 26);
    } else if (key === 'kaohsiung') {
      /* Kaohsiung: 85 Sky Tower + Dragon & Tiger Pagodas + harbour */
      _silSkyline(ctx, [[-215, 28, 56], [-180, 24, 68], [94, 26, 66], [128, 28, 52]], 0.48);
      /* 85 Sky Tower twin-leg silhouette */
      ctx.fillRect(-44, -104, 26, 98); ctx.fillRect(18, -104, 26, 98);
      ctx.fillRect(-44, -138, 88, 36); ctx.fillRect(-20, -162, 40, 26); ctx.fillRect(-2, -180, 4, 20);
      _silPagoda(ctx, 166, -8, 3, 48, 16);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'taichung') {
      /* Taichung: Luce Memorial Chapel hyperbolic sails + National Theater curves + hills */
      _silHills(ctx, [[-250, -24], [-130, -64], [120, -58], [250, -24]], 0.30);
      _silSkyline(ctx, [[-215, 28, 56], [-180, 24, 68], [136, 26, 72], [170, 28, 54]], 0.45);
      /* Luce Chapel curved tent */
      ctx.beginPath(); ctx.moveTo(-64, 0); ctx.quadraticCurveTo(-24, -46, -4, -142); ctx.lineTo(4, -142); ctx.quadraticCurveTo(24, -46, 64, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor; ctx.fillRect(-2, -132, 4, 132); ctx.fillStyle = color;
    } else if (key === 'macao') {
      /* Macao: Ruins of St. Paul's baroque facade + Macao Tower + Sai Van Bridge + harbour */
      _silSkyline(ctx, [[-225, 28, 58], [-190, 24, 72], [166, 26, 64], [198, 24, 52]], 0.45);
      /* Ruins of St. Paul's */
      ctx.fillRect(-108, -72, 76, 66); ctx.fillRect(-94, -100, 48, 30);
      ctx.beginPath(); ctx.moveTo(-94, -100); ctx.lineTo(-70, -124); ctx.lineTo(-46, -100); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor;
      [-92, -70, -48].forEach(function (rx) { ctx.fillRect(rx - 5, -34, 10, 24); ctx.fillRect(rx - 4, -62, 8, 16); });
      ctx.fillStyle = color;
      /* Macao Tower on right */
      ctx.fillRect(88, -148, 10, 142); ctx.fillRect(72, -132, 42, 16); ctx.fillRect(91.5, -178, 3, 32);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'shanghai') {
      /* Shanghai: Pudong Lujiazui - Oriental Pearl + Jin Mao + SWFC bottle-opener + Shanghai Tower + Huangpu River */
      _silSkyline(ctx, [[-230, 26, 66], [-198, 24, 82], [-168, 28, 72], [164, 24, 74], [194, 28, 58]], 0.45);
      /* Oriental Pearl Tower */
      ctx.fillRect(-114, -138, 10, 132);
      ctx.beginPath(); ctx.arc(-109, -46, 20, 0, Math.PI * 2); ctx.arc(-109, -112, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-110.5, -170, 3, 34);
      /* Jin Mao Tower */
      ctx.fillRect(-46, -132, 28, 126); ctx.fillRect(-39, -152, 14, 22); ctx.fillRect(-33.5, -166, 3, 16);
      /* SWFC bottle-opener */
      ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(12, -160); ctx.lineTo(42, -160); ctx.lineTo(48, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor; ctx.fillRect(18, -148, 18, 14); ctx.fillStyle = color;
      /* Shanghai Tower spiral curve */
      ctx.beginPath(); ctx.moveTo(78, -6); ctx.quadraticCurveTo(84, -96, 98, -178); ctx.lineTo(116, -170); ctx.quadraticCurveTo(126, -90, 122, -6); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'beijing') {
      /* Beijing: Temple of Heaven triple-eave circular hall + CCTV Headquarters + Forbidden City wall */
      _silSkyline(ctx, [[-224, 34, 48], [-184, 28, 58], [164, 28, 62]], 0.42);
      /* Temple of Heaven */
      ctx.fillRect(-108, -28, 144, 28);
      _silPagoda(ctx, -36, -28, 3, 116, 24);
      /* CCTV Tower loop on right */
      ctx.beginPath(); ctx.moveTo(84, 0); ctx.lineTo(100, -118); ctx.lineTo(152, -118); ctx.lineTo(140, 0); ctx.lineTo(120, 0); ctx.lineTo(128, -94); ctx.lineTo(112, -94); ctx.lineTo(102, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'guangzhou') {
      /* Guangzhou: Canton Tower hyperboloid waist + IFC + Pearl River */
      _silSkyline(ctx, [[-220, 26, 78], [-188, 28, 96], [-152, 24, 68], [76, 26, 112], [110, 28, 92], [148, 24, 72], [180, 26, 56]], 0.50);
      ctx.beginPath(); ctx.moveTo(-32, -6); ctx.quadraticCurveTo(-8, -78, -18, -142); ctx.lineTo(18, -142); ctx.quadraticCurveTo(8, -78, 32, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-2, -180, 4, 40);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'shenzhen') {
      /* Shenzhen: Ping An Finance Centre + Kingkey 100 + Bay skyline */
      _silSkyline(ctx, [[-225, 24, 72], [-194, 28, 94], [-158, 24, 82], [-126, 26, 114], [44, 28, 128], [80, 24, 98], [114, 26, 84], [150, 28, 72], [186, 24, 58]], 0.58);
      /* Ping An Finance Centre tapered obelisk */
      ctx.beginPath(); ctx.moveTo(-48, -6); ctx.lineTo(-34, -166); ctx.lineTo(-10, -166); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-34, -166); ctx.lineTo(-22, -182); ctx.lineTo(-10, -166); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'chengdu') {
      /* Chengdu: Anshun Veranda Bridge + Jinjiang River + bamboo hills + skyline */
      _silHills(ctx, [[-250, -24], [-140, -64], [140, -60], [250, -22]], 0.28);
      _silSkyline(ctx, [[-220, 26, 74], [-188, 24, 88], [156, 26, 86], [188, 24, 68]], 0.46);
      ctx.fillRect(-130, -34, 260, 14);
      _silPagoda(ctx, 0, -32, 2, 146, 22);
      ctx.fillStyle = cutColor;
      [-90, -30, 30, 90].forEach(function (ax) { ctx.beginPath(); ctx.arc(ax, -6, 20, Math.PI, 0); ctx.fill(); });
      ctx.fillStyle = color;
      _silWater(ctx, -4, cutColor);
    } else if (key === 'chongqing') {
      /* Chongqing: Raffles City horizontal skybridge crystal + mountain city tiers + Yangtze */
      _silHills(ctx, [[-250, -38], [-150, -88], [0, -72], [150, -92], [250, -36]], 0.34);
      /* Raffles City 6 curved sails + horizontal crystal bridge */
      [-108, -68, -28, 12, 52, 92].forEach(function (rx, idx) {
        var rh = (idx === 2 || idx === 3) ? 148 : 118;
        ctx.beginPath(); ctx.moveTo(rx, -6); ctx.quadraticCurveTo(rx + 6, -rh * 0.6, rx + 14, -rh); ctx.lineTo(rx + 28, -rh + 8); ctx.lineTo(rx + 22, -6); ctx.closePath(); ctx.fill();
      });
      ctx.fillRect(-104, -124, 212, 14);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'hangzhou') {
      /* Hangzhou: Leifeng Pagoda on Sunset Hill + West Lake arched bridge + misty hills */
      _silHills(ctx, [[-250, -26], [-130, -76], [-20, -48], [110, -84], [250, -28]], 0.34);
      _silPagoda(ctx, 64, -22, 5, 86, 17);
      /* West Lake Broken Bridge */
      ctx.beginPath(); ctx.moveTo(-210, -6); ctx.quadraticCurveTo(-90, -46, 10, -6); ctx.lineWidth = 8; ctx.stroke();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'xian') {
      /* Xi'an: Giant Wild Goose Pagoda 7-tier square brick + Ming City Wall */
      _silHills(ctx, [[-250, -22], [-140, -52], [150, -56], [250, -20]], 0.25);
      ctx.fillRect(-220, -34, 440, 34);
      for (var bt = -212; bt <= 204; bt += 22) ctx.fillRect(bt, -42, 12, 8);
      for (var t = 0; t < 7; t++) {
        var tw = 88 - t * 9, ty = -34 - t * 18;
        ctx.fillRect(-tw * 0.5, ty - 16, tw, 16);
        ctx.fillRect(-tw * 0.56, ty - 18, tw * 1.12, 4);
      }
      ctx.beginPath(); ctx.moveTo(-18, -162); ctx.lineTo(0, -176); ctx.lineTo(18, -162); ctx.closePath(); ctx.fill();
    } else if (key === 'harbin') {
      /* Harbin: Saint Sophia Cathedral onion domes + Ice spires */
      _silSkyline(ctx, [[-220, 32, 54], [-182, 28, 66], [148, 30, 62], [184, 28, 50]], 0.45);
      ctx.fillRect(-72, -68, 144, 68);
      ctx.fillRect(-26, -108, 52, 42);
      _silDome(ctx, 0, -108, 28, 22);
      _silDome(ctx, -50, -70, 14, 14); _silDome(ctx, 50, -70, 14, 14);
      ctx.fillStyle = cutColor;
      [-40, 0, 40].forEach(function (ax) { ctx.beginPath(); ctx.arc(ax, -24, 10, Math.PI, 0); ctx.fill(); ctx.fillRect(ax - 10, -24, 20, 24); });
      ctx.fillStyle = color;
    } else if (key === 'xiamen') {
      /* Xiamen: Gulangyu Sunlight Rock + Twin Shimao Sails + seafront */
      _silHills(ctx, [[-250, -24], [-150, -74], [-70, -48], [160, -54], [250, -22]], 0.32);
      /* Shimao Straits Twin Sail Towers */
      ctx.beginPath(); ctx.moveTo(-46, -6); ctx.quadraticCurveTo(-48, -96, -24, -166); ctx.lineTo(-10, -158); ctx.lineTo(-10, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(46, -6); ctx.quadraticCurveTo(48, -96, 24, -166); ctx.lineTo(10, -158); ctx.lineTo(10, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-66, -34, 132, 28);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'nanjing') {
      /* Nanjing: Zifeng Tower + Purple Mountain + Ming City Wall + Qinhuai River */
      _silHills(ctx, [[-250, -28], [-120, -82], [20, -56], [160, -72], [250, -26]], 0.34);
      _silSkyline(ctx, [[-200, 26, 66], [-166, 24, 78], [76, 26, 82], [110, 28, 64]], 0.50);
      ctx.beginPath(); ctx.moveTo(-24, -6); ctx.lineTo(-14, -152); ctx.lineTo(14, -152); ctx.lineTo(24, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-1.5, -178, 3, 28);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'singapore') {
      /* Singapore: Marina Bay Sands 3 towers + SkyPark boat + ArtScience Lotus + Singapore Flyer + Bay */
      _silSkyline(ctx, [[-236, 22, 74], [-208, 24, 96], [-178, 20, 82], [-152, 24, 68]], 0.50);
      /* Marina Bay Sands 3 sloping towers + SkyPark */
      [-72, -16, 40].forEach(function (mx) {
        ctx.beginPath(); ctx.moveTo(mx, -6); ctx.lineTo(mx + 8, -124); ctx.lineTo(mx + 34, -124); ctx.lineTo(mx + 40, -6); ctx.closePath(); ctx.fill();
      });
      ctx.beginPath(); ctx.moveTo(-98, -124); ctx.quadraticCurveTo(8, -138, 108, -128); ctx.lineTo(102, -118); ctx.lineTo(-92, -118); ctx.closePath(); ctx.fill();
      /* ArtScience Museum lotus petals on left */
      ctx.beginPath(); ctx.moveTo(-130, -6); ctx.lineTo(-144, -42); ctx.lineTo(-124, -34); ctx.lineTo(-112, -48); ctx.lineTo(-102, -34); ctx.lineTo(-86, -42); ctx.lineTo(-98, -6); ctx.closePath(); ctx.fill();
      /* Singapore Flyer on right */
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(166, -72, 42, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(166, -72); ctx.lineTo(150, -6); ctx.moveTo(166, -72); ctx.lineTo(182, -6); ctx.stroke();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'bangkok') {
      /* Bangkok: Wat Arun central prang + 4 flanking prangs + Chao Phraya River + skyline */
      _silSkyline(ctx, [[-228, 24, 64], [-196, 26, 82], [156, 26, 78], [188, 24, 60]], 0.42);
      ctx.beginPath(); ctx.moveTo(-112, -6); ctx.lineTo(-90, -34); ctx.lineTo(90, -34); ctx.lineTo(112, -6); ctx.closePath(); ctx.fill();
      /* Central Wat Arun prang */
      ctx.beginPath(); ctx.moveTo(-30, -34); ctx.quadraticCurveTo(-18, -112, 0, -168); ctx.quadraticCurveTo(18, -112, 30, -34); ctx.closePath(); ctx.fill();
      /* Flanking prangs */
      [-68, 68].forEach(function (px) {
        ctx.beginPath(); ctx.moveTo(px - 16, -34); ctx.quadraticCurveTo(px - 8, -76, px, -106); ctx.quadraticCurveTo(px + 8, -76, px + 16, -34); ctx.closePath(); ctx.fill();
      });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'phuket') {
      /* Phuket: Phang Nga limestone karsts + longtail boat + Andaman sea + palms */
      _silHills(ctx, [[-250, -18], [-170, -64], [-110, -24], [140, -58], [250, -20]], 0.34);
      /* Iconic James Bond Island vertical karst */
      ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(-10, -48); ctx.lineTo(-28, -124); ctx.lineTo(18, -138); ctx.lineTo(26, -64); ctx.lineTo(12, -6); ctx.closePath(); ctx.fill();
      /* Longtail boat on left */
      ctx.beginPath(); ctx.moveTo(-126, -8); ctx.quadraticCurveTo(-96, -2, -66, -16); ctx.lineTo(-56, -32); ctx.lineTo(-64, -10); ctx.closePath(); ctx.fill();
      _silPalm(ctx, 168, -8, 76, -14);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'chiangmai') {
      /* Chiang Mai: Wat Phra That Doi Suthep golden chedi + Lanna tiered temple + Doi Suthep mountain */
      _silHills(ctx, [[-250, -26], [-130, -88], [0, -76], [130, -86], [250, -26]], 0.34);
      ctx.fillRect(-66, -38, 132, 38);
      /* Lanna tiered roof left */
      _silPagoda(ctx, -84, -12, 3, 74, 18);
      /* Central bell-shaped chedi */
      ctx.beginPath(); ctx.moveTo(-34, -38); ctx.quadraticCurveTo(-24, -84, 0, -158); ctx.quadraticCurveTo(24, -84, 34, -38); ctx.closePath(); ctx.fill();
      _silPagoda(ctx, 90, -12, 2, 68, 18);
    } else if (key === 'kohsamui') {
      /* Koh Samui: Gulf palms + Big Buddha hilltop + curved bay */
      _silHills(ctx, [[-250, -18], [-140, -68], [0, -48], [150, -74], [250, -18]], 0.34);
      _silPalm(ctx, -110, -8, 86, 18); _silPalm(ctx, -74, -8, 66, -16);
      _silPalm(ctx, 118, -8, 84, -18); _silPalm(ctx, 154, -8, 62, 14);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'kl') {
      /* Kuala Lumpur: Petronas Twin Towers + skybridge + KL Tower + skyline */
      _silSkyline(ctx, [[-228, 24, 62], [-196, 26, 78], [-162, 22, 68], [152, 26, 72], [186, 24, 58]], 0.48);
      [-48, 22].forEach(function (tx) {
        ctx.fillRect(tx, -114, 26, 114);
        ctx.fillRect(tx + 4, -138, 18, 26);
        ctx.fillRect(tx + 8, -154, 10, 18);
        ctx.fillRect(tx + 11.5, -180, 3, 28);
      });
      ctx.fillRect(-24, -76, 48, 8);
      /* KL Tower on right */
      ctx.fillRect(102, -134, 8, 134); ctx.fillRect(90, -124, 32, 16); ctx.fillRect(104.5, -160, 3, 28);
    } else if (key === 'penang') {
      /* Penang: Penang Bridge cable-stayed + KOMTAR + George Town shophouses + Penang Hill */
      _silHills(ctx, [[-250, -28], [-150, -84], [-40, -54], [140, -48], [250, -22]], 0.32);
      ctx.fillRect(-146, -124, 32, 118); /* KOMTAR */
      _silBridge(ctx, -84, 228, -24, [{ x: 34, top: -98 }, { x: 132, top: -98 }], -28);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'kinabalu') {
      /* Kota Kinabalu: Mount Kinabalu jagged granite peaks + floating mosque dome + bay */
      ctx.beginPath();
      ctx.moveTo(-240, -6); ctx.lineTo(-140, -78); ctx.lineTo(-76, -134); ctx.lineTo(-42, -122);
      ctx.lineTo(-8, -158); ctx.lineTo(36, -132); ctx.lineTo(84, -142); ctx.lineTo(156, -74); ctx.lineTo(240, -6);
      ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'saigon') {
      /* Ho Chi Minh City: Landmark 81 bundled spire + Bitexco helipad + Saigon River */
      _silSkyline(ctx, [[-224, 26, 62], [-192, 24, 78], [-160, 26, 68], [134, 26, 72], [166, 28, 56]], 0.48);
      /* Bitexco Financial Tower + helipad */
      ctx.beginPath(); ctx.moveTo(-88, -6); ctx.quadraticCurveTo(-86, -86, -74, -134); ctx.lineTo(-56, -134); ctx.lineTo(-50, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-58, -104, 24, 5);
      /* Landmark 81 stepped bundle */
      ctx.fillRect(10, -86, 48, 80); ctx.fillRect(18, -128, 32, 44); ctx.fillRect(26, -160, 16, 34); ctx.fillRect(32.5, -180, 3, 22);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'hanoi') {
      /* Hanoi: Turtle Tower on Hoan Kiem Lake + One Pillar Pagoda + Old Quarter */
      _silSkyline(ctx, [[-224, 30, 48], [-188, 26, 56], [148, 30, 54], [184, 26, 46]], 0.42);
      /* Turtle Tower island */
      ctx.beginPath(); ctx.ellipse(0, -6, 86, 18, 0, Math.PI, 0); ctx.fill();
      _silPagoda(ctx, 0, -22, 3, 74, 22);
      /* One Pillar Pagoda silhouette on left */
      ctx.fillRect(-124, -44, 10, 38); _silPagoda(ctx, -119, -44, 1, 44, 18);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'danang') {
      /* Da Nang: Dragon Bridge sinuous arches + Marble Mountains + Han River */
      _silHills(ctx, [[-250, -24], [-170, -78], [-90, -34], [140, -72], [250, -22]], 0.34);
      ctx.fillRect(-210, -24, 420, 6);
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-170, -24); ctx.quadraticCurveTo(-110, -88, -50, -24); ctx.quadraticCurveTo(10, -96, 70, -24); ctx.quadraticCurveTo(120, -72, 170, -24); ctx.stroke();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'manila') {
      /* Manila: Rizal Monument obelisk + Makati skyline + Manila Bay palms */
      _silSkyline(ctx, [[-224, 24, 78], [-192, 26, 98], [-160, 22, 72], [118, 26, 86], [150, 28, 72], [184, 24, 58]], 0.50);
      ctx.fillRect(-34, -30, 68, 24);
      ctx.beginPath(); ctx.moveTo(-14, -30); ctx.lineTo(-6, -152); ctx.lineTo(0, -166); ctx.lineTo(6, -152); ctx.lineTo(14, -30); ctx.closePath(); ctx.fill();
      _silPalm(ctx, -104, -6, 62, -12); _silPalm(ctx, 84, -6, 58, 12);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'cebu') {
      /* Cebu: Magellan's Cross octagonal pavilion + CCLEX bridge + tropical hills */
      _silHills(ctx, [[-250, -24], [-140, -68], [140, -64], [250, -22]], 0.30);
      ctx.fillRect(-48, -54, 96, 48);
      ctx.beginPath(); ctx.moveTo(-58, -54); ctx.lineTo(0, -112); ctx.lineTo(58, -54); ctx.closePath(); ctx.fill();
      ctx.fillRect(-2, -138, 4, 28); ctx.fillRect(-10, -128, 20, 4);
      _silPalm(ctx, -138, -6, 72, -14); _silPalm(ctx, 138, -6, 68, 14);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'bali') {
      /* Bali: Pura Ulun Danu Bratan lake meru pagoda + split Candi Bentar gate + Mount Agung */
      _silHills(ctx, [[-250, -22], [-120, -64], [30, -118], [160, -56], [250, -22]], 0.34);
      /* Split Balinese gate left */
      ctx.beginPath(); ctx.moveTo(-146, -6); ctx.lineTo(-146, -86); ctx.lineTo(-124, -104); ctx.lineTo(-124, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-104, -6); ctx.lineTo(-104, -104); ctx.lineTo(-82, -86); ctx.lineTo(-82, -6); ctx.closePath(); ctx.fill();
      /* Lake meru 7-tier pagoda */
      _silPagoda(ctx, 56, -8, 6, 76, 16);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'jakarta') {
      /* Jakarta: Monas National Monument flame obelisk + Sudirman skyline */
      _silSkyline(ctx, [[-226, 26, 78], [-194, 24, 98], [-164, 26, 84], [108, 28, 96], [144, 26, 82], [178, 24, 66]], 0.50);
      ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(-42, -32); ctx.lineTo(42, -32); ctx.lineTo(58, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-10, -148, 20, 118);
      ctx.beginPath(); ctx.moveTo(0, -176); ctx.quadraticCurveTo(10, -158, 6, -146); ctx.lineTo(-6, -146); ctx.quadraticCurveTo(-10, -158, 0, -176); ctx.closePath(); ctx.fill();
    } else if (key === 'siemreap') {
      /* Siem Reap: Angkor Wat 5 lotus-bud towers + reflecting pool */
      ctx.fillRect(-156, -42, 312, 36);
      [[-108, 72], [-56, 108], [0, 152], [56, 108], [108, 72]].forEach(function (tw) {
        ctx.beginPath(); ctx.moveTo(tw[0] - 20, -42); ctx.quadraticCurveTo(tw[0] - 12, -tw[1] * 0.78, tw[0], -tw[1]); ctx.quadraticCurveTo(tw[0] + 12, -tw[1] * 0.78, tw[0] + 20, -42); ctx.closePath(); ctx.fill();
      });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'phnompenh') {
      /* Phnom Penh: Royal Palace Khmer spires + Mekong waterfront */
      _silSkyline(ctx, [[-220, 28, 52], [-186, 24, 62], [156, 28, 58]], 0.42);
      ctx.fillRect(-116, -42, 232, 36);
      _silPagoda(ctx, 0, -40, 3, 128, 18);
      ctx.fillRect(-2, -156, 4, 52);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'delhi') {
      /* Delhi: India Gate triumphal arch + Qutb Minar fluted tower + Humayun dome */
      ctx.fillRect(-68, -112, 136, 112);
      ctx.fillRect(-74, -124, 148, 14);
      ctx.fillRect(-52, -134, 104, 12);
      ctx.fillStyle = cutColor;
      ctx.beginPath(); ctx.arc(0, -56, 28, Math.PI, 0); ctx.fill();
      ctx.fillRect(-28, -56, 56, 56);
      ctx.fillStyle = color;
      /* Qutb Minar on right */
      ctx.beginPath(); ctx.moveTo(132, 0); ctx.lineTo(140, -158); ctx.lineTo(154, -158); ctx.lineTo(162, 0); ctx.closePath(); ctx.fill();
      /* Dome on left */
      ctx.fillRect(-186, -54, 72, 54); _silDome(ctx, -150, -54, 28, 14);
    } else if (key === 'mumbai') {
      /* Mumbai: Gateway of India + Taj Mahal Palace dome + Arabian Sea */
      ctx.fillRect(-138, -96, 116, 90);
      ctx.fillRect(-144, -108, 128, 14);
      ctx.fillStyle = cutColor;
      ctx.beginPath(); ctx.arc(-80, -48, 22, Math.PI, 0); ctx.fill(); ctx.fillRect(-102, -48, 44, 42);
      ctx.fillStyle = color;
      /* Taj Mahal Palace Hotel dome on right */
      ctx.fillRect(14, -76, 152, 70);
      _silDome(ctx, 90, -76, 36, 24);
      _silDome(ctx, 32, -76, 14, 10); _silDome(ctx, 148, -76, 14, 10);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'jaipur') {
      /* Jaipur: Hawa Mahal 5-storey honeycomb palace + Nahargarh ridge */
      _silHills(ctx, [[-250, -28], [-150, -82], [150, -76], [250, -26]], 0.30);
      ctx.beginPath(); ctx.moveTo(-118, 0); ctx.lineTo(-118, -76); ctx.lineTo(-78, -112); ctx.lineTo(0, -148); ctx.lineTo(78, -112); ctx.lineTo(118, -76); ctx.lineTo(118, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor;
      for (var jr = 0; jr < 3; jr++) {
        for (var jc = -3 + jr; jc <= 3 - jr; jc++) {
          ctx.beginPath(); ctx.arc(jc * 26, -24 - jr * 30, 6, Math.PI, 0); ctx.fill();
        }
      }
      ctx.fillStyle = color;
    } else if (key === 'maldives') {
      /* Maldives: Overwater villas on stilts + thatched roofs + palm islet + calm lagoon */
      ctx.fillRect(-190, -24, 380, 5);
      [-124, -44, 36].forEach(function (vx) {
        ctx.fillRect(vx - 20, -48, 40, 24);
        ctx.beginPath(); ctx.moveTo(vx - 28, -46); ctx.lineTo(vx, -74); ctx.lineTo(vx + 28, -46); ctx.closePath(); ctx.fill();
        ctx.fillRect(vx - 14, -24, 3, 20); ctx.fillRect(vx + 11, -24, 3, 20);
      });
      ctx.beginPath(); ctx.ellipse(158, -6, 62, 16, 0, Math.PI, 0); ctx.fill();
      _silPalm(ctx, 148, -16, 76, -16); _silPalm(ctx, 174, -16, 58, 16);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'kathmandu') {
      /* Kathmandu: Boudhanath Stupa dome + spire + Himalayan peaks behind */
      _silHills(ctx, [[-250, -34], [-170, -108], [-90, -74], [0, -134], [90, -82], [170, -116], [250, -38]], 0.32);
      ctx.fillRect(-108, -26, 216, 26);
      _silDome(ctx, 0, -26, 68, 0);
      ctx.fillRect(-16, -112, 32, 20);
      ctx.beginPath(); ctx.moveTo(-12, -112); ctx.lineTo(0, -164); ctx.lineTo(12, -112); ctx.closePath(); ctx.fill();
    } else if (key === 'dubai') {
      /* Dubai: Burj Khalifa stepped spire + Burj Al Arab sail + Marina skyline + Gulf */
      _silSkyline(ctx, [[-228, 22, 74], [-200, 24, 96], [-170, 20, 82], [44, 24, 88], [76, 22, 74], [198, 24, 66]], 0.48);
      /* Burj Khalifa */
      ctx.fillRect(-46, -42, 48, 36); ctx.fillRect(-38, -86, 32, 46); ctx.fillRect(-31, -126, 18, 42);
      ctx.fillRect(-26, -154, 8, 30); ctx.fillRect(-23.5, -184, 3, 32);
      /* Burj Al Arab sail on right */
      ctx.beginPath(); ctx.moveTo(118, -6); ctx.lineTo(118, -128); ctx.quadraticCurveTo(176, -86, 152, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(116, -148, 3, 142);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'abudhabi') {
      /* Abu Dhabi: Sheikh Zayed Grand Mosque domes & minarets + Etihad Towers */
      _silSkyline(ctx, [[-224, 20, 92], [-198, 22, 114], [-170, 20, 84]], 0.42);
      ctx.fillRect(-102, -46, 204, 40);
      _silDome(ctx, 0, -46, 44, 24);
      _silDome(ctx, -64, -46, 24, 14); _silDome(ctx, 64, -46, 24, 14);
      [-118, 118].forEach(function (mx) { ctx.fillRect(mx - 6, -128, 12, 122); _silDome(ctx, mx, -128, 8, 14); });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'doha') {
      /* Doha: Museum of Islamic Art stepped cubes + West Bay skyline + Corniche */
      _silSkyline(ctx, [[-228, 22, 86], [-200, 24, 112], [-170, 22, 96], [-142, 24, 78], [136, 24, 92], [168, 26, 76]], 0.48);
      /* Museum of Islamic Art */
      ctx.fillRect(-74, -44, 148, 38); ctx.fillRect(-52, -78, 104, 36); ctx.fillRect(-30, -108, 60, 32);
      ctx.fillStyle = cutColor; ctx.fillRect(-14, -96, 28, 14); ctx.fillStyle = color;
      _silWater(ctx, -4, cutColor);
    } else if (key === 'istanbul') {
      /* Istanbul: Hagia Sophia / Blue Mosque cascading domes + 4 pencil minarets + Bosphorus */
      _silSkyline(ctx, [[-230, 30, 44], [190, 32, 48]], 0.42);
      ctx.fillRect(-92, -52, 184, 46);
      _silDome(ctx, 0, -52, 54, 22);
      _silDome(ctx, -56, -52, 26, 12); _silDome(ctx, 56, -52, 26, 12);
      [-136, -106, 106, 136].forEach(function (mx, idx) {
        var mh = (idx === 1 || idx === 2) ? 148 : 126;
        ctx.fillRect(mx - 4, -mh, 8, mh - 6);
        ctx.beginPath(); ctx.moveTo(mx - 5, -mh); ctx.lineTo(mx, -mh - 20); ctx.lineTo(mx + 5, -mh); ctx.closePath(); ctx.fill();
      });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'cairo') {
      /* Cairo: Great Pyramids of Giza (3 layered pyramids) + Sphinx + palms */
      ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(-104, -148); ctx.lineTo(2, 0); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.globalAlpha *= 0.78;
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(68, -126); ctx.lineTo(162, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(164, -76); ctx.lineTo(232, 0); ctx.closePath(); ctx.fill();
      _silPalm(ctx, -206, 0, 56, 12);
    } else if (key === 'capetown') {
      /* Cape Town: Table Mountain flat massif + Lion's Head + Signal Hill + V&A harbour */
      ctx.beginPath();
      ctx.moveTo(-248, -6); ctx.lineTo(-188, -62); ctx.lineTo(-152, -96); ctx.lineTo(-118, -56);
      ctx.lineTo(-84, -138); ctx.lineTo(96, -138); ctx.lineTo(148, -68); ctx.lineTo(248, -6);
      ctx.closePath(); ctx.fill();
      _silSkyline(ctx, [[-110, 22, 46], [-82, 24, 58], [-52, 20, 44], [24, 24, 52], [56, 22, 42]], 0.78);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'marrakech') {
      /* Marrakech: Koutoubia Mosque square minaret + Atlas Mountains + palms */
      _silHills(ctx, [[-250, -30], [-140, -86], [0, -72], [140, -92], [250, -32]], 0.30);
      ctx.fillRect(-130, -48, 260, 48);
      ctx.fillRect(-26, -138, 52, 92);
      ctx.fillRect(-14, -158, 28, 22);
      _silDome(ctx, 0, -158, 12, 14);
      _silPalm(ctx, -172, 0, 74, -12); _silPalm(ctx, 168, 0, 70, 14);
    } else if (key === 'sydney') {
      /* Sydney: unmistakable Opera House sharp billowing sails + Harbour Bridge steel truss arch & granite pylons + Sydney Tower Eye */
      _silSkyline(ctx, [[-244, 20, 62], [-220, 18, 86], [-198, 20, 74], [-118, 18, 68], [-94, 20, 82]], 0.34);
      ctx.save(); ctx.globalAlpha = 0.50;
      ctx.fillRect(-162, -138, 4, 132);
      ctx.beginPath(); ctx.moveTo(-172, -124); ctx.lineTo(-168, -138); ctx.lineTo(-152, -138); ctx.lineTo(-148, -124); ctx.closePath(); ctx.fill();
      ctx.fillRect(-161, -162, 2, 24);
      ctx.restore();
      /* Sydney Harbour Bridge (left-centre): double-chord arch + truss webbing + twin granite pylons */
      ctx.strokeStyle = color;
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-186, -34); ctx.quadraticCurveTo(-92, -148, 2, -34); ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-184, -34); ctx.quadraticCurveTo(-92, -122, 0, -34); ctx.stroke();
      ctx.fillRect(-204, -36, 224, 5);
      ctx.lineWidth = 1.6;
      for (var hx = -170; hx <= -14; hx += 14) {
        var tNorm = (hx + 92) / 94;
        var yUpper = -34 - (1 - tNorm * tNorm) * 57;
        var yLower = -34 - (1 - tNorm * tNorm) * 44;
        ctx.beginPath(); ctx.moveTo(hx, yUpper); ctx.lineTo(hx, -34); ctx.stroke();
        if (hx + 14 <= -14) {
          var tNext = (hx + 14 + 92) / 94;
          var yNextLow = -34 - (1 - tNext * tNext) * 44;
          ctx.beginPath(); ctx.moveTo(hx, yUpper); ctx.lineTo(hx + 14, yNextLow); ctx.stroke();
        }
      }
      ctx.fillRect(-198, -84, 18, 78); ctx.fillRect(-4, -84, 18, 78);
      ctx.fillStyle = cutColor;
      ctx.fillRect(-192, -72, 6, 18); ctx.fillRect(2, -72, 6, 18);
      ctx.fillStyle = color;
      /* Sydney Opera House (right-centre): crisp stepped podium + sharp pointed interlocking billowing sails */
      ctx.fillRect(14, -18, 218, 12);
      ctx.fillRect(26, -24, 194, 6);
      function drawOperaSail(baseX, peakX, peakY, endX, ctrlX, ctrlY) {
        ctx.beginPath();
        ctx.moveTo(baseX, -22);
        ctx.quadraticCurveTo(ctrlX, ctrlY, peakX, peakY);
        ctx.lineTo(endX, -22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = cutColor; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(baseX, -22); ctx.quadraticCurveTo(ctrlX, ctrlY, peakX, peakY); ctx.lineTo(endX, -22); ctx.stroke();
      }
      drawOperaSail(32, 18, -56, 56, 20, -40);
      drawOperaSail(42, 86, -118, 92, 46, -86);
      drawOperaSail(64, 114, -98, 116, 70, -76);
      drawOperaSail(86, 134, -74, 136, 94, -58);
      drawOperaSail(122, 168, -96, 172, 128, -72);
      drawOperaSail(146, 194, -76, 196, 152, -58);
      drawOperaSail(172, 214, -56, 218, 180, -44);
      ctx.fillStyle = color;
      _silWater(ctx, -4, cutColor);
    } else if (key === 'melbourne') {
      /* Melbourne: Flinders Street Station dome + Eureka Tower + Yarra River */
      _silSkyline(ctx, [[-228, 24, 76], [-196, 26, 98], [-164, 24, 82], [146, 26, 86], [178, 24, 68]], 0.48);
      /* Flinders Street Station */
      ctx.fillRect(-118, -56, 152, 50);
      _silDome(ctx, -42, -56, 32, 18);
      /* Eureka Tower */
      ctx.fillRect(62, -162, 34, 156); ctx.fillRect(77.5, -180, 3, 20);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'brisbane') {
      /* Brisbane: Story Bridge cantilever + Brisbane River + CBD skyline */
      _silSkyline(ctx, [[-228, 24, 74], [-198, 26, 96], [-164, 24, 82], [156, 26, 84], [188, 24, 66]], 0.48);
      ctx.fillRect(-140, -28, 280, 6);
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-132, -28); ctx.lineTo(-68, -94); ctx.lineTo(0, -56); ctx.lineTo(68, -94); ctx.lineTo(132, -28); ctx.stroke();
      ctx.fillRect(-72, -94, 8, 88); ctx.fillRect(64, -94, 8, 88);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'goldcoast') {
      /* Gold Coast: Q1 spire + Surfers Paradise beachfront high-rises + surf */
      _silSkyline(ctx, [[-196, 24, 68], [-164, 26, 88], [-128, 24, 102], [-94, 26, 82], [38, 26, 96], [72, 24, 84], [108, 26, 72], [144, 24, 58]], 0.56);
      /* Q1 Tower */
      ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(-18, -142); ctx.lineTo(18, -142); ctx.lineTo(26, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-2, -182, 4, 42);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'perth') {
      /* Perth: Bell Tower glass spire + Elizabeth Quay skyline + Swan River */
      _silSkyline(ctx, [[-220, 26, 74], [-186, 28, 98], [-150, 24, 114], [92, 26, 96], [126, 28, 82], [162, 24, 64]], 0.50);
      /* Swan Bell Tower */
      ctx.beginPath(); ctx.moveTo(-28, -6); ctx.lineTo(-12, -124); ctx.lineTo(12, -124); ctx.lineTo(28, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-54, -22); ctx.quadraticCurveTo(-24, -108, -8, -158); ctx.lineTo(8, -158); ctx.quadraticCurveTo(24, -108, 54, -22); ctx.lineWidth = 3; ctx.stroke();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'auckland') {
      /* Auckland: Sky Tower needle + Rangitoto Island volcano + Waitemata Harbour */
      _silHills(ctx, [[-250, -18], [-160, -54], [-90, -24], [110, -68], [180, -68], [250, -18]], 0.30);
      _silSkyline(ctx, [[-196, 24, 66], [-164, 26, 82], [58, 26, 76], [92, 24, 62]], 0.50);
      /* Sky Tower */
      ctx.fillRect(-8, -138, 16, 132);
      ctx.fillRect(-26, -124, 52, 16);
      ctx.fillRect(-2, -182, 4, 46);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'queenstown') {
      /* Queenstown: The Remarkables jagged alpine range + Lake Wakatipu */
      ctx.beginPath();
      ctx.moveTo(-248, -6); ctx.lineTo(-182, -96); ctx.lineTo(-134, -74); ctx.lineTo(-76, -142);
      ctx.lineTo(-32, -104); ctx.lineTo(22, -158); ctx.lineTo(78, -108); ctx.lineTo(136, -136);
      ctx.lineTo(192, -84); ctx.lineTo(248, -6); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'christchurch') {
      /* Christchurch: Cardboard Cathedral A-frame + Port Hills */
      _silHills(ctx, [[-250, -24], [-130, -72], [130, -68], [250, -22]], 0.30);
      ctx.beginPath(); ctx.moveTo(-88, 0); ctx.lineTo(0, -144); ctx.lineTo(88, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor;
      ctx.beginPath(); ctx.moveTo(-48, 0); ctx.lineTo(0, -92); ctx.lineTo(48, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = color;
    } else if (key === 'nadi') {
      /* Nadi Fiji: Sleeping Giant mountain ridge + traditional bure roof + palms + lagoon */
      _silHills(ctx, [[-250, -20], [-150, -78], [-60, -62], [40, -86], [150, -54], [250, -18]], 0.34);
      ctx.fillRect(-52, -40, 104, 34);
      ctx.beginPath(); ctx.moveTo(-66, -38); ctx.lineTo(0, -96); ctx.lineTo(66, -38); ctx.closePath(); ctx.fill();
      _silPalm(ctx, -138, -6, 78, -16); _silPalm(ctx, 134, -6, 72, 16);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'papeete') {
      /* Papeete Tahiti: Moorea dramatic volcanic spires + lagoon */
      ctx.beginPath();
      ctx.moveTo(-244, -6); ctx.lineTo(-162, -74); ctx.lineTo(-104, -148); ctx.lineTo(-64, -92);
      ctx.lineTo(-12, -162); ctx.lineTo(38, -98); ctx.lineTo(96, -136); ctx.lineTo(164, -68); ctx.lineTo(244, -6);
      ctx.closePath(); ctx.fill();
      _silPalm(ctx, -184, -6, 62, 12);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'edinburgh') {
      /* Edinburgh: Edinburgh Castle atop Castle Rock + Scott Monument spire + Arthur's Seat */
      _silHills(ctx, [[-250, -28], [-140, -62], [110, -94], [250, -28]], 0.30);
      /* Castle Rock & Castle */
      ctx.beginPath(); ctx.moveTo(-196, 0); ctx.lineTo(-162, -88); ctx.lineTo(-42, -88); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-146, -128, 86, 42); ctx.fillRect(-132, -146, 22, 20); ctx.fillRect(-92, -142, 20, 16);
      /* Scott Monument Gothic spire on right */
      ctx.beginPath(); ctx.moveTo(56, 0); ctx.lineTo(74, -148); ctx.lineTo(92, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'manchester') {
      /* Manchester: Beetham Tower overhang + Town Hall clock tower + brick warehouses */
      _silSkyline(ctx, [[-220, 34, 54], [-180, 30, 62], [122, 34, 60], [162, 30, 52]], 0.48);
      /* Town Hall Gothic tower */
      ctx.fillRect(-124, -68, 96, 68);
      ctx.fillRect(-88, -132, 24, 66);
      ctx.beginPath(); ctx.moveTo(-90, -132); ctx.lineTo(-76, -162); ctx.lineTo(-62, -132); ctx.closePath(); ctx.fill();
      /* Beetham Tower iconic stepped overhang */
      ctx.fillRect(28, -86, 36, 86); ctx.fillRect(28, -158, 48, 74); ctx.fillRect(30, -176, 4, 20);
    } else if (key === 'dublin') {
      /* Dublin: Samuel Beckett harp bridge + Ha'penny Bridge + Custom House dome + Liffey */
      ctx.fillRect(-176, -54, 112, 48); _silDome(ctx, -120, -54, 24, 18);
      /* Samuel Beckett cable-stayed harp bridge */
      ctx.fillRect(-38, -22, 256, 6);
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(42, -22); ctx.quadraticCurveTo(10, -84, 72, -138); ctx.stroke();
      ctx.lineWidth = 1.4;
      [88, 112, 136, 160, 184, 204].forEach(function (bx) { ctx.beginPath(); ctx.moveTo(70, -134); ctx.lineTo(bx, -22); ctx.stroke(); });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'nice') {
      /* Nice: Promenade des Anglais palms + Hotel Negresco pink dome + Riviera hills + Baie des Anges */
      _silHills(ctx, [[-250, -24], [-140, -76], [-40, -54], [110, -82], [250, -26]], 0.32);
      ctx.fillRect(-88, -62, 176, 56);
      _silDome(ctx, 0, -62, 34, 14);
      _silPalm(ctx, -156, -6, 76, -12); _silPalm(ctx, 152, -6, 72, 14);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'rome') {
      /* Rome: Colosseum 3-tier arches + St. Peter's Basilica dome + umbrella pines */
      ctx.fillRect(-156, -88, 164, 88);
      ctx.fillRect(-156, -112, 92, 26);
      ctx.fillStyle = cutColor;
      for (var rc = 0; rc < 6; rc++) {
        var rx = -140 + rc * 26;
        ctx.beginPath(); ctx.arc(rx, -20, 8, Math.PI, 0); ctx.fill(); ctx.fillRect(rx - 8, -20, 16, 20);
        ctx.beginPath(); ctx.arc(rx, -54, 8, Math.PI, 0); ctx.fill(); ctx.fillRect(rx - 8, -54, 16, 18);
      }
      ctx.fillStyle = color;
      /* St. Peter's Basilica dome on right */
      ctx.fillRect(44, -64, 136, 64);
      _silDome(ctx, 112, -64, 44, 24);
    } else if (key === 'venice') {
      /* Venice: St Mark's Campanile + Santa Maria della Salute domes + Rialto + Grand Canal */
      ctx.fillRect(-152, -48, 112, 42);
      _silDome(ctx, -96, -48, 36, 18); _silDome(ctx, -56, -48, 18, 10);
      /* Campanile */
      ctx.fillRect(28, -138, 26, 132);
      ctx.beginPath(); ctx.moveTo(24, -138); ctx.lineTo(41, -172); ctx.lineTo(58, -138); ctx.closePath(); ctx.fill();
      /* Doge's Palace arcade */
      ctx.fillRect(66, -54, 128, 48);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'amsterdam') {
      /* Amsterdam: Canal gabled townhouses + Westerkerk spire + arched canal bridge */
      [[-188, 30, 84], [-156, 28, 96], [-126, 30, 88], [-94, 28, 102], [44, 30, 92], [76, 28, 86], [106, 30, 98], [138, 28, 84], [168, 30, 78]].forEach(function (gh) {
        ctx.fillRect(gh[0], -gh[2], gh[1], gh[2] - 6);
        ctx.beginPath(); ctx.moveTo(gh[0], -gh[2]); ctx.lineTo(gh[0] + gh[1] * 0.5, -gh[2] - 18); ctx.lineTo(gh[0] + gh[1], -gh[2]); ctx.closePath(); ctx.fill();
      });
      /* Westerkerk tower */
      ctx.fillRect(-24, -148, 24, 142); ctx.beginPath(); ctx.moveTo(-26, -148); ctx.lineTo(-12, -174); ctx.lineTo(2, -148); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'brussels') {
      /* Brussels: Atomium 9 spheres + Grand-Place Town Hall spire */
      /* Grand-Place spire left */
      ctx.fillRect(-168, -64, 96, 64); ctx.fillRect(-128, -136, 16, 74);
      ctx.beginPath(); ctx.moveTo(-130, -136); ctx.lineTo(-120, -162); ctx.lineTo(-110, -136); ctx.closePath(); ctx.fill();
      /* Atomium right */
      var ax = 76, ay = -86;
      var pts = [[0, -52], [-46, -24], [46, -24], [-46, 28], [46, 28], [0, 54], [0, 0]];
      ctx.lineWidth = 3;
      [[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[0,6],[3,6],[4,6]].forEach(function (e) {
        ctx.beginPath(); ctx.moveTo(ax + pts[e[0]][0], ay + pts[e[0]][1]); ctx.lineTo(ax + pts[e[1]][0], ay + pts[e[1]][1]); ctx.stroke();
      });
      pts.forEach(function (p) { ctx.beginPath(); ctx.arc(ax + p[0], ay + p[1], 11, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillRect(ax - 3, ay + 54, 6, 32);
    } else if (key === 'zurich') {
      /* Zurich: Grossmunster twin domed towers + Fraumunster slender spire + Lake Zurich + Alps */
      _silHills(ctx, [[-250, -28], [-150, -96], [-50, -68], [60, -108], [160, -78], [250, -28]], 0.30);
      ctx.fillRect(-108, -62, 112, 56);
      [-86, -42].forEach(function (tx) { ctx.fillRect(tx - 12, -128, 24, 68); _silDome(ctx, tx, -128, 12, 10); });
      /* Fraumunster slender spire */
      ctx.fillRect(68, -76, 20, 70); ctx.beginPath(); ctx.moveTo(68, -76); ctx.lineTo(78, -148); ctx.lineTo(88, -76); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'geneva') {
      /* Geneva: Jet d'Eau 140m water plume + Mont Blanc Alps + Lake Geneva */
      _silHills(ctx, [[-250, -24], [-150, -86], [-60, -64], [40, -118], [140, -82], [250, -24]], 0.34);
      /* Jet d'Eau plume */
      ctx.beginPath(); ctx.moveTo(-4, -6); ctx.quadraticCurveTo(-18, -112, -2, -168); ctx.quadraticCurveTo(18, -112, 6, -6); ctx.closePath(); ctx.fill();
      _silSkyline(ctx, [[-210, 32, 46], [-172, 28, 52], [142, 30, 48], [178, 28, 42]], 0.50);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'frankfurt') {
      /* Frankfurt: Commerzbank Tower + Messeturm pencil spire + Main River skyline */
      _silSkyline(ctx, [[-224, 24, 72], [-194, 26, 94], [-160, 24, 82], [124, 26, 86], [158, 24, 72]], 0.50);
      /* Messeturm pencil */
      ctx.fillRect(-98, -138, 30, 132); ctx.beginPath(); ctx.moveTo(-98, -138); ctx.lineTo(-83, -168); ctx.lineTo(-68, -138); ctx.closePath(); ctx.fill();
      /* Commerzbank Tower */
      ctx.fillRect(-16, -152, 38, 146); ctx.fillRect(1, -182, 3, 32);
      /* Maintower */
      ctx.fillRect(54, -128, 28, 122); ctx.fillRect(66, -148, 3, 22);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'berlin') {
      /* Berlin: Brandenburg Gate quadriga + Fernsehturm TV Tower sphere */
      /* Brandenburg Gate left-centre */
      ctx.fillRect(-164, -76, 152, 16); ctx.fillRect(-124, -96, 72, 22);
      [-154, -128, -102, -74, -48, -22].forEach(function (cx2) { ctx.fillRect(cx2, -62, 10, 62); });
      /* Fernsehturm TV Tower right */
      ctx.fillRect(88, -148, 10, 148);
      ctx.beginPath(); ctx.arc(93, -126, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(91.5, -184, 3, 38);
    } else if (key === 'munich') {
      /* Munich: Frauenkirche twin onion-domed towers + Neues Rathaus spire + Alps */
      _silHills(ctx, [[-250, -24], [-130, -68], [130, -72], [250, -24]], 0.25);
      ctx.fillRect(-132, -64, 136, 64);
      [-108, -62].forEach(function (tx) { ctx.fillRect(tx - 12, -134, 24, 72); _silDome(ctx, tx, -134, 13, 8); });
      /* Neues Rathaus Neo-Gothic spire */
      ctx.fillRect(46, -64, 118, 64); ctx.fillRect(94, -128, 20, 66);
      ctx.beginPath(); ctx.moveTo(92, -128); ctx.lineTo(104, -158); ctx.lineTo(116, -128); ctx.closePath(); ctx.fill();
    } else if (key === 'barcelona') {
      /* Barcelona: Sagrada Familia 4 tall sculpted towers + central tower + Mediterranean */
      _silSkyline(ctx, [[-220, 32, 46], [-182, 28, 52], [150, 32, 48], [188, 28, 42]], 0.45);
      ctx.fillRect(-92, -56, 184, 56);
      [[-68, 138], [-32, 152], [0, 174], [32, 152], [68, 138]].forEach(function (tw) {
        ctx.beginPath(); ctx.moveTo(tw[0] - 11, -56); ctx.lineTo(tw[0] - 5, -tw[1]); ctx.lineTo(tw[0] + 5, -tw[1]); ctx.lineTo(tw[0] + 11, -56); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(tw[0], -tw[1] - 4, 6, 0, Math.PI * 2); ctx.fill();
      });
    } else if (key === 'madrid') {
      /* Madrid: Palacio de Cibeles twin towers + Cuatro Torres skyline */
      _silSkyline(ctx, [[-226, 20, 108], [-200, 20, 118], [-174, 20, 112], [-148, 20, 102]], 0.45);
      ctx.fillRect(-86, -62, 212, 62);
      ctx.fillRect(6, -118, 28, 58); ctx.beginPath(); ctx.moveTo(4, -118); ctx.lineTo(20, -148); ctx.lineTo(36, -118); ctx.closePath(); ctx.fill();
      [-64, 104].forEach(function (tx) { ctx.fillRect(tx - 12, -98, 24, 38); ctx.beginPath(); ctx.moveTo(tx - 14, -98); ctx.lineTo(tx, -122); ctx.lineTo(tx + 14, -98); ctx.closePath(); ctx.fill(); });
    } else if (key === 'lisbon') {
      /* Lisbon: 25 de Abril Bridge + Belém Tower + Alfama hillside + Tagus River */
      _silHills(ctx, [[-250, -24], [-140, -68], [140, -58], [250, -22]], 0.30);
      /* Belém Tower on left */
      ctx.fillRect(-168, -86, 44, 80); ctx.fillRect(-176, -42, 60, 36);
      _silBridge(ctx, -84, 232, -26, [{ x: 24, top: -118 }, { x: 148, top: -118 }], -32);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'porto') {
      /* Porto: Dom Luis I double-deck iron arch bridge + Ribeira hillside + Douro River */
      _silHills(ctx, [[-250, -32], [-150, -82], [150, -84], [250, -30]], 0.34);
      ctx.fillRect(-196, -86, 392, 7); /* Upper metro deck */
      ctx.fillRect(-196, -26, 392, 6); /* Lower road deck */
      ctx.beginPath(); ctx.arc(0, -16, 114, Math.PI, 0); ctx.lineWidth = 7; ctx.stroke();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'vienna') {
      /* Vienna: St. Stephen's Cathedral Steffl spire + Karlskirche dome + Riesenrad */
      /* Karlskirche left */
      ctx.fillRect(-176, -54, 96, 54); _silDome(ctx, -128, -54, 26, 16);
      /* St. Stephen's spire centre */
      ctx.fillRect(-44, -64, 96, 64);
      ctx.beginPath(); ctx.moveTo(-12, -64); ctx.lineTo(4, -172); ctx.lineTo(20, -64); ctx.closePath(); ctx.fill();
      /* Riesenrad Ferris Wheel right */
      ctx.lineWidth = 2.8; ctx.beginPath(); ctx.arc(146, -68, 38, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(146, -68); ctx.lineTo(132, 0); ctx.moveTo(146, -68); ctx.lineTo(160, 0); ctx.stroke();
    } else if (key === 'prague') {
      /* Prague: Charles Bridge Gothic towers + Church of Our Lady before Tyn twin spires + Vltava */
      _silSkyline(ctx, [[-220, 32, 54], [176, 32, 52]], 0.42);
      /* Tyn twin spires */
      ctx.fillRect(-124, -74, 88, 68);
      [-104, -56].forEach(function (tx) { ctx.beginPath(); ctx.moveTo(tx - 10, -74); ctx.lineTo(tx, -158); ctx.lineTo(tx + 10, -74); ctx.closePath(); ctx.fill(); });
      /* Charles Bridge & bridge tower */
      ctx.fillRect(-196, -24, 392, 10);
      ctx.fillRect(72, -96, 34, 74); ctx.beginPath(); ctx.moveTo(68, -96); ctx.lineTo(89, -126); ctx.lineTo(110, -96); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'budapest') {
      /* Budapest: Hungarian Parliament Neo-Gothic dome + pinnacles + Danube */
      ctx.fillRect(-186, -54, 372, 48);
      _silDome(ctx, 0, -54, 34, 32);
      [-146, -94, -52, 52, 94, 146].forEach(function (px) {
        ctx.beginPath(); ctx.moveTo(px - 6, -54); ctx.lineTo(px, -108); ctx.lineTo(px + 6, -54); ctx.closePath(); ctx.fill();
      });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'athens') {
      /* Athens: Parthenon atop Acropolis cliff + Lycabettus hill */
      _silHills(ctx, [[-250, -24], [140, -96], [250, -24]], 0.28);
      ctx.beginPath(); ctx.moveTo(-188, 0); ctx.lineTo(-148, -68); ctx.lineTo(112, -68); ctx.lineTo(154, 0); ctx.closePath(); ctx.fill();
      /* Parthenon columns & pediment */
      ctx.fillRect(-116, -78, 196, 12);
      for (var ac = -104; ac <= 68; ac += 24) ctx.fillRect(ac, -122, 9, 46);
      ctx.fillRect(-114, -132, 192, 12);
      ctx.beginPath(); ctx.moveTo(-120, -132); ctx.lineTo(-18, -158); ctx.lineTo(84, -132); ctx.closePath(); ctx.fill();
    } else if (key === 'reykjavik') {
      /* Reykjavik: Hallgrimskirkja stepped basalt columns + Mount Esja + harbour */
      _silHills(ctx, [[-250, -24], [-140, -76], [-40, -74], [140, -84], [250, -24]], 0.30);
      for (var ri = -7; ri <= 7; ri++) {
        var rh = 156 - Math.abs(ri) * 16;
        ctx.fillRect(ri * 10 - 4, -rh - 6, 8, rh);
      }
      ctx.fillRect(-1.5, -176, 3, 18);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'helsinki') {
      /* Helsinki: Helsinki Cathedral white neoclassical dome + portico + Baltic harbour */
      ctx.fillRect(-108, -56, 216, 50);
      _silDome(ctx, 0, -56, 38, 22);
      _silDome(ctx, -64, -56, 18, 12); _silDome(ctx, 64, -56, 18, 12);
      ctx.fillStyle = cutColor;
      for (var hc = -42; hc <= 42; hc += 14) ctx.fillRect(hc - 2, -44, 4, 34);
      ctx.fillStyle = color;
      _silWater(ctx, -4, cutColor);
    } else if (key === 'stockholm') {
      /* Stockholm: City Hall brick tower with Three Crowns + Riddarholmen spire + archipelago */
      ctx.fillRect(-132, -56, 168, 50);
      ctx.fillRect(-124, -148, 28, 94);
      ctx.fillRect(-114, -166, 8, 20);
      /* Riddarholmen ironwork spire right */
      ctx.fillRect(68, -66, 76, 60);
      ctx.beginPath(); ctx.moveTo(94, -66); ctx.lineTo(106, -158); ctx.lineTo(118, -66); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'copenhagen') {
      /* Copenhagen: Nyhavn gabled waterfront townhouses + Round Tower + canal */
      [[-188, 34, 78], [-152, 32, 92], [-118, 34, 84], [-82, 32, 96], [-48, 34, 82], [68, 32, 86], [102, 34, 78], [138, 32, 92]].forEach(function (nh) {
        ctx.fillRect(nh[0], -nh[2], nh[1], nh[2] - 6);
        ctx.beginPath(); ctx.moveTo(nh[0], -nh[2]); ctx.lineTo(nh[0] + nh[1] * 0.5, -nh[2] - 16); ctx.lineTo(nh[0] + nh[1], -nh[2]); ctx.closePath(); ctx.fill();
      });
      /* Round Tower */
      ctx.fillRect(6, -134, 42, 128); _silDome(ctx, 27, -134, 18, 14);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'oslo') {
      /* Oslo: Oslo Opera House dramatic angled marble roof + Barcode skyline + Oslofjord */
      _silSkyline(ctx, [[-216, 22, 84], [-188, 24, 102], [-158, 20, 92], [148, 24, 88], [178, 22, 74]], 0.45);
      ctx.beginPath(); ctx.moveTo(-148, -6); ctx.lineTo(-24, -56); ctx.lineTo(44, -92); ctx.lineTo(126, -64); ctx.lineTo(148, -6); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'moscow') {
      /* Moscow: Saint Basil's Cathedral cluster of onion domes + Kremlin Spasskaya Tower */
      ctx.fillRect(-132, -54, 196, 54);
      [[-92, 86, 16], [-56, 114, 20], [-18, 148, 26], [20, 114, 20], [54, 86, 16]].forEach(function (d) {
        ctx.fillRect(d[0] - d[2] * 0.65, -d[1], d[2] * 1.3, d[1] - 54);
        _silDome(ctx, d[0], -d[1], d[2], 18);
      });
      /* Spasskaya Tower right */
      ctx.fillRect(118, -124, 30, 124); ctx.beginPath(); ctx.moveTo(114, -124); ctx.lineTo(133, -166); ctx.lineTo(152, -124); ctx.closePath(); ctx.fill();
    } else if (key === 'stpetersburg') {
      /* St Petersburg: Peter and Paul spire + Palace Bridge raised drawbridge + Neva */
      ctx.fillRect(-156, -54, 136, 48);
      ctx.beginPath(); ctx.moveTo(-96, -54); ctx.lineTo(-88, -168); ctx.lineTo(-80, -54); ctx.closePath(); ctx.fill();
      /* Raised drawbridge */
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(12, -16); ctx.lineTo(74, -84); ctx.moveTo(184, -16); ctx.lineTo(122, -84); ctx.stroke();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'sanfrancisco') {
      /* San Francisco: Golden Gate Bridge + Transamerica Pyramid + Marin Headlands + Bay */
      _silHills(ctx, [[-250, -24], [-170, -68], [-80, -34], [160, -62], [250, -24]], 0.30);
      _silBridge(ctx, -210, 110, -28, [{ x: -124, top: -136 }, { x: 18, top: -136 }], -34);
      /* Transamerica Pyramid on right */
      ctx.beginPath(); ctx.moveTo(134, -6); ctx.lineTo(156, -158); ctx.lineTo(178, -6); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'la') {
      /* Los Angeles: Griffith Observatory domes + Hollywood Hills + palm boulevard + Downtown */
      _silHills(ctx, [[-250, -24], [-140, -82], [-20, -64], [120, -94], [250, -26]], 0.34);
      ctx.fillRect(-124, -56, 136, 56);
      _silDome(ctx, -56, -56, 26, 0); _silDome(ctx, -104, -56, 14, 0); _silDome(ctx, -8, -56, 14, 0);
      _silSkyline(ctx, [[56, 22, 86], [84, 24, 112], [114, 22, 78]], 0.56);
      _silPalm(ctx, -184, 0, 88, -12); _silPalm(ctx, 178, 0, 84, 14);
    } else if (key === 'seattle') {
      /* Seattle: Space Needle + Mount Rainier + Elliott Bay skyline */
      _silHills(ctx, [[-250, -20], [-140, -48], [60, -128], [160, -54], [250, -20]], 0.30);
      _silSkyline(ctx, [[-214, 24, 68], [-182, 26, 92], [74, 26, 86], [108, 28, 72], [144, 24, 58]], 0.50);
      /* Space Needle */
      ctx.beginPath(); ctx.moveTo(-42, -6); ctx.quadraticCurveTo(-18, -72, -26, -124); ctx.lineTo(-10, -124); ctx.quadraticCurveTo(-18, -72, 6, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-18, -130, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-20, -172, 4, 42);
      /* Subtle Boeing widebody delivery-flight silhouette climbing past Mt Rainier */
      ctx.save();
      ctx.translate(116, -144);
      ctx.rotate(-0.24);
      ctx.beginPath();
      ctx.moveTo(46, 0); ctx.quadraticCurveTo(28, -6, -34, -5); ctx.lineTo(-46, -20); ctx.lineTo(-52, -20); ctx.lineTo(-44, -3);
      ctx.lineTo(-48, 4); ctx.quadraticCurveTo(-12, 6, 46, 4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(-16, 15); ctx.lineTo(-22, 13); ctx.lineTo(-4, 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'chicago') {
      /* Chicago: Willis (Sears) Tower twin antennas + John Hancock X-bracing + Lake Michigan */
      _silSkyline(ctx, [[-224, 26, 72], [-192, 24, 88], [-160, 26, 78], [136, 26, 84], [168, 24, 68]], 0.48);
      /* Willis Tower stepped tubes */
      ctx.fillRect(-108, -104, 54, 98); ctx.fillRect(-98, -138, 36, 36); ctx.fillRect(-90, -158, 20, 22);
      ctx.fillRect(-86, -184, 3, 28); ctx.fillRect(-75, -184, 3, 28);
      /* John Hancock tapered tower */
      ctx.beginPath(); ctx.moveTo(28, -6); ctx.lineTo(42, -148); ctx.lineTo(74, -148); ctx.lineTo(88, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(48, -174, 2.5, 28); ctx.fillRect(66, -174, 2.5, 28);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'washington') {
      /* Washington DC: US Capitol dome + Washington Monument obelisk + Reflecting Pool */
      ctx.fillRect(-176, -54, 192, 48);
      _silDome(ctx, -80, -54, 38, 26);
      /* Washington Monument */
      ctx.beginPath(); ctx.moveTo(94, -6); ctx.lineTo(100, -156); ctx.lineTo(108, -174); ctx.lineTo(116, -156); ctx.lineTo(122, -6); ctx.closePath(); ctx.fill();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'boston') {
      /* Boston: Zakim Bunker Hill cable-stayed bridge + John Hancock + Prudential + Charles River */
      _silSkyline(ctx, [[-220, 24, 86], [-190, 28, 118], [-156, 26, 134, 22], [-122, 24, 78]], 0.56);
      _silBridge(ctx, -64, 228, -24, [{ x: 36, top: -124 }, { x: 146, top: -124 }], -28);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'honolulu') {
      /* Honolulu: Diamond Head crater ridge + Waikiki palms + Pacific surf */
      ctx.beginPath();
      ctx.moveTo(-244, -6); ctx.lineTo(-148, -66); ctx.lineTo(-42, -52); ctx.lineTo(54, -118);
      ctx.lineTo(138, -84); ctx.lineTo(244, -6); ctx.closePath(); ctx.fill();
      _silPalm(ctx, -162, -6, 86, 16); _silPalm(ctx, -124, -6, 68, -12);
      _silPalm(ctx, 168, -6, 76, -16);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'lasvegas') {
      /* Las Vegas: Stratosphere spire + Luxor pyramid + High Roller wheel + Strip */
      _silSkyline(ctx, [[-216, 26, 72], [-182, 28, 86], [148, 26, 78]], 0.45);
      /* Luxor pyramid */
      ctx.beginPath(); ctx.moveTo(-148, 0); ctx.lineTo(-92, -88); ctx.lineTo(-36, 0); ctx.closePath(); ctx.fill();
      /* Stratosphere tower */
      ctx.fillRect(-4, -142, 10, 142); ctx.fillRect(-18, -134, 38, 16); ctx.fillRect(0, -176, 3, 36);
      /* High Roller wheel */
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(92, -66, 42, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(92, -66); ctx.lineTo(78, 0); ctx.moveTo(92, -66); ctx.lineTo(106, 0); ctx.stroke();
    } else if (key === 'toronto') {
      /* Toronto: CN Tower SkyPod + Rogers Centre dome + Lake Ontario skyline */
      _silSkyline(ctx, [[-224, 26, 78], [-192, 28, 104], [-158, 24, 88], [62, 28, 112], [98, 26, 94], [134, 28, 76]], 0.52);
      /* CN Tower */
      ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(-7, -142); ctx.lineTo(7, -142); ctx.lineTo(18, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -128, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2, -184, 4, 46);
      /* Rogers Centre dome */
      _silDome(ctx, -84, -6, 46, 0);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'vancouver') {
      /* Vancouver: Canada Place 5 white sails + North Shore Mountains + Burrard Inlet */
      _silHills(ctx, [[-250, -30], [-150, -108], [-60, -76], [40, -122], [140, -88], [250, -32]], 0.34);
      _silSkyline(ctx, [[-214, 24, 74], [-184, 26, 92], [146, 26, 86], [178, 24, 68]], 0.48);
      /* Canada Place 5 sails */
      ctx.fillRect(-124, -22, 248, 16);
      [-92, -46, 0, 46, 92].forEach(function (sx) {
        ctx.beginPath(); ctx.moveTo(sx - 20, -22); ctx.lineTo(sx, -78); ctx.lineTo(sx + 20, -22); ctx.closePath(); ctx.fill();
      });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'calgary') {
      /* Calgary: Calgary Tower observation saucer + Bow skyscraper + Canadian Rockies */
      _silHills(ctx, [[-250, -26], [-160, -96], [-90, -68], [20, -118], [120, -84], [250, -28]], 0.30);
      _silSkyline(ctx, [[-196, 26, 86], [-162, 28, 114], [74, 28, 108], [110, 26, 82]], 0.54);
      ctx.fillRect(-10, -138, 16, 138);
      ctx.fillRect(-28, -132, 52, 16);
      ctx.fillRect(-3.5, -168, 3, 32);
    } else if (key === 'montreal') {
      /* Montreal: Olympic Stadium inclined tower + Biosphere geodesic dome + Mount Royal */
      _silHills(ctx, [[-250, -24], [-130, -76], [20, -52], [250, -22]], 0.30);
      /* Olympic Stadium inclined tower */
      ctx.beginPath(); ctx.moveTo(-124, 0); ctx.lineTo(-42, -48); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(-24, -84, -74, -158); ctx.lineTo(-56, -158); ctx.quadraticCurveTo(-8, -84, -14, 0); ctx.closePath(); ctx.fill();
      /* Biosphere dome on right */
      ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(106, -48, 42, 0, Math.PI * 2); ctx.stroke();
    } else if (key === 'rio') {
      /* Rio de Janeiro: Sugarloaf Mountain + Corcovado Christ the Redeemer + Guanabara Bay */
      ctx.beginPath(); ctx.moveTo(-232, -6); ctx.quadraticCurveTo(-158, -118, -118, -112); ctx.quadraticCurveTo(-78, -106, -34, -6); ctx.closePath(); ctx.fill();
      /* Corcovado peak + Christ the Redeemer */
      ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(84, -124); ctx.lineTo(132, -124); ctx.lineTo(222, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(104, -162, 8, 38); ctx.fillRect(82, -152, 52, 6);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'lima') {
      /* Lima: Miraflores coastal cliffs + Plaza Mayor twin cathedral towers + Pacific */
      ctx.beginPath(); ctx.moveTo(-244, -6); ctx.lineTo(-196, -58); ctx.lineTo(196, -58); ctx.lineTo(244, -6); ctx.closePath(); ctx.fill();
      ctx.fillRect(-68, -108, 136, 52);
      [-52, 52].forEach(function (tx) { ctx.fillRect(tx - 12, -144, 24, 38); _silDome(ctx, tx, -144, 12, 12); });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'mexicocity') {
      /* Mexico City: Angel of Independence column + Palacio de Bellas Artes dome + volcanoes */
      _silHills(ctx, [[-250, -24], [-150, -82], [150, -96], [250, -24]], 0.28);
      /* Bellas Artes dome left */
      ctx.fillRect(-168, -56, 128, 56); _silDome(ctx, -104, -56, 34, 14);
      /* Angel of Independence column right */
      ctx.fillRect(36, -32, 68, 32);
      ctx.fillRect(62, -148, 16, 118);
      ctx.beginPath(); ctx.moveTo(52, -164); ctx.lineTo(70, -154); ctx.lineTo(88, -164); ctx.lineTo(70, -146); ctx.closePath(); ctx.fill();
    } else if (key === 'cancun') {
      /* Cancun: Chichen Itza El Castillo stepped Maya pyramid + Caribbean palms + turquoise bay */
      for (var mp = 0; mp < 7; mp++) {
        var mw = 176 - mp * 20;
        ctx.fillRect(-mw * 0.5, -6 - (mp + 1) * 14, mw, 14);
      }
      ctx.fillRect(-20, -126, 40, 22);
      _silPalm(ctx, -164, -6, 78, -14); _silPalm(ctx, 162, -6, 72, 14);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'buenosaires') {
      /* Buenos Aires: Obelisco de Buenos Aires + Puente de la Mujer canted harp bridge + skyline */
      _silSkyline(ctx, [[-216, 28, 66], [-182, 26, 82], [-148, 28, 72], [156, 26, 74]], 0.48);
      /* Obelisco */
      ctx.beginPath(); ctx.moveTo(-64, -6); ctx.lineTo(-56, -156); ctx.lineTo(-48, -172); ctx.lineTo(-40, -156); ctx.lineTo(-32, -6); ctx.closePath(); ctx.fill();
      /* Puente de la Mujer */
      ctx.fillRect(14, -22, 186, 6);
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, -22); ctx.lineTo(148, -126); ctx.stroke();
      ctx.lineWidth = 1.4;
      [34, 54, 74].forEach(function (bx) { ctx.beginPath(); ctx.moveTo(144, -120); ctx.lineTo(bx, -22); ctx.stroke(); });
      _silWater(ctx, -4, cutColor);
    } else if (key === 'toulouse') {
      /* Toulouse (Airbus Blagnac): Widebody jet climbing over Blagnac final-assembly hangar & Garonne Pont Neuf arches */
      ctx.fillRect(-232, -34, 464, 28);
      ctx.fillStyle = cutColor;
      [-172, -104, -36, 32, 100, 168].forEach(function (ax) {
        ctx.beginPath(); ctx.arc(ax, -6, 22, Math.PI, 0); ctx.fill();
      });
      ctx.fillStyle = color;
      /* Wide arched Airbus assembly hangar silhouette on left */
      ctx.save(); ctx.globalAlpha = 0.56;
      ctx.beginPath(); ctx.moveTo(-214, -34); ctx.lineTo(-214, -68); ctx.quadraticCurveTo(-136, -90, -58, -68); ctx.lineTo(-58, -34); ctx.closePath(); ctx.fill();
      ctx.restore();
      /* Sleek Airbus widebody jet climbing cleanly toward upper-right */
      ctx.save();
      ctx.translate(34, -116);
      ctx.rotate(-0.20);
      ctx.beginPath();
      ctx.moveTo(88, 0); ctx.quadraticCurveTo(56, -12, -56, -10);
      ctx.lineTo(-78, -42); ctx.lineTo(-92, -42); ctx.lineTo(-76, -6);
      ctx.lineTo(-84, 6); ctx.quadraticCurveTo(-16, 12, 88, 7); ctx.closePath(); ctx.fill();
      /* Swept wing + sharklet + underwing engine nacelle */
      ctx.beginPath(); ctx.moveTo(22, 6); ctx.lineTo(-28, 30); ctx.lineTo(-40, 27); ctx.lineTo(-8, 6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, 16, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'sintmaarten') {
      /* Sint Maarten (SXM Maho Beach): Widebody jet skimming low over the perimeter fence, beach palms & Caribbean waves */
      /* Airport perimeter fence posts & rail */
      ctx.fillRect(-220, -34, 440, 3);
      ctx.fillRect(-220, -20, 440, 2);
      for (var fx = -206; fx <= 206; fx += 28) {
        ctx.fillRect(fx, -38, 3, 32);
      }
      _silPalm(ctx, -184, -6, 72, -16);
      _silPalm(ctx, 182, -6, 68, 16);
      /* Iconic low-pass widebody jet on final approach right above the fence */
      ctx.save();
      ctx.translate(4, -92);
      ctx.rotate(0.05);
      /* Front-3/4 widebody fuselage, huge swept wings, twin engines & tail */
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      /* Vertical tail fin */
      ctx.beginPath();
      ctx.moveTo(-4, -16); ctx.lineTo(-10, -56); ctx.lineTo(4, -56); ctx.lineTo(8, -16); ctx.closePath(); ctx.fill();
      /* Horizontal tailplane */
      ctx.beginPath();
      ctx.moveTo(-48, -10); ctx.lineTo(48, -10); ctx.lineTo(36, -4); ctx.lineTo(-36, -4); ctx.closePath(); ctx.fill();
      /* Swept main wings with upturned winglets */
      ctx.beginPath();
      ctx.moveTo(-16, 2); ctx.lineTo(-142, -10); ctx.lineTo(-152, -24); ctx.lineTo(-145, -25); ctx.lineTo(-136, -5); ctx.lineTo(-14, 11);
      ctx.lineTo(14, 11); ctx.lineTo(136, -5); ctx.lineTo(145, -25); ctx.lineTo(152, -24); ctx.lineTo(142, -10); ctx.lineTo(16, 2);
      ctx.closePath(); ctx.fill();
      /* Twin underwing engines + deployed landing gear */
      ctx.beginPath(); ctx.ellipse(-52, 12, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(52, 12, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2, 16, 4, 16); ctx.fillRect(-24, 10, 3, 20); ctx.fillRect(21, 10, 3, 20);
      ctx.restore();
      _silWater(ctx, -4, cutColor);
    } else if (key === 'eastkorea') {
      /* Eastern Korea (Daegu TAE / Ulsan USN / Pohang KPO): Coastal hills & harbour skyline (+ distant Dokdo on East Sea horizon in special mode) */
      _silHills(ctx, [[-250, -22], [-178, -68], [-96, -42], [-28, -24], [86, -26], [176, -54], [250, -20]], 0.30);
      if (hkHeritageMode === 'dokdo') {
        _silDistantDokdo(ctx, 28, -14, 0.62, cutColor);
      }
      _silSkyline(ctx, [[-228, 20, 62], [-202, 22, 78], [-174, 20, 56], [-146, 18, 48], [164, 20, 58], [190, 22, 72], [216, 18, 50]], 0.56);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'dokdo_only') {
      /* Pure Dokdo (East Sea / Donghae): volcanic twin islets, sea stack, Elephant Rock & moonlit East Sea without mainland skyline */
      _silDistantDokdo(ctx, -18, -8, 1.18, cutColor);
      _silWater(ctx, -4, cutColor);
    } else if (key === 'adelaide') {
      /* Adelaide (FTA / Parafield): Cadet training aircraft climbing over Adelaide Hills & Parafield runway/tower */
      _silHills(ctx, [[-250, -18], [-160, -48], [-40, -34], [90, -56], [190, -44], [250, -18]], 0.28);
      /* Parafield runway horizon + small control tower silhouette on far left */
      ctx.fillRect(-236, -6, 472, 4);
      ctx.save(); ctx.globalAlpha = 0.62;
      ctx.fillRect(-194, -46, 12, 40);
      ctx.beginPath(); ctx.moveTo(-204, -46); ctx.lineTo(-200, -60); ctx.lineTo(-176, -60); ctx.lineTo(-172, -46); ctx.closePath(); ctx.fill();
      ctx.fillRect(-189, -70, 2, 10);
      ctx.restore();
      /* Low-wing single-engine cadet trainer aircraft (DA40 / Grob style) climbing toward upper-right */
      ctx.save();
      ctx.translate(18, -96);
      ctx.rotate(-0.22);
      /* Fuselage & tail fin */
      ctx.beginPath();
      ctx.moveTo(92, -4);
      ctx.quadraticCurveTo(64, -14, 24, -14);
      /* Bubble canopy dome */
      ctx.quadraticCurveTo(4, -30, -24, -16);
      ctx.lineTo(-78, -8);
      /* Vertical tail fin + T-tail horizontal stabilizer */
      ctx.lineTo(-96, -42);
      ctx.lineTo(-108, -42);
      ctx.lineTo(-102, -40);
      ctx.lineTo(-84, -42);
      ctx.lineTo(-100, -38);
      ctx.lineTo(-94, -4);
      ctx.quadraticCurveTo(-56, 4, -8, 10);
      ctx.quadraticCurveTo(46, 12, 92, 4);
      ctx.closePath();
      ctx.fill();
      /* Canopy glass cutout */
      ctx.fillStyle = cutColor;
      ctx.beginPath();
      ctx.moveTo(22, -12);
      ctx.quadraticCurveTo(2, -25, -20, -13);
      ctx.lineTo(22, -12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      /* Swept trainer wing + landing gear wheel fairing */
      ctx.beginPath();
      ctx.moveTo(20, 6);
      ctx.lineTo(-22, 26);
      ctx.lineTo(-34, 24);
      ctx.lineTo(-4, 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, 18, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
      /* Spinning propeller blur disc at nose */
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillRect(94, -26, 3.5, 52);
      ctx.restore();
      /* Subtle climb contrail / flight path arc behind tail */
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(-110, 4);
      ctx.quadraticCurveTo(-165, 22, -215, 42);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    } else {
      /* Oval aircraft cabin window fallback for cities without a custom skyline */
      ctx.save();
      var wy = -88;
      /* Outer cabin window housing (rounded oval bezel) */
      ctx.strokeStyle = color;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.ellipse(0, wy, 64, 80, 0, 0, Math.PI * 2);
      ctx.stroke();
      /* Inner recessed glass rim */
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, wy, 52, 68, 0, 0, Math.PI * 2);
      ctx.stroke();
      /* Clip inside the oval glass */
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, wy, 50, 66, 0, 0, Math.PI * 2);
      ctx.clip();
      /* Subtle pulled-down top window shade */
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.fillRect(-54, wy - 68, 108, 22);
      ctx.restore();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-50, wy - 46);
      ctx.lineTo(50, wy - 46);
      ctx.stroke();
      /* High-altitude horizon + soft cloud deck at bottom */
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.beginPath();
      ctx.moveTo(-54, wy + 22);
      ctx.quadraticCurveTo(-24, wy + 12, 0, wy + 20);
      ctx.quadraticCurveTo(24, wy + 10, 54, wy + 18);
      ctx.lineTo(54, wy + 70);
      ctx.lineTo(-54, wy + 70);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      /* Swept aircraft wing & upturned winglet glimpsed through the window */
      ctx.beginPath();
      ctx.moveTo(-54, wy + 34);
      ctx.lineTo(18, wy + 4);
      ctx.lineTo(28, wy - 12);
      ctx.lineTo(34, wy - 11);
      ctx.lineTo(24, wy + 10);
      ctx.lineTo(-54, wy + 52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.restore();
    }
    ctx.restore();
  }
  function drawPlaneGlyph(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    var s = size / 24;
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(11, 0); ctx.lineTo(3, -2.2); ctx.lineTo(-2, -10.5); ctx.lineTo(-5, -10.5);
    ctx.lineTo(-2.2, -2); ctx.lineTo(-8.5, -1.6); ctx.lineTo(-10.8, -5); ctx.lineTo(-12.5, -5);
    ctx.lineTo(-11.2, 0); ctx.lineTo(-12.5, 5); ctx.lineTo(-10.8, 5); ctx.lineTo(-8.5, 1.6);
    ctx.lineTo(-2.2, 2); ctx.lineTo(-5, 10.5); ctx.lineTo(-2, 10.5); ctx.lineTo(3, 2.2);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawBarcodeStub(ctx, x, y, width, height, seedText, color) {
    ctx.save();
    ctx.fillStyle = color;
    var hash = 2166136261, str = String(seedText || 'ACHK2026');
    for (var k = 0; k < str.length; k++) { hash ^= str.charCodeAt(k); hash = (hash * 16777619) >>> 0; }
    var curX = x;
    while (curX < x + width - 4) {
      hash = (hash * 1664525 + 1013904223) >>> 0;
      var barW = ((hash >>> 28) % 3) === 0 ? 5 : (((hash >>> 24) % 2) === 0 ? 3 : 2);
      var gapW = ((hash >>> 20) % 2) === 0 ? 3 : 2;
      if (curX + barW > x + width) break;
      ctx.fillRect(curX, y, barW, height);
      curX += barW + gapW;
    }
    ctx.restore();
  }

  function fillPaperPanel(ctx, x, y, w, h, r, theme, topBarColor) {
    ctx.save();
    ctx.shadowColor = theme.passShadow;
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 18;
    drawRoundedRectPath(ctx, x, y, w, h, r);
    var grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, theme.passBg);
    grad.addColorStop(1, theme.passBgEnd);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    var grain = getGrainCanvas();
    var pPat = ctx.createPattern(grain, 'repeat');
    if (pPat) {
      ctx.save(); ctx.globalAlpha = 0.032; ctx.fillStyle = pPat; ctx.fillRect(x, y, w, h); ctx.restore();
    }
    if (topBarColor) {
      ctx.fillStyle = topBarColor;
      ctx.fillRect(x, y, w, 12);
    }
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = theme.passStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawBrandHeaderLockup(ctx, x, y, logoColoured, anniBlue, dividerColor, fallbackColor, fontDisplay) {
    if (logoColoured) {
      var lh = 46;
      var lw = Math.round(logoColoured.width * (lh / logoColoured.height));
      ctx.drawImage(logoColoured, x, y + 2, lw, lh);
      var divX = x + lw + 18;
      ctx.strokeStyle = dividerColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(divX, y + 6); ctx.lineTo(divX, y + lh - 2); ctx.stroke();
      if (anniBlue) {
        var ah = 42;
        var aw = Math.round(anniBlue.width * (ah / anniBlue.height));
        ctx.drawImage(anniBlue, divX + 16, y + 4, aw, ah);
      }
    } else {
      ctx.fillStyle = fallbackColor;
      ctx.font = '700 24px ' + fontDisplay;
      ctx.textAlign = 'left';
      ctx.fillText('AVIATION COLLECTIVE HK · 10', x, y + 34);
    }
  }

  function drawStoryBody(ctx, x, topY, bottomY, contentW, storyText, feelingText, theme, lang, isStory, fontSans, lined) {
    var zoneH = Math.max(120, bottomY - topY);
    var safeStory = String(storyText || '').trim() || (lang === 'zh-Hant' ? '那張登機證還留著。' : 'Some paper still travels.');
    var safeFeeling = String(feelingText || '').trim();

    /* Adaptively size story & feeling typography so short stories fill calmly and long stories never truncate */
    var startFs = isStory ? 66 : 52;
    if (safeStory.length > 240) startFs = isStory ? 31 : 25;
    else if (safeStory.length > 150) startFs = isStory ? 38 : 31;
    else if (safeStory.length > 95) startFs = isStory ? 46 : 38;
    else if (safeStory.length > 45) startFs = isStory ? 56 : 45;

    var storyFontSize = startFs;
    var feelingFontSize = Math.max(16, Math.round(storyFontSize * 0.68));
    var storyLineH, feelingLineH, storyLines, feelingLines, feelingH, quoteMarkH, gapBetween, totalContentH;

    for (var attempt = 0; attempt < 28; attempt++) {
      storyLineH = Math.round(storyFontSize * 1.44);
      ctx.font = '500 ' + storyFontSize + 'px ' + fontSans;
      storyLines = wrapAllLines(ctx, safeStory, contentW - 8);

      var feelHdrSize = isStory ? 18 : 16;
      feelingFontSize = Math.max(isStory ? 20 : 17, Math.min(isStory ? 28 : 24, Math.round(storyFontSize * 0.74)));
      feelingLineH = Math.round(feelingFontSize * 1.42);
      feelingLines = [];
      feelingH = 0;
      if (safeFeeling) {
        ctx.font = '500 ' + feelingFontSize + 'px ' + fontSans;
        feelingLines = wrapAllLines(ctx, safeFeeling, contentW - 34);
        feelingH = (feelHdrSize + 24) + feelingLines.length * feelingLineH;
      }

      quoteMarkH = storyFontSize >= 30 ? 34 : 22;
      gapBetween = safeFeeling ? Math.max(24, Math.round(storyFontSize * 0.85)) : 0;
      totalContentH = quoteMarkH + storyLines.length * storyLineH + gapBetween + feelingH;
      if (totalContentH <= zoneH - 12 || storyFontSize <= 15) break;
      storyFontSize -= 1.5;
    }

    var centerRatio = totalContentH < zoneH * 0.50 ? 0.46 : 0.30;
    var blockStartY = topY + Math.max(0, Math.round((zoneH - totalContentH) * centerRatio));

    if (lined) {
      ctx.save();
      ctx.strokeStyle = theme.divider;
      ctx.lineWidth = 1;
      for (var ly = blockStartY + quoteMarkH + storyFontSize + 10; ly < bottomY - 10; ly += storyLineH) {
        ctx.beginPath(); ctx.moveTo(x, ly); ctx.lineTo(x + contentW, ly); ctx.stroke();
      }
      ctx.restore();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.34;
    ctx.font = '700 ' + (storyFontSize >= 30 ? 78 : 54) + 'px Georgia, serif';
    ctx.fillText('“', x - 6, blockStartY + quoteMarkH + 4);
    ctx.globalAlpha = 1;

    var textY = blockStartY + quoteMarkH + storyFontSize;
    ctx.fillStyle = theme.bodyInk;
    ctx.font = '500 ' + storyFontSize + 'px ' + fontSans;
    for (var sIdx = 0; sIdx < storyLines.length; sIdx++) {
      ctx.fillText(storyLines[sIdx], x, textY);
      textY += storyLineH;
    }

    if (safeFeeling && feelingLines.length) {
      var feelHdrSz = isStory ? 18 : 16;
      var minFeelTop = textY - storyLineH + Math.round(storyFontSize * 0.45) + 16;
      var fTop = Math.max(minFeelTop, textY - storyLineH + gapBetween + 8);
      if (fTop + feelingH > bottomY) fTop = Math.max(minFeelTop, bottomY - feelingH);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(x, fTop + 4, 4, Math.max(28, feelingH - 6));

      ctx.fillStyle = theme.accent;
      ctx.font = '700 ' + feelHdrSz + 'px ' + fontSans;
      ctx.fillText(lang === 'zh-Hant' ? '現在的感受' : 'HOW IT FEELS NOW', x + 20, fTop + feelHdrSz + 2);

      ctx.fillStyle = theme.subInk;
      ctx.font = '500 ' + feelingFontSize + 'px ' + fontSans;
      var fLineY = fTop + feelHdrSz + 18 + feelingFontSize;
      for (var fIdx = 0; fIdx < feelingLines.length; fIdx++) {
        ctx.fillText(feelingLines[fIdx], x + 20, fLineY);
        fLineY += feelingLineH;
      }
    }
  }

  function drawFooterStubContent(ctx, cardX, stubY, cardW, stubH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay, hideBarcode) {
    var qrSize = isStory ? 156 : 132;
    var qrX = cardX + cardW - innerPad - qrSize;
    var qrY = stubY + Math.round((stubH - qrSize - 24) / 2);
    drawQrWithScanLabel(ctx, qrX, qrY, qrSize, info.qrUrl, theme, fontSans, false);

    var leftStubW = qrX - (cardX + innerPad) - 42;
    var stubTitleY = stubY + (isStory ? 54 : 44);
    var stubHeading = info.hasRoute
      ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity) + ' · ' + info.yearStr)
      : ((info.destCity || info.destCode || '') + (info.destCity || info.destCode ? ' · ' : '') + info.yearStr);
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.titleInk;
    drawFittedValue(ctx, stubHeading, cardX + innerPad, stubTitleY, leftStubW, isStory ? 28 : 24, 16, 1, '700', fontDisplay);

    if (!hideBarcode) {
      var barcodeY = stubTitleY + (isStory ? 24 : 18);
      var barcodeH = isStory ? 68 : 54;
      drawBarcodeStub(ctx, cardX + innerPad, barcodeY, Math.min(440, leftStubW), barcodeH, info.serialCode + info.authorStr, theme.barcodeInk);
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '600 16px ' + fontSans;
      ctx.fillText(info.serialCode, cardX + innerPad, barcodeY + barcodeH + 28);
    } else {
      ctx.fillStyle = theme.subInk;
      ctx.font = '600 18px ' + fontSans;
      ctx.fillText(info.serialCode, cardX + innerPad, stubTitleY + (isStory ? 44 : 36));
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '600 15px ' + fontSans;
      ctx.fillText(lang === 'zh-Hant' ? '紙上重逢 · 十週年紀念' : 'SOME PAPER STILL TRAVELS · 10TH', cardX + innerPad, stubTitleY + (isStory ? 80 : 68));
    }
  }

  function drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, cols, theme, fontSans) {
    /* Support proportional column weights so long display names (up to 40 chars) never truncate */
    var totalWeight = 0;
    for (var w = 0; w < cols.length; w++) totalWeight += (cols[w].weight || 1);
    var curX = cardX + innerPad;
    ctx.textAlign = 'left';
    for (var c = 0; c < cols.length; c++) {
      var colW = contentW * ((cols[c].weight || 1) / totalWeight);
      var cx = curX;
      if (c > 0) {
        ctx.strokeStyle = theme.divider;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(cx - 14, metaY); ctx.lineTo(cx - 14, metaY + 58); ctx.stroke();
      }
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '700 14px ' + fontSans;
      ctx.fillText(cols[c].lbl, cx, metaY + 16);
      ctx.fillStyle = theme.titleInk;
      var maxTextW = colW - (c < cols.length - 1 ? 26 : 4);
      drawFittedValue(ctx, cols[c].val, cx, metaY + 48, maxTextW, 23, 13, cols[c].maxLines || 2, '700', fontSans);
      curX += colW;
    }
  }

  function drawScenicRouteBand(ctx, cardX, skyTopY, cardW, skyH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay) {
    ctx.save();
    var skyGrad = ctx.createLinearGradient(cardX, skyTopY, cardX, skyTopY + skyH);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(cardX + 1, skyTopY, cardW - 2, skyH);

    drawCitySilhouette(ctx, cardX + 1, skyTopY, cardW - 2, skyH, info.destCode, theme.silhouette, theme.silhouetteCut, info.yearStr, info.hkHeritageMode);

    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cardX + 1, skyTopY); ctx.lineTo(cardX + cardW - 1, skyTopY);
    ctx.moveTo(cardX + 1, skyTopY + skyH); ctx.lineTo(cardX + cardW - 1, skyTopY + skyH);
    ctx.stroke();
    ctx.restore();

    var routeY = skyTopY + (isStory ? 112 : 90);
    if (info.hasRoute) {
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.skyCodeInk;
      ctx.font = '800 ' + (isStory ? 72 : 60) + 'px ' + fontDisplay;
      ctx.fillText(info.originCode || info.originCity, cardX + innerPad, routeY);
      ctx.fillStyle = theme.skyCityInk;
      ctx.font = '600 22px ' + fontSans;
      if (info.originCode) ctx.fillText(info.originCity, cardX + innerPad + 2, routeY + 36);

      ctx.textAlign = 'right';
      ctx.fillStyle = theme.skyCodeInk;
      ctx.font = '800 ' + (isStory ? 72 : 60) + 'px ' + fontDisplay;
      ctx.fillText(info.destCode || info.destCity, cardX + cardW - innerPad, routeY);
      ctx.fillStyle = theme.skyCityInk;
      ctx.font = '600 22px ' + fontSans;
      if (info.destCode) ctx.fillText(info.destCity, cardX + cardW - innerPad - 2, routeY + 36);

      var lineL = cardX + innerPad + 212;
      var lineR = cardX + cardW - innerPad - 212;
      var midX = cardX + cardW / 2;
      ctx.save();
      ctx.strokeStyle = theme.skyArc;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(lineL, routeY - 22); ctx.quadraticCurveTo(midX, routeY - 60, lineR, routeY - 22); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = theme.skyAccent;
      ctx.beginPath(); ctx.arc(lineL, routeY - 22, 4.5, 0, Math.PI * 2); ctx.arc(lineR, routeY - 22, 4.5, 0, Math.PI * 2); ctx.fill();
      drawPlaneGlyph(ctx, midX, routeY - 41, 28, theme.skyAccent);
      ctx.restore();

      if (info.distKm > 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = theme.skyAccent;
        ctx.font = '700 20px ' + fontSans;
        ctx.fillText(formatKm(info.distKm) + ' KM', midX, routeY + 12);
      }
    } else {
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.skyAccent;
      ctx.font = '700 17px ' + fontSans;
      ctx.fillText(lang === 'zh-Hant' ? '目的地' : 'DESTINATION', cardX + innerPad, skyTopY + 52);
      ctx.fillStyle = theme.skyCodeInk;
      drawFittedValue(ctx, info.destCity || info.destCode || '', cardX + innerPad, skyTopY + (isStory ? 128 : 108), cardW - innerPad * 2 - (info.destCode ? 160 : 0), isStory ? 64 : 52, 34, 1, '800', fontDisplay);
      if (info.destCode) {
        ctx.textAlign = 'right';
        ctx.fillStyle = theme.skyAccent;
        ctx.font = '800 ' + (isStory ? 56 : 46) + 'px ' + fontDisplay;
        ctx.fillText(info.destCode, cardX + cardW - innerPad, skyTopY + (isStory ? 126 : 106));
      }
    }
  }

  /* Helper: Draw serrated zigzag edge path (Japan Landing Permission sticker) */
  function drawSerratedStickerPath(ctx, x, y, w, h, tooth) {
    var step = tooth || 12;
    var depth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (var tx = x; tx < x + w; tx += step) {
      var nx = Math.min(tx + step, x + w);
      ctx.lineTo((tx + nx) / 2, y - depth);
      ctx.lineTo(nx, y);
    }
    for (var ty = y; ty < y + h; ty += step) {
      var ny = Math.min(ty + step, y + h);
      ctx.lineTo(x + w + depth, (ty + ny) / 2);
      ctx.lineTo(x + w, ny);
    }
    for (var bx = x + w; bx > x; bx -= step) {
      var nbx = Math.max(bx - step, x);
      ctx.lineTo((bx + nbx) / 2, y + h + depth);
      ctx.lineTo(nbx, y + h);
    }
    for (var by = y + h; by > y; by -= step) {
      var nby = Math.max(by - step, y);
      ctx.lineTo(x - depth, (by + nby) / 2);
      ctx.lineTo(x, nby);
    }
    ctx.closePath();
  }

  /* Variant 1A (Default): Apple Wallet Boarding Pass */
  function renderBoardingPass(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 68, cardX = padX, cardW = W - padX * 2, innerPad = 52, contentW = cardW - innerPad * 2;
    var topY = isStory ? 204 : 78;
    var cardH = isStory ? 1512 : 1194;
    var radius = 38;

    ctx.save();
    ctx.shadowColor = theme.passShadow;
    ctx.shadowBlur = 54;
    ctx.shadowOffsetY = 22;
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, radius);
    var pGrad = ctx.createLinearGradient(cardX, topY, cardX, topY + cardH);
    pGrad.addColorStop(0, theme.passBg);
    pGrad.addColorStop(1, theme.passBgEnd);
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, radius);
    ctx.clip();

    /* Rich tonal top header */
    var headerH = isStory ? 132 : 108;
    var hGrad = ctx.createLinearGradient(cardX, topY, cardX + cardW, topY + headerH);
    hGrad.addColorStop(0, theme.walletHeaderBg);
    hGrad.addColorStop(1, theme.walletHeaderBgEnd);
    ctx.fillStyle = hGrad;
    ctx.fillRect(cardX, topY, cardW, headerH);

    /* White logo + single 10 mark on left of Wallet header */
    var logoY = topY + Math.round((headerH - 46) / 2);
    var curX = cardX + innerPad;
    if (assets.logoWhite) {
      var lh = 46, lw = Math.round(assets.logoWhite.width * (lh / assets.logoWhite.height));
      ctx.drawImage(assets.logoWhite, curX, logoY, lw, lh);
      curX += lw + 18;
    }
    if (assets.anniWhite) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(curX, logoY + 6); ctx.lineTo(curX, logoY + 40); ctx.stroke();
      curX += 18;
      var ah = 44, aw = Math.round(assets.anniWhite.width * (ah / assets.anniWhite.height));
      ctx.drawImage(assets.anniWhite, curX, logoY + 1, aw, ah);
    }

    var pillText = lang === 'zh-Hant' ? '登機證' : 'BOARDING PASS';
    ctx.font = '600 20px ' + fontSans;
    ctx.fillStyle = theme.walletHeaderInk;
    ctx.textAlign = 'right';
    ctx.fillText(pillText, cardX + cardW - innerPad, topY + Math.round(headerH / 2) + 7);
    ctx.textAlign = 'left';

    /* Route Strip with dynamic destination silhouette */
    var routeBandY = topY + headerH;
    var routeBandH = isStory ? 268 : 206;
    ctx.save();
    var skyGrad = ctx.createLinearGradient(cardX, routeBandY, cardX, routeBandY + routeBandH);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(cardX, routeBandY, cardW, routeBandH);
    drawCitySilhouette(ctx, cardX, routeBandY, cardW, routeBandH, info.destCode, theme.silhouette, theme.silhouetteCut, info.yearStr, info.hkHeritageMode);
    ctx.restore();

    var codeY = routeBandY + (isStory ? 120 : 94);
    if (info.hasRoute) {
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.skyCodeInk;
      ctx.font = '800 ' + (isStory ? 84 : 68) + 'px ' + fontDisplay;
      ctx.fillText(info.originCode || info.originCity, cardX + innerPad, codeY);
      ctx.fillStyle = theme.skyCityInk;
      ctx.font = '600 23px ' + fontSans;
      if (info.originCode) ctx.fillText(info.originCity, cardX + innerPad + 2, codeY + 38);

      ctx.textAlign = 'right';
      ctx.fillStyle = theme.skyCodeInk;
      ctx.font = '800 ' + (isStory ? 84 : 68) + 'px ' + fontDisplay;
      ctx.fillText(info.destCode || info.destCity, cardX + cardW - innerPad, codeY);
      ctx.fillStyle = theme.skyCityInk;
      ctx.font = '600 23px ' + fontSans;
      if (info.destCode) ctx.fillText(info.destCity, cardX + cardW - innerPad - 2, codeY + 38);

      var lineL = cardX + innerPad + 228;
      var lineR = cardX + cardW - innerPad - 228;
      var midX = cardX + cardW / 2;
      var trackY = codeY - 26;
      ctx.save();
      ctx.strokeStyle = theme.skyArc;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lineL, trackY); ctx.lineTo(lineR, trackY); ctx.stroke();
      ctx.fillStyle = theme.skyAccent;
      ctx.beginPath(); ctx.arc(lineL, trackY, 5.5, 0, Math.PI * 2); ctx.arc(lineR, trackY, 5.5, 0, Math.PI * 2); ctx.fill();
      drawPlaneGlyph(ctx, midX, trackY, 32, theme.skyAccent);
      if (info.distKm > 0) {
        ctx.font = '700 17px ' + fontSans;
        ctx.textAlign = 'center';
        ctx.fillStyle = theme.skyCityInk;
        ctx.fillText(formatKm(info.distKm) + ' KM', midX, trackY + 40);
      }
      ctx.restore();
    } else {
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.skyAccent;
      ctx.font = '700 17px ' + fontSans;
      ctx.fillText(lang === 'zh-Hant' ? '目的地' : 'DESTINATION', cardX + innerPad, routeBandY + 52);
      ctx.fillStyle = theme.skyCodeInk;
      drawFittedValue(ctx, info.destCity || info.destCode || '', cardX + innerPad, routeBandY + (isStory ? 132 : 110), contentW - (info.destCode ? 160 : 0), isStory ? 68 : 54, 34, 1, '800', fontDisplay);
      if (info.destCode) {
        ctx.textAlign = 'right';
        ctx.fillStyle = theme.skyAccent;
        ctx.font = '800 ' + (isStory ? 58 : 46) + 'px ' + fontDisplay;
        ctx.fillText(info.destCode, cardX + cardW - innerPad, routeBandY + (isStory ? 130 : 108));
      }
    }

    /* Proportional Apple Wallet 3-tile metadata strip (wider Passenger tile + auto-fit wrap so 40-char names NEVER truncate) */
    var tileY = routeBandY + routeBandH + (isStory ? 30 : 22);
    var tileH = isStory ? 104 : 90;
    var tileGap = 14;
    var usableW = contentW - tileGap * 2;
    var tileSpecs = [
      { lbl: lang === 'zh-Hant' ? '出發年份' : 'YEAR', val: info.yearStr, w: Math.round(usableW * 0.21), maxLines: 1 },
      { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: info.reasonLabel || '-', w: Math.round(usableW * 0.33), maxLines: 2 },
      { lbl: lang === 'zh-Hant' ? '旅客' : 'PASSENGER', val: info.authorStr, w: usableW - Math.round(usableW * 0.21) - Math.round(usableW * 0.33), maxLines: 2 }
    ];
    var tx = cardX + innerPad;
    for (var ti = 0; ti < tileSpecs.length; ti++) {
      var sp = tileSpecs[ti];
      ctx.fillStyle = theme.walletTileBg;
      drawRoundedRectPath(ctx, tx, tileY, sp.w, tileH, 18);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '700 13px ' + fontSans;
      ctx.fillText(sp.lbl, tx + 18, tileY + 30);
      ctx.fillStyle = theme.titleInk;
      drawFittedValue(ctx, sp.val, tx + 18, tileY + (isStory ? 66 : 60), sp.w - 32, 22, 13, sp.maxLines, '700', fontSans);
      tx += sp.w + tileGap;
    }

    /* Full story + soft Wallet reflection card (zero truncation, balanced whitespace) */
    var bodyStartY = tileY + tileH + (isStory ? 34 : 24);
    var footerH = isStory ? 260 : 212;
    var footerY = topY + cardH - footerH;
    var availH = (footerY - 22) - bodyStartY;

    var safeStory = info.storyText || (lang === 'zh-Hant' ? '那張登機證還留著。' : 'Some paper still travels.');
    var safeFeeling = info.feelingText || '';
    var storyFs = isStory ? 44 : 36;
    if (safeStory.length > 260) storyFs = isStory ? 27 : 22;
    else if (safeStory.length > 160) storyFs = isStory ? 33 : 27;
    else if (safeStory.length > 90) storyFs = isStory ? 38 : 31;

    var sLines, fLines, storyLH, fFs, fLH, boxH, gapH, totalBodyH;
    for (var at = 0; at < 28; at++) {
      storyLH = Math.round(storyFs * 1.44);
      ctx.font = '600 ' + storyFs + 'px ' + fontSans;
      sLines = wrapAllLines(ctx, safeStory, contentW);
      fLines = [];
      boxH = 0;
      fFs = Math.max(14, Math.min(isStory ? 25 : 21, Math.round(storyFs * 0.70)));
      fLH = Math.round(fFs * 1.40);
      if (safeFeeling) {
        ctx.font = '500 ' + fFs + 'px ' + fontSans;
        fLines = wrapAllLines(ctx, safeFeeling, contentW - 44);
        boxH = 42 + fLines.length * fLH + 16;
      }
      gapH = fLines.length ? Math.max(18, Math.round(storyFs * 0.7)) : 0;
      totalBodyH = sLines.length * storyLH + gapH + boxH;
      if (totalBodyH <= availH - 8 || storyFs <= 14) break;
      storyFs -= 1.5;
    }

    var bpCenterRatio = totalBodyH < availH * 0.55 ? 0.44 : 0.28;
    var bpStartY = bodyStartY + Math.max(0, Math.round((availH - totalBodyH) * bpCenterRatio));

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.bodyInk;
    ctx.font = '600 ' + storyFs + 'px ' + fontSans;
    var curY = bpStartY + storyFs;
    for (var li = 0; li < sLines.length; li++) {
      ctx.fillText(sLines[li], cardX + innerPad, curY + li * storyLH);
    }
    var afterStoryY = bpStartY + sLines.length * storyLH + gapH;

    if (fLines.length) {
      ctx.fillStyle = theme.walletTileBg;
      drawRoundedRectPath(ctx, cardX + innerPad, afterStoryY, contentW, boxH, 18);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.font = '700 14px ' + fontSans;
      ctx.fillText(lang === 'zh-Hant' ? '現在的感受' : 'HOW IT FEELS NOW', cardX + innerPad + 22, afterStoryY + 28);
      ctx.fillStyle = theme.subInk;
      ctx.font = '500 ' + fFs + 'px ' + fontSans;
      for (var fi = 0; fi < fLines.length; fi++) {
        ctx.fillText(fLines[fi], cardX + innerPad + 22, afterStoryY + 42 + fFs + fi * fLH);
      }
    }

    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, footerY); ctx.lineTo(cardX + cardW - innerPad, footerY); ctx.stroke();

    drawFooterStubContent(ctx, cardX, footerY + 4, cardW, footerH - 8, innerPad, info, theme, lang, isStory, fontSans, fontDisplay, false);
    ctx.restore();

    ctx.strokeStyle = theme.passStroke;
    ctx.lineWidth = 1.6;
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, radius);
    ctx.stroke();
  }

  /* Variant 2B (Japan Exclusive): Passport Visa Page with Japan Landing Permission Sticker */
  function renderPassportPage(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    /* Safety guard: Sticker is strictly Japan-only */
    if (!info.isJapan) {
      renderPassportPageStamp(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay);
      return;
    }

    var padX = 72, cardX = padX, cardW = W - padX * 2, innerPad = 54, contentW = cardW - innerPad * 2;
    var topY = isStory ? 204 : 78, cardH = isStory ? 1512 : 1194;

    fillPaperPanel(ctx, cardX, topY, cardW, cardH, 24, theme, null);

    /* Passport security guilloche rings + inner border (Mount Fuji watermark only on Sticker) */
    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, 24); ctx.clip();
    ctx.strokeStyle = theme.guilloche; ctx.lineWidth = 1.5;
    for (var r = 130; r <= 440; r += 44) {
      ctx.beginPath(); ctx.arc(cardX + cardW * 0.5, topY + cardH * 0.54, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = theme.stickerLine; ctx.lineWidth = 1.4;
    drawRoundedRectPath(ctx, cardX + 20, topY + 20, cardW - 40, cardH - 40, 14); ctx.stroke();
    ctx.restore();

    /* Top Passport Page Header */
    var curY = topY + (isStory ? 44 : 40);
    var hdrLogo = theme.isDarkCard ? (assets.logoWhite || assets.logoColoured) : assets.logoColoured;
    var hdrAnni = theme.isDarkCard ? (assets.anniWhite || assets.anniBlue) : assets.anniBlue;
    drawBrandHeaderLockup(ctx, cardX + innerPad, curY, hdrLogo, hdrAnni, theme.divider, theme.accent, fontDisplay);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.mutedInk;
    ctx.font = '700 17px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '護照內頁 · 10' : 'PASSPORT · PAGE 10', cardX + cardW - innerPad, curY + 30);

    /* Authentic Japan Landing Permission Serrated Sticker (keepsake edition) */
    var stW = contentW;
    var stH = isStory ? 612 : 504;
    var stX = cardX + innerPad;
    var stY = curY + (isStory ? 78 : 66);

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 36, 0.20)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    drawSerratedStickerPath(ctx, stX, stY, stW, stH, 16);
    ctx.fillStyle = theme.stickerBg;
    ctx.fill();
    ctx.restore();

    /* Sticker ink palette (always crisp dark ink on light security-paper sticker stock) */
    var stInk = '#132638';
    var stSub = '#3B5870';
    var stBlue = '#1D6C8F';
    var stLine = 'rgba(29, 108, 143, 0.30)';

    ctx.save();
    drawSerratedStickerPath(ctx, stX, stY, stW, stH, 16);
    ctx.clip();

    var upperH = Math.round(stH * 0.62);
    /* Wavy security guilloche lines inside upper sticker compartment */
    ctx.strokeStyle = 'rgba(29, 108, 143, 0.14)';
    ctx.lineWidth = 1;
    for (var wy = stY + 14; wy < stY + upperH; wy += 10) {
      ctx.beginPath();
      for (var wx = stX + 16; wx <= stX + stW - 16; wx += 28) {
        var wave = Math.sin((wx - stX) * 0.08 + wy * 0.12) * 3.2;
        if (wx === stX + 16) ctx.moveTo(wx, wy + wave);
        else ctx.lineTo(wx, wy + wave);
      }
      ctx.stroke();
    }

    /* Bordered official-style table box */
    var bx = stX + 24, by = stY + 20, bw = stW - 48, bh = upperH - 26;
    ctx.strokeStyle = stInk;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx, by, bw, bh);

    /* Blue Mount Fuji graphic inside the sticker table (Mount Fuji ONLY for every Japan destination) */
    drawJapanMountFuji(ctx, bx + bw * 0.24, by + bh * 0.26, bw * 0.52, bh * 0.60, stBlue);

    /* Exact Japanese kanji heading: 上陸許可 (never translated or altered) + anniversary keepsake label */
    ctx.textAlign = 'center';
    ctx.fillStyle = stInk;
    ctx.font = '800 ' + (isStory ? 38 : 32) + 'px ' + fontDisplay;
    ctx.fillText('上 陸 許 可', bx + bw / 2, by + (isStory ? 48 : 42));

    ctx.fillStyle = stSub;
    ctx.font = '700 14px ' + fontSans;
    ctx.fillText('LANDING PERMISSION · ACHK 10TH ANNIVERSARY KEEPSAKE', bx + bw / 2, by + (isStory ? 74 : 64));

    /* Horizontal divider under sticker heading */
    var headLineY = by + (isStory ? 88 : 76);
    ctx.strokeStyle = stInk;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(bx, headLineY); ctx.lineTo(bx + bw, headLineY); ctx.stroke();

    /* Structured bordered table rows */
    var destVal = info.destCity + (info.destCode ? ' (' + info.destCode + ')' : '');
    var routeOrYearVal = info.hasRoute
      ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity) + (info.distKm > 0 ? ' · ' + formatKm(info.distKm) + ' KM' : ''))
      : info.yearStr;
    var tblRows = info.hasRoute
      ? [
          { k: '目的地 / Dest', v: destVal },
          { k: '航線 / Route', v: routeOrYearVal },
          { k: '年份 / Year', v: info.yearStr + ' · ' + (info.reasonLabel || '-') },
          { k: '持證人 / Holder', v: info.authorStr }
        ]
      : [
          { k: '目的地 / Dest', v: destVal },
          { k: '年份 / Year', v: info.yearStr },
          { k: '旅程 / Chapter', v: info.reasonLabel || '-' },
          { k: '持證人 / Holder', v: info.authorStr }
        ];

    var tblH = (by + bh) - headLineY;
    var rowH = tblH / tblRows.length;
    var colSplitX = bx + 206;

    ctx.strokeStyle = stLine;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(colSplitX, headLineY); ctx.lineTo(colSplitX, by + bh); ctx.stroke();

    for (var ri = 0; ri < tblRows.length; ri++) {
      var rTop = headLineY + ri * rowH;
      if (ri > 0) {
        ctx.strokeStyle = stLine;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(bx, rTop); ctx.lineTo(bx + bw, rTop); ctx.stroke();
      }
      var rMidY = rTop + rowH * 0.62;
      ctx.textAlign = 'left';
      ctx.fillStyle = stSub;
      ctx.font = '700 16px ' + fontSans;
      ctx.fillText(tblRows[ri].k, bx + 16, rMidY);
      ctx.fillStyle = stInk;
      drawFittedValue(ctx, tblRows[ri].v, colSplitX + 16, rMidY, (bx + bw) - (colSplitX + 28), isStory ? 21 : 18, 13, 2, '700', fontSans);
    }

    /* Lower sticker compartment: Anniversary reference on left + Large QR code on bottom right + tiny 'SCAN' only */
    var lowY = stY + upperH + 10;
    var lowH = stH - upperH - 20;
    var qrSize = Math.min(isStory ? 182 : 148, lowH - 26);
    var qrX = stX + stW - 28 - qrSize;
    var qrY = lowY + Math.round((lowH - qrSize - 18) / 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = stSub;
    ctx.font = '700 15px ' + fontSans;
    ctx.fillText('KEEPSAKE REF.', stX + 30, lowY + (isStory ? 48 : 40));
    ctx.fillStyle = stInk;
    ctx.font = '800 ' + (isStory ? 34 : 28) + 'px ' + fontDisplay;
    ctx.fillText('ACHK ' + info.yearStr + ' · 10', stX + 30, lowY + (isStory ? 96 : 82));
    ctx.fillStyle = stBlue;
    ctx.font = '700 20px ' + fontSans;
    var refSub = info.hasRoute
      ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity))
      : (info.destCity || info.destCode || '');
    drawFittedValue(ctx, refSub, stX + 30, lowY + (isStory ? 136 : 116), qrX - (stX + 52), 20, 14, 1, '700', fontSans);
    ctx.fillStyle = stSub;
    ctx.font = '600 14px ' + fontSans;
    ctx.fillText('AVIATION COLLECTIVE HK', stX + 30, lowY + (isStory ? 172 : 148));

    /* Large QR code in bottom-right of sticker with tiny 'SCAN' only */
    drawQrWithScanLabel(ctx, qrX, qrY, qrSize, info.qrUrl, theme, fontSans, true);
    ctx.restore();

    /* Story neatly balanced on the passport page below the sticker (zero truncation) */
    var storyTopY = stY + stH + (isStory ? 36 : 24);
    var storyBotY = topY + cardH - 38;
    drawStoryBody(ctx, cardX + innerPad, storyTopY, storyBotY, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, true);
  }

  /* Variant 3A (Default): Vintage Airmail Postcard */
  function renderAirmailPostcard(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 72, cardX = padX, cardW = W - padX * 2, innerPad = 56, contentW = cardW - innerPad * 2;
    var topY = isStory ? 208 : 78, cardH = isStory ? 1500 : 1192;

    fillPaperPanel(ctx, cardX, topY, cardW, cardH, 20, theme, null);

    var artPad = 24;
    var artX = cardX + artPad, artY = topY + artPad, artW = cardW - artPad * 2;
    var artH = isStory ? 350 : 268;
    ctx.save();
    drawRoundedRectPath(ctx, artX, artY, artW, artH, 12); ctx.clip();
    var artGrad = ctx.createLinearGradient(artX, artY, artX, artY + artH);
    artGrad.addColorStop(0, theme.skyTop);
    artGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = artGrad;
    ctx.fillRect(artX, artY, artW, artH);

    drawCitySilhouette(ctx, artX, artY, artW, artH, info.destCode, theme.silhouette, theme.silhouetteCut, info.yearStr, info.hkHeritageMode);

    var useLightLogo = theme.isDarkCard;
    var logoImg = useLightLogo ? (assets.logoWhite || assets.logoColoured) : assets.logoColoured;
    if (logoImg) {
      var lh = 44, lw = Math.round(logoImg.width * (lh / logoImg.height));
      ctx.drawImage(logoImg, artX + 30, artY + 26, lw, lh);
    }

    var stW = 94, stH = 110, stX = artX + artW - stW - 28, stY = artY + 22;
    ctx.fillStyle = theme.stampBg;
    ctx.fillRect(stX, stY, stW, stH);
    ctx.strokeStyle = theme.passBg;
    ctx.lineWidth = 4;
    ctx.setLineDash([5, 6]);
    ctx.strokeRect(stX, stY, stW, stH);
    ctx.setLineDash([]);
    if (assets.anniWhite) {
      var ah = 54, aw = Math.round(assets.anniWhite.width * (ah / assets.anniWhite.height));
      ctx.drawImage(assets.anniWhite, stX + (stW - aw) / 2, stY + 20, aw, ah);
    }
    ctx.fillStyle = 'rgba(250, 246, 238, 0.88)';
    ctx.textAlign = 'center';
    ctx.font = '700 12px ' + fontSans;
    ctx.fillText('PAR AVION', stX + stW / 2, stY + stH - 14);

    ctx.strokeStyle = useLightLogo ? 'rgba(255, 255, 255, 0.34)' : 'rgba(46, 33, 22, 0.30)';
    ctx.lineWidth = 2;
    for (var wv = 0; wv < 3; wv++) {
      var wy = stY + 34 + wv * 18;
      ctx.beginPath();
      ctx.moveTo(stX - 90, wy);
      ctx.bezierCurveTo(stX - 64, wy - 8, stX - 38, wy + 8, stX - 10, wy);
      ctx.stroke();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.skyCodeInk;
    drawFittedValue(ctx, info.destCity || info.destCode || '', artX + 32, artY + artH - 68, artW - 64, isStory ? 70 : 58, 36, 1, '800', fontDisplay);
    ctx.fillStyle = theme.skyAccent;
    ctx.font = '700 21px ' + fontSans;
    var postMeta = (info.hasRoute ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity) + ' · ') : '') + info.yearStr + (info.hasRoute && info.distKm > 0 ? ' · ' + formatKm(info.distKm) + ' KM' : '');
    ctx.fillText(postMeta, artX + 34, artY + artH - 30);
    ctx.restore();

    /* Proportional Postcard Metadata Line (full display name, zero truncation) */
    var metaY = artY + artH + (isStory ? 30 : 22);
    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '寄件人' : 'FROM', val: info.authorStr, weight: 1.5, maxLines: 2 },
      { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: info.reasonLabel || '-', weight: 1.15, maxLines: 2 },
      { lbl: lang === 'zh-Hant' ? '年份' : 'YEAR', val: info.yearStr, weight: 0.65, maxLines: 1 }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 82 : 70);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    var stubH = isStory ? 236 : 196;
    var stubTopY = topY + cardH - stubH;

    /* Adaptive Postcard Lined Writing Area with Full Story + Italic P.S. (zero truncation, balanced whitespace) */
    var writeTopY = bodyDivY + 26;
    var availH = (stubTopY - 22) - writeTopY;
    var safeStory = info.storyText || (lang === 'zh-Hant' ? '那張登機證還留著。' : 'Some paper still travels.');
    var psPrefix = lang === 'zh-Hant' ? '附筆：' : 'P.S. ';
    var safePs = info.feelingText ? (psPrefix + info.feelingText) : '';

    var storyFs = isStory ? 42 : 34;
    if (safeStory.length > 260) storyFs = isStory ? 26 : 21;
    else if (safeStory.length > 150) storyFs = isStory ? 32 : 26;
    else if (safeStory.length > 80) storyFs = isStory ? 37 : 30;

    var lineStep, pLines, psLines, psFs, usedRows, totalRuleRows;
    for (var at = 0; at < 28; at++) {
      lineStep = Math.round(storyFs * 1.48);
      ctx.font = '500 ' + storyFs + 'px ' + fontSans;
      pLines = wrapAllLines(ctx, safeStory, contentW);
      psFs = Math.max(14, Math.min(isStory ? 28 : 23, Math.round(storyFs * 0.76)));
      psLines = [];
      if (safePs) {
        ctx.font = 'italic 500 ' + psFs + 'px ' + fontSans;
        psLines = wrapAllLines(ctx, safePs, contentW);
      }
      usedRows = pLines.length + (psLines.length ? psLines.length + 1 : 0);
      totalRuleRows = Math.max(1, Math.floor(availH / lineStep));
      if (usedRows <= totalRuleRows || storyFs <= 14) break;
      storyFs -= 1.5;
    }

    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1;
    for (var ri = 0; ri < totalRuleRows; ri++) {
      var ly = writeTopY + (ri + 1) * lineStep;
      if (ly < stubTopY - 14) {
        ctx.beginPath(); ctx.moveTo(cardX + innerPad, ly); ctx.lineTo(cardX + cardW - innerPad, ly); ctx.stroke();
      }
    }

    var startRowOffset = totalRuleRows > usedRows + 1 ? Math.floor((totalRuleRows - usedRows) * 0.42) : 0;
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.bodyInk;
    ctx.font = '500 ' + storyFs + 'px ' + fontSans;
    for (var pi = 0; pi < pLines.length; pi++) {
      var rowBaseY = writeTopY + (startRowOffset + pi + 1) * lineStep - Math.round(lineStep * 0.22);
      ctx.fillText(pLines[pi], cardX + innerPad, rowBaseY);
    }

    if (psLines.length) {
      ctx.fillStyle = theme.subInk;
      ctx.font = 'italic 500 ' + psFs + 'px ' + fontSans;
      for (var psi = 0; psi < psLines.length; psi++) {
        var psBaseY = writeTopY + (startRowOffset + pLines.length + 1 + psi + 1) * lineStep - Math.round(lineStep * 0.22);
        ctx.fillText(psLines[psi], cardX + innerPad, psBaseY);
      }
    }

    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, stubTopY); ctx.lineTo(cardX + cardW - innerPad, stubTopY); ctx.stroke();
    drawFooterStubContent(ctx, cardX, stubTopY + 4, cardW, stubH - 12, innerPad, info, theme, lang, isStory, fontSans, fontDisplay, false);
  }

  /* Variant 4B: Airport Thermal Bag Tag (ONE barcode at top + ONE QR code in bottom stub) */
  function renderBaggageTag(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 92, cardX = padX, cardW = W - padX * 2, innerPad = 48, contentW = cardW - innerPad * 2;
    var topY = isStory ? 196 : 74, stubH = isStory ? 236 : 192, stubGap = 14;
    var totalH = isStory ? 1524 : 1202, mainH = totalH - stubH - stubGap, stubY = topY + mainH + stubGap;

    fillPaperPanel(ctx, cardX, topY, cardW, mainH, 22, theme, null);
    fillPaperPanel(ctx, cardX, stubY, cardW, stubH, 20, theme, null);

    var holeY = topY + 44;
    ctx.save();
    ctx.fillStyle = theme.coverBg;
    ctx.beginPath(); ctx.arc(cardX + cardW / 2, holeY, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = theme.isDarkCard ? 'rgba(255, 255, 255, 0.22)' : 'rgba(20, 23, 28, 0.25)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cardX + cardW / 2, holeY, 24, 0, Math.PI * 2); ctx.stroke();

    var foldY = topY + 86;
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.6; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(cardX + 24, foldY); ctx.lineTo(cardX + cardW - 24, foldY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    var hdrLogo = theme.isDarkCard ? (assets.logoWhite || assets.logoColoured) : assets.logoColoured;
    var hdrAnni = theme.isDarkCard ? (assets.anniWhite || assets.anniBlue) : assets.anniBlue;
    if (hdrLogo) {
      var lh = 38, lw = Math.round(hdrLogo.width * (lh / hdrLogo.height));
      ctx.drawImage(hdrLogo, cardX + innerPad, topY + 26, lw, lh);
    }
    if (hdrAnni) {
      var ah = 38, aw = Math.round(hdrAnni.width * (ah / hdrAnni.height));
      ctx.drawImage(hdrAnni, cardX + cardW - innerPad - aw, topY + 25, aw, ah);
    }

    var bar1Y = foldY + 18;
    var bar1H = 44;
    ctx.fillStyle = theme.tagBarBg;
    ctx.fillRect(cardX + innerPad, bar1Y, contentW, bar1H);
    ctx.fillStyle = theme.tagBarInk;
    ctx.textAlign = 'left';
    ctx.font = '800 18px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '優先行李牌 · 10TH' : 'PRIORITY · BAG TAG', cardX + innerPad + 18, bar1Y + 28);
    ctx.textAlign = 'right';
    ctx.font = '700 18px ' + fontSans;
    ctx.fillText(info.yearStr + (info.hasRoute && info.distKm > 0 ? ' · ' + formatKm(info.distKm) + ' KM' : ''), cardX + cardW - innerPad - 18, bar1Y + 28);

    var iataBoxY = bar1Y + bar1H;
    var iataBoxH = isStory ? 276 : 216;
    ctx.save();
    ctx.strokeStyle = theme.isDarkCard ? theme.divider : theme.tagBarBg;
    ctx.lineWidth = 3;
    ctx.strokeRect(cardX + innerPad, iataBoxY, contentW, iataBoxH);
    ctx.beginPath(); ctx.rect(cardX + innerPad, iataBoxY, contentW, iataBoxH); ctx.clip();

    drawCitySilhouette(ctx, cardX + innerPad, iataBoxY + 20, contentW, iataBoxH - 20, info.destCode, theme.silhouette, theme.passBg, info.yearStr, info.hkHeritageMode);

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.mutedInk;
    ctx.font = '700 16px ' + fontSans;
    ctx.fillText(info.hasRoute ? ('FROM ' + (info.originCode || info.originCity) + ' →') : 'DEST', cardX + innerPad + 22, iataBoxY + 38);

    ctx.fillStyle = theme.titleInk;
    ctx.font = '900 ' + (isStory ? 148 : 116) + 'px ' + fontDisplay;
    ctx.fillText(info.destCode || (info.destCity || '').slice(0, 3).toUpperCase(), cardX + innerPad + 18, iataBoxY + (isStory ? 174 : 140));

    ctx.fillStyle = theme.subInk;
    drawFittedValue(ctx, (info.destCity || '').toUpperCase(), cardX + innerPad + 24, iataBoxY + (isStory ? 236 : 188), contentW - 48, isStory ? 34 : 28, 20, 1, '800', fontDisplay);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.titleInk;
    ctx.font = '800 26px ' + fontDisplay;
    ctx.fillText('ACHK', cardX + cardW - innerPad - 22, iataBoxY + 52);
    ctx.fillStyle = theme.accent;
    ctx.font = '800 22px ' + fontSans;
    ctx.fillText('NO. 10', cardX + cardW - innerPad - 22, iataBoxY + 84);
    ctx.restore();

    /* Single Thermal-Printed Horizontal Barcode Strip */
    var topBarY = iataBoxY + iataBoxH + 16;
    var topBarH = isStory ? 54 : 42;
    drawBarcodeStub(ctx, cardX + innerPad, topBarY, contentW, topBarH, info.serialCode, theme.barcodeInk);

    var metaY = topBarY + topBarH + (isStory ? 24 : 18);
    ctx.strokeStyle = theme.isDarkCard ? theme.divider : theme.tagBarBg; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, metaY - 10); ctx.lineTo(cardX + cardW - innerPad, metaY - 10); ctx.stroke();

    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '年份' : 'YEAR', val: info.yearStr, weight: 0.65, maxLines: 1 },
      { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: info.reasonLabel || '-', weight: 1.15, maxLines: 2 },
      { lbl: lang === 'zh-Hant' ? '旅客' : 'PASSENGER', val: info.authorStr, weight: 1.5, maxLines: 2 }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 80 : 68);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 24, topY + mainH - 28, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, false);

    ctx.save();
    ctx.strokeStyle = theme.coverInk; ctx.lineWidth = 2; ctx.setLineDash([7, 9]);
    ctx.beginPath(); ctx.moveTo(cardX + 32, topY + mainH + stubGap / 2); ctx.lineTo(cardX + cardW - 32, topY + mainH + stubGap / 2); ctx.stroke();
    ctx.restore();

    /* Bottom claim stub: NO second barcode (hideBarcode = true), keeps 1 barcode + 1 QR total */
    drawFooterStubContent(ctx, cardX, stubY, cardW, stubH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay, true);
  }

  /* Variant 1B: Archival Boarding Pass (Single 10 mark in corner medallion only - no duplicate 10 beside logo!) */
  function renderBoardingPassArchival(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 72, cardX = padX, cardW = W - padX * 2, innerPad = 56, contentW = cardW - innerPad * 2;
    var topY = isStory ? 222 : 84, stubH = isStory ? 250 : 208, stubGap = 18;
    var totalTicketH = isStory ? 1456 : 1180, mainH = totalTicketH - stubH - stubGap, stubY = topY + mainH + stubGap;

    fillPaperPanel(ctx, cardX, topY, cardW, mainH, 26, theme, theme.topBar);
    fillPaperPanel(ctx, cardX, stubY, cardW, stubH, 24, theme, null);

    ctx.save();
    ctx.strokeStyle = theme.coverInk; ctx.lineWidth = 2; ctx.setLineDash([7, 9]);
    ctx.beginPath(); ctx.moveTo(cardX + 36, topY + mainH + stubGap / 2); ctx.lineTo(cardX + cardW - 36, topY + mainH + stubGap / 2); ctx.stroke();
    ctx.restore();

    var headerH = isStory ? 142 : 120;
    var logoY = topY + Math.round((headerH - 52) / 2) + 4;
    var hdrLogo = theme.isDarkCard ? (assets.logoWhite || assets.logoColoured) : assets.logoColoured;
    if (hdrLogo) {
      var lh = 50, lw = Math.round(hdrLogo.width * (lh / hdrLogo.height));
      ctx.drawImage(hdrLogo, cardX + innerPad, logoY, lw, lh);
    } else {
      ctx.fillStyle = theme.accent;
      ctx.font = '700 24px ' + fontDisplay;
      ctx.textAlign = 'left';
      ctx.fillText('AVIATION COLLECTIVE HK', cardX + innerPad, logoY + 34);
    }

    /* Single Corner 10 medallion (clean unclipped quarter-circle arc inside header band) */
    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, mainH, 26); ctx.clip();
    ctx.beginPath(); ctx.rect(cardX, topY, cardW, headerH); ctx.clip();
    var medCx = cardX + cardW;
    var medCy = topY;
    var medR = isStory ? 136 : 116;
    ctx.beginPath(); ctx.arc(medCx, medCy, medR, 0, Math.PI * 2);
    ctx.fillStyle = theme.medallionBg || theme.accent; ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(medCx, medCy, medR - 10, 0, Math.PI * 2); ctx.stroke();
    if (assets.anniWhite) {
      var mh = isStory ? 54 : 46, mw = Math.round(assets.anniWhite.width * (mh / assets.anniWhite.height));
      ctx.drawImage(assets.anniWhite, cardX + cardW - mw - 24, topY + Math.round((headerH - mh) / 2) - 4, mw, mh);
    }
    ctx.restore();

    var skyTopY = topY + headerH, skyH = isStory ? 292 : 224;
    drawScenicRouteBand(ctx, cardX, skyTopY, cardW, skyH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay);

    var metaY = skyTopY + skyH + (isStory ? 30 : 22);
    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '出發年份' : 'YEAR', val: info.yearStr, weight: 0.65, maxLines: 1 },
      { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: info.reasonLabel || '-', weight: 1.15, maxLines: 2 },
      { lbl: lang === 'zh-Hant' ? '旅客' : 'PASSENGER', val: info.authorStr, weight: 1.5, maxLines: 2 }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 82 : 70);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 28, topY + mainH - 32, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, false);
    drawFooterStubContent(ctx, cardX, stubY, cardW, stubH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay, false);
  }

  /* Variant 2A (Default): Archival Passport Visa Page with Tilted Red Ink Stamp */
  function renderPassportPageStamp(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay, stampVariant) {
    var stampDay = (info && info.dayStr) ? String(info.dayStr) : '10';
    var padX = 76, cardX = padX, cardW = W - padX * 2, innerPad = 58, contentW = cardW - innerPad * 2;
    var topY = isStory ? 216 : 82, cardH = isStory ? 1472 : 1184;

    fillPaperPanel(ctx, cardX, topY, cardW, cardH, 24, theme, null);

    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, 24); ctx.clip();
    ctx.strokeStyle = theme.guilloche; ctx.lineWidth = 1.5;
    for (var r = 140; r <= 420; r += 46) {
      ctx.beginPath(); ctx.arc(cardX + cardW * 0.5, topY + cardH * 0.48, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = theme.stickerLine; ctx.lineWidth = 1.4;
    drawRoundedRectPath(ctx, cardX + 20, topY + 20, cardW - 40, cardH - 40, 14); ctx.stroke();
    ctx.restore();

    var curY = topY + 52;
    var hdrLogo = theme.isDarkCard ? (assets.logoWhite || assets.logoColoured) : assets.logoColoured;
    var hdrAnni = theme.isDarkCard ? (assets.anniWhite || assets.anniBlue) : assets.anniBlue;
    drawBrandHeaderLockup(ctx, cardX + innerPad, curY, hdrLogo, hdrAnni, theme.divider, theme.accent, fontDisplay);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.mutedInk;
    ctx.font = '700 18px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '簽證頁 · 10' : 'VISA PAGE · 10', cardX + cardW - innerPad, curY + 34);

    var heroTop = curY + (isStory ? 92 : 76);
    var heroH = isStory ? 268 : 208;

    drawCitySilhouette(ctx, cardX + 22, heroTop, cardW - 44, heroH, info.destCode, theme.silhouette, theme.silhouetteCut, info.yearStr, info.hkHeritageMode);

    if ((stampVariant === 'schengen' && info.schengenCode) || (stampVariant === 'schengen_exit' && info.schengenOriginCode)) {
      /* Authentic Two-Tone Schengen Area Entry (sharp corners, -> in) or Exit (rounded corners, <- out) Stamp */
      var isExitStamp = stampVariant === 'schengen_exit';
      var activeSchengenCode = isExitStamp ? info.schengenOriginCode : info.schengenCode;
      var activePortCode = isExitStamp ? (info.originCode || 'EU') : (info.destCode || 'EU');
      var activePortCity = isExitStamp ? (info.originCity || info.originCode || '') : (info.destCity || info.destCode || '');

      ctx.save();
      var scx = cardX + cardW - innerPad - 106;
      var scy = heroTop + (isStory ? 104 : 86);
      ctx.translate(scx, scy);
      ctx.rotate(isExitStamp ? 0.09 : -0.11);

      var outerInk = theme.isDarkCard ? 'rgba(232, 240, 248, 0.88)' : 'rgba(28, 36, 46, 0.86)';
      var redInk = theme.isDarkCard ? 'rgba(242, 118, 110, 0.94)' : 'rgba(198, 52, 44, 0.90)';
      var sw = 212, sh = 132, hx = sw / 2, hy = sh / 2;

      // EU regulation: Entry stamps have sharp rectangular corners; Exit stamps have rounded corners
      ctx.strokeStyle = outerInk;
      ctx.lineWidth = 3.6;
      ctx.lineJoin = 'round';
      drawRoundedRectPath(ctx, -hx, -hy, sw, sh, isExitStamp ? 20 : 4);
      ctx.stroke();

      // Top-left: 12-star EU ring around Schengen country code (e.g. D, F, I, NL, CH)
      var ringX = -hx + 32, ringY = -hy + 28, ringR = 16;
      ctx.fillStyle = outerInk;
      for (var st = 0; st < 12; st++) {
        var ang = (st / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(ringX + Math.cos(ang) * ringR, ringY + Math.sin(ang) * ringR, 1.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 ' + (activeSchengenCode.length > 2 ? '11px ' : (activeSchengenCode.length > 1 ? '12.5px ' : '15px ')) + fontSans;
      ctx.fillText(activeSchengenCode, ringX, ringY + 1);
      ctx.textBaseline = 'alphabetic';

      // Top-right: Framed small plane box (pointing right for arrival, flipped left for departure)
      var pbX = hx - 82, pbY = -hy + 12, pbW = 68, pbH = 26;
      ctx.lineWidth = 2.0;
      ctx.strokeRect(pbX, pbY, pbW, pbH);
      ctx.save();
      ctx.translate(pbX + pbW * 0.5, pbY + pbH * 0.5);
      if (isExitStamp) ctx.rotate(Math.PI);
      drawPlaneGlyph(ctx, 0, 0, 15, outerInk);
      ctx.restore();

      // Centre: Classic red-ink Schengen date stamp
      var yrShort = String(info.yearStr || '2026').slice(-2);
      var dateStampText = info.monthStr
        ? (stampDay + '.' + info.monthStr + '.' + yrShort + '  ' + activePortCode)
        : ('10 · ' + String(info.yearStr || '2026') + '  ' + activePortCode);
      ctx.fillStyle = redInk;
      ctx.textAlign = 'center';
      ctx.font = '700 22px ' + fontSans;
      ctx.fillText(dateStampText, 4, 8);

      // Bottom-left: Entry arrow [->] pointing INTO box vs Exit arrow [<-] pointing OUT OF box
      var abX = -hx + 14, abY = hy - 36, abW = 30, abH = 24;
      ctx.strokeStyle = outerInk;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(abX + 6, abY);
      ctx.lineTo(abX + abW, abY);
      ctx.lineTo(abX + abW, abY + abH);
      ctx.lineTo(abX + 6, abY + abH);
      ctx.stroke();
      var midAy = abY + abH * 0.5;
      ctx.beginPath();
      if (isExitStamp) {
        // Arrow pointing LEFT out of the box
        ctx.moveTo(abX + abW - 6, midAy);
        ctx.lineTo(abX - 3, midAy);
        ctx.moveTo(abX + 3.5, midAy - 5.5);
        ctx.lineTo(abX - 3.5, midAy);
        ctx.lineTo(abX + 3.5, midAy + 5.5);
      } else {
        // Arrow pointing RIGHT into the box
        ctx.moveTo(abX - 3, midAy);
        ctx.lineTo(abX + abW - 7, midAy);
        ctx.moveTo(abX + abW - 13, midAy - 5.5);
        ctx.lineTo(abX + abW - 6.5, midAy);
        ctx.lineTo(abX + abW - 13, midAy + 5.5);
      }
      ctx.stroke();

      // Bottom-right: Port / city name + ACHK code
      var portLabel = String(activePortCity.toUpperCase()).slice(0, 14);
      ctx.fillStyle = outerInk;
      ctx.textAlign = 'center';
      ctx.font = '700 13.5px ' + fontSans;
      ctx.fillText(portLabel, 18, hy - 22);
      ctx.font = '700 11px ' + fontSans;
      ctx.fillText('ACHK ' + activePortCode, 18, hy - 8);
      ctx.restore();
    } else if (stampVariant === 'maldives' && info.isMaldives) {
      /* Authentic Two-Tone Maldives Immigration Marine Entry Stamp (sea-green sharks, sun, coral reef & turtle + red centre date) */
      ctx.save();
      var mcx = cardX + cardW - innerPad - 108;
      var mcy = heroTop + (isStory ? 106 : 86);
      ctx.translate(mcx, mcy);
      ctx.rotate(-0.07);

      var greenInk = theme.isDarkCard ? 'rgba(130, 214, 188, 0.90)' : 'rgba(43, 91, 78, 0.88)';
      var redInkMv = theme.isDarkCard ? 'rgba(244, 122, 112, 0.94)' : 'rgba(194, 52, 44, 0.90)';
      var sharkInk = theme.isDarkCard ? 'rgba(232, 244, 240, 0.88)' : 'rgba(26, 36, 34, 0.85)';

      // Helper to draw a sleek curved reef shark silhouette
      function drawReefShark(sx, sy, rot, sc) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rot);
        ctx.scale(sc, sc);
        ctx.strokeStyle = sharkInk;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        // Nose to dorsal to tail
        ctx.moveTo(-48, 8);
        ctx.quadraticCurveTo(-28, -14, -4, -14);
        // Dorsal fin
        ctx.lineTo(4, -28);
        ctx.quadraticCurveTo(10, -18, 13, -12);
        ctx.quadraticCurveTo(32, -8, 48, 2);
        // Upper tail fluke
        ctx.lineTo(62, -10);
        ctx.quadraticCurveTo(54, 2, 52, 6);
        // Lower tail fluke
        ctx.lineTo(58, 16);
        ctx.quadraticCurveTo(46, 12, 42, 9);
        // Belly + pectoral fin
        ctx.quadraticCurveTo(18, 12, 4, 12);
        ctx.lineTo(-4, 24);
        ctx.quadraticCurveTo(-10, 14, -14, 11);
        ctx.quadraticCurveTo(-34, 13, -48, 8);
        ctx.closePath();
        ctx.stroke();
        // Gill slits + eye dot
        ctx.lineWidth = 1.4;
        for (var g = 0; g < 3; g++) {
          ctx.beginPath();
          ctx.moveTo(-22 + g * 4, -1);
          ctx.lineTo(-23 + g * 4, 5);
          ctx.stroke();
        }
        ctx.fillStyle = sharkInk;
        ctx.beginPath();
        ctx.arc(-34, 2, 1.6, 0, Math.PI * 2);
        ctx.fill();
        // Subtle water sweep arcs
        ctx.lineWidth = 1.1;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.moveTo(-42, -12);
        ctx.quadraticCurveTo(-8, -26, 30, -14);
        ctx.stroke();
        ctx.restore();
      }

      // Top-left & bottom-right reef sharks framing the circular stamp
      drawReefShark(-34, -56, -0.58, 0.86);
      drawReefShark(34, 58, 2.52, 0.86);

      // Top-right half-sun with rays
      ctx.save();
      ctx.translate(64, -36);
      ctx.rotate(0.55);
      ctx.fillStyle = greenInk;
      ctx.beginPath();
      ctx.arc(0, 0, 11, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = greenInk;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (var sr = 0; sr < 5; sr++) {
        var sa = Math.PI + 0.25 + (sr / 4) * (Math.PI - 0.5);
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * 14, Math.sin(sa) * 14);
        ctx.lineTo(Math.cos(sa) * 21, Math.sin(sa) * 21);
        ctx.stroke();
      }
      ctx.restore();

      // Upper inner Thaana-inspired calligraphic wave
      ctx.save();
      ctx.strokeStyle = greenInk;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-36, -44);
      ctx.bezierCurveTo(-24, -50, -14, -40, -2, -45);
      ctx.bezierCurveTo(10, -50, 22, -41, 36, -45);
      ctx.stroke();
      ctx.fillStyle = greenInk;
      for (var td = -28; td <= 28; td += 14) {
        ctx.beginPath();
        ctx.arc(td, -51 + (Math.abs(td) % 3), 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Side curved port labels (VIA · MLE)
      ctx.save();
      ctx.fillStyle = greenInk;
      ctx.font = '700 9.5px ' + fontSans;
      ctx.textAlign = 'center';
      ctx.save();
      ctx.translate(-78, 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('VIA · ' + (info.destCode || 'MLE'), 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(78, 2);
      ctx.rotate(Math.PI / 2);
      ctx.fillText('VIA · ' + (info.destCode || 'MLE'), 0, 0);
      ctx.restore();
      ctx.restore();

      // Centre red-ink date/year
      var mvMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      var mvMonthIdx = info.monthStr ? (parseInt(info.monthStr, 10) - 1) : -1;
      var mvDateText = (mvMonthIdx >= 0 && mvMonthIdx < 12)
        ? (stampDay + ' ' + mvMonths[mvMonthIdx] + ' ' + String(info.yearStr || '2026'))
        : ('10 · ' + String(info.yearStr || '2026'));
      ctx.fillStyle = redInkMv;
      ctx.textAlign = 'center';
      ctx.font = '700 20px ' + fontSans;
      ctx.fillText(mvDateText, 0, -6);

      // Centre sea-green immigration / arrival lettering
      ctx.fillStyle = greenInk;
      ctx.font = '700 11.5px ' + fontSans;
      ctx.fillText('MALDIVES IMMIGRATION', 0, 15);
      ctx.font = '700 9.5px ' + fontSans;
      ctx.fillText('ARRIVAL · ACHK 10', 0, 29);

      // Bottom coral reef & sea turtle silhouette
      ctx.save();
      ctx.fillStyle = greenInk;
      ctx.strokeStyle = greenInk;
      // Curved reef base
      ctx.beginPath();
      ctx.moveTo(-54, 46);
      ctx.quadraticCurveTo(-8, 66, 36, 50);
      ctx.quadraticCurveTo(2, 56, -54, 46);
      ctx.closePath();
      ctx.fill();
      // Left coral sprigs
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-42, 48); ctx.lineTo(-46, 36);
      ctx.moveTo(-44, 42); ctx.lineTo(-50, 39);
      ctx.moveTo(-34, 50); ctx.lineTo(-35, 35);
      ctx.moveTo(-35, 42); ctx.lineTo(-29, 38);
      ctx.stroke();
      // Sea turtle silhouette (shell + head + flippers)
      ctx.save();
      ctx.translate(-8, 43);
      ctx.rotate(-0.18);
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(12, -1, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(4, -4); ctx.lineTo(8, -11);
      ctx.moveTo(4, 4); ctx.lineTo(7, 10);
      ctx.moveTo(-7, -3); ctx.lineTo(-11, -7);
      ctx.moveTo(-7, 3); ctx.lineTo(-11, 7);
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      ctx.restore();
    } else if (stampVariant === 'adelaide' && info.isAdelaide) {
      /* Adelaide Exclusive (FTA / Parafield Cadet Flight Log & Wings Stamp) */
      ctx.save();
      var acx = cardX + cardW - innerPad - 104;
      var acy = heroTop + (isStory ? 104 : 86);
      ctx.translate(acx, acy);
      ctx.rotate(-0.08);

      var navyInk = theme.isDarkCard ? 'rgba(148, 206, 248, 0.92)' : 'rgba(18, 62, 108, 0.88)';
      var redInkAdl = theme.isDarkCard ? 'rgba(244, 122, 112, 0.94)' : 'rgba(194, 52, 44, 0.90)';

      // Outer crisp ring + inner thin ring
      ctx.strokeStyle = navyInk;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Small side stars/dots flanking the centre band
      ctx.fillStyle = navyInk;
      [-62, 62].forEach(function (dx) {
        ctx.beginPath();
        ctx.arc(dx, 0, 2.4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Top & bottom curved arc text helper
      function drawArcText(str, radius, startAngle, step, flipBottom) {
        ctx.save();
        ctx.fillStyle = navyInk;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        var total = (str.length - 1) * step;
        var a0 = startAngle - total / 2;
        for (var i = 0; i < str.length; i++) {
          var a = a0 + i * step;
          ctx.save();
          ctx.rotate(a);
          ctx.translate(0, flipBottom ? radius : -radius);
          if (flipBottom) ctx.rotate(Math.PI);
          ctx.fillText(str[i], 0, 0);
          ctx.restore();
        }
        ctx.restore();
      }

      ctx.font = '700 10px ' + fontSans;
      drawArcText('FLIGHT TRAINING ADELAIDE', 58, 0, 0.115, false);
      ctx.font = '700 9.5px ' + fontSans;
      drawArcText('PARAFIELD · YPPF · ACHK', 59, 0, -0.115, true);

      // Centre-top miniature pilot wings + plane glyph
      ctx.save();
      ctx.strokeStyle = navyInk;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      // Left & right 3-feather wings
      [-1, 1].forEach(function (dir) {
        ctx.beginPath();
        ctx.moveTo(dir * 10, -24); ctx.lineTo(dir * 32, -26);
        ctx.moveTo(dir * 10, -20); ctx.lineTo(dir * 27, -21);
        ctx.moveTo(dir * 10, -16); ctx.lineTo(dir * 21, -16);
        ctx.stroke();
      });
      drawPlaneGlyph(ctx, 0, -21, 14, navyInk);
      ctx.restore();

      // Centre bold FTA · ADL header
      ctx.fillStyle = navyInk;
      ctx.textAlign = 'center';
      ctx.font = '800 20px ' + fontSans;
      ctx.fillText('FTA · ADL', 0, 4);

      // Centre red-ink date/year stamp
      var adlMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      var adlM = info.monthStr ? (parseInt(info.monthStr, 10) - 1) : -1;
      var adlDate = (adlM >= 0 && adlM < 12)
        ? (stampDay + ' ' + adlMonths[adlM] + ' ' + String(info.yearStr || '2026'))
        : ('10 · ' + String(info.yearStr || '2026'));
      ctx.fillStyle = redInkAdl;
      ctx.font = '700 15px ' + fontSans;
      ctx.fillText(adlDate, 0, 24);

      ctx.fillStyle = navyInk;
      ctx.font = '700 9px ' + fontSans;
      ctx.fillText('CADET FLIGHT LOG', 0, 38);
      ctx.restore();
    } else if (stampVariant === 'uk' && info.isUk) {
      /* Authentic UK Immigration Officer Double-Border Stamp + No Recourse to Public Funds Endorsement */
      ctx.save();
      var ukx = cardX + cardW - innerPad - 108;
      var uky = heroTop + (isStory ? 96 : 78);
      ctx.translate(ukx, uky);
      ctx.rotate(-0.07);

      var ukInk = theme.isDarkCard ? 'rgba(232, 240, 248, 0.90)' : 'rgba(24, 28, 34, 0.88)';
      var sw = 204, sh = 114, hx = sw / 2, hy = sh / 2;

      // Outer solid rounded rectangle + inner dashed rounded rectangle
      ctx.strokeStyle = ukInk;
      ctx.lineWidth = 3.2;
      drawRoundedRectPath(ctx, -hx, -hy, sw, sh, 16);
      ctx.stroke();

      ctx.lineWidth = 2.0;
      ctx.setLineDash([6, 4]);
      drawRoundedRectPath(ctx, -hx + 8, -hy + 8, sw - 16, sh - 16, 11);
      ctx.stroke();
      ctx.setLineDash([]);

      // IMMIGRATION OFFICER + stars + officer number (1016) + date + port
      ctx.fillStyle = ukInk;
      ctx.textAlign = 'center';
      ctx.font = '800 13px ' + fontSans;
      ctx.fillText('IMMIGRATION OFFICER', 0, -hy + 31);

      ctx.font = '700 13.5px ' + fontSans;
      ctx.fillText('★  (1016)  ★', 0, -hy + 50);

      var ukMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      var ukM = info.monthStr ? (parseInt(info.monthStr, 10) - 1) : -1;
      var ukDate = (ukM >= 0 && ukM < 12)
        ? (stampDay + ' ' + ukMonths[ukM] + ' ' + String(info.yearStr || '2026'))
        : ('10 · ' + String(info.yearStr || '2026'));
      ctx.font = '800 18px ' + fontSans;
      ctx.fillText(ukDate, 0, -hy + 74);

      var ukPortMap = { LHR: 'HEATHROW (3)', LGW: 'GATWICK', STN: 'STANSTED', LTN: 'LUTON', LCY: 'LONDON CITY' };
      var ukPort = ukPortMap[info.destCode] || String((info.destCity || info.destCode || 'HEATHROW').toUpperCase()).slice(0, 14);
      ctx.font = '800 12.5px ' + fontSans;
      ctx.fillText(ukPort, 0, -hy + 96);

      // Iconic UK Endorsement right underneath in a proper rectangular box
      var endY = hy + 10;
      var endH = 44;
      ctx.lineWidth = 2.2;
      drawRoundedRectPath(ctx, -hx, endY, sw, endH, 3);
      ctx.stroke();
      ctx.font = '700 8.5px ' + fontSans;
      ctx.fillText('LEAVE TO ENTER FOR SIX MONTHS:', 0, endY + 13);
      ctx.fillText('EMPLOYMENT AND RECOURSE TO', 0, endY + 25);
      ctx.fillText('PUBLIC FUNDS PROHIBITED', 0, endY + 37);
      ctx.restore();
    } else if (stampVariant === 'us' && info.isUs) {
      /* Authentic US CBP Royal-Blue Oval Admission Stamp + Bold Red Date */
      ctx.save();
      var usx = cardX + cardW - innerPad - 108;
      var usy = heroTop + (isStory ? 104 : 86);
      ctx.translate(usx, usy);
      ctx.rotate(-0.08);

      var usBlue = theme.isDarkCard ? 'rgba(148, 194, 255, 0.92)' : 'rgba(34, 84, 166, 0.88)';
      var usRed = theme.isDarkCard ? 'rgba(244, 122, 112, 0.94)' : 'rgba(196, 52, 44, 0.90)';
      var rx = 104, ry = 70;

      // Open-bottom oval arc flanked by two 5-point stars
      ctx.strokeStyle = usBlue;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0.72 * Math.PI, 2.28 * Math.PI);
      ctx.stroke();

      // Flanking bottom stars
      ctx.fillStyle = usBlue;
      ctx.font = '700 13px ' + fontSans;
      ctx.textAlign = 'center';
      ctx.fillText('★', -rx * 0.66, ry * 0.78);
      ctx.fillText('★', rx * 0.66, ry * 0.78);

      // Top curved arc header: U.S. CUSTOMS AND BORDER PROTECTION
      var usArcStr = 'UNITED STATES OF AMERICA • AVIATION COLLECTIVE HK';
      ctx.save();
      ctx.fillStyle = usBlue;
      ctx.font = '700 8.2px ' + fontSans;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var arcSpan = 2.55;
      for (var ui = 0; ui < usArcStr.length; ui++) {
        var frac = ui / Math.max(1, usArcStr.length - 1);
        var theta = -Math.PI / 2 - arcSpan / 2 + frac * arcSpan;
        var px = Math.cos(theta) * (rx - 10);
        var py = Math.sin(theta) * (ry - 10);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(theta + Math.PI / 2);
        ctx.fillText(usArcStr[ui], 0, 0);
        ctx.restore();
      }
      ctx.restore();

      // ADMITTED + Port code
      ctx.fillStyle = usBlue;
      ctx.textAlign = 'center';
      ctx.font = '800 17px ' + fontSans;
      ctx.fillText('ADMITTED', 0, -24);
      ctx.font = '800 12.5px ' + fontSans;
      ctx.fillText(info.destCode || 'USA', 0, -9);

      // Side vertical officer codes
      ctx.save();
      ctx.font = '700 10px ' + fontSans;
      ctx.save(); ctx.translate(-74, 4); ctx.rotate(-Math.PI / 2); ctx.fillText('10', 0, 0); ctx.restore();
      ctx.save(); ctx.translate(74, 4); ctx.rotate(-Math.PI / 2); ctx.fillText('1016', 0, 0); ctx.restore();
      ctx.restore();

      // Bold Red-ink Date
      var usMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      var usM = info.monthStr ? (parseInt(info.monthStr, 10) - 1) : -1;
      var usDate = (usM >= 0 && usM < 12)
        ? (usMonths[usM] + ' ' + stampDay + ' ' + String(info.yearStr || '2026'))
        : ('10 · ' + String(info.yearStr || '2026'));
      ctx.fillStyle = usRed;
      ctx.font = '800 20px ' + fontSans;
      ctx.fillText(usDate, 0, 15);

      // Bottom Class / Until lines
      ctx.fillStyle = usBlue;
      ctx.strokeStyle = usBlue;
      ctx.lineWidth = 1.6;
      ctx.textAlign = 'left';
      ctx.font = '700 10.5px ' + fontSans;
      ctx.fillText('Class', -56, 36);
      ctx.fillText('Until', -56, 49);
      ctx.beginPath();
      ctx.moveTo(-24, 38); ctx.lineTo(54, 38);
      ctx.moveTo(14, 24); ctx.lineTo(14, 50);
      ctx.stroke();
      ctx.restore();
    } else if (stampVariant === 'au' && info.isAu) {
      /* Authentic Australian Immigration Curved-Barrel Arrival Stamp */
      ctx.save();
      var aux = cardX + cardW - innerPad - 106;
      var auy = heroTop + (isStory ? 104 : 86);
      ctx.translate(aux, auy);
      ctx.rotate(-0.09);

      var auInk = theme.isDarkCard ? 'rgba(232, 240, 248, 0.90)' : 'rgba(26, 30, 36, 0.88)';

      function traceBarrel(hw, hh, bow) {
        ctx.beginPath();
        ctx.moveTo(-hw, -hh);
        ctx.quadraticCurveTo(0, -hh - bow, hw, -hh);
        ctx.lineTo(hw, hh);
        ctx.quadraticCurveTo(0, hh + bow, -hw, hh);
        ctx.closePath();
      }

      // Outer barrel + inner barrel frame
      ctx.strokeStyle = auInk;
      ctx.lineWidth = 3.2;
      traceBarrel(92, 48, 22);
      ctx.stroke();

      ctx.lineWidth = 1.6;
      traceBarrel(66, 30, 14);
      ctx.stroke();

      // Top arched IMMIGRATION + Bottom arched AUSTRALIA
      ctx.fillStyle = auInk;
      ctx.textAlign = 'center';
      ctx.font = '800 12.5px ' + fontSans;
      ctx.fillText('IMMIGRATION', 0, -40);
      ctx.font = '800 13px ' + fontSans;
      ctx.fillText('AUSTRALIA', 0, 49);

      // Inside: ARRIVED + Date + {CITY} AIRPORT + officer code
      ctx.font = '700 11px ' + fontSans;
      ctx.fillText('ARRIVED', 0, -18);

      var auMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      var auM = info.monthStr ? (parseInt(info.monthStr, 10) - 1) : -1;
      var auDate = (auM >= 0 && auM < 12)
        ? (stampDay + ' ' + auMonths[auM] + ' ' + String(info.yearStr || '2026'))
        : ('10 · ' + String(info.yearStr || '2026'));
      ctx.font = '800 17px ' + fontSans;
      ctx.fillText(auDate, 0, 2);

      var auCity = String((info.destCity || info.destCode || 'SYDNEY').toUpperCase()).slice(0, 11);
      ctx.font = '700 9.5px ' + fontSans;
      ctx.fillText(auCity + ' AIRPORT', 0, 17);
      ctx.font = '700 9px ' + fontSans;
      ctx.fillText('1016A', 0, 28);
      ctx.restore();
    } else if (stampVariant === 'sg' && info.isSg) {
      /* Authentic Singapore Changi Immigration Arrival Stamp (deep teal/blue rounded-rect + ICA style header + red date) */
      ctx.save();
      var sgx = cardX + cardW - innerPad - 106;
      var sgy = heroTop + (isStory ? 104 : 86);
      ctx.translate(sgx, sgy);
      ctx.rotate(-0.08);

      var sgInk = theme.isDarkCard ? 'rgba(130, 214, 212, 0.92)' : 'rgba(16, 86, 102, 0.88)';
      var sgRed = theme.isDarkCard ? 'rgba(244, 122, 112, 0.94)' : 'rgba(194, 52, 44, 0.90)';
      var sw = 204, sh = 122, hx = sw / 2, hy = sh / 2;

      ctx.strokeStyle = sgInk;
      ctx.lineWidth = 3.2;
      drawRoundedRectPath(ctx, -hx, -hy, sw, sh, 10);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      drawRoundedRectPath(ctx, -hx + 6, -hy + 6, sw - 12, sh - 12, 6);
      ctx.stroke();

      ctx.fillStyle = sgInk;
      ctx.textAlign = 'center';
      ctx.font = '800 12px ' + fontSans;
      ctx.fillText('IMMIGRATION · SINGAPORE', 0, -hy + 26);
      ctx.font = '700 10px ' + fontSans;
      ctx.fillText('CHANGI AIRPORT · SIN', 0, -hy + 41);

      var sgMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      var sgM = info.monthStr ? (parseInt(info.monthStr, 10) - 1) : -1;
      var sgDate = (sgM >= 0 && sgM < 12)
        ? (stampDay + ' ' + sgMonths[sgM] + ' ' + String(info.yearStr || '2026'))
        : ('10 · ' + String(info.yearStr || '2026'));
      ctx.fillStyle = sgRed;
      ctx.font = '800 20px ' + fontSans;
      ctx.fillText(sgDate, 0, 10);

      ctx.fillStyle = sgInk;
      ctx.font = '700 10.5px ' + fontSans;
      ctx.fillText('SOCIAL VISIT PASS', 0, hy - 28);
      ctx.font = '700 9.5px ' + fontSans;
      ctx.fillText('ACHK · 10TH ANNIVERSARY', 0, hy - 14);
      ctx.restore();
    } else {
    /* Tilted Ink Entry Stamp on top-right with varied authentic passport stamp shapes (seeded per story) */
    ctx.save();
    var stampSeedStr = String(info.destCode || info.destCity || '') + '|' + String(info.yearStr || '') + '|' + String(info.storyText || '').slice(0, 16);
    var stampHash = 0;
    for (var sh = 0; sh < stampSeedStr.length; sh++) {
      stampHash = ((stampHash << 5) - stampHash + stampSeedStr.charCodeAt(sh)) | 0;
    }
    var stampShape = Math.abs(stampHash) % 6; // 0: rounded rect, 1: circle, 2: oval, 3: chamfered octagon, 4: elongated hexagon, 5: square
    var stampTilts = [-0.15, -0.09, 0.08, -0.12, 0.06];
    var stampAngle = stampTilts[Math.abs(stampHash >> 3) % stampTilts.length];
    var stampCx = cardX + cardW - innerPad - 96;
    var stampCy = heroTop + (isStory ? 102 : 84);
    ctx.translate(stampCx, stampCy);
    ctx.rotate(stampAngle);
    ctx.strokeStyle = theme.stampRed;

    function strokeChamfer(hw, hh, cut) {
      ctx.beginPath();
      ctx.moveTo(-hw + cut, -hh);
      ctx.lineTo(hw - cut, -hh);
      ctx.lineTo(hw, -hh + cut);
      ctx.lineTo(hw, hh - cut);
      ctx.lineTo(hw - cut, hh);
      ctx.lineTo(-hw + cut, hh);
      ctx.lineTo(-hw, hh - cut);
      ctx.lineTo(-hw, -hh + cut);
      ctx.closePath();
      ctx.stroke();
    }
    function strokeHex(hw, hh, tip) {
      ctx.beginPath();
      ctx.moveTo(-hw + tip, -hh);
      ctx.lineTo(hw - tip, -hh);
      ctx.lineTo(hw, 0);
      ctx.lineTo(hw - tip, hh);
      ctx.lineTo(-hw + tip, hh);
      ctx.lineTo(-hw, 0);
      ctx.closePath();
      ctx.stroke();
    }

    if (stampShape === 1) {
      // Circular immigration seal
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2); ctx.stroke();
    } else if (stampShape === 2) {
      // Oval entry stamp
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 102, 58, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 94, 50, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (stampShape === 3) {
      // Chamfered octagon stamp
      ctx.lineWidth = 3.2;
      strokeChamfer(98, 54, 18);
      ctx.lineWidth = 1.2;
      strokeChamfer(90, 46, 14);
    } else if (stampShape === 4) {
      // Elongated hexagon stamp
      ctx.lineWidth = 3.2;
      strokeHex(104, 54, 24);
      ctx.lineWidth = 1.2;
      strokeHex(95, 46, 20);
    } else if (stampShape === 5) {
      // Square immigration stamp
      ctx.lineWidth = 3.2;
      drawRoundedRectPath(ctx, -66, -66, 132, 132, 5); ctx.stroke();
      ctx.lineWidth = 1.2;
      drawRoundedRectPath(ctx, -58, -58, 116, 116, 3); ctx.stroke();
    } else {
      // Classic rounded-rectangle Schengen-style stamp
      ctx.lineWidth = 3.2;
      drawRoundedRectPath(ctx, -98, -54, 196, 108, 16); ctx.stroke();
      ctx.lineWidth = 1.2;
      drawRoundedRectPath(ctx, -90, -46, 180, 92, 11); ctx.stroke();
    }

    ctx.fillStyle = theme.stampRed;
    ctx.textAlign = 'center';
    var isCircleStamp = (stampShape === 1 || stampShape === 5);
    ctx.font = '700 ' + (isCircleStamp ? '13px ' : '15px ') + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '出境印記' : 'IMMIGRATION', 0, isCircleStamp ? -24 : -20);
    ctx.font = '800 ' + (isCircleStamp ? '24px ' : '30px ') + fontDisplay;
    ctx.fillText((info.destCode || (info.destCity || '').slice(0, 6).toUpperCase()) + ' · ' + info.yearStr, 0, isCircleStamp ? 9 : 14);
    ctx.font = '700 ' + (isCircleStamp ? '10.5px ' : '13px ') + fontSans;
    var stampSub = (info.hasRoute && info.distKm > 0)
      ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity) + (isCircleStamp ? '' : (' · ' + formatKm(info.distKm) + ' KM')))
      : (info.hasRoute ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity)) : (isCircleStamp ? 'ACHK · 10' : 'AVIATION COLLECTIVE HK'));
    ctx.fillText(stampSub, 0, isCircleStamp ? 30 : 36);
    ctx.restore();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.font = '700 16px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '目的地 / DESTINATION' : 'DESTINATION / ENTRY', cardX + innerPad, heroTop + 34);
    ctx.fillStyle = theme.titleInk;
    drawFittedValue(ctx, info.destCity || info.destCode || '', cardX + innerPad, heroTop + (isStory ? 114 : 98), contentW - 244, isStory ? 62 : 50, 32, 1, '800', fontDisplay);
    ctx.fillStyle = theme.subInk;
    ctx.font = '600 22px ' + fontSans;
    var routeSub = info.hasRoute
      ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity) + (info.distKm > 0 ? ' · ' + formatKm(info.distKm) + ' KM' : ''))
      : (info.destCode || '');
    if (routeSub) ctx.fillText(routeSub, cardX + innerPad, heroTop + (isStory ? 156 : 136));

    var metaY = heroTop + heroH + 16;
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, metaY - 16); ctx.lineTo(cardX + cardW - innerPad, metaY - 16); ctx.stroke();

    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '年份 / YEAR' : 'YEAR', val: info.yearStr, weight: 0.65, maxLines: 1 },
      { lbl: lang === 'zh-Hant' ? '旅程 / CHAPTER' : 'CHAPTER', val: info.reasonLabel || '-', weight: 1.15, maxLines: 2 },
      { lbl: lang === 'zh-Hant' ? '持證人 / HOLDER' : 'HOLDER', val: info.authorStr, weight: 1.5, maxLines: 2 }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 82 : 70);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    var stubH = isStory ? 236 : 196;
    var stubTopY = topY + cardH - stubH;
    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 26, stubTopY - 24, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, true);

    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, stubTopY); ctx.lineTo(cardX + cardW - innerPad, stubTopY); ctx.stroke();
    drawFooterStubContent(ctx, cardX, stubTopY + 4, cardW, stubH - 12, innerPad, info, theme, lang, isStory, fontSans, fontDisplay, false);
  }

  /* Variant 3B: Minimal Gallery Stationery Postcard (with QR + tiny 'SCAN', NO Vercel subdomain!) */
  function renderPostcardMinimal(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 72, cardX = padX, cardW = W - padX * 2, innerPad = 64, contentW = cardW - innerPad * 2;
    var topY = isStory ? 212 : 80, cardH = isStory ? 1484 : 1190;
    var radius = 26;

    fillPaperPanel(ctx, cardX, topY, cardW, cardH, radius, theme, null);

    var artH = isStory ? 540 : 396;
    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, radius);
    ctx.clip();

    var skyGrad = ctx.createLinearGradient(cardX, topY, cardX, topY + artH);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(cardX, topY, cardW, artH);

    drawCitySilhouette(ctx, cardX + 24, topY + 60, cardW - 48, artH - 60, info.destCode, theme.silhouette, theme.silhouetteCut, info.yearStr, info.hkHeritageMode);

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.skyCityInk;
    ctx.font = '700 16px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '明信片 · 紙上重逢' : 'POSTCARD · SOME PAPER STILL TRAVELS', cardX + innerPad, topY + 56);

    /* Minimalist fine-line postage stamp box in top-right with single 10 mark */
    var stW = 92, stH = 108, stX = cardX + cardW - innerPad - stW, stY = topY + 34;
    ctx.strokeStyle = theme.skyArc;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(stX, stY, stW, stH);
    ctx.setLineDash([]);
    ctx.strokeStyle = theme.skyArc;
    ctx.lineWidth = 1;
    ctx.strokeRect(stX + 7, stY + 7, stW - 14, stH - 14);
    var stampAnni = theme.isDarkCard ? (assets.anniWhite || assets.anniBlue) : assets.anniBlue;
    if (stampAnni) {
      var ah = 40, aw = Math.round(stampAnni.width * (ah / stampAnni.height));
      ctx.drawImage(stampAnni, stX + Math.round((stW - aw) / 2), stY + 24, aw, ah);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.skyCityInk;
    ctx.font = '700 13px ' + fontSans;
    ctx.fillText(info.yearStr, stX + stW / 2, stY + stH - 16);

    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cardX, topY + artH);
    ctx.lineTo(cardX + cardW, topY + artH);
    ctx.stroke();
    ctx.restore();

    /* Lower Editorial Typography Half */
    var contentX = cardX + innerPad;
    var titleY = topY + artH + (isStory ? 80 : 62);

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.titleInk;
    drawFittedValue(ctx, info.destCity || info.destCode || '', contentX, titleY, contentW, isStory ? 60 : 48, 34, 1, '800', fontDisplay);

    ctx.fillStyle = theme.mutedInk;
    ctx.font = '600 19px ' + fontSans;
    var metaParts = [];
    if (info.hasRoute) metaParts.push((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity));
    else if (info.destCode) metaParts.push(info.destCode);
    metaParts.push(info.yearStr);
    if (info.hasRoute && info.distKm > 0) metaParts.push(formatKm(info.distKm) + ' KM');
    if (info.reasonLabel) metaParts.push(info.reasonLabel);
    drawFittedValue(ctx, metaParts.join(' · '), contentX, titleY + 36, contentW, 19, 14, 1, '600', fontSans);

    var ruleY = titleY + 60;
    ctx.fillStyle = theme.accent;
    ctx.fillRect(contentX, ruleY, 52, 3);

    /* Full story + italic P.S. reflection (zero truncation, balanced vertical fit) */
    var footH = isStory ? 186 : 154;
    var footTop = topY + cardH - footH;
    var availTop = ruleY + 24;
    var availH = (footTop - 22) - availTop;
    var safeStory = info.storyText || (lang === 'zh-Hant' ? '那張登機證還留著。' : 'Some paper still travels.');
    var safePs = info.feelingText ? ((lang === 'zh-Hant' ? '附筆：' : 'P.S. ') + info.feelingText) : '';

    var storySize = isStory ? 38 : 31;
    if (safeStory.length > 260) storySize = isStory ? 25 : 20;
    else if (safeStory.length > 150) storySize = isStory ? 30 : 25;
    else if (safeStory.length > 80) storySize = isStory ? 34 : 28;

    var lineH, lines, psLines, psSize, psLineH, blockH;
    for (var at = 0; at < 28; at++) {
      lineH = Math.round(storySize * 1.50);
      ctx.font = '500 ' + storySize + 'px ' + fontSans;
      lines = wrapAllLines(ctx, safeStory, contentW);
      psSize = Math.max(14, Math.min(isStory ? 24 : 20, Math.round(storySize * 0.72)));
      psLineH = Math.round(psSize * 1.44);
      psLines = [];
      if (safePs) {
        ctx.font = 'italic 500 ' + psSize + 'px ' + fontSans;
        psLines = wrapAllLines(ctx, safePs, contentW);
      }
      blockH = lines.length * lineH + (psLines.length ? (22 + psLines.length * psLineH) : 0);
      if (blockH <= availH - 8 || storySize <= 14) break;
      storySize -= 1.5;
    }

    var textY = availTop + Math.max(0, Math.round((availH - blockH) * (blockH < availH * 0.55 ? 0.42 : 0.25)));
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.bodyInk;
    ctx.font = '500 ' + storySize + 'px ' + fontSans;
    for (var li = 0; li < lines.length; li++) {
      ctx.fillText(lines[li], contentX, textY + storySize);
      textY += lineH;
    }
    if (psLines.length) {
      textY += 20;
      ctx.fillStyle = theme.subInk;
      ctx.font = 'italic 500 ' + psSize + 'px ' + fontSans;
      for (var pi = 0; pi < psLines.length; pi++) {
        ctx.fillText(psLines[pi], contentX, textY + psSize);
        textY += psLineH;
      }
    }

    /* Quiet Minimal Stationery Footer: Logo + full display name on left (NO Vercel subdomain!), QR + tiny 'SCAN' on right */
    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(contentX, footTop);
    ctx.lineTo(cardX + cardW - innerPad, footTop);
    ctx.stroke();

    var qrSize = isStory ? 120 : 98;
    var qrX = cardX + cardW - innerPad - qrSize;
    var qrY = footTop + Math.round((footH - qrSize - 20) / 2);
    drawQrWithScanLabel(ctx, qrX, qrY, qrSize, info.qrUrl, theme, fontSans, false);

    var leftW = qrX - contentX - 32;
    var footMidY = footTop + Math.round(footH / 2);
    var footLogo = theme.isDarkCard ? (assets.logoWhite || assets.logoColoured) : assets.logoColoured;
    if (footLogo) {
      var flh = 34, flw = Math.round(footLogo.width * (flh / footLogo.height));
      ctx.drawImage(footLogo, contentX, footMidY - flh - 2, flw, flh);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.subInk;
    var customDomain = (global.ACHK_PORTAL_CONFIG && global.ACHK_PORTAL_CONFIG.SITE_DISPLAY_DOMAIN) ? String(global.ACHK_PORTAL_CONFIG.SITE_DISPLAY_DOMAIN).trim() : '';
    var footerCredit = (customDomain && customDomain.indexOf('vercel.app') === -1)
      ? (info.authorStr + ' · ' + customDomain)
      : info.authorStr;
    drawFittedValue(ctx, footerCredit, contentX, footMidY + 30, leftW, 19, 13, 2, '600', fontSans);
  }

  /* Variant 4A (Default): Classic Minimalist Hang-Tag Luggage Tag */
  function renderBaggageTagMinimal(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 76, cardX = padX, cardW = W - padX * 2, innerPad = 56, contentW = cardW - innerPad * 2;
    var topY = isStory ? 210 : 80, stubH = isStory ? 248 : 204, stubGap = 16;
    var totalH = isStory ? 1480 : 1188, mainH = totalH - stubH - stubGap, stubY = topY + mainH + stubGap;

    fillPaperPanel(ctx, cardX, topY, cardW, mainH, 28, theme, null);
    fillPaperPanel(ctx, cardX, stubY, cardW, stubH, 24, theme, null);

    var holeY = topY + 48;
    ctx.save();
    ctx.fillStyle = theme.coverBg;
    ctx.beginPath(); ctx.arc(cardX + cardW / 2, holeY, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = theme.isDarkCard ? 'rgba(255, 255, 255, 0.22)' : 'rgba(20, 23, 28, 0.24)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cardX + cardW / 2, holeY, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    var hdrLogo = theme.isDarkCard ? (assets.logoWhite || assets.logoColoured) : assets.logoColoured;
    var hdrAnni = theme.isDarkCard ? (assets.anniWhite || assets.anniBlue) : assets.anniBlue;
    if (hdrLogo) {
      var lh = 42, lw = Math.round(hdrLogo.width * (lh / hdrLogo.height));
      ctx.drawImage(hdrLogo, cardX + innerPad, topY + 30, lw, lh);
    }
    if (hdrAnni) {
      var ah = 42, aw = Math.round(hdrAnni.width * (ah / hdrAnni.height));
      ctx.drawImage(hdrAnni, cardX + cardW - innerPad - aw, topY + 28, aw, ah);
    }

    var skyTopY = topY + (isStory ? 104 : 92);
    var skyH = isStory ? 316 : 240;
    drawScenicRouteBand(ctx, cardX, skyTopY, cardW, skyH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay);

    var metaY = skyTopY + skyH + (isStory ? 30 : 22);
    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '年份' : 'YEAR', val: info.yearStr, weight: 0.65, maxLines: 1 },
      { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: info.reasonLabel || '-', weight: 1.15, maxLines: 2 },
      { lbl: lang === 'zh-Hant' ? '旅客' : 'PASSENGER', val: info.authorStr, weight: 1.5, maxLines: 2 }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 82 : 70);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 26, topY + mainH - 32, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, false);

    ctx.save();
    ctx.strokeStyle = theme.coverInk; ctx.lineWidth = 2; ctx.setLineDash([7, 9]);
    ctx.beginPath(); ctx.moveTo(cardX + 36, topY + mainH + stubGap / 2); ctx.lineTo(cardX + cardW - 36, topY + mainH + stubGap / 2); ctx.stroke();
    ctx.restore();

    drawFooterStubContent(ctx, cardX, stubY, cardW, stubH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay, false);
  }

  function resolveOptions(optsOrTheme) {
    var layout = 'boarding';
    var variant = '';
    var color = 'paper';
    var hkEdition = 'special';
    if (optsOrTheme && typeof optsOrTheme === 'object') {
      if (LAYOUTS.indexOf(optsOrTheme.layout) !== -1) layout = optsOrTheme.layout;
      if (THEMES[optsOrTheme.color]) color = optsOrTheme.color;
      if (optsOrTheme.variant && LAYOUT_VARIANTS[layout] && LAYOUT_VARIANTS[layout].indexOf(optsOrTheme.variant) !== -1) {
        variant = optsOrTheme.variant;
      }
      if (typeof optsOrTheme.hkEdition === 'string' && optsOrTheme.hkEdition) {
        hkEdition = optsOrTheme.hkEdition;
      }
    } else if (typeof optsOrTheme === 'string') {
      if (THEMES[optsOrTheme]) {
        color = optsOrTheme;
        if (optsOrTheme === 'dusk') layout = 'passport';
        else if (optsOrTheme === 'golden') layout = 'postcard';
        else if (optsOrTheme === 'obsidian') layout = 'luggage';
      } else if (LAYOUTS.indexOf(optsOrTheme) !== -1) {
        layout = optsOrTheme;
      }
    }
    if (!variant) variant = DEFAULT_VARIANTS[layout] || 'archival';
    return { layout: layout, variant: variant, color: color, hkEdition: hkEdition };
  }

  function renderCardCanvas(dot, lang, format, themeOrCb, maybeCb) {
    var opts = { layout: 'boarding', color: 'paper' };
    var cb = maybeCb;
    if (typeof themeOrCb === 'function') {
      cb = themeOrCb;
    } else {
      opts = resolveOptions(themeOrCb);
    }

    loadBrandAssets(function (logoColoured, logoWhite, anniBlue, anniWhite) {
      var isStory = format !== '4:5';
      var W = 1080;
      var H = isStory ? 1920 : 1350;
      var theme = THEMES[opts.color] || THEMES.paper;
      var renderTheme = Object.assign({}, theme, { airmailTrim: opts.layout === 'postcard' && opts.variant === 'vintage' });

      var canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext('2d');

      var fontSans = lang === 'zh-Hant'
        ? '"Noto Sans TC", "PingFang HK", "Inter", sans-serif'
        : '"Inter", "Noto Sans TC", sans-serif';
      var useGaretDisplay = (opts.layout === 'boarding' || opts.layout === 'postcard');
      var fontDisplay = lang === 'zh-Hant'
        ? (useGaretDisplay
            ? '"Garet", "Noto Sans TC", "PingFang HK", "Plus Jakarta Sans", sans-serif'
            : '"Noto Sans TC", "PingFang HK", "Plus Jakarta Sans", sans-serif')
        : (useGaretDisplay
            ? '"Garet", "Plus Jakarta Sans", "Inter", sans-serif'
            : '"Plus Jakarta Sans", "Inter", sans-serif');

      drawCoverBackdrop(ctx, W, H, renderTheme, lang, isStory);

      var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
      var destCity = cityObj
        ? (lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
        : String(dot.destination || '').split(',')[0].trim();
      var destCode = (cityObj && cityObj.code) || (dot.destinationCode ? String(dot.destinationCode).toUpperCase() : '');

      /* Origin: NEVER invent Hong Kong if origin is blank */
      var rawOrigin = String(dot.originCode || dot.origin || '').trim();
      var originObj = rawOrigin && global.ACHK_CITIES ? global.ACHK_CITIES.findCity(rawOrigin) : null;
      var hasOrigin = Boolean(rawOrigin);
      var originCity = hasOrigin
        ? (originObj ? (lang === 'zh-Hant' ? originObj.zhCity : originObj.city) : rawOrigin.split(',')[0].trim())
        : '';
      var originCode = hasOrigin
        ? ((originObj && originObj.code) || (dot.originCode ? String(dot.originCode).toUpperCase() : ''))
        : '';
      var hasRoute = hasOrigin && Boolean(destCity || destCode) && (
        (originCode && destCode) ? (originCode !== destCode) : (originCity.toLowerCase() !== destCity.toLowerCase())
      );
      var distKm = (hasRoute && originObj && cityObj && typeof originObj.lat === 'number' && typeof originObj.lon === 'number' && typeof cityObj.lat === 'number' && typeof cityObj.lon === 'number')
        ? haversineKm(originObj.lat, originObj.lon, cityObj.lat, cityObj.lon)
        : 0;
      var yearStr = String(dot.year || '2026');

      var info = {
        hasOrigin: hasOrigin,
        hasRoute: hasRoute,
        isJapan: isJapanDestination(dot),
        isSchengen: isSchengenDestination(dot),
        schengenCode: getSchengenCountryCode(dot),
        isSchengenOrigin: isSchengenOrigin(dot),
        schengenOriginCode: getSchengenOriginCode(dot),
        isMaldives: isMaldivesDestination(dot),
        isAdelaide: isAdelaideDestination(dot),
        isUk: isUkDestination(dot),
        isUs: isUsDestination(dot),
        isAu: isAuDestination(dot),
        isSg: isSgDestination(dot),
        isHongKong: isHongKongDestination(dot),
        hkHeritageMode: (opts.hkEdition === 'normal') ? '' : (getHkHeritageEdition(dot) || (isDokdoDestination(dot) ? 'dokdo' : '')),
        monthStr: dot.month ? String(dot.month).padStart(2, '0') : '',
        originCode: originCode,
        originCity: originCity,
        destCity: destCity,
        destCode: destCode,
        distKm: distKm,
        yearStr: yearStr,
        reasonLabel: global.ACHK_I18N ? global.ACHK_I18N.getReasonLabel(dot.reason, lang) : (dot.reason || ''),
        authorStr: dot.displayName ? String(dot.displayName).trim() : (lang === 'zh-Hant' ? '匿名旅客' : 'Anonymous'),
        storyText: String(dot.whatHappened || '').trim(),
        feelingText: String(dot.howItFeelsNow || '').trim(),
        serialCode: 'ACHK · 10 · ' + yearStr + (destCode ? ' · ' + destCode : ''),
        qrUrl: getStoryQrUrl(dot)
      };

      var assets = {
        logoColoured: logoColoured,
        logoWhite: logoWhite,
        anniBlue: anniBlue,
        anniWhite: anniWhite
      };

      if (opts.layout === 'passport') {
        if (opts.variant === 'sticker') {
          renderPassportPage(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay);
        } else if (opts.variant === 'schengen' && info.isSchengen) {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'schengen');
        } else if (opts.variant === 'schengen_exit' && info.isSchengenOrigin) {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'schengen_exit');
        } else if (opts.variant === 'maldives' && info.isMaldives) {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'maldives');
        } else if (opts.variant === 'adelaide' && info.isAdelaide) {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'adelaide');
        } else if (opts.variant === 'uk' && info.isUk) {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'uk');
        } else if (opts.variant === 'us' && info.isUs) {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'us');
        } else if (opts.variant === 'au' && info.isAu) {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'au');
        } else if (opts.variant === 'sg' && info.isSg) {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'sg');
        } else if (opts.variant === 'hk_uv' && info.isHongKong) {
          renderPassportPageUv(ctx, W, H, info, assets, lang, isStory, fontSans, fontDisplay);
        } else {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay, 'stamp');
        }
      } else if (opts.layout === 'postcard') {
        if (opts.variant === 'minimal') {
          renderPostcardMinimal(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay);
        } else {
          renderAirmailPostcard(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay);
        }
      } else if (opts.layout === 'luggage') {
        if (opts.variant === 'airport') {
          renderBaggageTag(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay);
        } else {
          renderBaggageTagMinimal(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay);
        }
      } else {
        if (opts.variant === 'wallet') {
          renderBoardingPass(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay);
        } else {
          renderBoardingPassArchival(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay);
        }
      }

      if (typeof cb === 'function') cb(canvas);
    });
  }

  function isIosDevice() {
    if (typeof navigator === 'undefined') return false;
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function canvasToPngBlobSync(canvas) {
    if (!canvas || typeof canvas.toDataURL !== 'function') return null;
    try {
      var dataUrl = canvas.toDataURL('image/png');
      var parts = dataUrl.split(',');
      if (!parts[1]) return null;
      var bin = atob(parts[1]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: 'image/png' });
    } catch (e) {
      return null;
    }
  }

  function canvasToPngBlob(canvas, cb) {
    if (canvas && typeof canvas.toBlob === 'function') {
      canvas.toBlob(function (blob) { cb(blob || null); }, 'image/png');
    } else {
      cb(canvasToPngBlobSync(canvas));
    }
  }

  function downloadBlob(blob, filename, fallbackCanvas) {
    if (!blob) {
      if (fallbackCanvas) {
        var link0 = document.createElement('a');
        link0.download = filename;
        link0.href = fallbackCanvas.toDataURL('image/png');
        document.body.appendChild(link0);
        link0.click();
        document.body.removeChild(link0);
      }
      return;
    }

    /* On iOS Safari, <a download> on PNGs is unreliable; native Share sheet lets user tap 'Save Image' to Photos */
    if (isIosDevice() && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
      try {
        var iosFile = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare({ files: [iosFile] })) {
          navigator.share({ files: [iosFile] }).catch(function () {});
          return;
        }
      } catch (e) {}
    }

    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.download = filename;
    link.href = url;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 60000);
  }

  function downloadCanvas(canvas, filename) {
    canvasToPngBlob(canvas, function (blob) {
      downloadBlob(blob, filename, canvas);
    });
  }

  var shareSheetInFlight = false;
  var fileShareRejected = false;

  function shareBlobOrFallback(blob, filename, fallbackCanvas, onFallbackDownload, shareMeta, onDone) {
    var resolvedBlob = blob || canvasToPngBlobSync(fallbackCanvas);
    var doDownloadFallback = function () {
      downloadBlob(resolvedBlob, filename, fallbackCanvas);
      if (onFallbackDownload) onFallbackDownload();
      if (onDone) onDone('downloaded');
    };

    var hasNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
    if (!hasNativeShare) {
      doDownloadFallback();
      return false;
    }

    if (shareSheetInFlight) {
      if (onDone) onDone('cancelled');
      return true;
    }

    /* Always prefer sharing the PNG file when navigator.canShare({ files }) passes
       (including desktop Chrome/Safari when file sharing works), and only switch to
       link/text share if file sharing actually fails in this browser session. */
    var sharePayload = null;
    var usedFileShare = false;
    var preferLinkOnly = Boolean(shareMeta && shareMeta.url && fileShareRejected);
    if (!preferLinkOnly && resolvedBlob && typeof File !== 'undefined' && typeof navigator.canShare === 'function') {
      try {
        var file = new File([resolvedBlob], filename, { type: 'image/png' });
        var fileData = { files: [file] };
        if (navigator.canShare(fileData)) {
          sharePayload = fileData;
          usedFileShare = true;
        }
      } catch (e) {}
    }

    if (!sharePayload && shareMeta && shareMeta.url) {
      var linkData = {
        title: shareMeta.title || 'Some Paper Still Travels',
        text: shareMeta.text || '',
        url: shareMeta.url
      };
      var canLink = true;
      if (typeof navigator.canShare === 'function') {
        try { canLink = navigator.canShare(linkData); } catch (e) { canLink = true; }
      }
      if (canLink) sharePayload = linkData;
    }

    if (!sharePayload) {
      doDownloadFallback();
      return false;
    }

    shareSheetInFlight = true;
    var releaseTimer = setTimeout(function () { shareSheetInFlight = false; }, 4000);
    try {
      navigator.share(sharePayload).then(function () {
        clearTimeout(releaseTimer);
        shareSheetInFlight = false;
        if (onDone) onDone('shared');
      }).catch(function (err) {
        clearTimeout(releaseTimer);
        shareSheetInFlight = false;
        var errName = err && err.name ? err.name : '';
        if (errName === 'AbortError' || errName === 'InvalidStateError') {
          if (onDone) onDone('cancelled');
          return;
        }
        if (errName === 'NotAllowedError') {
          if (onDone) onDone('retry');
          return;
        }
        if (usedFileShare && shareMeta && shareMeta.url) {
          fileShareRejected = true;
          if (onDone) onDone('retry');
          return;
        }
        doDownloadFallback();
      });
      return true;
    } catch (e) {
      clearTimeout(releaseTimer);
      shareSheetInFlight = false;
      doDownloadFallback();
      return false;
    }
  }

  function shareToStoryOrFallback(dot, lang, themeOrFallback, formatOrFallback, maybeFallback, shareMeta, onDone) {
    var opts = { layout: 'boarding', variant: 'wallet', color: 'paper' }, format = '9:16', onFallbackDownload = null;
    if (typeof themeOrFallback === 'function') {
      onFallbackDownload = themeOrFallback;
    } else {
      opts = resolveOptions(themeOrFallback);
      if (typeof formatOrFallback === 'function') {
        onFallbackDownload = formatOrFallback;
      } else {
        format = (formatOrFallback === '4:5') ? '4:5' : '9:16';
        onFallbackDownload = maybeFallback;
      }
    }
    var suffix = format === '4:5' ? '4x5' : '9x16';
    var filename = 'achk-' + opts.layout + '-' + (dot.destinationCode || 'story').toLowerCase() + '-' + (dot.year || '2026') + '-' + suffix + '.png';
    renderCardCanvas(dot, lang, format, opts, function (canvas) {
      var syncBlob = canvasToPngBlobSync(canvas);
      if (syncBlob) {
        shareBlobOrFallback(syncBlob, filename, canvas, onFallbackDownload, shareMeta, onDone);
        return;
      }
      canvasToPngBlob(canvas, function (blob) {
        shareBlobOrFallback(blob, filename, canvas, onFallbackDownload, shareMeta, onDone);
      });
    });
  }

  function formatCardCopyText(dot, lang) {
    var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
    var dest = cityObj ? (lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city) : dot.destination;
    var reason = global.ACHK_I18N ? global.ACHK_I18N.getReasonLabel(dot.reason, lang) : dot.reason;
    var lines = [
      (lang === 'zh-Hant' ? '紙上重逢' : 'Some Paper Still Travels') + ' | Aviation Collective HK',
      dest + ' (' + dot.year + ') · ' + reason,
      dot.whatHappened
    ];
    if (dot.howItFeelsNow) lines.push(dot.howItFeelsNow);
    return lines.join('\n');
  }


  function copyCardImage(canvas, filename, onDone) {
    if (!canvas) {
      if (onDone) onDone('failed');
      return;
    }
    canvasToPngBlob(canvas, function (blob) {
      if (!blob) {
        downloadCanvasAsPng(canvas, filename);
        if (onDone) onDone('downloaded');
        return;
      }
      var canClipboardImage = Boolean(
        global.navigator &&
        global.navigator.clipboard &&
        typeof global.navigator.clipboard.write === 'function' &&
        typeof global.ClipboardItem === 'function'
      );
      if (!canClipboardImage) {
        downloadCanvasAsPng(canvas, filename);
        if (onDone) onDone('downloaded');
        return;
      }
      try {
        var item = new global.ClipboardItem({ 'image/png': blob });
        global.navigator.clipboard.write([item]).then(function () {
          if (onDone) onDone('copied');
        }).catch(function () {
          downloadCanvasAsPng(canvas, filename);
          if (onDone) onDone('downloaded');
        });
      } catch (e) {
        downloadCanvasAsPng(canvas, filename);
        if (onDone) onDone('downloaded');
      }
    });
  }


  /* Exact real stamp & special artwork renderer shared by Passport Book & 15/15 Collector's Passport */
  var _realStampCache = {};
  function getRealPassportStampCanvas(editionId, isZh, fontSans, fontDisplay) {
    var cacheKey = editionId + '|' + (isZh ? 'zh' : 'en');
    if (_realStampCache[cacheKey]) return _realStampCache[cacheKey];

    var cfgMap = {
      schengen:      { variant: 'schengen',      code: 'CDG', city: 'Paris',    schengen: 'F',  origin: '',    originCity: '' },
      schengen_exit: { variant: 'schengen_exit', code: 'HKG', city: 'Hong Kong',schengen: '',   origin: 'AMS', originCity: 'Amsterdam', schengenOrigin: 'NL' },
      maldives:      { variant: 'maldives',      code: 'MLE', city: 'Malé',     isMaldives: true },
      adelaide:      { variant: 'adelaide',      code: 'ADL', city: 'Adelaide', isAdelaide: true },
      uk:            { variant: 'uk',            code: 'LHR', city: 'London',   isUk: true },
      us:            { variant: 'us',            code: 'JFK', city: 'New York', isUs: true },
      au:            { variant: 'au',            code: 'SYD', city: 'Sydney',   isAu: true }
    };
    if (editionId === 'japan') {
      var jOff = document.createElement('canvas');
      jOff.width = 1080;
      jOff.height = 1350;
      var jCtx = jOff.getContext('2d');
      jCtx.fillStyle = '#FFFFFF';
      jCtx.fillRect(0, 0, 1080, 1350);
      var jTheme = Object.assign({}, THEMES.paper, {
        coverBg: '#FFFFFF', passBg: '#FFFFFF', paperBg: '#FFFFFF',
        guilloche: 'rgba(0,0,0,0)', stickerLine: 'rgba(0,0,0,0)',
        divider: 'rgba(0,0,0,0)', titleInk: 'rgba(0,0,0,0)', mutedInk: 'rgba(0,0,0,0)'
      });
      var jInfo = {
        hasOrigin: false, hasRoute: false, isJapan: true,
        destCity: isZh ? '東京' : 'Tokyo', destCode: 'HND',
        yearStr: '17 DEC 2026', reasonLabel: isZh ? '十週年紀念' : '10th Anniversary',
        authorStr: 'ACHK · 10', storyText: '', feelingText: '',
        serialCode: 'ACHK · 10 · 17 DEC 2026', qrUrl: 'https://achk10.vercel.app/'
      };
      var jAssets = { logoColoured: null, logoWhite: null, anniBlue: null, anniWhite: null };
      renderPassportPage(jCtx, 1080, 1350, jInfo, jTheme, jAssets, isZh ? 'zh-Hant' : 'en', false, fontSans, fontDisplay);
      var jCrop = document.createElement('canvas');
      jCrop.width = 868;
      jCrop.height = 568;
      var jcCtx = jCrop.getContext('2d');
      jcCtx.clearRect(0, 0, jCrop.width, jCrop.height);
      jcCtx.drawImage(jOff, 106, 168, 868, 568, 0, 0, 868, 568);
      try {
        var jData = jcCtx.getImageData(0, 0, jCrop.width, jCrop.height);
        var jpx = jData.data;
        for (var ji = 0; ji < jpx.length; ji += 4) {
          if (jpx[ji] >= 250 && jpx[ji + 1] >= 250 && jpx[ji + 2] >= 250) {
            jpx[ji + 3] = 0;
          }
        }
        jcCtx.putImageData(jData, 0, 0);
      } catch (e) {}
      _realStampCache[cacheKey] = jCrop;
      return jCrop;
    }
    var cfg = cfgMap[editionId];
    if (!cfg) return null;

    var off = document.createElement('canvas');
    off.width = 1080;
    off.height = 1350;
    var octx = off.getContext('2d');
    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, 1080, 1350);

    var cleanTheme = Object.assign({}, THEMES.paper, {
      coverBg: '#FFFFFF',
      passBg: '#FFFFFF',
      paperBg: '#FFFFFF',
      guilloche: 'rgba(0,0,0,0)',
      stickerLine: 'rgba(0,0,0,0)',
      divider: 'rgba(0,0,0,0)',
      silhouette: 'rgba(0,0,0,0)',
      silhouetteCut: 'rgba(0,0,0,0)',
      titleInk: 'rgba(0,0,0,0)',
      mutedInk: 'rgba(0,0,0,0)',
      bodyInk: 'rgba(0,0,0,0)',
      isDarkCard: false
    });
    var sampleInfo = {
      hasOrigin: Boolean(cfg.origin),
      hasRoute: Boolean(cfg.origin),
      isJapan: false,
      isSchengen: Boolean(cfg.schengen),
      schengenCode: cfg.schengen || '',
      isSchengenOrigin: Boolean(cfg.schengenOrigin),
      schengenOriginCode: cfg.schengenOrigin || '',
      isMaldives: Boolean(cfg.isMaldives),
      isAdelaide: Boolean(cfg.isAdelaide),
      isUk: Boolean(cfg.isUk),
      isUs: Boolean(cfg.isUs),
      isAu: Boolean(cfg.isAu),
      isSg: false,
      hkHeritageMode: '',
      dayStr: '17',
      monthStr: '12',
      originCode: cfg.origin || '',
      originCity: cfg.originCity || '',
      destCity: cfg.city,
      destCode: cfg.code,
      distKm: 0,
      yearStr: '2026',
      reasonLabel: '',
      authorStr: '',
      storyText: '',
      feelingText: '',
      serialCode: 'ACHK · 10 · 2026',
      qrUrl: ''
    };
    var emptyAssets = { logoColoured: null, logoWhite: null, anniBlue: null, anniWhite: null };
    renderPassportPageStamp(octx, 1080, 1350, sampleInfo, cleanTheme, emptyAssets, isZh ? 'zh-Hant' : 'en', false, fontSans, fontDisplay, cfg.variant);

    /* Crop tightly around the exact stamp position (UK endorsement extends slightly lower) */
    var isUkStamp = editionId === 'uk';
    var cropX = 696;
    var cropY = isUkStamp ? 196 : 186;
    var cropW = 284;
    var cropH = isUkStamp ? 228 : 204;
    var crop = document.createElement('canvas');
    crop.width = cropW;
    crop.height = cropH;
    var cctx = crop.getContext('2d');
    cctx.clearRect(0, 0, cropW, cropH);
    cctx.drawImage(off, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    /* Strip off-white paper & grain pixels to true alpha=0 so zero rectangular box appears behind ink stamps */
    try {
      var idata = cctx.getImageData(0, 0, cropW, cropH);
      var px = idata.data;
      for (var pi = 0; pi < px.length; pi += 4) {
        var pr = px[pi], pg = px[pi + 1], pb = px[pi + 2];
        if (pr >= 232 && pg >= 228 && pb >= 218) {
          px[pi + 3] = 0;
        }
      }
      cctx.putImageData(idata, 0, 0);
    } catch (e) {}

    _realStampCache[cacheKey] = crop;
    return crop;
  }

  function toFluorescentUvStampCanvas(srcCanvas) {
    try {
      var w = srcCanvas.width, h = srcCanvas.height;
      var out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      var octx = out.getContext('2d');
      octx.drawImage(srcCanvas, 0, 0);
      var imgData = octx.getImageData(0, 0, w, h);
      var d = imgData.data;
      for (var i = 0; i < d.length; i += 4) {
        var a = d[i + 3];
        if (a <= 8) continue;
        var r = d[i], g = d[i + 1], b = d[i + 2];
        if (r > g + 28 && r > b + 28) {
          /* Crimson/red date & accent ink -> fluorescent neon coral-magenta */
          d[i] = 255;
          d[i + 1] = 92;
          d[i + 2] = 168;
        } else if ((g > r + 14 && g >= b - 10) || (b > r + 18 && g > r + 18 && g > 70)) {
          /* Teal/green ink (e.g. Maldives) -> luminous UV mint */
          d[i] = 52;
          d[i + 1] = 245;
          d[i + 2] = 197;
        } else {
          /* Dark/navy/blue immigration ink -> electric UV cyan-ice */
          var lum = (r + g + b) / 3;
          if (lum < 85) {
            d[i] = 165;
            d[i + 1] = 243;
            d[i + 2] = 252;
          } else {
            d[i] = 92;
            d[i + 1] = 235;
            d[i + 2] = 255;
          }
        }
        d[i + 3] = Math.min(255, Math.round(a * 1.18));
      }
      octx.putImageData(imgData, 0, 0);
      return out;
    } catch (e) {
      return srcCanvas;
    }
  }

  function drawSpecialEditionMiniStamp(ctx, ed, cx, cy, bw, bh, tilt, isZh, fontSans, fontDisplay, isUv) {
    var id = String((ed && ed.id) || '');
    var ink = (ed && ed.accent) || '#0B6A88';
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt || 0);

    /* 1. The 7 Passport Ink Stamps + Japan sticker: render the EXACT real passport stamp artwork */
    if (id === 'japan' || id === 'schengen' || id === 'schengen_exit' || id === 'maldives' || id === 'adelaide' || id === 'uk' || id === 'us' || id === 'au') {
      var realCanvas = getRealPassportStampCanvas(id, isZh, fontSans, fontDisplay);
      if (realCanvas) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        var scale = Math.min((bw * 1.06) / realCanvas.width, (bh * 1.16) / realCanvas.height);
        var dw = realCanvas.width * scale;
        var dh = realCanvas.height * scale;
        if (isUv && id !== 'japan') {
          var uvStamp = toFluorescentUvStampCanvas(realCanvas);
          ctx.shadowColor = 'rgba(56, 224, 255, 0.88)';
          ctx.shadowBlur = 14;
          ctx.drawImage(uvStamp, -dw / 2, -dh / 2, dw, dh);
          ctx.shadowColor = 'rgba(232, 121, 249, 0.48)';
          ctx.shadowBlur = 4;
          ctx.drawImage(uvStamp, -dw / 2, -dh / 2, dw, dh);
        } else {
          if (isUv) {
            ctx.shadowColor = 'rgba(2, 6, 23, 0.50)';
            ctx.shadowBlur = 14;
            ctx.shadowOffsetY = 4;
          }
          ctx.drawImage(realCanvas, -dw / 2, -dh / 2, dw, dh);
        }
        ctx.restore();
        ctx.restore();
        return;
      }
    }

    /* 2. Japan: Exact serrated Mt Fuji 上陸許可 sticker */
    if (id === 'japan') {
      var sw = bw * 0.94, sh = bh * 0.94;
      var sx = -sw / 2, sy = -sh / 2;
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 36, 0.14)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      drawSerratedStickerPath(ctx, sx, sy, sw, sh, 8);
      ctx.fillStyle = '#F7F5EE';
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawSerratedStickerPath(ctx, sx, sy, sw, sh, 8);
      ctx.clip();
      ctx.strokeStyle = 'rgba(29, 108, 143, 0.16)';
      ctx.lineWidth = 0.8;
      for (var wy = sy + 8; wy < sy + sh - 6; wy += 7) {
        ctx.beginPath();
        for (var wx = sx + 6; wx <= sx + sw - 6; wx += 14) {
          var wave = Math.sin((wx - sx) * 0.14 + wy * 0.18) * 1.8;
          if (wx === sx + 6) ctx.moveTo(wx, wy + wave);
          else ctx.lineTo(wx, wy + wave);
        }
        ctx.stroke();
      }
      var bx = sx + 10, by = sy + 9, bbw = sw - 20, bbh = sh - 18;
      ctx.strokeStyle = '#132638';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx, by, bbw, bbh);
      drawJapanMountFuji(ctx, bx + bbw * 0.24, by + bbh * 0.28, bbw * 0.52, bbh * 0.62, '#1D6C8F');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#132638';
      ctx.font = '800 17px ' + fontDisplay;
      ctx.fillText('上 陸 許 可', 0, by + 18);
      ctx.fillStyle = '#3B5870';
      ctx.font = '700 8.5px ' + fontSans;
      ctx.fillText('LANDING PERMISSION · JAPAN', 0, by + bbh - 11);
      ctx.restore();
      ctx.restore();
      return;
    }

    /* 3. The 7 Special Skyline & Heritage Artworks: Exact real drawCitySilhouette() inside a perforated postage stamp */
    var artCfgMap = {
      hk_kaitak:     { code: 'HKG', year: '1998', mode: 'kaitak',     skyTop: '#F9ECE9', skyBot: '#F2DDD8', sil: 'rgba(148, 44, 38, 0.62)',  labelEn: 'GOODBYE KAI TAK · 1998', labelZh: '再見啟德 · 1998' },
      hk_goodbye:    { code: 'HKG', year: '2016', mode: 'goodbye',    skyTop: '#E7F3F7', skyBot: '#D6EAF0', sil: 'rgba(11, 106, 136, 0.64)', labelEn: 'FAREWELL QUEEN · 2016', labelZh: '告別空中女皇 · 2016' },
      hk_movebeyond: { code: 'HKG', year: '2026', mode: 'movebeyond', skyTop: '#E6F2F0', skyBot: '#D5E9E5', sil: 'rgba(0, 101, 100, 0.64)',  labelEn: 'MOVE BEYOND · 1946+', labelZh: '志在飛躍 · 1946+' },
      dokdo:         { code: 'DOKDO', year: '2026', mode: 'dokdo',    skyTop: '#E8F0F8', skyBot: '#D7E5F2', sil: 'rgba(27, 77, 122, 0.68)',  labelEn: 'DOKDO · EAST SEA',  labelZh: '獨島 · 東海' },
      toulouse:      { code: 'TLS', year: '2026', mode: '',           skyTop: '#EAF0FA', skyBot: '#DAE5F6', sil: 'rgba(29, 78, 216, 0.58)',  labelEn: 'TOULOUSE · TLS',    labelZh: '圖盧茲 · TLS' },
      seattle:       { code: 'SEA', year: '2026', mode: '',           skyTop: '#E9F0F6', skyBot: '#D9E5F0', sil: 'rgba(15, 76, 129, 0.62)',  labelEn: 'SEATTLE · SEA',     labelZh: '西雅圖 · SEA' },
      sintmaarten:   { code: 'SXM', year: '2026', mode: '',           skyTop: '#E6F4F7', skyBot: '#D2EAF0', sil: 'rgba(14, 116, 144, 0.64)', labelEn: 'MAHO BEACH · SXM',  labelZh: '馬霍海灘 · SXM' }
    };
    var ac = artCfgMap[id] || artCfgMap.sintmaarten;
    var pw = bw * 0.96, ph = bh * 0.96;
    var px = -pw / 2, py = -ph / 2;

    /* Serrated archival souvenir postage stamp */
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 36, 0.14)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    drawSerratedStickerPath(ctx, px, py, pw, ph, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    var pad = 9;
    var ax = px + pad, ay = py + pad, aw = pw - pad * 2, ah = ph - pad * 2 - (id === 'dokdo' ? 25 : 19);
    ctx.save();
    drawRoundedRectPath(ctx, ax, ay, aw, ah, 4);
    ctx.clip();
    var sg = ctx.createLinearGradient(ax, ay, ax, ay + ah);
    sg.addColorStop(0, ac.skyTop);
    sg.addColorStop(1, ac.skyBot);
    ctx.fillStyle = sg;
    ctx.fillRect(ax, ay, aw, ah);
    drawCitySilhouette(ctx, ax, ay + 4, aw, ah - 4, ac.code, ac.sil, ac.skyBot, ac.year, ac.mode);
    ctx.restore();

    ctx.strokeStyle = 'rgba(25, 31, 40, 0.14)';
    ctx.lineWidth = 1;
    drawRoundedRectPath(ctx, ax, ay, aw, ah, 4);
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (id === 'dokdo') {
      ctx.font = '800 9.5px ' + fontSans;
      ctx.fillText(isZh ? ac.labelZh : ac.labelEn, 0, py + ph - 20);
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.font = '600 8px "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", ' + fontSans;
      ctx.fillText('독도는 우리땅', 0, py + ph - 9);
      ctx.restore();
    } else {
      ctx.font = '800 10.5px ' + fontSans;
      ctx.fillText(isZh ? ac.labelZh : ac.labelEn, 0, py + ph - 14);
    }

    ctx.restore();
  }

  function renderSpecialMiniStamp(ed, lang) {
    try {
      var c = document.createElement('canvas');
      c.width = 300;
      c.height = 186;
      var ctx = c.getContext('2d');
      var isZh = lang === 'zh-Hant';
      var fontSans = isZh ? '"Noto Sans TC", "PingFang HK", "Inter", sans-serif' : '"Inter", -apple-system, sans-serif';
      var fontDisplay = isZh ? '"Noto Sans TC", "Garet", sans-serif' : '"Garet", "Inter", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, c.width, c.height);
      drawSpecialEditionMiniStamp(ctx, ed, 150, 93, 258, 154, -0.025, isZh, fontSans, fontDisplay);
      return c.toDataURL('image/png');
    } catch (e) {
      return '';
    }
  }


  /* ==========================================================================
     15+1 Secret Edition: Hong Kong Ultraviolet Visa Page Backdrop (Zero Bauhinia)
     ========================================================================== */
  function drawHkUvVisaBackdrop(ctx, x, y, w, h, fontSans) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    if (cachedHkUvBackdrop && (cachedHkUvBackdrop.naturalWidth || cachedHkUvBackdrop.width)) {
      var imgW = cachedHkUvBackdrop.naturalWidth || cachedHkUvBackdrop.width;
      var imgH = cachedHkUvBackdrop.naturalHeight || cachedHkUvBackdrop.height;
      var scale = Math.max(w / imgW, h / imgH);
      var dw = imgW * scale;
      var dh = imgH * scale;
      var dx = x + (w - dw) * 0.5;
      var dy = y + (h - dh) * 0.54;
      ctx.drawImage(cachedHkUvBackdrop, dx, dy, dw, dh);
      /* Subtle cobalt edge depth for passport-page framing */
      var vig = ctx.createRadialGradient(x + w * 0.5, y + h * 0.48, Math.min(w, h) * 0.28, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(8, 18, 56, 0.00)');
      vig.addColorStop(1, 'rgba(4, 9, 32, 0.22)');
      ctx.fillStyle = vig;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
      return;
    }

    /* 1. Deep ultraviolet midnight-indigo sky (fallback if image still loading) */
    var sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#070B24');
    sky.addColorStop(0.42, '#0E1A4B');
    sky.addColorStop(0.72, '#14266A');
    sky.addColorStop(0.82, '#0C163F');
    sky.addColorStop(1, '#060A1E');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    /* Soft blacklight ambient glows */
    var glow1 = ctx.createRadialGradient(x + w * 0.28, y + h * 0.66, 10, x + w * 0.28, y + h * 0.66, w * 0.55);
    glow1.addColorStop(0, 'rgba(56, 189, 248, 0.20)');
    glow1.addColorStop(0.6, 'rgba(129, 140, 248, 0.08)');
    glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(x, y, w, h);

    var glow2 = ctx.createRadialGradient(x + w * 0.78, y + h * 0.34, 10, x + w * 0.78, y + h * 0.34, w * 0.48);
    glow2.addColorStop(0, 'rgba(192, 132, 252, 0.22)');
    glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(x, y, w, h);

    /* 2. Deterministic UV starfield & fluorescent security fibres */
    var seed = 10162026;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    var starCount = Math.min(180, Math.max(55, Math.round((w * h) / 7000)));
    for (var s = 0; s < starCount; s++) {
      var sx = x + rand() * w;
      var sy = y + rand() * (h * 0.72);
      var sr = 0.7 + rand() * 1.9;
      var colPick = rand();
      ctx.fillStyle = colPick < 0.55
        ? ('rgba(186, 230, 253, ' + (0.28 + rand() * 0.6).toFixed(2) + ')')
        : (colPick < 0.82
          ? ('rgba(216, 180, 254, ' + (0.28 + rand() * 0.55).toFixed(2) + ')')
          : ('rgba(254, 240, 138, ' + (0.35 + rand() * 0.55).toFixed(2) + ')'));
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      if (sr > 2.2) {
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(sx - sr * 3, sy); ctx.lineTo(sx + sr * 3, sy);
        ctx.moveTo(sx, sy - sr * 3); ctx.lineTo(sx, sy + sr * 3);
        ctx.stroke();
      }
    }
    /* Fine fluorescent UV security fibres */
    for (var f = 0; f < 26; f++) {
      var fx = x + rand() * w;
      var fy = y + rand() * (h * 0.78);
      var fa = rand() * Math.PI * 2;
      var fl = 6 + rand() * 10;
      ctx.strokeStyle = f % 2 === 0 ? 'rgba(244, 114, 182, 0.34)' : 'rgba(56, 189, 248, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl);
      ctx.stroke();
    }

    /* 3. Sweeping iridescent UV rainbow laser lines across the upper sky */
    var rbColors = [
      'rgba(255, 77, 109, 0.72)',
      'rgba(255, 169, 48, 0.72)',
      'rgba(250, 232, 80, 0.72)',
      'rgba(52, 211, 153, 0.72)',
      'rgba(56, 189, 248, 0.76)',
      'rgba(168, 85, 247, 0.72)'
    ];
    for (var ri = 0; ri < rbColors.length; ri++) {
      var off = ri * Math.max(2.6, h * 0.0036);
      ctx.strokeStyle = rbColors[ri];
      ctx.lineWidth = Math.max(1.4, h * 0.002);
      ctx.beginPath();
      ctx.moveTo(x - w * 0.04, y + h * 0.14 + off);
      ctx.bezierCurveTo(
        x + w * 0.32, y + h * 0.04 + off,
        x + w * 0.62, y + h * 0.28 + off,
        x + w * 1.04, y + h * 0.21 + off
      );
      ctx.stroke();
    }

    /* 4. Translucent magenta UV security ribbon with repeating ACHK10 micro-text */
    ctx.save();
    var ribH = Math.max(18, h * 0.048);
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h * 0.13);
    ctx.quadraticCurveTo(x + w * 0.48, y + h * 0.25, x + w + 10, y + h * 0.11);
    ctx.lineTo(x + w + 10, y + h * 0.11 + ribH);
    ctx.quadraticCurveTo(x + w * 0.48, y + h * 0.25 + ribH, x - 10, y + h * 0.13 + ribH);
    ctx.closePath();
    var ribGrad = ctx.createLinearGradient(x, y + h * 0.10, x + w, y + h * 0.24);
    ribGrad.addColorStop(0, 'rgba(219, 39, 119, 0.28)');
    ribGrad.addColorStop(0.5, 'rgba(236, 72, 153, 0.34)');
    ribGrad.addColorStop(1, 'rgba(219, 39, 119, 0.26)');
    ctx.fillStyle = ribGrad;
    ctx.fill();

    /* Micro-lettering along the ribbon */
    var ribTxt = 'ACHK10 · AVIATION COLLECTIVE HK · 2016–2026 · ACHK10 · ';
    ctx.fillStyle = 'rgba(253, 164, 175, 0.28)';
    ctx.font = '800 ' + Math.max(9, Math.round(ribH * 0.56)) + 'px ' + (fontSans || 'sans-serif');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.translate(x + w * 0.5, y + h * 0.18 + ribH * 0.48);
    ctx.rotate(-0.025);
    ctx.fillText(ribTxt + ribTxt, 0, 0);
    ctx.restore();
    ctx.restore();

    /* 5. Delicate glowing UV butterflies on the right side (echoing visa page 27) */
    function drawUvButterfly(bx, by, sc, rot) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(rot);
      ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.34)';
      ctx.strokeStyle = 'rgba(196, 181, 253, 0.72)';
      ctx.lineWidth = 1.1;
      /* Left wings */
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-16, -18, -28, -4, -14, 6);
      ctx.bezierCurveTo(-22, 12, -12, 20, 0, 8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      /* Right wings */
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(16, -18, 28, -4, 14, 6);
      ctx.bezierCurveTo(22, 12, 12, 20, 0, 8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    var bScale = Math.max(0.55, w / 920);
    drawUvButterfly(x + w * 0.87, y + h * 0.46, bScale * 0.95, -0.22);
    drawUvButterfly(x + w * 0.83, y + h * 0.54, bScale * 0.76, 0.14);

    /* 6. Illuminated Victoria Harbour night skyline + neon reflections */
    var waterY = y + h * 0.80;
    var skyBaseY = waterY;
    var scaleX = w / 1000;
    var scaleH = (h * 0.34) / 260;

    /* Iconic HK towers [left, width, height, glowType] */
    var towers = [
      [18, 56, 236, 'ifc'],
      [82, 34, 118, 'gold'],
      [122, 46, 152, 'cyan'],
      [174, 42, 134, 'gold'],
      [224, 52, 188, 'cp'],
      [284, 38, 128, 'gold'],
      [328, 48, 166, 'boc'],
      [384, 42, 114, 'cyan'],
      [434, 48, 138, 'gold'],
      [490, 52, 108, 'emerald'],
      [550, 44, 126, 'gold'],
      [602, 54, 148, 'cyan'],
      [664, 46, 118, 'gold'],
      [718, 52, 136, 'emerald'],
      [778, 44, 112, 'gold'],
      [830, 48, 124, 'cyan'],
      [886, 46, 98, 'gold'],
      [938, 44, 82, 'cyan']
    ];

    for (var ti = 0; ti < towers.length; ti++) {
      var tw = towers[ti];
      var tx = x + tw[0] * scaleX;
      var tWidth = tw[1] * scaleX;
      var tHeight = tw[2] * scaleH;
      var ty = skyBaseY - tHeight;
      var kind = tw[3];

      /* Tower body */
      var tGrad = ctx.createLinearGradient(tx, ty, tx, skyBaseY);
      if (kind === 'ifc') {
        tGrad.addColorStop(0, 'rgba(186, 230, 253, 0.38)');
        tGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.24)');
        tGrad.addColorStop(1, 'rgba(250, 204, 21, 0.26)');
      } else if (kind === 'cp') {
        tGrad.addColorStop(0, 'rgba(244, 63, 94, 0.42)');
        tGrad.addColorStop(0.4, 'rgba(168, 85, 247, 0.26)');
        tGrad.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
      } else if (kind === 'boc') {
        tGrad.addColorStop(0, 'rgba(103, 232, 249, 0.36)');
        tGrad.addColorStop(1, 'rgba(30, 58, 138, 0.34)');
      } else if (kind === 'emerald') {
        tGrad.addColorStop(0, 'rgba(52, 211, 153, 0.38)');
        tGrad.addColorStop(1, 'rgba(16, 185, 129, 0.18)');
      } else if (kind === 'cyan') {
        tGrad.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
        tGrad.addColorStop(1, 'rgba(99, 102, 241, 0.20)');
      } else {
        tGrad.addColorStop(0, 'rgba(253, 224, 71, 0.30)');
        tGrad.addColorStop(1, 'rgba(245, 158, 11, 0.16)');
      }
      ctx.fillStyle = tGrad;
      ctx.fillRect(tx, ty, tWidth, tHeight);

      /* Crown / Spire details */
      if (kind === 'ifc') {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.48)';
        ctx.fillRect(tx + tWidth * 0.12, ty - tHeight * 0.06, tWidth * 0.76, tHeight * 0.06);
      } else if (kind === 'cp') {
        ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
        ctx.beginPath();
        ctx.moveTo(tx + tWidth * 0.5, ty - tHeight * 0.16);
        ctx.lineTo(tx + tWidth * 0.85, ty);
        ctx.lineTo(tx + tWidth * 0.15, ty);
        ctx.closePath();
        ctx.fill();
      } else if (kind === 'boc') {
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.65)';
        ctx.lineWidth = Math.max(1, scaleX * 1.4);
        ctx.beginPath();
        ctx.moveTo(tx, ty + tHeight * 0.25); ctx.lineTo(tx + tWidth, ty + tHeight * 0.55);
        ctx.moveTo(tx + tWidth, ty + tHeight * 0.25); ctx.lineTo(tx, ty + tHeight * 0.55);
        ctx.moveTo(tx, ty + tHeight * 0.55); ctx.lineTo(tx + tWidth, ty + tHeight * 0.85);
        ctx.moveTo(tx + tWidth, ty + tHeight * 0.55); ctx.lineTo(tx, ty + tHeight * 0.85);
        ctx.stroke();
      }

      /* Illuminated neon window strips */
      var rowStep = Math.max(5, tHeight / 16);
      for (var wy = ty + rowStep; wy < skyBaseY - 4; wy += rowStep) {
        ctx.fillStyle = (Math.floor(wy) % 3 === 0)
          ? 'rgba(254, 240, 138, 0.48)'
          : (kind === 'emerald' ? 'rgba(110, 231, 183, 0.42)' : 'rgba(186, 230, 253, 0.36)');
        ctx.fillRect(tx + tWidth * 0.14, wy, tWidth * 0.72, Math.max(1.5, rowStep * 0.28));
      }
    }

    /* Harbour promenade glow line */
    var promGrad = ctx.createLinearGradient(x, waterY, x + w, waterY);
    promGrad.addColorStop(0, 'rgba(250, 204, 21, 0.72)');
    promGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.72)');
    promGrad.addColorStop(0.65, 'rgba(244, 63, 94, 0.66)');
    promGrad.addColorStop(1, 'rgba(250, 204, 21, 0.62)');
    ctx.fillStyle = promGrad;
    ctx.fillRect(x, waterY - 2, w, 3.5);

    /* Shimmering neon water reflections */
    var refCols = [
      [0.06, 0.05, 'rgba(186, 230, 253, 0.45)'],
      [0.24, 0.05, 'rgba(244, 63, 94, 0.50)'],
      [0.44, 0.06, 'rgba(250, 204, 21, 0.48)'],
      [0.62, 0.05, 'rgba(103, 232, 249, 0.48)'],
      [0.76, 0.05, 'rgba(52, 211, 153, 0.42)']
    ];
    for (var rc = 0; rc < refCols.length; rc++) {
      var rrx = x + refCols[rc][0] * w;
      var rrw = refCols[rc][1] * w;
      ctx.fillStyle = refCols[rc][2];
      for (var ry = waterY + 8; ry < y + h - 8; ry += Math.max(7, h * 0.012)) {
        var decay = 1 - (ry - waterY) / (y + h - waterY);
        var rw = rrw * (0.45 + 0.55 * decay);
        ctx.fillRect(rrx - rw * 0.15 + Math.sin(ry * 0.2) * 5, ry, rw, 2.4);
      }
    }

    ctx.restore();
  }

  /* Variant 2-UV: Hong Kong Ultraviolet Visa Page (HK EXCLUSIVE 15+1) */
  function renderPassportPageUv(ctx, W, H, info, assets, lang, isStory, fontSans, fontDisplay) {
    /* Deep blacklight outer cover backdrop */
    var bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#040614');
    bgGrad.addColorStop(0.5, '#09102C');
    bgGrad.addColorStop(1, '#050818');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = 'rgba(165, 180, 252, 0.48)';
    ctx.textAlign = 'center';
    ctx.font = '700 18px ' + fontSans;
    ctx.fillText('AVIATION COLLECTIVE HK', W / 2, isStory ? 148 : 50);
    ctx.fillText(lang === 'zh-Hant' ? '十週年紀念' : '10TH ANNIVERSARY', W / 2, isStory ? H - 106 : H - 34);
    ctx.restore();

    var padX = 72, cardX = padX, cardW = W - padX * 2, innerPad = 56, contentW = cardW - innerPad * 2;
    var topY = isStory ? 212 : 78, cardH = isStory ? 1480 : 1192;

    ctx.save();
    ctx.shadowColor = 'rgba(56, 189, 248, 0.24)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 10;
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, 24);
    ctx.fillStyle = '#080E2B';
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, 24);
    ctx.clip();
    drawHkUvVisaBackdrop(ctx, cardX, topY, cardW, cardH, fontSans);

    /* Light targeted legibility washes so stars, rainbow wave, ribbon & harbour skyline stay vivid */
    var topWash = ctx.createLinearGradient(cardX, topY, cardX, topY + 420);
    topWash.addColorStop(0, 'rgba(6, 13, 44, 0.44)');
    topWash.addColorStop(0.7, 'rgba(6, 13, 44, 0.26)');
    topWash.addColorStop(1, 'rgba(6, 13, 44, 0.04)');
    ctx.fillStyle = topWash;
    ctx.fillRect(cardX, topY, cardW, 420);

    var midWash = ctx.createLinearGradient(cardX, topY + 340, cardX, topY + cardH - 210);
    midWash.addColorStop(0, 'rgba(5, 11, 36, 0.04)');
    midWash.addColorStop(0.28, 'rgba(5, 11, 36, 0.34)');
    midWash.addColorStop(0.74, 'rgba(5, 11, 36, 0.30)');
    midWash.addColorStop(1, 'rgba(5, 11, 36, 0.06)');
    ctx.fillStyle = midWash;
    ctx.fillRect(cardX, topY + 340, cardW, cardH - 550);

    var botWash = ctx.createLinearGradient(cardX, topY + cardH - 240, cardX, topY + cardH);
    botWash.addColorStop(0, 'rgba(4, 9, 28, 0.12)');
    botWash.addColorStop(0.35, 'rgba(4, 9, 28, 0.50)');
    botWash.addColorStop(1, 'rgba(4, 9, 28, 0.60)');
    ctx.fillStyle = botWash;
    ctx.fillRect(cardX, topY + cardH - 240, cardW, 240);

    /* Fluorescent UV security frame */
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.42)';
    ctx.lineWidth = 1.6;
    drawRoundedRectPath(ctx, cardX + 18, topY + 18, cardW - 36, cardH - 36, 14);
    ctx.stroke();
    ctx.restore();

    var uvTheme = Object.assign({}, THEMES.obsidian, {
      accent: '#67E8F9',
      titleInk: '#F8FAFC',
      subInk: '#BAE6FD',
      bodyInk: '#F1F5F9',
      mutedInk: 'rgba(196, 181, 253, 0.82)',
      divider: 'rgba(129, 140, 248, 0.30)',
      pillBg: 'rgba(56, 189, 248, 0.16)',
      pillBorder: 'rgba(103, 232, 249, 0.45)',
      pillInk: '#E0F2FE',
      isDarkCard: true
    });

    var curY = topY + 52;
    drawBrandHeaderLockup(ctx, cardX + innerPad, curY, assets.logoWhite || assets.logoColoured, assets.anniWhite || assets.anniBlue, uvTheme.divider, uvTheme.accent, fontDisplay);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#E879F9';
    ctx.font = '700 17px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '簽證頁 · 10' : 'VISA PAGE · 10', cardX + cardW - innerPad, curY + 34);

    var heroTop = curY + (isStory ? 84 : 68);
    var heroH = isStory ? 246 : 196;

    /* Glowing fluorescent UV HKG Seal in top-right */
    ctx.save();
    var ux = cardX + cardW - innerPad - 96;
    var uy = heroTop + (isStory ? 98 : 80);
    ctx.translate(ux, uy);
    ctx.rotate(-0.10);
    ctx.shadowColor = 'rgba(103, 232, 249, 0.55)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.ellipse(0, 0, 96, 56, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.86)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 86, 46, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E879F9';
    ctx.font = '800 12px ' + fontSans;
    ctx.fillText('IMMIGRATION', 0, -20);
    ctx.fillStyle = '#FDE047';
    ctx.font = '800 28px ' + fontDisplay;
    ctx.fillText('HKG · ' + info.yearStr, 0, 12);
    ctx.fillStyle = '#67E8F9';
    ctx.font = '700 11px ' + fontSans;
    ctx.fillText('AVIATION COLLECTIVE HK', 0, 32);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(2, 6, 23, 0.85)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.textAlign = 'left';
    ctx.fillStyle = uvTheme.accent;
    ctx.font = '700 16px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '目的地 / 入境' : 'DESTINATION / ENTRY', cardX + innerPad, heroTop + 42);
    ctx.fillStyle = uvTheme.titleInk;
    drawFittedValue(ctx, info.destCity || info.destCode || 'Hong Kong', cardX + innerPad, heroTop + (isStory ? 116 : 98), contentW - 216, isStory ? 66 : 54, 34, 1, '800', fontDisplay);
    ctx.fillStyle = uvTheme.subInk;
    ctx.font = '600 22px ' + fontSans;
    var uvRouteSub = info.hasRoute
      ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity) + (info.distKm > 0 ? ' · ' + formatKm(info.distKm) + ' KM' : ''))
      : (info.destCode || 'HKG');
    if (uvRouteSub) ctx.fillText(uvRouteSub, cardX + innerPad, heroTop + (isStory ? 156 : 134));

    var metaY = heroTop + heroH + 10;
    ctx.strokeStyle = uvTheme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, metaY - 16); ctx.lineTo(cardX + cardW - innerPad, metaY - 16); ctx.stroke();

    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '年份 / YEAR' : 'YEAR', val: info.yearStr, weight: 0.65, maxLines: 1 },
      { lbl: lang === 'zh-Hant' ? '旅程 / CHAPTER' : 'CHAPTER', val: info.reasonLabel || '-', weight: 1.15, maxLines: 2 },
      { lbl: lang === 'zh-Hant' ? '持證人 / HOLDER' : 'HOLDER', val: info.authorStr, weight: 1.5, maxLines: 2 }
    ], uvTheme, fontSans);

    var bodyDivY = metaY + (isStory ? 82 : 70);
    ctx.strokeStyle = uvTheme.divider; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    var stubH = isStory ? 236 : 196;
    var stubTopY = topY + cardH - stubH;
    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 26, stubTopY - 24, contentW, info.storyText, info.feelingText, uvTheme, lang, isStory, fontSans, true);
    ctx.restore();

    ctx.strokeStyle = uvTheme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, stubTopY); ctx.lineTo(cardX + cardW - innerPad, stubTopY); ctx.stroke();
    drawFooterStubContent(ctx, cardX, stubTopY + 4, cardW, stubH - 12, innerPad, info, uvTheme, lang, isStory, fontSans, fontDisplay, false);
  }

  function renderHkUvMiniPreview(lang) {
    try {
      var c = document.createElement('canvas');
      c.width = 340;
      c.height = 186;
      var ctx = c.getContext('2d');
      var isZh = lang === 'zh-Hant';
      var fontSans = isZh ? '"Noto Sans TC", "PingFang HK", "Inter", sans-serif' : '"Inter", -apple-system, sans-serif';
      drawRoundedRectPath(ctx, 0, 0, c.width, c.height, 14);
      ctx.clip();
      drawHkUvVisaBackdrop(ctx, 0, 0, c.width, c.height, fontSans);
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
      ctx.lineWidth = 1.5;
      drawRoundedRectPath(ctx, 8, 8, c.width - 16, c.height - 16, 9);
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.textAlign = 'left';
      ctx.font = '800 12px ' + fontSans;
      ctx.fillText(isZh ? '香港 · 紫外光燈' : 'HONG KONG · UV LIGHT', 18, 28);
      ctx.fillStyle = '#FDE047';
      ctx.textAlign = 'right';
      ctx.font = '800 11px ' + fontSans;
      ctx.fillText('15 + 1', c.width - 18, 28);
      return c.toDataURL('image/png');
    } catch (e) {
      return '';
    }
  }

  /* 15/15 Collector's Keepsake Passport Page (4:5 1080x1350 or 9:16 1080x1920, Paper or UV Blacklight) */
  function renderCollectorPassportCanvas(holderName, lang, editions, formatOrCallback, themeOrCallback, maybeCallback) {
    var format = '9:16';
    var themeMode = 'paper';
    var callback = maybeCallback;
    if (typeof formatOrCallback === 'function') {
      callback = formatOrCallback;
    } else {
      if (formatOrCallback === '9:16' || formatOrCallback === '4:5') format = formatOrCallback;
      if (typeof themeOrCallback === 'function') {
        callback = themeOrCallback;
      } else if (themeOrCallback === 'uv' || themeOrCallback === 'paper') {
        themeMode = themeOrCallback;
      }
    }
    var isStory = format === '9:16';
    var isUv = themeMode === 'uv';
    loadBrandAssets(function (logoColoured, logoWhite, anniBlue, anniWhite) {
      var W = 1080, H = isStory ? 1920 : 1350;
      var canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext('2d');
      var isZh = lang === 'zh-Hant';
      var fontSans = isZh ? '"Noto Sans TC", "PingFang HK", "Inter", sans-serif' : '"Inter", -apple-system, sans-serif';
      var fontDisplay = isZh ? '"Noto Sans TC", "Garet", sans-serif' : '"Garet", "Inter", sans-serif';
      var theme = isUv ? Object.assign({}, THEMES.obsidian, {
        accent: '#67E8F9',
        titleInk: '#F8FAFC',
        mutedInk: 'rgba(196, 181, 253, 0.84)',
        divider: 'rgba(129, 140, 248, 0.30)'
      }) : THEMES.paper;

      if (isUv) {
        var bgG = ctx.createLinearGradient(0, 0, W, H);
        bgG.addColorStop(0, '#040614');
        bgG.addColorStop(0.5, '#09102C');
        bgG.addColorStop(1, '#050818');
        ctx.fillStyle = bgG;
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.fillStyle = 'rgba(165, 180, 252, 0.50)';
        ctx.textAlign = 'center';
        ctx.font = '700 18px ' + fontSans;
        ctx.fillText('AVIATION COLLECTIVE HK', W / 2, isStory ? 130 : 48);
        ctx.fillText(isZh ? '十週年紀念' : '10TH ANNIVERSARY', W / 2, isStory ? H - 102 : H - 34);
        ctx.restore();
      } else {
        drawCoverBackdrop(ctx, W, H, theme, lang, isStory);
      }

      var padX = 52, padY = isStory ? 186 : 82, cardX = padX, cardY = padY, cardW = W - padX * 2, cardH = H - padY * 2;
      if (isUv) {
        ctx.save();
        ctx.shadowColor = 'rgba(56, 189, 248, 0.24)';
        ctx.shadowBlur = 34;
        ctx.shadowOffsetY = 10;
        drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 22);
        ctx.fillStyle = '#080E2B';
        ctx.fill();
        ctx.restore();
      } else {
        fillPaperPanel(ctx, cardX, cardY, cardW, cardH, 22, theme, null);
      }

      ctx.save();
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 22);
      ctx.clip();

      if (isUv) {
        drawHkUvVisaBackdrop(ctx, cardX, cardY, cardW, cardH, fontSans);
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.42)';
        ctx.lineWidth = 1.5;
        drawRoundedRectPath(ctx, cardX + 18, cardY + 18, cardW - 36, cardH - 36, 14);
        ctx.stroke();
      } else {
        var pageGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
        pageGrad.addColorStop(0, 'rgba(250, 248, 242, 0.55)');
        pageGrad.addColorStop(1, 'rgba(241, 236, 224, 0.45)');
        ctx.fillStyle = pageGrad;
        ctx.fillRect(cardX, cardY, cardW, cardH);

        ctx.strokeStyle = 'rgba(11, 106, 136, 0.045)';
        ctx.lineWidth = 1;
        for (var ly = cardY + 220; ly < cardY + cardH - 110; ly += 28) {
          ctx.beginPath(); ctx.moveTo(cardX + 32, ly); ctx.lineTo(cardX + cardW - 32, ly); ctx.stroke();
        }

        var gcx = cardX + cardW * 0.5, gcy = cardY + cardH * 0.54;
        ctx.strokeStyle = 'rgba(11, 106, 136, 0.065)';
        ctx.lineWidth = 1.2;
        for (var gr = 110; gr <= 450; gr += 46) {
          ctx.beginPath(); ctx.arc(gcx, gcy, gr, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(11, 106, 136, 0.04)';
        for (var ga = 0; ga < 8; ga++) {
          var ang = ga * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(gcx + Math.cos(ang) * 70, gcy + Math.sin(ang) * 70);
          ctx.lineTo(gcx + Math.cos(ang) * 430, gcy + Math.sin(ang) * 430);
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(11, 106, 136, 0.18)';
        ctx.lineWidth = 1.4;
        drawRoundedRectPath(ctx, cardX + 18, cardY + 18, cardW - 36, cardH - 36, 14);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(25, 31, 40, 0.07)';
        ctx.lineWidth = 1;
        drawRoundedRectPath(ctx, cardX + 24, cardY + 24, cardW - 48, cardH - 48, 10);
        ctx.stroke();
      }
      ctx.restore();

      var innerX = cardX + 52, innerW = cardW - 104, curY = cardY + 46;
      drawBrandHeaderLockup(
        ctx, innerX, curY,
        isUv ? (logoWhite || logoColoured) : logoColoured,
        isUv ? (anniWhite || anniBlue) : anniBlue,
        theme.divider, theme.accent, fontDisplay
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = isUv ? '#E879F9' : theme.accent;
      ctx.font = '700 14px ' + fontSans;
      ctx.fillText(isZh ? '十週年典藏護照 · 簽證頁' : "COLLECTOR'S PASSPORT · VISA PAGE", innerX + innerW, curY + 20);
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '600 13px ' + fontSans;
      ctx.fillText(isZh ? (isUv ? '全套 15 + 1 特別印章' : '全套 15 / 15 特別印章') : (isUv ? 'COMPLETE EDITION · 15 + 1' : 'COMPLETE EDITION · 15 OF 15'), innerX + innerW, curY + 40);

      curY += 72;
      ctx.strokeStyle = isUv ? 'rgba(129, 140, 248, 0.28)' : 'rgba(25, 31, 40, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(innerX, curY); ctx.lineTo(innerX + innerW, curY); ctx.stroke();

      var cleanName = String(holderName || '').trim();
      var holderDisplay = cleanName || (isZh ? '紙上重逢旅人' : 'ACHK TRAVELLER');
      var metaTop = curY + 24;

      ctx.textAlign = 'left';
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '700 11.5px ' + fontSans;
      ctx.fillText(isZh ? '持有人 HOLDER' : 'PASSPORT HOLDER', innerX, metaTop);
      ctx.fillStyle = theme.titleInk;
      ctx.font = '700 26px ' + fontDisplay;
      ctx.fillText(holderDisplay.slice(0, 26), innerX, metaTop + 31);

      ctx.textAlign = 'center';
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '700 11.5px ' + fontSans;
      ctx.fillText(isZh ? '企劃 ARCHIVE' : 'ARCHIVE', innerX + innerW * 0.56, metaTop);
      ctx.fillStyle = theme.titleInk;
      ctx.font = '700 18px ' + fontSans;
      ctx.fillText(isZh ? '紙上重逢' : 'Some Paper Still Travels', innerX + innerW * 0.56, metaTop + 28);

      ctx.textAlign = 'right';
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '700 11.5px ' + fontSans;
      ctx.fillText(isZh ? '紀念年份 ISSUED' : 'ISSUED', innerX + innerW, metaTop);
      ctx.fillStyle = isUv ? '#FDE047' : theme.accent;
      ctx.font = '800 19px ' + fontSans;
      ctx.fillText('2016–2026', innerX + innerW, metaTop + 28);

      curY += 72;
      ctx.strokeStyle = isUv ? 'rgba(129, 140, 248, 0.28)' : 'rgba(25, 31, 40, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(innerX, curY); ctx.lineTo(innerX + innerW, curY); ctx.stroke();

      var list = Array.isArray(editions) ? editions.slice(0, 15) : [];
      var cols = 3, rows = 5;
      var gapX = 20, gapY = isStory ? 26 : 16;
      var cellW = (innerW - gapX * (cols - 1)) / cols;
      var gridTop = curY + (isStory ? 34 : 20);
      var gridH = cardY + cardH - (isStory ? 148 : 128) - gridTop;
      var cellH = (gridH - gapY * (rows - 1)) / rows;
      var tilts = [-0.065, 0.045, -0.04, 0.055, -0.05, 0.04, -0.045, 0.06, -0.035, 0.05, -0.055, 0.04, -0.05, 0.055, -0.035];

      for (var i = 0; i < list.length; i++) {
        var ed = list[i];
        var col = i % cols;
        var row = Math.floor(i / cols);
        var cx = innerX + col * (cellW + gapX) + cellW / 2;
        var cy = gridTop + row * (cellH + gapY) + cellH / 2;
        drawSpecialEditionMiniStamp(ctx, ed, cx, cy, cellW * 0.91, cellH * 0.86, tilts[i % tilts.length], isZh, fontSans, fontDisplay, isUv);
      }

      var mrzY = cardY + cardH - 82;
      ctx.strokeStyle = isUv ? 'rgba(129, 140, 248, 0.30)' : 'rgba(25, 31, 40, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(innerX, mrzY - 22); ctx.lineTo(innerX + innerW, mrzY - 22); ctx.stroke();

      var mrzName = (cleanName || 'TRAVELLER').toUpperCase().replace(/[^A-Z0-9]+/g, '<').replace(/^<+|<+$/g, '').slice(0, 22) || 'TRAVELLER';
      var mrz1 = ('P<ACHK<<' + mrzName + '<<SOME<PAPER<STILL<TRAVELS<<<<<<<<<<<<').slice(0, 44);
      var mrz2 = isUv ? 'ACHK10<<2016<<2026<<HONG<KONG<<<15PLUS1<<<<<' : 'ACHK10<<2016<<2026<<COLLECTOR<<15OF15<<<<<<<';
      ctx.textAlign = 'left';
      ctx.fillStyle = isUv ? 'rgba(186, 230, 253, 0.72)' : 'rgba(25, 31, 40, 0.48)';
      ctx.font = '600 13.5px "Courier New", Courier, monospace';
      ctx.fillText(mrz1, innerX, mrzY + 4);
      ctx.fillText(mrz2, innerX, mrzY + 24);

      ctx.textAlign = 'right';
      ctx.fillStyle = isUv ? '#67E8F9' : theme.accent;
      ctx.font = '700 14.5px ' + fontSans;
      ctx.fillText('@aviationcollectivehk', innerX + innerW, mrzY + 14);

      if (typeof callback === 'function') callback(canvas);
    });
  }

  global.ACHK_CARD = {
    LAYOUTS: LAYOUTS,
    LAYOUT_VARIANTS: LAYOUT_VARIANTS,
    isJapanDestination: isJapanDestination,
    isSchengenDestination: isSchengenDestination,
    getSchengenCountryCode: getSchengenCountryCode,
    isSchengenOrigin: isSchengenOrigin,
    getSchengenOriginCode: getSchengenOriginCode,
    isMaldivesDestination: isMaldivesDestination,
    isAdelaideDestination: isAdelaideDestination,
    isUkDestination: isUkDestination,
    isUsDestination: isUsDestination,
    isAuDestination: isAuDestination,
    getHkHeritageEdition: getHkHeritageEdition,
    isHongKongDestination: isHongKongDestination,
    isHkMilestoneYear: isHkMilestoneYear,
    renderHkUvMiniPreview: renderHkUvMiniPreview,
    isSgDestination: isSgDestination,
    isToulouseDestination: isToulouseDestination,
    isSeattleDestination: isSeattleDestination,
    isSintMaartenDestination: isSintMaartenDestination,
    isDokdoDestination: isDokdoDestination,
    renderCollectorPassportCanvas: renderCollectorPassportCanvas,
    renderSpecialMiniStamp: renderSpecialMiniStamp,
    DEFAULT_VARIANTS: DEFAULT_VARIANTS,
    THEMES: THEMES,
    truncateStory: truncateStory,
    haversineKm: haversineKm,
    getDisplayDomain: getDisplayDomain,
    renderCardCanvas: renderCardCanvas,
    canvasToPngBlobSync: canvasToPngBlobSync,
    canvasToPngBlob: canvasToPngBlob,
    copyCardImage: copyCardImage,
    getCitySilhouetteKey: getCitySilhouetteKey,
    downloadBlob: downloadBlob,
    downloadCanvas: downloadCanvas,
    shareBlobOrFallback: shareBlobOrFallback,
    shareToStoryOrFallback: shareToStoryOrFallback,
    formatCardCopyText: formatCardCopyText
  };
})(window);
