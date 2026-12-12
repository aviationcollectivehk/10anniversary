/* In-browser archival keepsake travel card generator (v36)
   Canvas 1080x1920 (9:16 Instagram Story) & 1080x1350 (4:5 Feed post).
   Two-piece detachable archival paper boarding pass resting on a selectable tactile cover:
   - 'paper' (Archival Cream cover)
   - 'dusk' (Airmail Blue cover with subtle aviation airmail edge trim)
   - 'golden' (Kraft Paper envelope cover)
   - 'obsidian' (Charcoal Press letterpress cover)
   Includes larger top ACHK + 10 logos, AAA-contrast paper content, prominent route & metadata grid,
   dynamic story typography, and a detached lower stub with barcode + real scannable QR code. */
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
      coverBg: '#E4DDD0',
      coverBgEnd: '#D2C7B5',
      coverInk: 'rgba(64, 54, 42, 0.56)',
      coverLine: 'rgba(20, 94, 128, 0.14)',
      coverRing: 'rgba(20, 94, 128, 0.12)',
      passTopBar: '#145E80',
      passShadow: 'rgba(34, 27, 19, 0.18)',
      airmailTrim: false,
      grainAlpha: 0.045
    },
    dusk: {
      coverBg: '#16435E',
      coverBgEnd: '#0C283B',
      coverInk: 'rgba(245, 240, 232, 0.64)',
      coverLine: 'rgba(245, 240, 232, 0.12)',
      coverRing: 'rgba(216, 199, 168, 0.16)',
      passTopBar: '#16435E',
      passShadow: 'rgba(5, 16, 26, 0.44)',
      airmailTrim: true,
      grainAlpha: 0.04
    },
    golden: {
      coverBg: '#D8C19F',
      coverBgEnd: '#BE9F74',
      coverInk: 'rgba(46, 35, 22, 0.64)',
      coverLine: 'rgba(46, 35, 22, 0.14)',
      coverRing: 'rgba(46, 35, 22, 0.13)',
      passTopBar: '#5C4326',
      passShadow: 'rgba(36, 26, 14, 0.28)',
      airmailTrim: false,
      grainAlpha: 0.06
    },
    obsidian: {
      coverBg: '#22252A',
      coverBgEnd: '#14161A',
      coverInk: 'rgba(240, 236, 228, 0.56)',
      coverLine: 'rgba(139, 188, 212, 0.16)',
      coverRing: 'rgba(240, 236, 228, 0.10)',
      passTopBar: '#1E242B',
      passShadow: 'rgba(0, 0, 0, 0.56)',
      airmailTrim: false,
      grainAlpha: 0.045
    }
  };

  /* Inner two-piece boarding pass is ALWAYS crisp archival cotton paper for AAA readability */
  var PAPER = {
    bg: '#FAF6EE',
    bgEnd: '#F2EBE0',
    stroke: 'rgba(26, 30, 36, 0.12)',
    titleInk: '#14191F',
    bodyInk: '#1F252D',
    subInk: '#434B56',
    mutedInk: '#646D78',
    accent: '#145E80',
    divider: 'rgba(26, 30, 36, 0.12)',
    perf: 'rgba(20, 94, 128, 0.30)',
    routeBoxBg: '#F0E9DD',
    routeBoxStroke: 'rgba(26, 30, 36, 0.10)',
    feelingBg: '#F1EAE0'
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
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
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
      mat.push(rowArr);
      isFunc.push(funcArr);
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
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);
    for (var ti = 8; ti < size - 8; ti++) {
      setFunc(6, ti, ti % 2 === 0);
      setFunc(ti, 6, ti % 2 === 0);
    }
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
    for (var f = 0; f < 9; f++) {
      if (!isFunc[8][f]) setFunc(8, f, false);
      if (!isFunc[f][8]) setFunc(f, 8, false);
    }
    for (var f2 = size - 8; f2 < size; f2++) {
      if (!isFunc[8][f2]) setFunc(8, f2, false);
      if (!isFunc[f2][8]) setFunc(f2, 8, false);
    }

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
          ctx.fillRect(
            Math.floor(x + pad + c * cell),
            Math.floor(y + pad + r * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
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
      } else {
        cb(null);
      }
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
        assetQueue.forEach(function (fn) {
          fn(cachedLogoColoured, cachedLogoWhite, cachedAnniBlue, cachedAnniWhite);
        });
        assetQueue = [];
      }
    }

    loadImageOnce(logoCfg.src || 'assets/achk-logo-coloured-cropped.png', logoCfg.fallbackSrc || 'assets/achk-logo.png', function (img) {
      cachedLogoColoured = img;
      doneOne();
    });
    loadImageOnce('assets/achk-logo-white-cropped.png', 'assets/achk-logo-white.png', function (img) {
      cachedLogoWhite = img;
      doneOne();
    });
    loadImageOnce('assets/10-anni-aviation-blue-cropped.png', 'assets/10-anni-aviation-blue.png', function (img) {
      cachedAnniBlue = img;
      doneOne();
    });
    loadImageOnce('assets/10-anni-white-cropped.png', 'assets/10-anni-white.png', function (img) {
      cachedAnniWhite = img;
      doneOne();
    });
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    var R = 6371;
    var toRad = Math.PI / 180;
    var dLat = (lat2 - lat1) * toRad;
    var dLon = (lon2 - lon1) * toRad;
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function formatKm(km) {
    return String(km).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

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
    var lines = [];
    var current = '';

    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var test = current + tok;
      if (ctx.measureText(test).width > maxWidth && current.trim().length > 0) {
        lines.push(current.trim());
        current = tok.trim() ? tok : '';
        if (maxLines && lines.length >= maxLines) {
          lines[lines.length - 1] = truncateStory(lines[lines.length - 1], Math.max(4, lines[lines.length - 1].length - 1));
          return lines;
        }
      } else {
        current = test;
      }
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
    var stripeH = 14;
    var segW = 46;
    var gap = 18;
    var skew = 16;
    var colors = ['#B84B3E', '#5D9EC0'];
    [0, H - stripeH].forEach(function (yPos) {
      var idx = 0;
      for (var x = -20; x < W + 40; x += segW + gap) {
        ctx.fillStyle = colors[idx % 2];
        ctx.globalAlpha = 0.70;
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
    ctx.strokeStyle = theme.coverRing;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(W * 0.92, H * 0.14, 240, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([5, 8]);
    ctx.beginPath();
    ctx.arc(W * 0.92, H * 0.14, 310, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W * 0.08, H * 0.88, 260, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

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
    var topFolio = lang === 'zh-Hant'
      ? '十週年紀念封套 · 2016 - 2026'
      : '10TH ANNIVERSARY COVER · 2016 - 2026';
    var botFolio = lang === 'zh-Hant'
      ? '墨跡漸淡，記憶猶存 · 紙上重逢'
      : 'THE INK FADES. THE STORY STAYS. · 2016 - 2026';
    ctx.fillText(topFolio, W / 2, isStory ? 116 : 58);
    ctx.fillText(botFolio, W / 2, isStory ? H - 82 : H - 38);
    ctx.restore();
  }


  function getCitySilhouetteKey(code) {
    var c = String(code || '').toUpperCase();
    var map = {
      NRT: 'tokyo', HND: 'tokyo', TYO: 'tokyo',
      KIX: 'osaka', ITM: 'osaka', OSA: 'osaka',
      CTS: 'sapporo', SPK: 'sapporo',
      FUK: 'fukuoka',
      OKA: 'okinawa',
      ICN: 'seoul', GMP: 'seoul', SEL: 'seoul',
      TPE: 'taipei', TSA: 'taipei',
      KHH: 'kaohsiung',
      SIN: 'singapore',
      BKK: 'bangkok', DMK: 'bangkok',
      KUL: 'kl',
      MNL: 'manila',
      SGN: 'saigon',
      PVG: 'shanghai', SHA: 'shanghai',
      PEK: 'beijing', PKX: 'beijing',
      HKG: 'hongkong',
      SYD: 'sydney',
      MEL: 'melbourne',
      AKL: 'auckland',
      LHR: 'london', LGW: 'london', STN: 'london', LCY: 'london', LON: 'london',
      CDG: 'paris', ORY: 'paris', PAR: 'paris',
      FCO: 'rome', CIA: 'rome', ROM: 'rome',
      AMS: 'amsterdam',
      ZRH: 'swiss', GVA: 'swiss',
      FRA: 'frankfurt',
      DXB: 'dubai',
      JFK: 'newyork', EWR: 'newyork', LGA: 'newyork', NYC: 'newyork',
      SFO: 'sanfrancisco',
      YYZ: 'toronto',
      YVR: 'vancouver',
      LAX: 'la'
    };
    return map[c] || 'window';
  }

  function drawCitySilhouette(ctx, x, y, w, h, code, color) {
    var key = getCitySilhouetteKey(code);
    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, 16);
    ctx.clip();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    var base = y + h;
    var cx = x + w * 0.5;

    if (key === 'tokyo') {
      ctx.beginPath();
      ctx.moveTo(cx - 210, base);
      ctx.quadraticCurveTo(cx - 88, base - 26, cx - 34, base - 104);
      ctx.lineTo(cx + 34, base - 104);
      ctx.quadraticCurveTo(cx + 88, base - 26, cx + 210, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PAPER.routeBoxBg;
      ctx.beginPath();
      ctx.moveTo(cx - 34, base - 104);
      ctx.lineTo(cx + 34, base - 104);
      ctx.lineTo(cx + 50, base - 76);
      ctx.lineTo(cx + 22, base - 84);
      ctx.lineTo(cx, base - 72);
      ctx.lineTo(cx - 22, base - 84);
      ctx.lineTo(cx - 50, base - 76);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'osaka') {
      /* Osaka Castle tiered eaves */
      ctx.beginPath();
      ctx.moveTo(cx - 90, base);
      ctx.lineTo(cx - 70, base - 44);
      ctx.lineTo(cx + 70, base - 44);
      ctx.lineTo(cx + 90, base);
      ctx.closePath();
      ctx.fill();
      var tiers = [[64, 44, 24], [48, 68, 22], [34, 90, 20], [20, 110, 18]];
      for (var oi = 0; oi < tiers.length; oi++) {
        var tw = tiers[oi][0], ty = base - tiers[oi][1], th = tiers[oi][2];
        ctx.fillRect(cx - tw * 0.72, ty - th, tw * 1.44, th);
        ctx.beginPath();
        ctx.moveTo(cx - tw - 12, ty - th + 4);
        ctx.quadraticCurveTo(cx, ty - th - 10, cx + tw + 12, ty - th + 4);
        ctx.lineTo(cx + tw - 4, ty - th + 8);
        ctx.lineTo(cx - tw + 4, ty - th + 8);
        ctx.closePath();
        ctx.fill();
      }
    } else if (key === 'sapporo') {
      /* Sapporo TV Tower + snowy peaks */
      ctx.beginPath();
      ctx.moveTo(cx - 190, base);
      ctx.lineTo(cx - 95, base - 78);
      ctx.lineTo(cx - 20, base - 26);
      ctx.lineTo(cx + 72, base - 88);
      ctx.lineTo(cx + 190, base);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 26, base);
      ctx.lineTo(cx - 6, base - 128);
      ctx.lineTo(cx + 6, base - 128);
      ctx.lineTo(cx + 26, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 18, base - 94, 36, 14);
      ctx.fillRect(cx - 2, base - 150, 4, 24);
    } else if (key === 'fukuoka') {
      /* Fukuoka Tower geometric prism */
      ctx.beginPath();
      ctx.moveTo(cx - 32, base);
      ctx.lineTo(cx - 14, base - 122);
      ctx.lineTo(cx, base - 150);
      ctx.lineTo(cx + 14, base - 122);
      ctx.lineTo(cx + 32, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 130, base - 14, 260, 14);
    } else if (key === 'okinawa') {
      /* Shuri gate + gentle wave */
      ctx.fillRect(cx - 56, base - 78, 12, 78);
      ctx.fillRect(cx + 44, base - 78, 12, 78);
      ctx.fillRect(cx - 70, base - 88, 140, 14);
      ctx.beginPath();
      ctx.moveTo(cx - 84, base - 88);
      ctx.quadraticCurveTo(cx, base - 114, cx + 84, base - 88);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'seoul') {
      ctx.beginPath();
      ctx.moveTo(cx - 190, base);
      ctx.quadraticCurveTo(cx, base - 64, cx + 190, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 6, base - 118, 12, 84);
      ctx.fillRect(cx - 24, base - 106, 48, 18);
      ctx.fillRect(cx - 16, base - 114, 32, 8);
      ctx.fillRect(cx - 2, base - 152, 4, 36);
    } else if (key === 'taipei') {
      ctx.fillRect(cx - 24, base - 34, 48, 34);
      for (var t = 0; t < 5; t++) {
        var ty2 = base - 34 - t * 18;
        ctx.beginPath();
        ctx.moveTo(cx - 16, ty2);
        ctx.lineTo(cx - 22, ty2 - 16);
        ctx.lineTo(cx + 22, ty2 - 16);
        ctx.lineTo(cx + 16, ty2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillRect(cx - 10, base - 134, 20, 12);
      ctx.fillRect(cx - 2, base - 154, 4, 22);
    } else if (key === 'kaohsiung') {
      /* 85 Sky Tower */
      ctx.fillRect(cx - 48, base - 78, 28, 78);
      ctx.fillRect(cx + 20, base - 78, 28, 78);
      ctx.fillRect(cx - 26, base - 126, 52, 56);
      ctx.fillRect(cx - 16, base - 140, 32, 16);
      ctx.fillRect(cx - 2, base - 156, 4, 18);
    } else if (key === 'singapore') {
      ctx.fillRect(cx - 72, base - 94, 26, 94);
      ctx.fillRect(cx - 13, base - 94, 26, 94);
      ctx.fillRect(cx + 46, base - 94, 26, 94);
      ctx.beginPath();
      ctx.moveTo(cx - 104, base - 106);
      ctx.quadraticCurveTo(cx, base - 122, cx + 112, base - 104);
      ctx.lineTo(cx + 96, base - 90);
      ctx.lineTo(cx - 92, base - 90);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'bangkok') {
      ctx.beginPath();
      ctx.moveTo(cx - 44, base);
      ctx.lineTo(cx - 18, base - 82);
      ctx.lineTo(cx, base - 140);
      ctx.lineTo(cx + 18, base - 82);
      ctx.lineTo(cx + 44, base);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 88, base);
      ctx.lineTo(cx - 66, base - 82);
      ctx.lineTo(cx - 44, base);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 44, base);
      ctx.lineTo(cx + 66, base - 82);
      ctx.lineTo(cx + 88, base);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'kl') {
      /* Petronas Twin Towers + skybridge */
      [-38, 38].forEach(function (dx) {
        ctx.fillRect(cx + dx - 16, base - 84, 32, 84);
        ctx.fillRect(cx + dx - 11, base - 116, 22, 32);
        ctx.fillRect(cx + dx - 6, base - 134, 12, 18);
        ctx.fillRect(cx + dx - 2, base - 154, 4, 22);
      });
      ctx.fillRect(cx - 22, base - 72, 44, 7);
    } else if (key === 'manila') {
      ctx.fillRect(cx - 18, base - 30, 36, 30);
      ctx.beginPath();
      ctx.moveTo(cx - 10, base - 30);
      ctx.lineTo(cx - 4, base - 136);
      ctx.lineTo(cx, base - 148);
      ctx.lineTo(cx + 4, base - 136);
      ctx.lineTo(cx + 10, base - 30);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 110, base - 14, 220, 14);
    } else if (key === 'saigon') {
      /* Bitexco Tower + helipad */
      ctx.beginPath();
      ctx.moveTo(cx - 26, base);
      ctx.quadraticCurveTo(cx - 28, base - 76, cx - 14, base - 144);
      ctx.lineTo(cx + 14, base - 144);
      ctx.quadraticCurveTo(cx + 28, base - 76, cx + 26, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx + 14, base - 106, 34, 8);
    } else if (key === 'shanghai') {
      /* Oriental Pearl Tower + Shanghai Tower */
      ctx.fillRect(cx - 48, base - 134, 8, 134);
      ctx.beginPath();
      ctx.arc(cx - 44, base - 48, 22, 0, Math.PI * 2);
      ctx.arc(cx - 44, base - 102, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 46, base - 154, 4, 24);
      ctx.beginPath();
      ctx.moveTo(cx + 14, base);
      ctx.quadraticCurveTo(cx + 22, base - 76, cx + 32, base - 146);
      ctx.lineTo(cx + 52, base - 138);
      ctx.quadraticCurveTo(cx + 56, base - 68, cx + 52, base);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'beijing') {
      /* Temple of Heaven triple roof */
      ctx.fillRect(cx - 64, base - 22, 128, 22);
      ctx.fillRect(cx - 42, base - 56, 84, 34);
      var roofs = [[72, 56], [56, 82], [40, 108]];
      for (var bi = 0; bi < roofs.length; bi++) {
        var rw = roofs[bi][0], ry = base - roofs[bi][1];
        ctx.beginPath();
        ctx.moveTo(cx - rw, ry);
        ctx.quadraticCurveTo(cx, ry - 28, cx + rw, ry);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillRect(cx - 3, base - 144, 6, 20);
    } else if (key === 'hongkong') {
      ctx.beginPath();
      ctx.moveTo(cx - 64, base);
      ctx.lineTo(cx - 64, base - 106);
      ctx.lineTo(cx - 30, base - 134);
      ctx.lineTo(cx - 30, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 50, base - 148, 3, 24);
      ctx.fillRect(cx - 42, base - 148, 3, 24);
      ctx.fillRect(cx + 10, base - 132, 34, 132);
      ctx.fillRect(cx + 16, base - 144, 22, 12);
      ctx.fillRect(cx - 110, base - 64, 30, 64);
      ctx.fillRect(cx + 58, base - 78, 32, 78);
    } else if (key === 'sydney') {
      var ox = cx - 120;
      var shells = [
        [0, 68, 28, 76], [42, 114, 72, 108], [96, 154, 124, 82],
        [146, 206, 178, 92], [192, 240, 214, 58]
      ];
      for (var i = 0; i < shells.length; i++) {
        var sh = shells[i];
        ctx.beginPath();
        ctx.moveTo(ox + sh[0], base);
        ctx.quadraticCurveTo(ox + sh[2] - 10, base - sh[3], ox + sh[1], base - sh[3] * 0.84);
        ctx.quadraticCurveTo(ox + sh[1] - 10, base - sh[3] * 0.28, ox + sh[1] - 6, base);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillRect(ox - 18, base - 12, 276, 12);
    } else if (key === 'melbourne') {
      ctx.beginPath();
      ctx.moveTo(cx - 52, base);
      ctx.lineTo(cx - 24, base - 62);
      ctx.lineTo(cx + 4, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 26, base - 146, 4, 88);
      ctx.beginPath();
      ctx.arc(cx + 56, base - 38, 32, Math.PI, 0);
      ctx.lineTo(cx + 88, base);
      ctx.lineTo(cx + 24, base);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'auckland') {
      /* Sky Tower */
      ctx.fillRect(cx - 7, base - 122, 14, 122);
      ctx.fillRect(cx - 22, base - 110, 44, 18);
      ctx.fillRect(cx - 14, base - 120, 28, 10);
      ctx.fillRect(cx - 2, base - 154, 4, 34);
    } else if (key === 'london') {
      ctx.fillRect(cx - 66, base - 98, 28, 98);
      ctx.beginPath();
      ctx.moveTo(cx - 69, base - 98);
      ctx.lineTo(cx - 52, base - 146);
      ctx.lineTo(cx - 35, base - 98);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PAPER.routeBoxBg;
      ctx.beginPath();
      ctx.arc(cx - 52, base - 78, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx + 42, base - 52, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2;
      for (var sp = 0; sp < 8; sp++) {
        var ang = (sp * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + 42, base - 52);
        ctx.lineTo(cx + 42 + Math.cos(ang) * 46, base - 52 + Math.sin(ang) * 46);
        ctx.stroke();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx + 24, base);
      ctx.lineTo(cx + 42, base - 52);
      ctx.lineTo(cx + 60, base);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'paris') {
      ctx.beginPath();
      ctx.moveTo(cx - 56, base);
      ctx.quadraticCurveTo(cx - 18, base - 58, cx - 7, base - 134);
      ctx.lineTo(cx - 2, base - 152);
      ctx.lineTo(cx + 2, base - 152);
      ctx.lineTo(cx + 7, base - 134);
      ctx.quadraticCurveTo(cx + 18, base - 58, cx + 56, base);
      ctx.lineTo(cx + 30, base);
      ctx.arc(cx, base, 30, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 34, base - 46, 68, 7);
      ctx.fillRect(cx - 20, base - 84, 40, 6);
    } else if (key === 'rome') {
      /* Colosseum */
      ctx.beginPath();
      ctx.moveTo(cx - 104, base);
      ctx.lineTo(cx - 104, base - 82);
      ctx.lineTo(cx + 18, base - 82);
      ctx.lineTo(cx + 44, base - 56);
      ctx.lineTo(cx + 104, base - 56);
      ctx.lineTo(cx + 104, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PAPER.routeBoxBg;
      for (var ra = -84; ra <= 72; ra += 26) {
        ctx.beginPath();
        ctx.arc(cx + ra + 8, base - 24, 7, Math.PI, 0);
        ctx.lineTo(cx + ra + 15, base - 10);
        ctx.lineTo(cx + ra + 1, base - 10);
        ctx.closePath();
        ctx.fill();
      }
    } else if (key === 'amsterdam') {
      /* Stepped Dutch canal houses */
      var hx = [cx - 88, cx - 44, cx, cx + 44];
      var hh = [84, 104, 92, 98];
      for (var hi = 0; hi < hx.length; hi++) {
        ctx.fillRect(hx[hi], base - hh[hi], 40, hh[hi]);
        ctx.beginPath();
        ctx.moveTo(hx[hi], base - hh[hi]);
        ctx.lineTo(hx[hi] + 20, base - hh[hi] - 24);
        ctx.lineTo(hx[hi] + 40, base - hh[hi]);
        ctx.closePath();
        ctx.fill();
      }
    } else if (key === 'swiss') {
      /* Alpine peaks */
      ctx.beginPath();
      ctx.moveTo(cx - 180, base);
      ctx.lineTo(cx - 72, base - 118);
      ctx.lineTo(cx - 12, base - 56);
      ctx.lineTo(cx + 58, base - 134);
      ctx.lineTo(cx + 180, base);
      ctx.closePath();
      ctx.fill();
    } else if (key === 'frankfurt') {
      ctx.fillRect(cx - 72, base - 78, 28, 78);
      ctx.beginPath();
      ctx.moveTo(cx - 32, base);
      ctx.lineTo(cx - 32, base - 118);
      ctx.lineTo(cx - 12, base - 144);
      ctx.lineTo(cx + 8, base - 118);
      ctx.lineTo(cx + 8, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx + 22, base - 108, 30, 108);
      ctx.fillRect(cx + 62, base - 68, 26, 68);
    } else if (key === 'dubai') {
      /* Burj Khalifa */
      ctx.fillRect(cx - 38, base - 34, 76, 34);
      ctx.fillRect(cx - 26, base - 64, 52, 30);
      ctx.fillRect(cx - 16, base - 94, 32, 30);
      ctx.fillRect(cx - 9, base - 122, 18, 28);
      ctx.fillRect(cx - 4, base - 140, 8, 18);
      ctx.fillRect(cx - 1.5, base - 158, 3, 20);
    } else if (key === 'newyork') {
      ctx.fillRect(cx - 34, base - 46, 68, 46);
      ctx.fillRect(cx - 22, base - 92, 44, 46);
      ctx.fillRect(cx - 12, base - 118, 24, 26);
      ctx.fillRect(cx - 2, base - 152, 4, 36);
      ctx.fillRect(cx - 82, base - 58, 28, 58);
      ctx.fillRect(cx + 52, base - 72, 30, 72);
    } else if (key === 'sanfrancisco') {
      ctx.fillRect(cx - 96, base - 108, 12, 108);
      ctx.fillRect(cx + 84, base - 108, 12, 108);
      ctx.fillRect(cx - 180, base - 38, 360, 8);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 180, base - 42);
      ctx.quadraticCurveTo(cx - 132, base - 42, cx - 90, base - 104);
      ctx.quadraticCurveTo(cx, base - 34, cx + 90, base - 104);
      ctx.quadraticCurveTo(cx + 132, base - 42, cx + 180, base - 42);
      ctx.stroke();
    } else if (key === 'toronto') {
      /* CN Tower */
      ctx.beginPath();
      ctx.moveTo(cx - 14, base);
      ctx.lineTo(cx - 6, base - 118);
      ctx.lineTo(cx + 6, base - 118);
      ctx.lineTo(cx + 14, base);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, base - 104, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 2, base - 154, 4, 40);
    } else if (key === 'vancouver') {
      /* Canada Place five sails */
      for (var vs = -2; vs <= 2; vs++) {
        var sx = cx + vs * 36;
        ctx.beginPath();
        ctx.moveTo(sx - 16, base - 14);
        ctx.lineTo(sx, base - 78);
        ctx.lineTo(sx + 16, base - 14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillRect(cx - 108, base - 14, 216, 14);
    } else if (key === 'la') {
      /* LAX Theme Building arches */
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 86, base);
      ctx.quadraticCurveTo(cx, base - 126, cx + 86, base);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, base - 58, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 8, base - 58, 16, 58);
    } else {
      /* Default: Aircraft cabin window with soft cloud & wingtip horizon */
      var winW = 104, winH = 136;
      var wx = cx - winW / 2, wy = base - winH - 12;
      ctx.lineWidth = 3.5;
      drawRoundedRectPath(ctx, wx, wy, winW, winH, 50);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      drawRoundedRectPath(ctx, wx + 8, wy + 8, winW - 16, winH - 16, 42);
      ctx.stroke();
      ctx.save();
      drawRoundedRectPath(ctx, wx + 8, wy + 8, winW - 16, winH - 16, 42);
      ctx.clip();
      /* Subtle wing + cloud horizon inside the window */
      ctx.beginPath();
      ctx.moveTo(wx + 8, wy + winH - 28);
      ctx.lineTo(wx + winW - 14, wy + winH - 44);
      ctx.lineTo(wx + winW - 8, wy + winH - 36);
      ctx.lineTo(wx + 8, wy + winH - 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 18, wy + 52, 16, 0, Math.PI * 2);
      ctx.arc(cx + 2, wy + 46, 20, 0, Math.PI * 2);
      ctx.arc(cx + 22, wy + 54, 14, 0, Math.PI * 2);
      ctx.fill();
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
    ctx.moveTo(11, 0);
    ctx.lineTo(3, -2.2);
    ctx.lineTo(-2, -10.5);
    ctx.lineTo(-5, -10.5);
    ctx.lineTo(-2.2, -2);
    ctx.lineTo(-8.5, -1.6);
    ctx.lineTo(-10.8, -5);
    ctx.lineTo(-12.5, -5);
    ctx.lineTo(-11.2, 0);
    ctx.lineTo(-12.5, 5);
    ctx.lineTo(-10.8, 5);
    ctx.lineTo(-8.5, 1.6);
    ctx.lineTo(-2.2, 2);
    ctx.lineTo(-5, 10.5);
    ctx.lineTo(-2, 10.5);
    ctx.lineTo(3, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBarcodeStub(ctx, x, y, width, height, seedText, color) {
    ctx.save();
    ctx.fillStyle = color;
    var hash = 2166136261;
    var str = String(seedText || 'ACHK2026');
    for (var k = 0; k < str.length; k++) {
      hash ^= str.charCodeAt(k);
      hash = (hash * 16777619) >>> 0;
    }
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

  function fillPaperPanel(ctx, x, y, w, h, r, shadowColor, topBarColor) {
    ctx.save();
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 18;
    drawRoundedRectPath(ctx, x, y, w, h, r);
    var grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, PAPER.bg);
    grad.addColorStop(1, PAPER.bgEnd);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    var grain = getGrainCanvas();
    var pPat = ctx.createPattern(grain, 'repeat');
    if (pPat) {
      ctx.save();
      ctx.globalAlpha = 0.032;
      ctx.fillStyle = pPat;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }
    if (topBarColor) {
      ctx.fillStyle = topBarColor;
      ctx.fillRect(x, y, w, 14);
    }
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = PAPER.stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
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

      /* 1. Selectable tactile cover backdrop */
      drawCoverBackdrop(ctx, W, H, theme, lang, isStory);

      /* 2. Two-piece detachable crisp archival paper ticket geometry */
      var padX = 70;
      var cardX = padX;
      var cardW = W - padX * 2;
      var innerPad = 56;
      var contentW = cardW - innerPad * 2;

      var topY = isStory ? 176 : 90;
      var stubH = isStory ? 268 : 220;
      var stubGap = 18;
      var totalTicketH = isStory ? 1568 : 1172;
      var mainH = totalTicketH - stubH - stubGap;
      var stubY = topY + mainH + stubGap;

      /* Render Upper Main Paper Pass & Lower Detached Stub */
      fillPaperPanel(ctx, cardX, topY, cardW, mainH, 26, theme.passShadow, theme.passTopBar);
      fillPaperPanel(ctx, cardX, stubY, cardW, stubH, 24, theme.passShadow, null);

      /* Subtle dashed perforation between the two detached pieces */
      ctx.save();
      ctx.strokeStyle = theme.coverInk;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 9]);
      ctx.beginPath();
      ctx.moveTo(cardX + 36, topY + mainH + stubGap / 2);
      ctx.lineTo(cardX + cardW - 36, topY + mainH + stubGap / 2);
      ctx.stroke();
      ctx.restore();

      var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
      var destCity = cityObj
        ? (lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
        : String(dot.destination || '').split(',')[0].trim();
      var destCode = (cityObj && cityObj.code) || (dot.destinationCode ? String(dot.destinationCode).toUpperCase() : '');
      var isHkgDest = destCode === 'HKG';
      var originCode = 'HKG';
      var originCity = lang === 'zh-Hant' ? '香港' : 'Hong Kong';
      var distKm = (cityObj && !isHkgDest && typeof cityObj.lat === 'number' && typeof cityObj.lon === 'number')
        ? haversineKm(22.3080, 113.9185, cityObj.lat, cityObj.lon)
        : 0;

      var reasonLabel = global.ACHK_I18N ? global.ACHK_I18N.getReasonLabel(dot.reason, lang) : (dot.reason || '');
      var yearStr = String(dot.year || '2026');
      var authorStr = dot.displayName
        ? String(dot.displayName).trim()
        : (lang === 'zh-Hant' ? '匿名旅客' : 'Anonymous');

      /* 3. Top Header Row: Slightly Larger ACHK Logo + 10 Mark (left) | Campaign Title & Date (right) */
      var curY = topY + 48;
      var logoX = cardX + innerPad;
      if (logoColoured) {
        var lh = 54;
        var lw = Math.round(logoColoured.width * (lh / logoColoured.height));
        ctx.drawImage(logoColoured, logoX, curY, lw, lh);
        var divX = logoX + lw + 22;
        ctx.strokeStyle = PAPER.divider;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(divX, curY + 5);
        ctx.lineTo(divX, curY + lh - 5);
        ctx.stroke();
        if (anniBlue) {
          var ah = 50;
          var aw = Math.round(anniBlue.width * (ah / anniBlue.height));
          ctx.drawImage(anniBlue, divX + 20, curY + 2, aw, ah);
        }
      } else {
        ctx.fillStyle = PAPER.accent;
        ctx.font = '700 26px ' + fontDisplay;
        ctx.textAlign = 'left';
        ctx.fillText('AVIATION COLLECTIVE HK · 10', logoX, curY + 34);
      }

      /* Iconic top-right corner 10 medallion (clipped cleanly to the upper paper pass corner) */
      ctx.save();
      drawRoundedRectPath(ctx, cardX, topY, cardW, mainH, 26);
      ctx.clip();
      var medR = isStory ? 132 : 114;
      var medCx = cardX + cardW - 22;
      var medCy = topY + 24;
      ctx.beginPath();
      ctx.arc(medCx, medCy, medR, 0, Math.PI * 2);
      ctx.fillStyle = theme.passTopBar;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(medCx, medCy, medR - 10, 0, Math.PI * 2);
      ctx.stroke();
      if (anniWhite) {
        var mh = isStory ? 74 : 62;
        var mw = Math.round(anniWhite.width * (mh / anniWhite.height));
        ctx.drawImage(anniWhite, cardX + cardW - mw - 34, topY + 34, mw, mh);
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FAF6EE';
        ctx.font = '800 54px ' + fontDisplay;
        ctx.fillText('10', cardX + cardW - 68, topY + 86);
      }
      ctx.restore();

      /* 4. Hero Route Showcase Card */
      var routeTop = curY + (isStory ? 84 : 74);
      var routeH = isStory ? 194 : 156;
      ctx.save();
      drawRoundedRectPath(ctx, cardX + innerPad, routeTop, contentW, routeH, 16);
      ctx.fillStyle = PAPER.routeBoxBg;
      ctx.fill();
      ctx.strokeStyle = PAPER.routeBoxStroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      drawCitySilhouette(ctx, cardX + innerPad, routeTop, contentW, routeH, destCode, 'rgba(20, 94, 128, 0.11)');

      var routeMidY = routeTop + Math.round(routeH * 0.48);
      if (destCode && !isHkgDest) {
        ctx.textAlign = 'left';
        ctx.fillStyle = PAPER.titleInk;
        ctx.font = '800 ' + (isStory ? 68 : 58) + 'px ' + fontDisplay;
        ctx.fillText(originCode, cardX + innerPad + 34, routeMidY + 8);
        ctx.fillStyle = PAPER.subInk;
        ctx.font = '600 22px ' + fontSans;
        ctx.fillText(originCity, cardX + innerPad + 36, routeMidY + 44);

        ctx.textAlign = 'right';
        ctx.fillStyle = PAPER.titleInk;
        ctx.font = '800 ' + (isStory ? 68 : 58) + 'px ' + fontDisplay;
        ctx.fillText(destCode, cardX + cardW - innerPad - 34, routeMidY + 8);
        ctx.fillStyle = PAPER.subInk;
        ctx.font = '600 22px ' + fontSans;
        ctx.fillText(truncateStory(destCity, 20), cardX + cardW - innerPad - 36, routeMidY + 44);

        var lineL = cardX + innerPad + 232;
        var lineR = cardX + cardW - innerPad - 232;
        var midX = cardX + cardW / 2;
        ctx.save();
        ctx.strokeStyle = PAPER.perf;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(lineL, routeMidY - 10);
        ctx.quadraticCurveTo(midX, routeMidY - 46, lineR, routeMidY - 10);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = PAPER.accent;
        ctx.beginPath();
        ctx.arc(lineL, routeMidY - 10, 4.5, 0, Math.PI * 2);
        ctx.arc(lineR, routeMidY - 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
        drawPlaneGlyph(ctx, midX, routeMidY - 28, 30, PAPER.accent);
        ctx.restore();

        if (distKm > 0) {
          ctx.textAlign = 'center';
          ctx.fillStyle = PAPER.accent;
          ctx.font = '700 21px ' + fontSans;
          ctx.fillText(formatKm(distKm) + ' KM', midX, routeMidY + 28);
        }
      } else {
        ctx.textAlign = 'left';
        ctx.fillStyle = PAPER.accent;
        ctx.font = '700 18px ' + fontSans;
        ctx.fillText(lang === 'zh-Hant' ? '目的地' : 'DESTINATION', cardX + innerPad + 34, routeTop + 44);
        ctx.fillStyle = PAPER.titleInk;
        ctx.font = '800 ' + (isStory ? 60 : 52) + 'px ' + fontDisplay;
        ctx.fillText(truncateStory(destCity || destCode || 'Hong Kong', 22), cardX + innerPad + 34, routeTop + (isStory ? 118 : 102));
        if (destCode) {
          ctx.textAlign = 'right';
          ctx.fillStyle = PAPER.accent;
          ctx.font = '800 ' + (isStory ? 54 : 46) + 'px ' + fontDisplay;
          ctx.fillText(destCode, cardX + cardW - innerPad - 34, routeTop + (isStory ? 116 : 100));
        }
      }

      /* 5. Structured 3-Column Metadata Grid */
      var metaY = routeTop + routeH + (isStory ? 34 : 24);
      var colW = contentW / 3;
      var metaCols = [
        { lbl: lang === 'zh-Hant' ? '出發年份' : 'YEAR', val: yearStr },
        { lbl: lang === 'zh-Hant' ? '旅程類別' : 'CHAPTER', val: truncateStory(reasonLabel || '-', 20) },
        { lbl: lang === 'zh-Hant' ? '旅客' : 'PASSENGER', val: truncateStory(authorStr, 18) }
      ];
      ctx.textAlign = 'left';
      for (var c = 0; c < metaCols.length; c++) {
        var cx = cardX + innerPad + c * colW;
        if (c > 0) {
          ctx.strokeStyle = PAPER.divider;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(cx - 16, metaY);
          ctx.lineTo(cx - 16, metaY + 58);
          ctx.stroke();
        }
        ctx.fillStyle = PAPER.mutedInk;
        ctx.font = '700 17px ' + fontSans;
        ctx.fillText(metaCols[c].lbl, cx, metaY + 18);
        ctx.fillStyle = PAPER.titleInk;
        ctx.font = '700 25px ' + fontSans;
        ctx.fillText(metaCols[c].val, cx, metaY + 54);
      }

      /* Crisp divider below metadata strip */
      var bodyDivY = metaY + (isStory ? 84 : 74);
      ctx.strokeStyle = PAPER.divider;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cardX + innerPad, bodyDivY);
      ctx.lineTo(cardX + cardW - innerPad, bodyDivY);
      ctx.stroke();

      /* 6. Dynamic Editorial Story & Reflection Body (Balanced Vertical Presence) */
      var bodyZoneTop = bodyDivY + 34;
      var bodyZoneBottom = topY + mainH - 42;
      var bodyZoneH = bodyZoneBottom - bodyZoneTop;

      var storyText = String(dot.whatHappened || '').trim();
      var feelingText = String(dot.howItFeelsNow || '').trim();

      var storyFontSize = isStory ? 52 : 42;
      if (storyText.length > 180) storyFontSize = isStory ? 34 : 29;
      else if (storyText.length > 110) storyFontSize = isStory ? 40 : 33;
      else if (storyText.length > 55) storyFontSize = isStory ? 46 : 38;

      var storyLineH = Math.round(storyFontSize * 1.42);
      ctx.font = '500 ' + storyFontSize + 'px ' + fontSans;
      var maxStoryLines = isStory ? (feelingText ? 9 : 12) : (feelingText ? 5 : 8);
      var storyLines = wrapLines(ctx, storyText, contentW - 8, maxStoryLines);

      var feelingFontSize = isStory ? 29 : 24;
      var feelingLineH = Math.round(feelingFontSize * 1.44);
      var feelingLines = [];
      var feelingBoxH = 0;
      if (feelingText) {
        ctx.font = '500 ' + feelingFontSize + 'px ' + fontSans;
        feelingLines = wrapLines(ctx, feelingText, contentW - 60, isStory ? 4 : 3);
        feelingBoxH = 56 + feelingLines.length * feelingLineH + 22;
      }

      var quoteMarkH = 44;
      var gapBetween = feelingText ? 42 : 0;
      var totalContentH = quoteMarkH + storyLines.length * storyLineH + gapBetween + feelingBoxH;
      var blockStartY = bodyZoneTop + Math.max(0, Math.round((bodyZoneH - totalContentH) * 0.45));

      ctx.textAlign = 'left';
      ctx.fillStyle = PAPER.accent;
      ctx.globalAlpha = 0.36;
      ctx.font = '700 88px Georgia, serif';
      ctx.fillText('“', cardX + innerPad - 6, blockStartY + 48);
      ctx.globalAlpha = 1;

      var textY = blockStartY + quoteMarkH + storyFontSize;
      ctx.fillStyle = PAPER.bodyInk;
      ctx.font = '500 ' + storyFontSize + 'px ' + fontSans;
      for (var sIdx = 0; sIdx < storyLines.length; sIdx++) {
        ctx.fillText(storyLines[sIdx], cardX + innerPad, textY);
        textY += storyLineH;
      }

      if (feelingText && feelingLines.length) {
        var fBoxY = textY + (gapBetween - storyLineH) + 32;
        if (fBoxY + feelingBoxH > bodyZoneBottom) {
          fBoxY = bodyZoneBottom - feelingBoxH;
        }
        ctx.save();
        drawRoundedRectPath(ctx, cardX + innerPad, fBoxY, contentW, feelingBoxH, 14);
        ctx.fillStyle = PAPER.feelingBg;
        ctx.fill();
        drawRoundedRectPath(ctx, cardX + innerPad, fBoxY, 6, feelingBoxH, 3);
        ctx.fillStyle = PAPER.accent;
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = PAPER.accent;
        ctx.font = '700 18px ' + fontSans;
        ctx.fillText(lang === 'zh-Hant' ? '現在的感受' : 'HOW IT FEELS NOW', cardX + innerPad + 28, fBoxY + 38);

        ctx.fillStyle = PAPER.subInk;
        ctx.font = '500 ' + feelingFontSize + 'px ' + fontSans;
        var fLineY = fBoxY + 44 + feelingFontSize;
        for (var fIdx = 0; fIdx < feelingLines.length; fIdx++) {
          ctx.fillText(feelingLines[fIdx], cardX + innerPad + 28, fLineY);
          fLineY += feelingLineH;
        }
      }

      /* 7. Detached Lower Ticket Stub: Campaign Title + Barcode (left) | Real Scannable QR Code (right) */
      var qrSize = isStory ? 170 : 144;
      var qrX = cardX + cardW - innerPad - qrSize;
      var qrY = stubY + Math.round((stubH - qrSize - 26) / 2);
      var qrUrl = getStoryQrUrl(dot);
      drawQrCode(ctx, qrX, qrY, qrSize, qrUrl, PAPER.titleInk);

      ctx.textAlign = 'center';
      ctx.fillStyle = PAPER.mutedInk;
      ctx.font = '700 14px ' + fontSans;
      ctx.fillText(lang === 'zh-Hant' ? '掃碼閱讀故事' : 'SCAN TO READ', qrX + qrSize / 2, qrY + qrSize + 22);

      var leftStubW = qrX - (cardX + innerPad) - 42;
      var stubTitleY = stubY + (isStory ? 62 : 52);
      ctx.textAlign = 'left';
      ctx.fillStyle = PAPER.titleInk;
      ctx.font = '700 ' + (isStory ? 30 : 26) + 'px ' + fontDisplay;
      ctx.fillText(lang === 'zh-Hant' ? '紙上重逢' : 'Some Paper Still Travels', cardX + innerPad, stubTitleY);

      var barcodeY = stubTitleY + (isStory ? 28 : 22);
      var barcodeH = isStory ? 74 : 62;
      var serialCode = 'ACHK · 10 · ' + yearStr + (destCode ? ' · ' + destCode : '');
      drawBarcodeStub(ctx, cardX + innerPad, barcodeY, Math.min(440, leftStubW), barcodeH, serialCode + authorStr, 'rgba(20, 25, 31, 0.84)');

      ctx.fillStyle = PAPER.mutedInk;
      ctx.font = '600 17px ' + fontSans;
      ctx.fillText(serialCode, cardX + innerPad, barcodeY + barcodeH + 30);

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
    var themeKey = 'paper';
    var format = '9:16';
    var onFallbackDownload = null;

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
          if (!blob) {
            downloadCanvas(canvas, filename);
            if (onFallbackDownload) onFallbackDownload();
            return;
          }
          var file = new File([blob], filename, { type: 'image/png' });
          var shareData = {
            files: [file],
            title: lang === 'zh-Hant' ? '紙上重逢 · Aviation Collective HK' : 'Some Paper Still Travels · Aviation Collective HK'
          };
          try {
            if (navigator.canShare(shareData)) {
              navigator.share(shareData).catch(function (err) {
                if (err && err.name !== 'AbortError') {
                  downloadCanvas(canvas, filename);
                  if (onFallbackDownload) onFallbackDownload();
                }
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
