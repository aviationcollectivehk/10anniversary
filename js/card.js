/* In-browser archival keepsake travel card generator (v42)
   Canvas 1080x1920 (9:16 Instagram Story) & 1080x1350 (4:5 Feed post).
   4 distinct collectible aviation paper formats:
   - 'paper'    : Boarding Pass (Modern editorial pass with full-bleed scenic sky banner & corner 10 medallion)
   - 'dusk'     : Passport (Security-tinted visa page with custom circular route entry stamp & guilloche watermark)
   - 'golden'   : Postcard (Vintage Par Avion kraft postcard with perforated 10 postage stamp & postal wave marks)
   - 'obsidian' : Baggage Tag (Modern minimalist monochrome priority hang-tag with eyelet punch & bold IATA banner)
   All 4 formats feature 31 bespoke city silhouettes (+ aircraft cabin window default) and a real scannable QR code. */
(function (global) {
  'use strict';

  var cachedLogoColoured = null;
  var cachedLogoWhite = null;
  var cachedAnniBlue = null;
  var cachedAnniWhite = null;
  var assetsLoaded = false;
  var assetQueue = [];

  var THEMES = {
    paper: {
      style: 'boarding',
      coverBg: '#E4DDD0',
      coverBgEnd: '#D1C5B2',
      coverInk: 'rgba(62, 52, 40, 0.56)',
      coverLine: 'rgba(20, 94, 128, 0.14)',
      passBg: '#FAF6EE',
      passBgEnd: '#F3ECE0',
      passStroke: 'rgba(26, 30, 36, 0.12)',
      passShadow: 'rgba(34, 27, 19, 0.18)',
      medallionBg: '#145E80',
      topBar: '#145E80',
      skyTop: '#E9F1F6',
      skyBot: '#D8E7F0',
      skyCodeInk: '#12212E',
      skyCityInk: '#385266',
      skyAccent: '#145E80',
      skyArc: 'rgba(20, 94, 128, 0.34)',
      silhouette: 'rgba(20, 94, 128, 0.17)',
      silhouetteCut: '#DCE9F1',
      titleInk: '#14191F',
      bodyInk: '#1F252D',
      subInk: '#454E59',
      mutedInk: '#68717D',
      accent: '#145E80',
      divider: 'rgba(26, 30, 36, 0.11)',
      barcodeInk: 'rgba(20, 25, 31, 0.84)',
      airmailTrim: false,
      grainAlpha: 0.045
    },
    dusk: {
      style: 'passport',
      coverBg: '#0E2438',
      coverBgEnd: '#071524',
      coverInk: 'rgba(232, 214, 178, 0.68)',
      coverLine: 'rgba(218, 194, 148, 0.22)',
      passBg: '#F6F1E5',
      passBgEnd: '#EDE5D4',
      passStroke: 'rgba(24, 52, 82, 0.18)',
      passShadow: 'rgba(3, 10, 18, 0.52)',
      stampInk: 'rgba(20, 94, 128, 0.78)',
      stampRed: 'rgba(156, 54, 48, 0.72)',
      guilloche: 'rgba(20, 94, 128, 0.08)',
      silhouette: 'rgba(20, 94, 128, 0.12)',
      silhouetteCut: '#F2ECE0',
      titleInk: '#132436',
      bodyInk: '#1D2B38',
      subInk: '#425263',
      mutedInk: '#647384',
      accent: '#145E80',
      divider: 'rgba(20, 52, 82, 0.14)',
      barcodeInk: 'rgba(19, 36, 54, 0.84)',
      airmailTrim: false,
      grainAlpha: 0.04
    },
    golden: {
      style: 'postcard',
      coverBg: '#34271C',
      coverBgEnd: '#201810',
      coverInk: 'rgba(238, 222, 196, 0.62)',
      coverLine: 'rgba(238, 222, 196, 0.14)',
      passBg: '#F5E9D6',
      passBgEnd: '#EAD9BE',
      passStroke: 'rgba(54, 40, 26, 0.18)',
      passShadow: 'rgba(14, 9, 5, 0.46)',
      skyTop: '#E5CFAF',
      skyBot: '#D5B88E',
      skyCodeInk: '#261A10',
      skyCityInk: '#5A412A',
      skyAccent: '#8C4327',
      skyArc: 'rgba(140, 67, 39, 0.40)',
      silhouette: 'rgba(84, 54, 26, 0.20)',
      silhouetteCut: '#D9BE96',
      stampBg: '#145E80',
      titleInk: '#241910',
      bodyInk: '#2E2116',
      subInk: '#594533',
      mutedInk: '#7A644E',
      accent: '#8C4327',
      divider: 'rgba(46, 33, 22, 0.15)',
      barcodeInk: 'rgba(36, 25, 16, 0.84)',
      airmailTrim: true,
      grainAlpha: 0.06
    },
    obsidian: {
      style: 'tag',
      coverBg: '#14161A',
      coverBgEnd: '#0A0B0E',
      coverInk: 'rgba(236, 234, 228, 0.54)',
      coverLine: 'rgba(255, 255, 255, 0.10)',
      passBg: '#F6F5F2',
      passBgEnd: '#ECEAE4',
      passStroke: 'rgba(255, 255, 255, 0.14)',
      passShadow: 'rgba(0, 0, 0, 0.64)',
      skyTop: '#1A1E24',
      skyBot: '#252B33',
      skyCodeInk: '#F7F5F0',
      skyCityInk: '#C4CBD4',
      skyAccent: '#8BBCD4',
      skyArc: 'rgba(139, 188, 212, 0.44)',
      silhouette: 'rgba(247, 245, 240, 0.14)',
      silhouetteCut: '#21272F',
      titleInk: '#14171C',
      bodyInk: '#1E2229',
      subInk: '#4A505A',
      mutedInk: '#6E747E',
      accent: '#145E80',
      divider: 'rgba(20, 23, 28, 0.12)',
      barcodeInk: 'rgba(20, 23, 28, 0.88)',
      airmailTrim: false,
      grainAlpha: 0.045
    }
  };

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
    ctx.fillText('2016 · 2026', W / 2, isStory ? 148 : 54);
    ctx.fillText(lang === 'zh-Hant' ? '紙上重逢' : 'SOME PAPER STILL TRAVELS', W / 2, isStory ? H - 108 : H - 36);
    ctx.restore();
  }

  function getCitySilhouetteKey(code) {
    var c = String(code || '').toUpperCase();
    var map = {
      NRT: 'tokyo', HND: 'tokyo', TYO: 'tokyo',
      KIX: 'osaka', ITM: 'osaka', OSA: 'osaka',
      CTS: 'sapporo', SPK: 'sapporo',
      FUK: 'fukuoka', OKA: 'okinawa',
      ICN: 'seoul', GMP: 'seoul', SEL: 'seoul',
      TPE: 'taipei', TSA: 'taipei', KHH: 'kaohsiung',
      SIN: 'singapore', BKK: 'bangkok', DMK: 'bangkok',
      KUL: 'kl', MNL: 'manila', SGN: 'saigon',
      PVG: 'shanghai', SHA: 'shanghai',
      PEK: 'beijing', PKX: 'beijing', HKG: 'hongkong',
      SYD: 'sydney', MEL: 'melbourne', AKL: 'auckland',
      LHR: 'london', LGW: 'london', STN: 'london', LCY: 'london', LON: 'london',
      CDG: 'paris', ORY: 'paris', PAR: 'paris',
      FCO: 'rome', CIA: 'rome', ROM: 'rome',
      AMS: 'amsterdam', ZRH: 'swiss', GVA: 'swiss', FRA: 'frankfurt',
      DXB: 'dubai',
      JFK: 'newyork', EWR: 'newyork', LGA: 'newyork', NYC: 'newyork',
      SFO: 'sanfrancisco', YYZ: 'toronto', YVR: 'vancouver', LAX: 'la'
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
      ctx.beginPath(); ctx.moveTo(-66, 0); ctx.lineTo(-66, -108); ctx.lineTo(-30, -138); ctx.lineTo(-30, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-52, -152, 3, 24); ctx.fillRect(-44, -152, 3, 24);
      ctx.fillRect(10, -134, 34, 134); ctx.fillRect(16, -146, 22, 12);
      ctx.fillRect(-114, -64, 30, 64); ctx.fillRect(60, -80, 32, 80);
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
    var zoneH = bottomY - topY;
    var storyFontSize = isStory ? 48 : 38;
    if (storyText.length > 180) storyFontSize = isStory ? 32 : 27;
    else if (storyText.length > 110) storyFontSize = isStory ? 37 : 31;
    else if (storyText.length > 55) storyFontSize = isStory ? 43 : 35;

    var storyLineH = Math.round(storyFontSize * 1.44);
    ctx.font = '500 ' + storyFontSize + 'px ' + fontSans;
    var maxStoryLines = isStory ? (feelingText ? 8 : 11) : (feelingText ? 5 : 8);
    var storyLines = wrapLines(ctx, storyText, contentW - 8, maxStoryLines);

    var feelingFontSize = isStory ? 27 : 22;
    var feelingLineH = Math.round(feelingFontSize * 1.44);
    var feelingLines = [];
    var feelingH = 0;
    if (feelingText) {
      ctx.font = '500 ' + feelingFontSize + 'px ' + fontSans;
      feelingLines = wrapLines(ctx, feelingText, contentW - 36, isStory ? 4 : 3);
      feelingH = 36 + feelingLines.length * feelingLineH;
    }

    var quoteMarkH = 38;
    var gapBetween = feelingText ? 42 : 0;
    var totalContentH = quoteMarkH + storyLines.length * storyLineH + gapBetween + feelingH;
    var blockStartY = topY + Math.max(0, Math.round((zoneH - totalContentH) * 0.34));

    /* Optional subtle passport / postcard writing rules */
    if (lined) {
      ctx.save();
      ctx.strokeStyle = theme.divider;
      ctx.lineWidth = 1;
      for (var ly = blockStartY + quoteMarkH + storyFontSize + 10; ly < bottomY - 12; ly += storyLineH) {
        ctx.beginPath(); ctx.moveTo(x, ly); ctx.lineTo(x + contentW, ly); ctx.stroke();
      }
      ctx.restore();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.34;
    ctx.font = '700 82px Georgia, serif';
    ctx.fillText('“', x - 6, blockStartY + 42);
    ctx.globalAlpha = 1;

    var textY = blockStartY + quoteMarkH + storyFontSize;
    ctx.fillStyle = theme.bodyInk;
    ctx.font = '500 ' + storyFontSize + 'px ' + fontSans;
    for (var sIdx = 0; sIdx < storyLines.length; sIdx++) {
      ctx.fillText(storyLines[sIdx], x, textY);
      textY += storyLineH;
    }

    if (feelingText && feelingLines.length) {
      var fTop = textY + (gapBetween - storyLineH) + 30;
      if (fTop + feelingH > bottomY) fTop = bottomY - feelingH;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(x, fTop + 4, 4, feelingH - 6);

      ctx.fillStyle = theme.accent;
      ctx.font = '700 16px ' + fontSans;
      ctx.fillText(lang === 'zh-Hant' ? '現在的感受' : 'HOW IT FEELS NOW', x + 22, fTop + 20);

      ctx.fillStyle = theme.subInk;
      ctx.font = '500 ' + feelingFontSize + 'px ' + fontSans;
      var fLineY = fTop + 28 + feelingFontSize;
      for (var fIdx = 0; fIdx < feelingLines.length; fIdx++) {
        ctx.fillText(feelingLines[fIdx], x + 22, fLineY);
        fLineY += feelingLineH;
      }
    }
  }

  function drawFooterStubContent(ctx, cardX, stubY, cardW, stubH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay) {
    var qrSize = isStory ? 164 : 138;
    var qrX = cardX + cardW - innerPad - qrSize;
    var qrY = stubY + Math.round((stubH - qrSize - 24) / 2);
    drawQrCode(ctx, qrX, qrY, qrSize, info.qrUrl, theme.titleInk);

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.mutedInk;
    ctx.font = '700 13px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '掃碼閱讀' : 'SCAN', qrX + qrSize / 2, qrY + qrSize + 20);

    var leftStubW = qrX - (cardX + innerPad) - 42;
    var stubTitleY = stubY + (isStory ? 54 : 44);
    var stubHeading = (info.destCode && !info.isHkgDest)
      ? (info.originCode + ' → ' + info.destCode + ' · ' + info.yearStr)
      : (truncateStory(info.destCity || info.destCode || 'HKG', 18) + ' · ' + info.yearStr);
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.titleInk;
    ctx.font = '700 ' + (isStory ? 28 : 24) + 'px ' + fontDisplay;
    ctx.fillText(stubHeading, cardX + innerPad, stubTitleY);

    var barcodeY = stubTitleY + (isStory ? 24 : 18);
    var barcodeH = isStory ? 70 : 56;
    drawBarcodeStub(ctx, cardX + innerPad, barcodeY, Math.min(440, leftStubW), barcodeH, info.serialCode + info.authorStr, theme.barcodeInk);

    ctx.fillStyle = theme.mutedInk;
    ctx.font = '600 16px ' + fontSans;
    ctx.fillText(info.serialCode, cardX + innerPad, barcodeY + barcodeH + 28);
  }

  function drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, cols, theme, fontSans) {
    var colW = contentW / cols.length;
    ctx.textAlign = 'left';
    for (var c = 0; c < cols.length; c++) {
      var cx = cardX + innerPad + c * colW;
      if (c > 0) {
        ctx.strokeStyle = theme.divider;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(cx - 16, metaY); ctx.lineTo(cx - 16, metaY + 54); ctx.stroke();
      }
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '700 15px ' + fontSans;
      ctx.fillText(cols[c].lbl, cx, metaY + 17);
      ctx.fillStyle = theme.titleInk;
      ctx.font = '700 24px ' + fontSans;
      ctx.fillText(cols[c].val, cx, metaY + 50);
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
    if (info.destCode && !info.isHkgDest) {
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.skyCodeInk;
      ctx.font = '800 ' + (isStory ? 72 : 60) + 'px ' + fontDisplay;
      ctx.fillText(info.originCode, cardX + innerPad, routeY);
      ctx.fillStyle = theme.skyCityInk;
      ctx.font = '600 22px ' + fontSans;
      ctx.fillText(info.originCity, cardX + innerPad + 2, routeY + 36);

      ctx.textAlign = 'right';
      ctx.fillStyle = theme.skyCodeInk;
      ctx.font = '800 ' + (isStory ? 72 : 60) + 'px ' + fontDisplay;
      ctx.fillText(info.destCode, cardX + cardW - innerPad, routeY);
      ctx.fillStyle = theme.skyCityInk;
      ctx.font = '600 22px ' + fontSans;
      ctx.fillText(truncateStory(info.destCity, 20), cardX + cardW - innerPad - 2, routeY + 36);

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
      ctx.font = '800 ' + (isStory ? 64 : 52) + 'px ' + fontDisplay;
      ctx.fillText(truncateStory(info.destCity || info.destCode || 'Hong Kong', 22), cardX + innerPad, skyTopY + (isStory ? 128 : 108));
      if (info.destCode) {
        ctx.textAlign = 'right';
        ctx.fillStyle = theme.skyAccent;
        ctx.font = '800 ' + (isStory ? 56 : 46) + 'px ' + fontDisplay;
        ctx.fillText(info.destCode, cardX + cardW - innerPad, skyTopY + (isStory ? 126 : 106));
      }
    }
  }

  /* Format 1: Modern Editorial Boarding Pass ('paper') */
  function renderBoardingPass(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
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
    drawBrandHeaderLockup(ctx, cardX + innerPad, logoY, assets.logoColoured, assets.anniBlue, theme.divider, theme.accent, fontDisplay);

    /* Corner 10 medallion */
    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, headerH, 26); ctx.clip();
    var medR = isStory ? 114 : 98;
    ctx.beginPath(); ctx.arc(cardX + cardW - 14, topY + 24, medR, 0, Math.PI * 2);
    ctx.fillStyle = theme.medallionBg; ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cardX + cardW - 14, topY + 24, medR - 9, 0, Math.PI * 2); ctx.stroke();
    if (assets.anniWhite) {
      var mh = isStory ? 60 : 50, mw = Math.round(assets.anniWhite.width * (mh / assets.anniWhite.height));
      ctx.drawImage(assets.anniWhite, cardX + cardW - mw - 26, topY + 34, mw, mh);
    }
    ctx.restore();

    var skyTopY = topY + headerH, skyH = isStory ? 292 : 224;
    drawScenicRouteBand(ctx, cardX, skyTopY, cardW, skyH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay);

    var metaY = skyTopY + skyH + (isStory ? 34 : 24);
    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '出發年份' : 'YEAR', val: info.yearStr },
      { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: truncateStory(info.reasonLabel || '-', 20) },
      { lbl: lang === 'zh-Hant' ? '旅客' : 'PASSENGER', val: truncateStory(info.authorStr, 18) }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 80 : 70);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 30, topY + mainH - 36, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, false);
    drawFooterStubContent(ctx, cardX, stubY, cardW, stubH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay);
  }

  /* Format 2: Archival Passport Visa Page ('dusk') */
  function renderPassportPage(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 76, cardX = padX, cardW = W - padX * 2, innerPad = 58, contentW = cardW - innerPad * 2;
    var topY = isStory ? 216 : 82, cardH = isStory ? 1472 : 1184;

    fillPaperPanel(ctx, cardX, topY, cardW, cardH, 24, theme, null);

    /* Subtle passport security guilloche rings + inner security border */
    ctx.save();
    drawRoundedRectPath(ctx, cardX, topY, cardW, cardH, 24); ctx.clip();
    ctx.strokeStyle = theme.guilloche; ctx.lineWidth = 1.5;
    for (var r = 140; r <= 420; r += 46) {
      ctx.beginPath(); ctx.arc(cardX + cardW * 0.5, topY + cardH * 0.48, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(20, 94, 128, 0.22)'; ctx.lineWidth = 1.4;
    drawRoundedRectPath(ctx, cardX + 20, topY + 20, cardW - 40, cardH - 40, 14); ctx.stroke();
    ctx.restore();

    /* Top Passport Header: ACHK | 10 + Page 10 indicator */
    var curY = topY + 52;
    drawBrandHeaderLockup(ctx, cardX + innerPad, curY, assets.logoColoured, assets.anniBlue, theme.divider, theme.accent, fontDisplay);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.mutedInk;
    ctx.font = '700 18px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '簽證頁 · 10' : 'VISA PAGE · 10', cardX + cardW - innerPad, curY + 34);

    /* Passport Entry Stamp + Destination Block */
    var heroTop = curY + (isStory ? 84 : 68);
    var heroH = isStory ? 270 : 210;

    /* Subtle city silhouette watermark behind destination */
    drawCitySilhouette(ctx, cardX + 22, heroTop, cardW - 44, heroH, info.destCode, theme.silhouette, theme.silhouetteCut);

    /* Authentic Tilted Ink Entry Stamp on top-right */
    ctx.save();
    var stampCx = cardX + cardW - innerPad - 98;
    var stampCy = heroTop + (isStory ? 102 : 84);
    ctx.translate(stampCx, stampCy);
    ctx.rotate(-0.14);
    ctx.strokeStyle = theme.stampRed;
    ctx.lineWidth = 3.2;
    drawRoundedRectPath(ctx, -96, -54, 192, 108, 16); ctx.stroke();
    ctx.lineWidth = 1.2;
    drawRoundedRectPath(ctx, -88, -46, 176, 92, 11); ctx.stroke();
    ctx.fillStyle = theme.stampRed;
    ctx.textAlign = 'center';
    ctx.font = '700 15px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '出境印記' : 'IMMIGRATION', 0, -20);
    ctx.font = '800 32px ' + fontDisplay;
    ctx.fillText((info.destCode || 'HKG') + ' · ' + info.yearStr, 0, 14);
    ctx.font = '700 14px ' + fontSans;
    ctx.fillText(info.distKm > 0 ? ('HKG → ' + info.destCode + ' · ' + formatKm(info.distKm) + ' KM') : 'AVIATION COLLECTIVE HK', 0, 36);
    ctx.restore();

    /* Left Destination Display */
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.font = '700 16px ' + fontSans;
    ctx.fillText(lang === 'zh-Hant' ? '目的地 / DESTINATION' : 'DESTINATION / ENTRY', cardX + innerPad, heroTop + 44);
    ctx.fillStyle = theme.titleInk;
    ctx.font = '800 ' + (isStory ? 66 : 54) + 'px ' + fontDisplay;
    ctx.fillText(truncateStory(info.destCity || info.destCode || 'Hong Kong', 14), cardX + innerPad, heroTop + (isStory ? 120 : 102));
    ctx.fillStyle = theme.subInk;
    ctx.font = '600 22px ' + fontSans;
    var routeSub = (info.destCode && !info.isHkgDest)
      ? (info.originCode + ' → ' + info.destCode + (info.distKm > 0 ? ' · ' + formatKm(info.distKm) + ' KM' : ''))
      : (info.destCode || 'HKG');
    ctx.fillText(routeSub, cardX + innerPad, heroTop + (isStory ? 160 : 138));

    /* Passport form hairline + 3-col data */
    var metaY = heroTop + heroH + 16;
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, metaY - 16); ctx.lineTo(cardX + cardW - innerPad, metaY - 16); ctx.stroke();

    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '年份 / YEAR' : 'YEAR', val: info.yearStr },
      { lbl: lang === 'zh-Hant' ? '旅程 / CHAPTER' : 'CHAPTER', val: truncateStory(info.reasonLabel || '-', 18) },
      { lbl: lang === 'zh-Hant' ? '持證人 / HOLDER' : 'HOLDER', val: truncateStory(info.authorStr, 16) }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 80 : 70);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    /* Story Body with subtle passport journal lines */
    var stubH = isStory ? 236 : 196;
    var stubTopY = topY + cardH - stubH;
    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 28, stubTopY - 26, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, true);

    /* Passport Bottom Zone: MRZ-style tracked serial + Barcode + QR */
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, stubTopY); ctx.lineTo(cardX + cardW - innerPad, stubTopY); ctx.stroke();
    drawFooterStubContent(ctx, cardX, stubTopY + 4, cardW, stubH - 12, innerPad, info, theme, lang, isStory, fontSans, fontDisplay);
  }

  /* Format 3: Vintage Airmail Postcard ('golden') */
  function renderAirmailPostcard(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 72, cardX = padX, cardW = W - padX * 2, innerPad = 56, contentW = cardW - innerPad * 2;
    var topY = isStory ? 216 : 82, cardH = isStory ? 1472 : 1184;

    fillPaperPanel(ctx, cardX, topY, cardW, cardH, 20, theme, null);

    /* Top Panoramic Vintage Travel Poster Art Band */
    var artPad = 24;
    var artX = cardX + artPad, artY = topY + artPad, artW = cardW - artPad * 2;
    var artH = isStory ? 350 : 272;
    ctx.save();
    drawRoundedRectPath(ctx, artX, artY, artW, artH, 12); ctx.clip();
    var artGrad = ctx.createLinearGradient(artX, artY, artX, artY + artH);
    artGrad.addColorStop(0, theme.skyTop);
    artGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = artGrad;
    ctx.fillRect(artX, artY, artW, artH);

    drawCitySilhouette(ctx, artX, artY, artW, artH, info.destCode, theme.silhouette, theme.silhouetteCut);

    /* Vintage Postcard Top-Left Logo + Par Avion Stamp */
    if (assets.logoColoured) {
      var lh = 44, lw = Math.round(assets.logoColoured.width * (lh / assets.logoColoured.height));
      ctx.drawImage(assets.logoColoured, artX + 30, artY + 26, lw, lh);
    }

    /* Perforated Postage Stamp Box on Top-Right with the 10 Mark */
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
    ctx.fillStyle = 'rgba(250, 246, 238, 0.85)';
    ctx.textAlign = 'center';
    ctx.font = '700 12px ' + fontSans;
    ctx.fillText('PAR AVION', stX + stW / 2, stY + stH - 14);

    /* Wavy postal cancellation lines brushing left of the stamp */
    ctx.strokeStyle = 'rgba(46, 33, 22, 0.30)';
    ctx.lineWidth = 2;
    for (var wv = 0; wv < 3; wv++) {
      var wy = stY + 34 + wv * 18;
      ctx.beginPath();
      ctx.moveTo(stX - 90, wy);
      ctx.bezierCurveTo(stX - 64, wy - 8, stX - 38, wy + 8, stX - 10, wy);
      ctx.stroke();
    }

    /* Bold Vintage Destination Title inside the Panoramic Banner */
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.skyCodeInk;
    ctx.font = '800 ' + (isStory ? 70 : 58) + 'px ' + fontDisplay;
    ctx.fillText(truncateStory(info.destCity || info.destCode || 'Hong Kong', 16), artX + 32, artY + artH - 68);
    ctx.fillStyle = theme.skyAccent;
    ctx.font = '700 21px ' + fontSans;
    var postMeta = (info.destCode && !info.isHkgDest ? (info.originCode + ' → ' + info.destCode + ' · ') : '') + info.yearStr + (info.distKm > 0 ? ' · ' + formatKm(info.distKm) + ' KM' : '');
    ctx.fillText(postMeta, artX + 34, artY + artH - 30);
    ctx.restore();

    /* Postcard Metadata Line */
    var metaY = artY + artH + (isStory ? 34 : 24);
    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '寄件人' : 'FROM', val: truncateStory(info.authorStr, 18) },
      { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: truncateStory(info.reasonLabel || '-', 20) },
      { lbl: lang === 'zh-Hant' ? '年份' : 'YEAR', val: info.yearStr }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 80 : 68);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    var stubH = isStory ? 236 : 196;
    var stubTopY = topY + cardH - stubH;
    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 26, stubTopY - 24, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, true);

    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, stubTopY); ctx.lineTo(cardX + cardW - innerPad, stubTopY); ctx.stroke();
    drawFooterStubContent(ctx, cardX, stubTopY + 4, cardW, stubH - 12, innerPad, info, theme, lang, isStory, fontSans, fontDisplay);
  }

  /* Format 4: Modern Minimalist Monochrome Baggage Tag ('obsidian') */
  function renderBaggageTag(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay) {
    var padX = 76, cardX = padX, cardW = W - padX * 2, innerPad = 56, contentW = cardW - innerPad * 2;
    var topY = isStory ? 210 : 80, stubH = isStory ? 248 : 204, stubGap = 16;
    var totalH = isStory ? 1480 : 1188, mainH = totalH - stubH - stubGap, stubY = topY + mainH + stubGap;

    fillPaperPanel(ctx, cardX, topY, cardW, mainH, 28, theme, null);
    fillPaperPanel(ctx, cardX, stubY, cardW, stubH, 24, theme, null);

    /* Top Priority Hang-Tag Punch Hole & Reinforced Ring */
    var holeY = topY + 48;
    ctx.save();
    ctx.fillStyle = theme.coverBg;
    ctx.beginPath(); ctx.arc(cardX + cardW / 2, holeY, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20, 23, 28, 0.24)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cardX + cardW / 2, holeY, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    /* Left & Right Minimal Brand Marks flanking the eyelet */
    if (assets.logoColoured) {
      var lh = 42, lw = Math.round(assets.logoColoured.width * (lh / assets.logoColoured.height));
      ctx.drawImage(assets.logoColoured, cardX + innerPad, topY + 30, lw, lh);
    }
    if (assets.anniBlue) {
      var ah = 42, aw = Math.round(assets.anniBlue.width * (ah / assets.anniBlue.height));
      ctx.drawImage(assets.anniBlue, cardX + cardW - innerPad - aw, topY + 28, aw, ah);
    }

    /* Dramatic Monochrome Charcoal IATA Hero Strip with City Silhouette */
    var skyTopY = topY + (isStory ? 104 : 92);
    var skyH = isStory ? 316 : 240;
    drawScenicRouteBand(ctx, cardX, skyTopY, cardW, skyH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay);

    /* Bold Priority Metadata Row */
    var metaY = skyTopY + skyH + (isStory ? 34 : 24);
    drawMetadataRow(ctx, cardX, innerPad, contentW, metaY, [
      { lbl: lang === 'zh-Hant' ? '年份' : 'YEAR', val: info.yearStr },
      { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: truncateStory(info.reasonLabel || '-', 20) },
      { lbl: lang === 'zh-Hant' ? '旅客' : 'PASSENGER', val: truncateStory(info.authorStr, 18) }
    ], theme, fontSans);

    var bodyDivY = metaY + (isStory ? 80 : 68);
    ctx.strokeStyle = theme.divider; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cardX + innerPad, bodyDivY); ctx.lineTo(cardX + cardW - innerPad, bodyDivY); ctx.stroke();

    drawStoryBody(ctx, cardX + innerPad, bodyDivY + 28, topY + mainH - 36, contentW, info.storyText, info.feelingText, theme, lang, isStory, fontSans, false);

    /* Perforated tear line & detached baggage-claim stub */
    ctx.save();
    ctx.strokeStyle = theme.coverInk; ctx.lineWidth = 2; ctx.setLineDash([7, 9]);
    ctx.beginPath(); ctx.moveTo(cardX + 36, topY + mainH + stubGap / 2); ctx.lineTo(cardX + cardW - 36, topY + mainH + stubGap / 2); ctx.stroke();
    ctx.restore();

    drawFooterStubContent(ctx, cardX, stubY, cardW, stubH, innerPad, info, theme, lang, isStory, fontSans, fontDisplay);
  }

  function renderCardCanvas(dot, lang, format, themeOrCb, maybeCb) {
    var themeKey = 'paper';
    var cb = maybeCb;
    if (typeof themeOrCb === 'function') {
      cb = themeOrCb;
    } else if (typeof themeOrCb === 'string' && THEMES[themeOrCb]) {
      themeKey = themeOrCb;
    }

    loadBrandAssets(function (logoColoured, logoWhite, anniBlue, anniWhite) {
      var isStory = format !== '4:5';
      var W = 1080;
      var H = isStory ? 1920 : 1350;
      var theme = THEMES[themeKey] || THEMES.paper;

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

      drawCoverBackdrop(ctx, W, H, theme, lang, isStory);

      var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
      var destCity = cityObj
        ? (lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
        : String(dot.destination || '').split(',')[0].trim();
      var destCode = (cityObj && cityObj.code) || (dot.destinationCode ? String(dot.destinationCode).toUpperCase() : '');
      var isHkgDest = destCode === 'HKG';
      var distKm = (cityObj && !isHkgDest && typeof cityObj.lat === 'number' && typeof cityObj.lon === 'number')
        ? haversineKm(22.3080, 113.9185, cityObj.lat, cityObj.lon)
        : 0;
      var yearStr = String(dot.year || '2026');

      var info = {
        originCode: 'HKG',
        originCity: lang === 'zh-Hant' ? '香港' : 'Hong Kong',
        destCity: destCity,
        destCode: destCode,
        isHkgDest: isHkgDest,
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

      if (theme.style === 'passport') {
        renderPassportPage(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay);
      } else if (theme.style === 'postcard') {
        renderAirmailPostcard(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay);
      } else if (theme.style === 'tag') {
        renderBaggageTag(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay);
      } else {
        renderBoardingPass(ctx, W, H, info, theme, assets, lang, isStory, fontSans, fontDisplay);
      }

      if (typeof cb === 'function') cb(canvas);
    });
  }

  function downloadCanvas(canvas, filename) {
    var link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function shareToStoryOrFallback(dot, lang, themeOrFallback, formatOrFallback, maybeFallback) {
    var themeKey = 'paper', format = '9:16', onFallbackDownload = null;
    if (typeof themeOrFallback === 'function') {
      onFallbackDownload = themeOrFallback;
    } else {
      themeKey = THEMES[themeOrFallback] ? themeOrFallback : 'paper';
      if (typeof formatOrFallback === 'function') {
        onFallbackDownload = formatOrFallback;
      } else {
        format = (formatOrFallback === '4:5') ? '4:5' : '9:16';
        onFallbackDownload = maybeFallback;
      }
    }
    var suffix = format === '4:5' ? '4x5' : '9x16';
    var filename = 'achk-paper-' + (dot.destinationCode || 'story').toLowerCase() + '-' + (dot.year || '2026') + '-' + suffix + '.png';
    renderCardCanvas(dot, lang, format, themeKey, function (canvas) {
      if (canvas.toBlob && navigator.share && navigator.canShare) {
        canvas.toBlob(function (blob) {
          if (!blob) { downloadCanvas(canvas, filename); if (onFallbackDownload) onFallbackDownload(); return; }
          var file = new File([blob], filename, { type: 'image/png' });
          var shareData = { files: [file], title: lang === 'zh-Hant' ? '紙上重逢 · Aviation Collective HK' : 'Some Paper Still Travels · Aviation Collective HK' };
          try {
            if (navigator.canShare(shareData)) {
              navigator.share(shareData).catch(function (err) {
                if (err && err.name !== 'AbortError') { downloadCanvas(canvas, filename); if (onFallbackDownload) onFallbackDownload(); }
              });
              return;
            }
          } catch (e) {}
          downloadCanvas(canvas, filename);
          if (onFallbackDownload) onFallbackDownload();
        }, 'image/png');
      } else {
        downloadCanvas(canvas, filename);
        if (onFallbackDownload) onFallbackDownload();
      }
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
    THEMES: THEMES,
    truncateStory: truncateStory,
    haversineKm: haversineKm,
    getDisplayDomain: getDisplayDomain,
    renderCardCanvas: renderCardCanvas,
    downloadCanvas: downloadCanvas,
    shareToStoryOrFallback: shareToStoryOrFallback,
    formatCardCopyText: formatCardCopyText
  };
})(window);
