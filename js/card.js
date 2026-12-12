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
  var assetsLoaded = false;
  var assetQueue = [];

  var LAYOUTS = ['boarding', 'passport', 'postcard', 'luggage'];
  var LAYOUT_VARIANTS = {
    boarding: ['wallet', 'archival'],
    passport: ['stamp', 'sticker'],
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
      silhouette: 'rgba(29, 108, 143, 0.18)',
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
      silhouette: 'rgba(137, 195, 225, 0.18)',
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
    } else if (global.location && global.location.origin && /^https?:/i.test(global.location.origin)) {
      base = global.location.origin;
    } else {
      base = 'https://10anniversary.vercel.app';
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
    var pending = 4;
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
    var c = String(code || '').toUpperCase();
    var map = {
      /* Japan (11 landmarks) */
      NRT: 'tokyo', HND: 'tokyo', TYO: 'tokyo',
      KIX: 'osaka', ITM: 'osaka', OSA: 'osaka',
      CTS: 'sapporo', SPK: 'sapporo',
      FUK: 'fukuoka', OKA: 'okinawa',
      HIJ: 'hiroshima', NGO: 'nagoya', KOJ: 'kagoshima',
      SDJ: 'japan_pagoda', TAK: 'japan_pagoda', OKJ: 'japan_pagoda', KMQ: 'japan_pagoda',
      /* Korea (3 landmarks) */
      ICN: 'seoul', GMP: 'seoul', SEL: 'seoul',
      PUS: 'busan', CJU: 'jeju',
      /* Taiwan & Macao (4 landmarks) */
      TPE: 'taipei', TSA: 'taipei', KHH: 'kaohsiung', RMQ: 'taichung',
      MFM: 'macao',
      /* Hong Kong & Chinese Mainland (10 landmarks) */
      HKG: 'hongkong',
      PVG: 'shanghai', SHA: 'shanghai',
      PEK: 'beijing', PKX: 'beijing',
      CAN: 'guangzhou', SZX: 'shenzhen',
      CTU: 'chengdu', TFU: 'chengdu',
      CKG: 'chongqing', HGH: 'hangzhou',
      XIY: 'xian', HRB: 'harbin', XMN: 'xiamen',
      /* Southeast Asia (13 landmarks) */
      SIN: 'singapore', BKK: 'bangkok', DMK: 'bangkok',
      HKT: 'phuket', USM: 'phuket', KBV: 'phuket',
      CNX: 'chiangmai',
      KUL: 'kl', PEN: 'penang', BKI: 'kinabalu', LGK: 'phuket',
      SGN: 'saigon', HAN: 'hanoi', DAD: 'danang',
      MNL: 'manila', CEB: 'cebu',
      DPS: 'bali', CGK: 'jakarta',
      PNH: 'cambodia', REP: 'cambodia',
      /* South Asia, Middle East & Africa (10 landmarks) */
      DEL: 'india', BOM: 'india', JAI: 'india',
      MLE: 'maldives', KTM: 'kathmandu',
      DXB: 'dubai', AUH: 'abudhabi', DOH: 'doha',
      IST: 'istanbul', SAW: 'istanbul',
      CAI: 'cairo', CPT: 'capetown', RAK: 'morocco', CMN: 'morocco',
      /* Oceania (7 landmarks) */
      SYD: 'sydney', MEL: 'melbourne',
      BNE: 'brisbane', OOL: 'brisbane', PER: 'perth',
      AKL: 'auckland', ZQN: 'queenstown', CHC: 'queenstown', WLG: 'queenstown',
      NAN: 'southpacific', PPT: 'southpacific', GUM: 'southpacific',
      /* UK & Europe (20 landmarks) */
      LHR: 'london', LGW: 'london', STN: 'london', LCY: 'london', LON: 'london',
      EDI: 'edinburgh', MAN: 'manchester', DUB: 'dublin',
      CDG: 'paris', ORY: 'paris', PAR: 'paris', NCE: 'paris',
      FCO: 'rome', CIA: 'rome', ROM: 'rome',
      VCE: 'venice', MXP: 'milan', LIN: 'milan',
      AMS: 'amsterdam', BRU: 'brussels',
      ZRH: 'swiss', GVA: 'swiss',
      FRA: 'frankfurt', BER: 'berlin', MUC: 'munich',
      BCN: 'barcelona', MAD: 'madrid',
      LIS: 'lisbon', OPO: 'lisbon',
      VIE: 'vienna', PRG: 'prague', BUD: 'budapest',
      ATH: 'athens', HER: 'athens', JTR: 'athens',
      KEF: 'iceland',
      HEL: 'nordic', ARN: 'nordic', CPH: 'nordic', OSL: 'nordic', BGO: 'nordic',
      SVO: 'moscow', DME: 'moscow', LED: 'moscow',
      /* Americas (14 landmarks) */
      JFK: 'newyork', EWR: 'newyork', LGA: 'newyork', NYC: 'newyork',
      SFO: 'sanfrancisco', LAX: 'la',
      SEA: 'seattle', ORD: 'chicago', MDW: 'chicago',
      IAD: 'washington', DCA: 'washington', BOS: 'boston',
      HNL: 'hawaii', OGG: 'hawaii', LAS: 'vegas',
      YYZ: 'toronto', YVR: 'vancouver', YYC: 'rockies', YUL: 'montreal',
      GIG: 'rio', LIM: 'peru', MEX: 'mexico', CUN: 'mexico',
      EZE: 'buenosaires', AEP: 'buenosaires'
    };
    return map[c] || 'window';
  }

  function drawCitySilhouette(ctx, x, y, w, h, code, color, cutColor) {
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
    } else if (key === 'osaka') {
      ctx.beginPath(); ctx.moveTo(-98, 0); ctx.lineTo(-76, -46); ctx.lineTo(76, -46); ctx.lineTo(98, 0); ctx.closePath(); ctx.fill();
      [[68, 46, 24], [52, 70, 22], [36, 92, 20], [22, 112, 18]].forEach(function (t) {
        var tw = t[0], ty = -t[1], th = t[2];
        ctx.fillRect(-tw * 0.72, ty - th, tw * 1.44, th);
        ctx.beginPath(); ctx.moveTo(-tw - 14, ty - th + 4); ctx.quadraticCurveTo(0, ty - th - 11, tw + 14, ty - th + 4);
        ctx.lineTo(tw - 4, ty - th + 8); ctx.lineTo(-tw + 4, ty - th + 8); ctx.closePath(); ctx.fill();
      });
    } else if (key === 'sapporo') {
      ctx.beginPath(); ctx.moveTo(-220, 0); ctx.lineTo(-108, -82); ctx.lineTo(-24, -28); ctx.lineTo(82, -92); ctx.lineTo(220, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-6, -132); ctx.lineTo(6, -132); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-18, -96, 36, 14); ctx.fillRect(-2, -154, 4, 24);
    } else if (key === 'fukuoka') {
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-14, -126); ctx.lineTo(0, -154); ctx.lineTo(14, -126); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-160, -14, 320, 14);
    } else if (key === 'okinawa') {
      ctx.fillRect(-58, -80, 12, 80); ctx.fillRect(46, -80, 12, 80); ctx.fillRect(-74, -90, 148, 14);
      ctx.beginPath(); ctx.moveTo(-90, -90); ctx.quadraticCurveTo(0, -118, 90, -90); ctx.closePath(); ctx.fill();
    } else if (key === 'seoul') {
      ctx.beginPath(); ctx.moveTo(-220, 0); ctx.quadraticCurveTo(0, -68, 220, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-6, -122, 12, 86); ctx.fillRect(-26, -110, 52, 18); ctx.fillRect(-16, -118, 32, 8); ctx.fillRect(-2, -156, 4, 38);
    } else if (key === 'taipei') {
      ctx.fillRect(-24, -34, 48, 34);
      for (var t = 0; t < 5; t++) {
        var ty2 = -34 - t * 18;
        ctx.beginPath(); ctx.moveTo(-16, ty2); ctx.lineTo(-22, ty2 - 16); ctx.lineTo(22, ty2 - 16); ctx.lineTo(16, ty2); ctx.closePath(); ctx.fill();
      }
      ctx.fillRect(-10, -134, 20, 12); ctx.fillRect(-2, -156, 4, 24);
    } else if (key === 'kaohsiung') {
      ctx.fillRect(-48, -78, 28, 78); ctx.fillRect(20, -78, 28, 78);
      ctx.fillRect(-26, -126, 52, 56); ctx.fillRect(-16, -140, 32, 16); ctx.fillRect(-2, -158, 4, 20);
    } else if (key === 'singapore') {
      ctx.fillRect(-74, -96, 26, 96); ctx.fillRect(-13, -96, 26, 96); ctx.fillRect(48, -96, 26, 96);
      ctx.beginPath(); ctx.moveTo(-108, -108); ctx.quadraticCurveTo(0, -124, 116, -106); ctx.lineTo(98, -92); ctx.lineTo(-94, -92); ctx.closePath(); ctx.fill();
    } else if (key === 'bangkok') {
      ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-18, -86); ctx.lineTo(0, -144); ctx.lineTo(18, -86); ctx.lineTo(46, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-92, 0); ctx.lineTo(-68, -84); ctx.lineTo(-46, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(46, 0); ctx.lineTo(68, -84); ctx.lineTo(92, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'kl') {
      [-40, 40].forEach(function (dx) {
        ctx.fillRect(dx - 16, -86, 32, 86); ctx.fillRect(dx - 11, -118, 22, 32);
        ctx.fillRect(dx - 6, -136, 12, 18); ctx.fillRect(dx - 2, -156, 4, 22);
      });
      ctx.fillRect(-24, -74, 48, 7);
    } else if (key === 'manila') {
      ctx.fillRect(-18, -30, 36, 30);
      ctx.beginPath(); ctx.moveTo(-10, -30); ctx.lineTo(-4, -138); ctx.lineTo(0, -150); ctx.lineTo(4, -138); ctx.lineTo(10, -30); ctx.closePath(); ctx.fill();
      ctx.fillRect(-120, -14, 240, 14);
    } else if (key === 'saigon') {
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-28, -78, -14, -148); ctx.lineTo(14, -148); ctx.quadraticCurveTo(28, -78, 26, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(14, -108, 36, 8);
    } else if (key === 'shanghai') {
      ctx.fillRect(-50, -136, 8, 136);
      ctx.beginPath(); ctx.arc(-46, -48, 22, 0, Math.PI * 2); ctx.arc(-46, -104, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-48, -156, 4, 24);
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(22, -78, 32, -148); ctx.lineTo(54, -140); ctx.quadraticCurveTo(58, -68, 54, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'beijing') {
      ctx.fillRect(-66, -22, 132, 22); ctx.fillRect(-44, -56, 88, 34);
      [[74, 56], [58, 82], [42, 108]].forEach(function (r) {
        ctx.beginPath(); ctx.moveTo(-r[0], -r[1]); ctx.quadraticCurveTo(0, -r[1] - 28, r[0], -r[1]); ctx.closePath(); ctx.fill();
      });
      ctx.fillRect(-3, -146, 6, 20);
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
    } else if (key === 'sydney') {
      var ox = -126;
      [[0, 72, 28, 80], [44, 120, 74, 114], [100, 160, 128, 86], [152, 214, 184, 96], [200, 252, 224, 62]].forEach(function (sh) {
        ctx.beginPath(); ctx.moveTo(ox + sh[0], 0);
        ctx.quadraticCurveTo(ox + sh[2] - 10, -sh[3], ox + sh[1], -sh[3] * 0.84);
        ctx.quadraticCurveTo(ox + sh[1] - 10, -sh[3] * 0.28, ox + sh[1] - 6, 0);
        ctx.closePath(); ctx.fill();
      });
      ctx.fillRect(ox - 20, -12, 292, 12);
    } else if (key === 'melbourne') {
      ctx.beginPath(); ctx.moveTo(-54, 0); ctx.lineTo(-24, -64); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-26, -148, 4, 88);
      ctx.beginPath(); ctx.arc(58, -40, 34, Math.PI, 0); ctx.lineTo(92, 0); ctx.lineTo(24, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'auckland') {
      ctx.fillRect(-7, -124, 14, 124); ctx.fillRect(-22, -112, 44, 18); ctx.fillRect(-14, -122, 28, 10); ctx.fillRect(-2, -156, 4, 34);
    } else if (key === 'london') {
      ctx.fillRect(-68, -100, 28, 100);
      ctx.beginPath(); ctx.moveTo(-71, -100); ctx.lineTo(-54, -148); ctx.lineTo(-37, -100); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor; ctx.beginPath(); ctx.arc(-54, -80, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(44, -54, 48, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2;
      for (var sp = 0; sp < 8; sp++) {
        var ang = (sp * Math.PI) / 4;
        ctx.beginPath(); ctx.moveTo(44, -54); ctx.lineTo(44 + Math.cos(ang) * 48, -54 + Math.sin(ang) * 48); ctx.stroke();
      }
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(44, -54); ctx.lineTo(62, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'paris') {
      ctx.beginPath();
      ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-18, -60, -7, -138); ctx.lineTo(-2, -156); ctx.lineTo(2, -156);
      ctx.lineTo(7, -138); ctx.quadraticCurveTo(18, -60, 58, 0); ctx.lineTo(30, 0);
      ctx.arc(0, 0, 30, 0, Math.PI, true); ctx.closePath(); ctx.fill();
      ctx.fillRect(-36, -48, 72, 7); ctx.fillRect(-21, -86, 42, 6);
    } else if (key === 'rome') {
      ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-110, -84); ctx.lineTo(18, -84); ctx.lineTo(46, -58); ctx.lineTo(110, -58); ctx.lineTo(110, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor;
      for (var ra = -88; ra <= 76; ra += 26) {
        ctx.beginPath(); ctx.arc(ra + 8, -24, 7, Math.PI, 0); ctx.lineTo(ra + 15, -10); ctx.lineTo(ra + 1, -10); ctx.closePath(); ctx.fill();
      }
    } else if (key === 'amsterdam') {
      var hx = [-92, -46, 0, 46], hh = [86, 108, 94, 100];
      for (var hi = 0; hi < hx.length; hi++) {
        ctx.fillRect(hx[hi], -hh[hi], 42, hh[hi]);
        ctx.beginPath(); ctx.moveTo(hx[hi], -hh[hi]); ctx.lineTo(hx[hi] + 21, -hh[hi] - 24); ctx.lineTo(hx[hi] + 42, -hh[hi]); ctx.closePath(); ctx.fill();
      }
    } else if (key === 'swiss') {
      ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(-82, -122); ctx.lineTo(-14, -58); ctx.lineTo(66, -138); ctx.lineTo(210, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'frankfurt') {
      ctx.fillRect(-76, -80, 28, 80);
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-34, -120); ctx.lineTo(-12, -148); ctx.lineTo(10, -120); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(24, -110, 30, 110); ctx.fillRect(64, -70, 26, 70);
    } else if (key === 'dubai') {
      ctx.fillRect(-38, -34, 76, 34); ctx.fillRect(-26, -64, 52, 30); ctx.fillRect(-16, -94, 32, 30);
      ctx.fillRect(-9, -122, 18, 28); ctx.fillRect(-4, -142, 8, 20); ctx.fillRect(-1.5, -160, 3, 20);
    } else if (key === 'newyork') {
      ctx.fillRect(-34, -46, 68, 46); ctx.fillRect(-22, -94, 44, 48); ctx.fillRect(-12, -120, 24, 26); ctx.fillRect(-2, -154, 4, 36);
      ctx.fillRect(-84, -60, 28, 60); ctx.fillRect(54, -74, 30, 74);
    } else if (key === 'sanfrancisco') {
      ctx.fillRect(-102, -110, 12, 110); ctx.fillRect(90, -110, 12, 110); ctx.fillRect(-210, -38, 420, 8);
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-210, -42); ctx.quadraticCurveTo(-148, -42, -96, -106); ctx.quadraticCurveTo(0, -34, 96, -106); ctx.quadraticCurveTo(148, -42, 210, -42); ctx.stroke();
    } else if (key === 'toronto') {
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-6, -120); ctx.lineTo(6, -120); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -106, 25, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-2, -156, 4, 40);
    } else if (key === 'vancouver') {
      for (var vs = -2; vs <= 2; vs++) {
        var sx = vs * 38;
        ctx.beginPath(); ctx.moveTo(sx - 17, -14); ctx.lineTo(sx, -82); ctx.lineTo(sx + 17, -14); ctx.closePath(); ctx.fill();
      }
      ctx.fillRect(-114, -14, 228, 14);
    } else if (key === 'la') {
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-92, 0); ctx.quadraticCurveTo(0, -130, 92, 0); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -60, 38, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-8, -60, 16, 60);
    } else if (key === 'hiroshima') {
      /* Miyajima Floating Torii Gate */
      ctx.fillRect(-52, -104, 14, 104); ctx.fillRect(38, -104, 14, 104);
      ctx.fillRect(-74, -84, 148, 12);
      ctx.beginPath(); ctx.moveTo(-98, -112); ctx.quadraticCurveTo(0, -96, 98, -112);
      ctx.lineTo(90, -100); ctx.quadraticCurveTo(0, -86, -90, -100); ctx.closePath(); ctx.fill();
      ctx.fillRect(-6, -100, 12, 20);
      ctx.fillRect(-130, -6, 260, 6);
    } else if (key === 'nagoya') {
      /* Nagoya Castle with twin shachihoko roof finials */
      ctx.beginPath(); ctx.moveTo(-94, 0); ctx.lineTo(-74, -44); ctx.lineTo(74, -44); ctx.lineTo(94, 0); ctx.closePath(); ctx.fill();
      [[64, 44, 24], [48, 68, 22], [32, 90, 20]].forEach(function (t) {
        ctx.fillRect(-t[0] * 0.72, -t[1] - t[2], t[0] * 1.44, t[2]);
        ctx.beginPath(); ctx.moveTo(-t[0] - 14, -t[1] - t[2] + 4); ctx.quadraticCurveTo(0, -t[1] - t[2] - 10, t[0] + 14, -t[1] - t[2] + 4); ctx.lineTo(t[0] - 4, -t[1] - t[2] + 8); ctx.lineTo(-t[0] + 4, -t[1] - t[2] + 8); ctx.closePath(); ctx.fill();
      });
      ctx.beginPath(); ctx.arc(-20, -124, 7, 0, Math.PI * 2); ctx.arc(20, -124, 7, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'kagoshima') {
      /* Sakurajima Volcano + gentle ash plume */
      ctx.beginPath(); ctx.moveTo(-220, 0); ctx.lineTo(-64, -98); ctx.lineTo(-14, -90); ctx.lineTo(42, -106); ctx.lineTo(220, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(44, -124, 14, 0, Math.PI * 2); ctx.arc(64, -134, 18, 0, Math.PI * 2); ctx.arc(88, -140, 14, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'japan_pagoda') {
      /* Five-tier Japanese Pagoda */
      for (var jp = 0; jp < 5; jp++) {
        var jw = 54 - jp * 7, jy = -24 - jp * 22;
        ctx.fillRect(-jw * 0.55, jy, jw * 1.1, 18);
        ctx.beginPath(); ctx.moveTo(-jw - 12, jy + 2); ctx.quadraticCurveTo(0, jy - 10, jw + 12, jy + 2); ctx.lineTo(jw, jy + 7); ctx.lineTo(-jw, jy + 7); ctx.closePath(); ctx.fill();
      }
      ctx.fillRect(-2.5, -156, 5, 32);
    } else if (key === 'busan') {
      /* Gwangan Suspension Bridge */
      ctx.fillRect(-86, -122, 12, 122); ctx.fillRect(74, -122, 12, 122);
      ctx.fillRect(-86, -96, 12, 6); ctx.fillRect(74, -96, 12, 6);
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-210, -28); ctx.quadraticCurveTo(-148, -36, -80, -118); ctx.quadraticCurveTo(0, -34, 80, -118); ctx.quadraticCurveTo(148, -36, 210, -28); ctx.stroke();
      ctx.fillRect(-220, -32, 440, 10);
    } else if (key === 'jeju') {
      /* Hallasan shield volcano + Dol Hareubang silhouette */
      ctx.beginPath(); ctx.moveTo(-230, 0); ctx.quadraticCurveTo(-80, -86, 0, -96); ctx.quadraticCurveTo(80, -86, 230, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(118, -88, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(102, -74, 32, 74); ctx.fillRect(98, -96, 40, 8);
    } else if (key === 'macao') {
      /* Ruins of St. Paul's baroque facade */
      ctx.fillRect(-74, -96, 148, 96); ctx.fillRect(-52, -124, 104, 30);
      ctx.beginPath(); ctx.moveTo(-58, -124); ctx.lineTo(0, -156); ctx.lineTo(58, -124); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor;
      ctx.beginPath(); ctx.arc(0, -32, 16, Math.PI, 0); ctx.lineTo(16, 0); ctx.lineTo(-16, 0); ctx.closePath(); ctx.fill();
      [-46, 46].forEach(function (mx) { ctx.fillRect(mx - 9, -76, 18, 26); });
    } else if (key === 'taichung') {
      /* Luce Memorial Chapel sweeping curves */
      ctx.beginPath(); ctx.moveTo(-88, 0); ctx.quadraticCurveTo(-30, -40, -6, -142); ctx.lineTo(6, -142); ctx.quadraticCurveTo(30, -40, 88, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor; ctx.fillRect(-4, -138, 8, 138);
    } else if (key === 'guangzhou') {
      /* Canton Tower hourglass silhouette */
      ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-14, -76, -24, -124); ctx.lineTo(24, -124); ctx.quadraticCurveTo(14, -76, 40, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-3, -162, 6, 42);
      ctx.fillRect(-130, -44, 26, 44); ctx.fillRect(96, -56, 30, 56);
    } else if (key === 'shenzhen') {
      /* Ping An Finance Centre + bay towers */
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-18, -130); ctx.lineTo(0, -158); ctx.lineTo(18, -130); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-94, -84, 32, 84); ctx.fillRect(58, -96, 34, 96); ctx.fillRect(-146, -50, 34, 50);
    } else if (key === 'chengdu') {
      /* Bamboo grove + traditional pavilion */
      [-110, -86, 86, 110].forEach(function (bx) {
        ctx.fillRect(bx - 3, -134, 6, 134);
        ctx.beginPath(); ctx.ellipse(bx + 12, -98, 16, 4, -0.4, 0, Math.PI * 2); ctx.ellipse(bx - 12, -74, 16, 4, 0.4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillRect(-44, -60, 88, 60);
      ctx.beginPath(); ctx.moveTo(-66, -60); ctx.quadraticCurveTo(0, -98, 66, -60); ctx.closePath(); ctx.fill();
    } else if (key === 'chongqing') {
      /* Raffles City curved sails */
      [-76, -38, 0, 38, 76].forEach(function (cx2, ci) {
        var ch = 110 + (ci === 2 ? 26 : (ci === 1 || ci === 3 ? 14 : 0));
        ctx.beginPath(); ctx.moveTo(cx2 - 12, 0); ctx.quadraticCurveTo(cx2 - 18, -ch * 0.5, cx2 - 8, -ch); ctx.lineTo(cx2 + 8, -ch); ctx.quadraticCurveTo(cx2 + 16, -ch * 0.5, cx2 + 12, 0); ctx.closePath(); ctx.fill();
      });
      ctx.fillRect(-84, -108, 168, 14);
    } else if (key === 'hangzhou') {
      /* West Lake arched stone bridge + Leifeng Pagoda */
      ctx.beginPath(); ctx.moveTo(-180, 0); ctx.quadraticCurveTo(-50, -56, 80, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor; ctx.beginPath(); ctx.arc(-50, 0, 34, Math.PI, 0); ctx.fill();
      ctx.fillStyle = color;
      for (var hp = 0; hp < 4; hp++) {
        var hw = 34 - hp * 5, hy = -28 - hp * 24;
        ctx.fillRect(108 - hw * 0.6, hy, hw * 1.2, 20);
        ctx.beginPath(); ctx.moveTo(108 - hw - 8, hy + 2); ctx.lineTo(108, hy - 8); ctx.lineTo(108 + hw + 8, hy + 2); ctx.closePath(); ctx.fill();
      }
    } else if (key === 'xian') {
      /* Giant Wild Goose Pagoda (7 stepped brick tiers) */
      for (var xt = 0; xt < 7; xt++) {
        var xw = 62 - xt * 6, xy = -18 - xt * 18;
        ctx.fillRect(-xw / 2, xy, xw, 16);
        ctx.fillRect(-xw / 2 - 5, xy, xw + 10, 4);
      }
      ctx.beginPath(); ctx.moveTo(-16, -142); ctx.lineTo(0, -158); ctx.lineTo(16, -142); ctx.closePath(); ctx.fill();
    } else if (key === 'harbin') {
      /* Saint Sophia Cathedral onion domes */
      ctx.fillRect(-66, -78, 132, 78);
      ctx.beginPath(); ctx.moveTo(-36, -78); ctx.quadraticCurveTo(-40, -124, 0, -148); ctx.quadraticCurveTo(40, -124, 36, -78); ctx.closePath(); ctx.fill();
      [-52, 52].forEach(function (hx) {
        ctx.beginPath(); ctx.moveTo(hx - 18, -78); ctx.quadraticCurveTo(hx - 20, -104, hx, -118); ctx.quadraticCurveTo(hx + 20, -104, hx + 18, -78); ctx.closePath(); ctx.fill();
      });
    } else if (key === 'xiamen') {
      /* Gulangyu coastal hill + twin towers */
      ctx.beginPath(); ctx.moveTo(-210, 0); ctx.quadraticCurveTo(-60, -82, 80, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(64, 0); ctx.quadraticCurveTo(72, -138, 86, -138); ctx.lineTo(94, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(100, 0); ctx.quadraticCurveTo(108, -138, 122, -138); ctx.lineTo(130, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'bali') {
      /* Candi Bentar split temple gate + palm silhouettes */
      ctx.beginPath(); ctx.moveTo(-84, 0); ctx.lineTo(-84, -36); ctx.lineTo(-68, -68); ctx.lineTo(-48, -104); ctx.lineTo(-28, -136); ctx.lineTo(-22, -136); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(84, 0); ctx.lineTo(84, -36); ctx.lineTo(68, -68); ctx.lineTo(48, -104); ctx.lineTo(28, -136); ctx.lineTo(22, -136); ctx.lineTo(22, 0); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-144, 0); ctx.quadraticCurveTo(-132, -62, -152, -108); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(144, 0); ctx.quadraticCurveTo(132, -62, 152, -108); ctx.stroke();
    } else if (key === 'phuket') {
      /* Andaman limestone karst islands + longtail boat */
      ctx.beginPath(); ctx.moveTo(-190, 0); ctx.lineTo(-150, -96); ctx.lineTo(-110, -118); ctx.lineTo(-76, -84); ctx.lineTo(-48, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(54, -126); ctx.lineTo(74, -134); ctx.lineTo(94, -110); ctx.lineTo(116, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-40, -8); ctx.lineTo(18, -8); ctx.lineTo(36, -34); ctx.lineTo(26, -34); ctx.lineTo(10, -16); ctx.lineTo(-32, -16); ctx.closePath(); ctx.fill();
    } else if (key === 'chiangmai') {
      /* Wat Phra That Doi Suthep golden chedi */
      ctx.fillRect(-62, -26, 124, 26); ctx.fillRect(-44, -52, 88, 26);
      ctx.beginPath(); ctx.moveTo(-34, -52); ctx.quadraticCurveTo(-28, -94, 0, -152); ctx.quadraticCurveTo(28, -94, 34, -52); ctx.closePath(); ctx.fill();
    } else if (key === 'hanoi') {
      /* Ha Long Bay karst peaks + One Pillar Pagoda */
      ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(-144, -84); ctx.lineTo(-86, -42); ctx.lineTo(-22, -108); ctx.lineTo(44, -46); ctx.lineTo(116, -92); ctx.lineTo(210, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'danang') {
      /* Golden Bridge curved deck & giant stone hands */
      ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-210, -68); ctx.quadraticCurveTo(0, -108, 210, -68); ctx.stroke();
      ctx.fillRect(-72, -78, 26, 78); ctx.fillRect(46, -78, 26, 78);
      ctx.beginPath(); ctx.arc(-59, -82, 22, 0, Math.PI * 2); ctx.arc(59, -82, 22, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'penang') {
      /* Penang Bridge cable-stayed twin towers */
      [-58, 58].forEach(function (px) {
        ctx.beginPath(); ctx.moveTo(px - 10, 0); ctx.lineTo(px - 4, -138); ctx.lineTo(px + 4, -138); ctx.lineTo(px + 10, 0); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 2;
        [-48, -28, 28, 48].forEach(function (dx) { ctx.beginPath(); ctx.moveTo(px, -124); ctx.lineTo(px + dx, -30); ctx.stroke(); });
      });
      ctx.fillRect(-200, -32, 400, 10);
    } else if (key === 'kinabalu') {
      /* Mount Kinabalu jagged granite summit */
      ctx.beginPath(); ctx.moveTo(-230, 0); ctx.lineTo(-124, -76); ctx.lineTo(-82, -112); ctx.lineTo(-42, -102); ctx.lineTo(-8, -142); ctx.lineTo(28, -118); ctx.lineTo(66, -128); ctx.lineTo(114, -84); ctx.lineTo(230, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'cebu') {
      /* Tropical islands + Magellan's Cross pavilion */
      ctx.fillRect(-48, -46, 96, 46);
      ctx.beginPath(); ctx.moveTo(-64, -46); ctx.lineTo(0, -108); ctx.lineTo(64, -46); ctx.closePath(); ctx.fill();
      ctx.fillRect(-3, -136, 6, 30); ctx.fillRect(-12, -126, 24, 5);
    } else if (key === 'jakarta') {
      /* Monas National Monument obelisk */
      ctx.fillRect(-54, -26, 108, 26); ctx.fillRect(-10, -132, 20, 108);
      ctx.beginPath(); ctx.moveTo(-20, -130); ctx.lineTo(20, -130); ctx.lineTo(12, -120); ctx.lineTo(-12, -120); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-8, -130); ctx.quadraticCurveTo(0, -158, 8, -130); ctx.closePath(); ctx.fill();
    } else if (key === 'cambodia') {
      /* Angkor Wat five lotus towers */
      ctx.fillRect(-130, -36, 260, 36);
      [[-92, 74], [-46, 102], [0, 140], [46, 102], [92, 74]].forEach(function (t) {
        ctx.beginPath(); ctx.moveTo(t[0] - 18, -36); ctx.quadraticCurveTo(t[0] - 16, -t[1] * 0.72, t[0], -t[1]); ctx.quadraticCurveTo(t[0] + 16, -t[1] * 0.72, t[0] + 18, -36); ctx.closePath(); ctx.fill();
      });
    } else if (key === 'india') {
      /* Taj Mahal grand dome + four minarets */
      ctx.fillRect(-84, -64, 168, 64);
      ctx.beginPath(); ctx.moveTo(-42, -64); ctx.quadraticCurveTo(-48, -118, 0, -142); ctx.quadraticCurveTo(48, -118, 42, -64); ctx.closePath(); ctx.fill();
      [-124, -96, 96, 124].forEach(function (mx) { ctx.fillRect(mx - 4, -108, 8, 108); });
      ctx.fillStyle = cutColor; ctx.beginPath(); ctx.arc(0, -24, 18, Math.PI, 0); ctx.lineTo(18, 0); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'maldives') {
      /* Overwater bungalow on stilts + curving coconut palms */
      ctx.fillRect(-46, -24, 8, 24); ctx.fillRect(38, -24, 8, 24); ctx.fillRect(-56, -30, 112, 8);
      ctx.fillRect(-40, -68, 80, 38);
      ctx.beginPath(); ctx.moveTo(-64, -64); ctx.lineTo(0, -110); ctx.lineTo(64, -64); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-124, 0); ctx.quadraticCurveTo(-110, -66, -138, -112); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-154, -108, 22, 5, -0.4, 0, Math.PI * 2); ctx.ellipse(-122, -112, 22, 5, 0.3, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'kathmandu') {
      /* Himalayan peaks + Boudhanath Stupa */
      ctx.beginPath(); ctx.moveTo(-240, 0); ctx.lineTo(-136, -108); ctx.lineTo(-68, -62); ctx.lineTo(0, -144); ctx.lineTo(74, -66); ctx.lineTo(148, -114); ctx.lineTo(240, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'abudhabi') {
      /* Sheikh Zayed Grand Mosque domes & minarets */
      ctx.fillRect(-110, -48, 220, 48);
      [[-64, 30], [0, 46], [64, 30]].forEach(function (d) { ctx.beginPath(); ctx.arc(d[0], -48, d[1], Math.PI, 0); ctx.fill(); });
      [-132, 132].forEach(function (mx) { ctx.fillRect(mx - 5, -132, 10, 132); ctx.beginPath(); ctx.moveTo(mx - 6, -132); ctx.lineTo(mx, -152); ctx.lineTo(mx + 6, -132); ctx.closePath(); ctx.fill(); });
    } else if (key === 'doha') {
      /* Museum of Islamic Art stepped geometric pyramid */
      ctx.fillRect(-92, -38, 184, 38); ctx.fillRect(-66, -74, 132, 36); ctx.fillRect(-44, -112, 88, 38); ctx.fillRect(-26, -138, 52, 26);
    } else if (key === 'istanbul') {
      /* Blue Mosque / Hagia Sophia dome + 6 slender minarets */
      ctx.fillRect(-86, -54, 172, 54);
      ctx.beginPath(); ctx.arc(0, -54, 58, Math.PI, 0); ctx.fill();
      [-138, -104, -74, 74, 104, 138].forEach(function (mx, mi) {
        var mh = (mi === 1 || mi === 4) ? 144 : 126;
        ctx.fillRect(mx - 4, -mh, 8, mh);
        ctx.beginPath(); ctx.moveTo(mx - 5, -mh); ctx.lineTo(mx, -mh - 16); ctx.lineTo(mx + 5, -mh); ctx.closePath(); ctx.fill();
      });
    } else if (key === 'cairo') {
      /* Great Pyramids of Giza */
      ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(-104, -126); ctx.lineTo(2, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(44, -104); ctx.lineTo(134, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(154, -66); ctx.lineTo(212, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'capetown') {
      /* Table Mountain flat mesa + Lion's Head */
      ctx.beginPath(); ctx.moveTo(-230, 0); ctx.lineTo(-150, -68); ctx.lineTo(-116, -52); ctx.lineTo(-84, -114); ctx.lineTo(96, -114); ctx.lineTo(148, -64); ctx.lineTo(230, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'morocco') {
      /* Koutoubia Minaret + horseshoe arch */
      ctx.fillRect(-26, -132, 52, 132); ctx.fillRect(-16, -148, 32, 16);
      ctx.beginPath(); ctx.arc(0, -154, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-110, -56, 84, 56); ctx.fillRect(26, -56, 84, 56);
    } else if (key === 'brisbane') {
      /* Story Bridge steel cantilever arch */
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-200, -24); ctx.lineTo(-110, -96); ctx.lineTo(-34, -54); ctx.lineTo(34, -54); ctx.lineTo(110, -96); ctx.lineTo(200, -24); ctx.stroke();
      ctx.fillRect(-210, -28, 420, 10);
      ctx.fillRect(-116, -96, 12, 96); ctx.fillRect(104, -96, 12, 96);
    } else if (key === 'perth') {
      /* Swan Bell Tower glass spire */
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-12, -118); ctx.lineTo(0, -158); ctx.lineTo(12, -118); ctx.lineTo(22, 0); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-48, -86, -12, -116); ctx.moveTo(58, 0); ctx.quadraticCurveTo(48, -86, 12, -116); ctx.stroke();
    } else if (key === 'queenstown') {
      /* The Remarkables jagged alpine range over Lake Wakatipu */
      ctx.beginPath(); ctx.moveTo(-240, 0); ctx.lineTo(-162, -92); ctx.lineTo(-118, -68); ctx.lineTo(-64, -134); ctx.lineTo(-16, -86); ctx.lineTo(42, -144); ctx.lineTo(106, -78); ctx.lineTo(164, -110); ctx.lineTo(240, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'southpacific') {
      /* Bora Bora Mount Otemanu volcanic peak + palms */
      ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(-96, -58); ctx.lineTo(-34, -138); ctx.lineTo(12, -114); ctx.lineTo(54, -124); ctx.lineTo(126, -46); ctx.lineTo(210, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'edinburgh') {
      /* Edinburgh Castle atop Castle Rock crag */
      ctx.beginPath(); ctx.moveTo(-190, 0); ctx.lineTo(-124, -74); ctx.lineTo(124, -74); ctx.lineTo(190, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-76, -118, 44, 46); ctx.fillRect(-24, -134, 48, 62); ctx.fillRect(32, -114, 44, 42);
      ctx.beginPath(); ctx.moveTo(-28, -134); ctx.lineTo(0, -156); ctx.lineTo(28, -134); ctx.closePath(); ctx.fill();
    } else if (key === 'manchester') {
      /* Beetham Tower stepped cantilever + Town Hall spire */
      ctx.fillRect(-68, -144, 34, 144); ctx.fillRect(-68, -144, 48, 66);
      ctx.fillRect(16, -96, 56, 96); ctx.beginPath(); ctx.moveTo(32, -96); ctx.lineTo(44, -152); ctx.lineTo(56, -96); ctx.closePath(); ctx.fill();
    } else if (key === 'dublin') {
      /* Ha'penny Bridge iron arch + Spire of Dublin */
      ctx.beginPath(); ctx.moveTo(-164, 0); ctx.quadraticCurveTo(0, -84, 164, 0); ctx.lineTo(164, -14); ctx.quadraticCurveTo(0, -98, -164, -14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(0, -162); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'barcelona') {
      /* Sagrada Familia iconic tall tapered spires */
      [[-58, 124], [-22, 148], [22, 148], [58, 124]].forEach(function (s) {
        ctx.beginPath(); ctx.moveTo(s[0] - 14, 0); ctx.quadraticCurveTo(s[0] - 11, -s[1] * 0.65, s[0], -s[1]); ctx.quadraticCurveTo(s[0] + 11, -s[1] * 0.65, s[0] + 14, 0); ctx.closePath(); ctx.fill();
      });
      ctx.fillRect(-76, -54, 152, 54);
    } else if (key === 'madrid') {
      /* Puerta de Alcala triple triumphal arch */
      ctx.fillRect(-104, -92, 208, 92);
      ctx.beginPath(); ctx.moveTo(-48, -92); ctx.lineTo(0, -124); ctx.lineTo(48, -92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cutColor;
      [-58, 0, 58].forEach(function (ax) { ctx.beginPath(); ctx.arc(ax, -32, 18, Math.PI, 0); ctx.lineTo(ax + 18, 0); ctx.lineTo(ax - 18, 0); ctx.closePath(); ctx.fill(); });
    } else if (key === 'venice') {
      /* St. Mark's Campanile + Basilica domes */
      ctx.fillRect(-76, -120, 26, 120);
      ctx.beginPath(); ctx.moveTo(-80, -120); ctx.lineTo(-63, -158); ctx.lineTo(-46, -120); ctx.closePath(); ctx.fill();
      ctx.fillRect(-20, -62, 134, 62);
      [8, 48, 88].forEach(function (dx, di) { ctx.beginPath(); ctx.arc(dx, -62, di === 1 ? 26 : 19, Math.PI, 0); ctx.fill(); });
    } else if (key === 'milan') {
      /* Duomo di Milano gothic spires */
      ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-110, -64); ctx.lineTo(0, -118); ctx.lineTo(110, -64); ctx.lineTo(110, 0); ctx.closePath(); ctx.fill();
      for (var ms = -96; ms <= 96; ms += 24) {
        var mh2 = 136 - Math.abs(ms) * 0.55;
        ctx.beginPath(); ctx.moveTo(ms - 4, -50); ctx.lineTo(ms, -mh2); ctx.lineTo(ms + 4, -50); ctx.closePath(); ctx.fill();
      }
    } else if (key === 'berlin') {
      /* Brandenburg Gate + Fernsehturm TV Tower */
      ctx.fillRect(-114, -76, 132, 14); ctx.fillRect(-94, -92, 92, 16);
      [-104, -80, -56, -32, -8, 12].forEach(function (bx) { ctx.fillRect(bx - 4, -64, 8, 64); });
      ctx.fillRect(84, -158, 6, 158); ctx.beginPath(); ctx.arc(87, -112, 18, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'munich') {
      /* Frauenkirche twin onion-domed towers */
      [-46, 46].forEach(function (mx) {
        ctx.fillRect(mx - 18, -124, 36, 124);
        ctx.beginPath(); ctx.arc(mx, -124, 18, Math.PI, 0); ctx.fill();
        ctx.fillRect(mx - 2, -150, 4, 14);
      });
      ctx.fillRect(-46, -68, 92, 68);
    } else if (key === 'vienna') {
      /* St. Stephen's gothic spire + Giant Ferris Wheel */
      ctx.beginPath(); ctx.moveTo(-64, 0); ctx.lineTo(-50, -148); ctx.lineTo(-36, 0); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(62, -68, 48, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(62, -68); ctx.lineTo(82, 0); ctx.stroke();
    } else if (key === 'prague') {
      /* Charles Bridge gothic towers & arched spans */
      ctx.fillRect(-160, -28, 320, 28);
      ctx.fillRect(-84, -104, 32, 104); ctx.beginPath(); ctx.moveTo(-90, -104); ctx.lineTo(-68, -148); ctx.lineTo(-46, -104); ctx.closePath(); ctx.fill();
      ctx.fillRect(52, -96, 30, 96); ctx.beginPath(); ctx.moveTo(46, -96); ctx.lineTo(67, -138); ctx.lineTo(88, -96); ctx.closePath(); ctx.fill();
    } else if (key === 'budapest') {
      /* Hungarian Parliament grand dome + gothic spires */
      ctx.fillRect(-146, -54, 292, 54);
      ctx.beginPath(); ctx.moveTo(-28, -54); ctx.quadraticCurveTo(-24, -118, 0, -148); ctx.quadraticCurveTo(24, -118, 28, -54); ctx.closePath(); ctx.fill();
      [-92, -46, 46, 92].forEach(function (px) { ctx.beginPath(); ctx.moveTo(px - 6, -54); ctx.lineTo(px, -112); ctx.lineTo(px + 6, -54); ctx.closePath(); ctx.fill(); });
    } else if (key === 'lisbon') {
      /* Belem Tower + 25 de Abril suspension bridge */
      ctx.fillRect(-114, -106, 48, 106); ctx.fillRect(-124, -44, 68, 44);
      ctx.fillRect(36, -124, 10, 124); ctx.fillRect(136, -124, 10, 124);
      ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-30, -34); ctx.quadraticCurveTo(41, -120, 41, -120); ctx.quadraticCurveTo(91, -40, 141, -120); ctx.stroke();
      ctx.fillRect(-30, -34, 210, 8);
    } else if (key === 'athens') {
      /* Parthenon Acropolis columns & pediment */
      ctx.fillRect(-122, -16, 244, 16); ctx.fillRect(-112, -94, 224, 14);
      ctx.beginPath(); ctx.moveTo(-124, -94); ctx.lineTo(0, -134); ctx.lineTo(124, -94); ctx.closePath(); ctx.fill();
      for (var ac = -94; ac <= 94; ac += 27) { ctx.fillRect(ac - 5, -82, 10, 66); }
    } else if (key === 'iceland') {
      /* Hallgrimskirkja stepped basalt-column church */
      for (var ic = -6; ic <= 6; ic++) {
        var ih = 152 - Math.abs(ic) * 18;
        ctx.fillRect(ic * 16 - 7, -ih, 13, ih);
      }
    } else if (key === 'nordic') {
      /* Helsinki Cathedral / Nordic waterfront domes */
      ctx.fillRect(-86, -58, 172, 58);
      ctx.beginPath(); ctx.arc(0, -82, 34, Math.PI, 0); ctx.fill();
      ctx.fillRect(-34, -82, 68, 28);
      [-58, 58].forEach(function (nx) { ctx.fillRect(nx - 12, -88, 24, 34); ctx.beginPath(); ctx.arc(nx, -88, 12, Math.PI, 0); ctx.fill(); });
    } else if (key === 'brussels') {
      /* Atomium spheres & diagonal tubes */
      var pts = [[0, -142], [-56, -104], [56, -104], [0, -78], [-56, -46], [56, -46], [0, -18]];
      ctx.lineWidth = 4;
      [[0,1],[0,2],[0,3],[1,4],[2,5],[3,4],[3,5],[4,6],[5,6],[1,3],[2,3]].forEach(function (e) {
        ctx.beginPath(); ctx.moveTo(pts[e[0]][0], pts[e[0]][1]); ctx.lineTo(pts[e[1]][0], pts[e[1]][1]); ctx.stroke();
      });
      pts.forEach(function (pt) { ctx.beginPath(); ctx.arc(pt[0], pt[1], 14, 0, Math.PI * 2); ctx.fill(); });
    } else if (key === 'moscow') {
      /* St. Basil's Cathedral ornate onion domes */
      ctx.fillRect(-74, -64, 148, 64);
      [[-56, 106, 16], [-24, 126, 18], [0, 152, 22], [24, 126, 18], [56, 106, 16]].forEach(function (d) {
        ctx.fillRect(d[0] - d[2] * 0.6, -d[1] + 24, d[2] * 1.2, d[1] - 64);
        ctx.beginPath(); ctx.moveTo(d[0] - d[2], -d[1] + 24); ctx.quadraticCurveTo(d[0] - d[2], -d[1] + 4, d[0], -d[1] - 12); ctx.quadraticCurveTo(d[0] + d[2], -d[1] + 4, d[0] + d[2], -d[1] + 24); ctx.closePath(); ctx.fill();
      });
    } else if (key === 'seattle') {
      /* Space Needle saucer & tripod legs */
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(-8, -54, -10, -110); ctx.lineTo(10, -110); ctx.quadraticCurveTo(8, -54, 36, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -114, 48, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2, -158, 4, 40);
    } else if (key === 'chicago') {
      /* Willis Tower stepped skyscraper + twin antennas */
      ctx.fillRect(-38, -76, 76, 76); ctx.fillRect(-28, -108, 56, 34); ctx.fillRect(-18, -132, 36, 26);
      ctx.fillRect(-12, -160, 3, 30); ctx.fillRect(9, -160, 3, 30);
    } else if (key === 'washington') {
      /* US Capitol Dome + Washington Monument obelisk */
      ctx.fillRect(-130, -48, 176, 48);
      ctx.beginPath(); ctx.arc(-42, -56, 38, Math.PI, 0); ctx.fill();
      ctx.fillRect(-46, -108, 8, 18);
      ctx.beginPath(); ctx.moveTo(82, 0); ctx.lineTo(86, -138); ctx.lineTo(92, -154); ctx.lineTo(98, -138); ctx.lineTo(102, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'boston') {
      /* Zakim Cable-Stayed Bridge twin inverted-Y towers */
      [-58, 58].forEach(function (bx) {
        ctx.beginPath(); ctx.moveTo(bx - 16, 0); ctx.lineTo(bx - 4, -136); ctx.lineTo(bx + 4, -136); ctx.lineTo(bx + 16, 0); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 2;
        [-44, -24, 24, 44].forEach(function (dx) { ctx.beginPath(); ctx.moveTo(bx, -124); ctx.lineTo(bx + dx, -26); ctx.stroke(); });
      });
      ctx.fillRect(-180, -28, 360, 8);
    } else if (key === 'hawaii') {
      /* Diamond Head crater + swaying palm trees */
      ctx.beginPath(); ctx.moveTo(-220, 0); ctx.lineTo(-110, -86); ctx.lineTo(-42, -74); ctx.lineTo(54, -98); ctx.lineTo(136, -54); ctx.lineTo(220, 0); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-142, 0); ctx.quadraticCurveTo(-132, -62, -152, -108); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-168, -106, 20, 5, -0.35, 0, Math.PI * 2); ctx.ellipse(-136, -108, 20, 5, 0.35, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'vegas') {
      /* Stratosphere Tower + desert skyline */
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-6, -118); ctx.lineTo(6, -118); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -120, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2, -156, 4, 34);
      ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(96, -72); ctx.lineTo(140, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'rockies') {
      /* Canadian Rockies / Banff jagged alpine peaks */
      ctx.beginPath(); ctx.moveTo(-240, 0); ctx.lineTo(-152, -104); ctx.lineTo(-96, -56); ctx.lineTo(-32, -142); ctx.lineTo(28, -74); ctx.lineTo(92, -132); ctx.lineTo(156, -68); ctx.lineTo(240, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'montreal') {
      /* Biosphere geodesic dome + skyline */
      ctx.beginPath(); ctx.arc(0, -56, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cutColor; ctx.lineWidth = 2;
      for (var ma = -40; ma <= 40; ma += 20) {
        ctx.beginPath(); ctx.moveTo(ma, -112); ctx.lineTo(ma, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-56, -56 + ma); ctx.lineTo(56, -56 + ma); ctx.stroke();
      }
    } else if (key === 'rio') {
      /* Sugarloaf Mountain + Christ the Redeemer on Corcovado */
      ctx.beginPath(); ctx.moveTo(-200, 0); ctx.quadraticCurveTo(-110, -104, -36, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(74, -92); ctx.lineTo(132, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(70, -138, 8, 48); ctx.fillRect(50, -128, 48, 7);
    } else if (key === 'peru') {
      /* Machu Picchu Huayna Picchu peak + Inca terraces */
      ctx.beginPath(); ctx.moveTo(-220, 0); ctx.lineTo(-112, -62); ctx.lineTo(-28, -142); ctx.lineTo(36, -68); ctx.lineTo(116, -98); ctx.lineTo(220, 0); ctx.closePath(); ctx.fill();
    } else if (key === 'mexico') {
      /* Chichen Itza stepped Mayan pyramid */
      for (var mp = 0; mp < 6; mp++) {
        var mw = 190 - mp * 26, my = -18 - mp * 18;
        ctx.fillRect(-mw / 2, my, mw, 16);
      }
      ctx.fillRect(-20, -142, 40, 22);
    } else if (key === 'buenosaires') {
      /* Obelisco de Buenos Aires */
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-8, -138); ctx.lineTo(0, -158); ctx.lineTo(8, -138); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-130, -46, 38, 46); ctx.fillRect(92, -54, 42, 54);
    } else {
      var winW = 104, winH = 136, wx = -winW / 2, wy = -winH - 12;
      ctx.lineWidth = 3.5; drawRoundedRectPath(ctx, wx, wy, winW, winH, 50); ctx.stroke();
      ctx.lineWidth = 1.6; drawRoundedRectPath(ctx, wx + 8, wy + 8, winW - 16, winH - 16, 42); ctx.stroke();
      ctx.save(); drawRoundedRectPath(ctx, wx + 8, wy + 8, winW - 16, winH - 16, 42); ctx.clip();
      ctx.beginPath(); ctx.moveTo(wx + 8, wy + winH - 28); ctx.lineTo(wx + winW - 14, wy + winH - 44); ctx.lineTo(wx + winW - 8, wy + winH - 36); ctx.lineTo(wx + 8, wy + winH - 14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(-18, wy + 52, 16, 0, Math.PI * 2); ctx.arc(2, wy + 46, 20, 0, Math.PI * 2); ctx.arc(22, wy + 54, 14, 0, Math.PI * 2); ctx.fill();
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
      var lh = 52;
      var lw = Math.round(logoColoured.width * (lh / logoColoured.height));
      ctx.drawImage(logoColoured, x, y, lw, lh);
      var divX = x + lw + 20;
      ctx.strokeStyle = dividerColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(divX, y + 5); ctx.lineTo(divX, y + lh - 5); ctx.stroke();
      if (anniBlue) {
        var ah = 48;
        var aw = Math.round(anniBlue.width * (ah / anniBlue.height));
        ctx.drawImage(anniBlue, divX + 18, y + 2, aw, ah);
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

    /* Adaptively size story & feeling typography so 100% fits with ZERO truncation and NO awkward blank void */
    var startFs = isStory ? 46 : 36;
    if (safeStory.length > 260) startFs = isStory ? 28 : 23;
    else if (safeStory.length > 160) startFs = isStory ? 34 : 28;
    else if (safeStory.length > 80) startFs = isStory ? 40 : 32;

    var storyFontSize = startFs;
    var feelingFontSize = Math.max(16, Math.round(storyFontSize * 0.68));
    var storyLineH, feelingLineH, storyLines, feelingLines, feelingH, quoteMarkH, gapBetween, totalContentH;

    for (var attempt = 0; attempt < 28; attempt++) {
      storyLineH = Math.round(storyFontSize * 1.44);
      ctx.font = '500 ' + storyFontSize + 'px ' + fontSans;
      storyLines = wrapAllLines(ctx, safeStory, contentW - 8);

      feelingFontSize = Math.max(14, Math.min(isStory ? 27 : 22, Math.round(storyFontSize * 0.72)));
      feelingLineH = Math.round(feelingFontSize * 1.42);
      feelingLines = [];
      feelingH = 0;
      if (safeFeeling) {
        ctx.font = '500 ' + feelingFontSize + 'px ' + fontSans;
        feelingLines = wrapAllLines(ctx, safeFeeling, contentW - 34);
        feelingH = 30 + feelingLines.length * feelingLineH;
      }

      quoteMarkH = storyFontSize >= 30 ? 34 : 22;
      gapBetween = safeFeeling ? Math.max(20, Math.round(storyFontSize * 0.9)) : 0;
      totalContentH = quoteMarkH + storyLines.length * storyLineH + gapBetween + feelingH;
      if (totalContentH <= zoneH - 12 || storyFontSize <= 14) break;
      storyFontSize -= 1.5;
    }

    var centerRatio = totalContentH < zoneH * 0.55 ? 0.44 : 0.30;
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
      var fTop = textY - storyLineH + gapBetween + 8;
      if (fTop + feelingH > bottomY) fTop = Math.max(textY - storyLineH + 12, bottomY - feelingH);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(x, fTop + 4, 4, Math.max(24, feelingH - 6));

      ctx.fillStyle = theme.accent;
      ctx.font = '700 15px ' + fontSans;
      ctx.fillText(lang === 'zh-Hant' ? '現在的感受' : 'HOW IT FEELS NOW', x + 20, fTop + 18);

      ctx.fillStyle = theme.subInk;
      ctx.font = '500 ' + feelingFontSize + 'px ' + fontSans;
      var fLineY = fTop + 26 + feelingFontSize;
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

    drawCitySilhouette(ctx, cardX + 1, skyTopY, cardW - 2, skyH, info.destCode, theme.silhouette, theme.silhouetteCut);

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
    ctx.font = '700 20px ' + fontSans;
    var pillW = Math.ceil(ctx.measureText(pillText).width) + 36;
    var pillH = 44, pillX = cardX + cardW - innerPad - pillW, pillY = topY + Math.round((headerH - pillH) / 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 22);
    ctx.fill();
    ctx.fillStyle = theme.walletHeaderInk;
    ctx.textAlign = 'center';
    ctx.fillText(pillText, pillX + pillW / 2, pillY + 29);

    /* Route Strip with dynamic destination silhouette */
    var routeBandY = topY + headerH;
    var routeBandH = isStory ? 268 : 206;
    ctx.save();
    var skyGrad = ctx.createLinearGradient(cardX, routeBandY, cardX, routeBandY + routeBandH);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(cardX, routeBandY, cardW, routeBandH);
    drawCitySilhouette(ctx, cardX, routeBandY, cardW, routeBandH, info.destCode, theme.silhouette, theme.silhouetteCut);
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
    var curY = topY + 46;
    var hdrLogo = theme.isDarkCard ? (assets.logoWhite || assets.logoColoured) : assets.logoColoured;
    var hdrAnni = theme.isDarkCard ? (assets.anniWhite || assets.anniBlue) : assets.anniBlue;
    drawBrandHeaderLockup(ctx, cardX + innerPad, curY, hdrLogo, hdrAnni, theme.divider, theme.accent, fontDisplay);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.mutedInk;
    ctx.font = '700 17px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '護照內頁 · 10' : 'PASSPORT · PAGE 10', cardX + cardW - innerPad, curY + 32);

    /* Authentic Japan Landing Permission Serrated Sticker (keepsake edition) */
    var stW = contentW;
    var stH = isStory ? 632 : 526;
    var stX = cardX + innerPad;
    var stY = curY + (isStory ? 72 : 60);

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

    drawCitySilhouette(ctx, artX, artY, artW, artH, info.destCode, theme.silhouette, theme.silhouetteCut);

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

    drawCitySilhouette(ctx, cardX + innerPad, iataBoxY + 20, contentW, iataBoxH - 20, info.destCode, theme.silhouette, theme.passBg);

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

    /* Single Corner 10 medallion */
    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, headerH, 26); ctx.clip();
    var medR = isStory ? 114 : 98;
    ctx.beginPath(); ctx.arc(cardX + cardW - 14, topY + 24, medR, 0, Math.PI * 2);
    ctx.fillStyle = theme.medallionBg || theme.accent; ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cardX + cardW - 14, topY + 24, medR - 9, 0, Math.PI * 2); ctx.stroke();
    if (assets.anniWhite) {
      var mh = isStory ? 60 : 50, mw = Math.round(assets.anniWhite.width * (mh / assets.anniWhite.height));
      ctx.drawImage(assets.anniWhite, cardX + cardW - mw - 26, topY + 34, mw, mh);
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
  function renderPassportPageStamp(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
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

    var heroTop = curY + (isStory ? 84 : 68);
    var heroH = isStory ? 270 : 210;

    drawCitySilhouette(ctx, cardX + 22, heroTop, cardW - 44, heroH, info.destCode, theme.silhouette, theme.silhouetteCut);

    /* Tilted Ink Entry Stamp on top-right (respects origin blank vs provided!) */
    ctx.save();
    var stampCx = cardX + cardW - innerPad - 98;
    var stampCy = heroTop + (isStory ? 102 : 84);
    ctx.translate(stampCx, stampCy);
    ctx.rotate(-0.14);
    ctx.strokeStyle = theme.stampRed;
    ctx.lineWidth = 3.2;
    drawRoundedRectPath(ctx, -98, -54, 196, 108, 16); ctx.stroke();
    ctx.lineWidth = 1.2;
    drawRoundedRectPath(ctx, -90, -46, 180, 92, 11); ctx.stroke();
    ctx.fillStyle = theme.stampRed;
    ctx.textAlign = 'center';
    ctx.font = '700 15px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '出境印記' : 'IMMIGRATION', 0, -20);
    ctx.font = '800 30px ' + fontDisplay;
    ctx.fillText((info.destCode || (info.destCity || '').slice(0, 6).toUpperCase()) + ' · ' + info.yearStr, 0, 14);
    ctx.font = '700 13px ' + fontSans;
    var stampSub = (info.hasRoute && info.distKm > 0)
      ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity) + ' · ' + formatKm(info.distKm) + ' KM')
      : (info.hasRoute ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity)) : 'AVIATION COLLECTIVE HK');
    ctx.fillText(stampSub, 0, 36);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.font = '700 16px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '目的地 / DESTINATION' : 'DESTINATION / ENTRY', cardX + innerPad, heroTop + 44);
    ctx.fillStyle = theme.titleInk;
    drawFittedValue(ctx, info.destCity || info.destCode || '', cardX + innerPad, heroTop + (isStory ? 120 : 102), contentW - 224, isStory ? 66 : 54, 34, 1, '800', fontDisplay);
    ctx.fillStyle = theme.subInk;
    ctx.font = '600 22px ' + fontSans;
    var routeSub = info.hasRoute
      ? ((info.originCode || info.originCity) + ' → ' + (info.destCode || info.destCity) + (info.distKm > 0 ? ' · ' + formatKm(info.distKm) + ' KM' : ''))
      : (info.destCode || '');
    if (routeSub) ctx.fillText(routeSub, cardX + innerPad, heroTop + (isStory ? 160 : 138));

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

    drawCitySilhouette(ctx, cardX + 24, topY + 60, cardW - 48, artH - 60, info.destCode, theme.silhouette, theme.silhouetteCut);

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
    if (optsOrTheme && typeof optsOrTheme === 'object') {
      if (LAYOUTS.indexOf(optsOrTheme.layout) !== -1) layout = optsOrTheme.layout;
      if (THEMES[optsOrTheme.color]) color = optsOrTheme.color;
      if (optsOrTheme.variant && LAYOUT_VARIANTS[layout] && LAYOUT_VARIANTS[layout].indexOf(optsOrTheme.variant) !== -1) {
        variant = optsOrTheme.variant;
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
    return { layout: layout, variant: variant, color: color };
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
      var fontDisplay = lang === 'zh-Hant'
        ? '"Noto Sans TC", "PingFang HK", "Plus Jakarta Sans", sans-serif'
        : '"Plus Jakarta Sans", "Inter", sans-serif';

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
        } else {
          renderPassportPageStamp(ctx, W, H, info, renderTheme, assets, lang, isStory, fontSans, fontDisplay);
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

  function canvasToPngBlob(canvas, cb) {
    if (canvas && typeof canvas.toBlob === 'function') {
      canvas.toBlob(function (blob) { cb(blob || null); }, 'image/png');
    } else if (canvas && typeof canvas.toDataURL === 'function') {
      try {
        var dataUrl = canvas.toDataURL('image/png');
        var parts = dataUrl.split(',');
        var bin = atob(parts[1]);
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        cb(new Blob([arr], { type: 'image/png' }));
      } catch (e) { cb(null); }
    } else {
      cb(null);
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

  function shareBlobOrFallback(blob, filename, fallbackCanvas, onFallbackDownload) {
    if (blob && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
      var file = new File([blob], filename, { type: 'image/png' });
      /* Pass ONLY files (no title/text) so iOS/Android share the actual PNG image instead of copying a text title */
      var shareData = { files: [file] };
      try {
        if (navigator.canShare(shareData)) {
          navigator.share(shareData).catch(function (err) {
            if (err && err.name !== 'AbortError') {
              downloadBlob(blob, filename, fallbackCanvas);
              if (onFallbackDownload) onFallbackDownload();
            }
          });
          return true;
        }
      } catch (e) {}
    }
    downloadBlob(blob, filename, fallbackCanvas);
    if (onFallbackDownload) onFallbackDownload();
    return false;
  }

  function shareToStoryOrFallback(dot, lang, themeOrFallback, formatOrFallback, maybeFallback) {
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
      canvasToPngBlob(canvas, function (blob) {
        shareBlobOrFallback(blob, filename, canvas, onFallbackDownload);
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

  global.ACHK_CARD = {
    LAYOUTS: LAYOUTS,
    LAYOUT_VARIANTS: LAYOUT_VARIANTS,
    isJapanDestination: isJapanDestination,
    DEFAULT_VARIANTS: DEFAULT_VARIANTS,
    THEMES: THEMES,
    truncateStory: truncateStory,
    haversineKm: haversineKm,
    getDisplayDomain: getDisplayDomain,
    renderCardCanvas: renderCardCanvas,
    canvasToPngBlob: canvasToPngBlob,
    downloadBlob: downloadBlob,
    downloadCanvas: downloadCanvas,
    shareBlobOrFallback: shareBlobOrFallback,
    shareToStoryOrFallback: shareToStoryOrFallback,
    formatCardCopyText: formatCardCopyText
  };
})(window);
