/* In-browser archival keepsake travel card generator (v20)
   Canvas 1080x1920 (9:16 Instagram Story with 260px top/bottom safe margins)
   & 1080x1350 (4:5 Feed post).
   3 editorial themes: 'paper' (Warm Paper), 'dusk' (Aviation Azure), 'golden' (Evening Horizon).
   All themes display the cropped ACHK + 10th anniversary lockup, honest route/destination strip,
   and dynamic live site domain. */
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
      outerBg: '#E6DFD3',
      outerBgEnd: '#D8CFC0',
      cardBg: '#FAF6EE',
      cardBgEnd: '#F3ECE0',
      cardShadow: 'rgba(38, 31, 22, 0.14)',
      frameStroke: 'rgba(20, 94, 128, 0.16)',
      topBar: '#145E80',
      titleInk: '#1A1E24',
      bodyInk: '#272C34',
      subInk: '#4E5560',
      mutedInk: '#6B727D',
      accentInk: '#145E80',
      accentDeep: '#0F4B66',
      divider: 'rgba(26, 30, 36, 0.11)',
      perfStroke: 'rgba(20, 94, 128, 0.26)',
      routeBg: '#F1EADF',
      routeStroke: 'rgba(26, 30, 36, 0.09)',
      arcColor: '#145E80',
      arcMuted: 'rgba(20, 94, 128, 0.26)',
      capsuleBg: '#E9F2F7',
      capsuleStroke: '#BDD7E6',
      capsuleInk: '#145E80',
      useWhiteLogo: false
    },
    dusk: {
      outerBg: '#0E2433',
      outerBgEnd: '#16394F',
      cardBg: '#17445E',
      cardBgEnd: '#103145',
      cardShadow: 'rgba(6, 18, 28, 0.42)',
      frameStroke: 'rgba(245, 240, 232, 0.18)',
      topBar: '#D8C7A8',
      titleInk: '#FAF6EE',
      bodyInk: '#EFEBE2',
      subInk: '#D2DDE5',
      mutedInk: '#9EB7C7',
      accentInk: '#D8C7A8',
      accentDeep: '#FAF6EE',
      divider: 'rgba(250, 246, 238, 0.14)',
      perfStroke: 'rgba(250, 246, 238, 0.26)',
      routeBg: 'rgba(10, 28, 40, 0.42)',
      routeStroke: 'rgba(250, 246, 238, 0.14)',
      arcColor: '#D8C7A8',
      arcMuted: 'rgba(250, 246, 238, 0.26)',
      capsuleBg: 'rgba(250, 246, 238, 0.10)',
      capsuleStroke: 'rgba(250, 246, 238, 0.30)',
      capsuleInk: '#FAF6EE',
      useWhiteLogo: true
    },
    golden: {
      outerBg: '#2B241C',
      outerBgEnd: '#1E1913',
      cardBg: '#E1CEB2',
      cardBgEnd: '#CBB18B',
      cardShadow: 'rgba(20, 15, 10, 0.44)',
      frameStroke: 'rgba(255, 248, 236, 0.36)',
      topBar: '#2A241E',
      titleInk: '#1E1A16',
      bodyInk: '#2A251F',
      subInk: '#493F34',
      mutedInk: '#665847',
      accentInk: '#5B4326',
      accentDeep: '#3D2B16',
      divider: 'rgba(30, 26, 22, 0.15)',
      perfStroke: 'rgba(30, 26, 22, 0.26)',
      routeBg: 'rgba(250, 244, 232, 0.34)',
      routeStroke: 'rgba(30, 26, 22, 0.13)',
      arcColor: '#2A241E',
      arcMuted: 'rgba(30, 26, 22, 0.26)',
      capsuleBg: 'rgba(30, 26, 22, 0.08)',
      capsuleStroke: 'rgba(30, 26, 22, 0.24)',
      capsuleInk: '#1E1A16',
      useWhiteLogo: false
    },
    obsidian: {
      outerBg: '#141517',
      outerBgEnd: '#1D1E21',
      cardBg: '#222427',
      cardBgEnd: '#1A1C1F',
      cardShadow: 'rgba(0, 0, 0, 0.52)',
      frameStroke: 'rgba(245, 240, 232, 0.14)',
      topBar: '#8BBCD4',
      titleInk: '#F7F4EE',
      bodyInk: '#EAE6DE',
      subInk: '#C4C0B8',
      mutedInk: '#93918B',
      accentInk: '#8BBCD4',
      accentDeep: '#BBD8E6',
      divider: 'rgba(247, 244, 238, 0.13)',
      perfStroke: 'rgba(247, 244, 238, 0.22)',
      routeBg: 'rgba(255, 255, 255, 0.04)',
      routeStroke: 'rgba(247, 244, 238, 0.12)',
      arcColor: '#8BBCD4',
      arcMuted: 'rgba(139, 188, 212, 0.28)',
      capsuleBg: 'rgba(139, 188, 212, 0.12)',
      capsuleStroke: 'rgba(139, 188, 212, 0.34)',
      capsuleInk: '#E8F2F7',
      useWhiteLogo: true,
      hasCornerEmblem: true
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

  function drawRoundedRect(ctx, x, y, w, h, r) {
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

  function drawPlaneIcon(ctx, cx, cy, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-10, -13);
    ctx.lineTo(-13, -13);
    ctx.lineTo(-9, -3);
    ctx.lineTo(-16, -2);
    ctx.lineTo(-19, -6);
    ctx.lineTo(-21, -6);
    ctx.lineTo(-19, 0);
    ctx.lineTo(-21, 6);
    ctx.lineTo(-19, 6);
    ctx.lineTo(-16, 2);
    ctx.lineTo(-9, 3);
    ctx.lineTo(-13, 13);
    ctx.lineTo(-10, 13);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }


  function drawTicketPunchNotches(ctx, cardX, cardY, cardW, cardH, theme) {
    var r = 24;
    var cx = cardX + cardW / 2;
    ctx.save();
    ctx.fillStyle = theme.outerBg;
    ctx.strokeStyle = theme.frameStroke;
    ctx.lineWidth = 2;

    // Top semicircular ticket punch notch
    ctx.beginPath();
    ctx.arc(cx, cardY, r, 0, Math.PI, false);
    ctx.fill();
    ctx.stroke();

    // Bottom semicircular ticket punch notch
    ctx.beginPath();
    ctx.arc(cx, cardY + cardH, r, Math.PI, Math.PI * 2, false);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawGuillocheRings(ctx, cx, cy, theme) {
    ctx.save();
    ctx.strokeStyle = theme.accentInk;
    ctx.globalAlpha = theme.useWhiteLogo ? 0.16 : 0.12;
    ctx.lineWidth = 1.4;
    for (var ring = 0; ring < 3; ring++) {
      var baseR = 54 + ring * 22;
      ctx.beginPath();
      for (var deg = 0; deg <= 360; deg += 4) {
        var rad = deg * Math.PI / 180;
        var wave = Math.sin(rad * (10 + ring * 2)) * (5 + ring * 1.5);
        var px = cx + Math.cos(rad) * (baseR + wave);
        var py = cy + Math.sin(rad) * (baseR + wave);
        if (deg === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDecorativeBarcode(ctx, x, y, w, h, seedStr, theme) {
    var seed = 0;
    var s = String(seedStr || 'ACHK2026');
    for (var i = 0; i < s.length; i++) {
      seed = ((seed << 5) - seed + s.charCodeAt(i)) | 0;
    }
    ctx.save();
    ctx.fillStyle = theme.mutedInk;
    ctx.globalAlpha = theme.useWhiteLogo ? 0.36 : 0.30;
    var curX = x;
    var step = 0;
    while (curX < x + w - 2) {
      seed = (seed * 1664525 + 1013904223) | 0;
      var barW = ((Math.abs(seed) % 3) === 0) ? 4 : 2;
      var gapW = ((Math.abs(seed >> 4) % 3) === 0) ? 4 : 2;
      if (curX + barW <= x + w) {
        ctx.fillRect(curX, y, barW, h);
      }
      curX += barW + gapW;
      step++;
      if (step > 80) break;
    }
    ctx.restore();
  }

  function drawPerforatedTearLine(ctx, cardX, cardW, y, padX, theme) {
    var notchR = 16;

    ctx.save();
    ctx.strokeStyle = theme.perfStroke;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 9]);
    ctx.beginPath();
    ctx.moveTo(cardX + padX, y);
    ctx.lineTo(cardX + cardW - padX, y);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = theme.outerBg;
    ctx.strokeStyle = theme.frameStroke;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(cardX, y, notchR, -Math.PI / 2, Math.PI / 2, false);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cardX + cardW, y, notchR, Math.PI / 2, -Math.PI / 2, false);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawBoardingPassRouteStrip(ctx, x, y, w, h, fromCode, fromCity, destCode, destCity, kmText, yearStr, theme, lang) {
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 16);
    ctx.fillStyle = theme.routeBg;
    ctx.fill();
    ctx.strokeStyle = theme.routeStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    var innerPad = 32;
    var leftX = x + innerPad;
    var rightX = x + w - innerPad;
    var midY = y + h * 0.48;

    if (fromCode) {
      // Full Origin -> Destination route arc
      ctx.fillStyle = theme.titleInk;
      ctx.textAlign = 'left';
      ctx.font = '700 42px "Garet", "Inter", -apple-system, sans-serif';
      ctx.fillText(fromCode, leftX, midY);

      ctx.fillStyle = theme.mutedInk;
      ctx.font = '500 19px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(fromCity, leftX, midY + 30);

      ctx.fillStyle = theme.titleInk;
      ctx.textAlign = 'right';
      ctx.font = '700 42px "Garet", "Inter", -apple-system, sans-serif';
      ctx.fillText(destCode, rightX, midY);

      ctx.fillStyle = theme.mutedInk;
      ctx.font = '500 19px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(destCity, rightX, midY + 30);

      var arcStartX = leftX + 144;
      var arcEndX = rightX - 144;
      if (arcEndX - arcStartX > 90) {
        var arcMidX = (arcStartX + arcEndX) / 2;
        var arcBaseY = midY - 12;
        var arcPeakY = arcBaseY - 32;

        ctx.save();
        ctx.strokeStyle = theme.arcMuted;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(arcStartX, arcBaseY);
        ctx.quadraticCurveTo(arcMidX, arcPeakY, arcEndX, arcBaseY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = theme.arcColor;
        ctx.beginPath();
        ctx.arc(arcStartX, arcBaseY, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(arcEndX, arcBaseY, 5.5, 0, Math.PI * 2);
        ctx.fill();

        var planeY = 0.25 * arcBaseY + 0.5 * arcPeakY + 0.25 * arcBaseY;
        drawPlaneIcon(ctx, arcMidX, planeY, theme.arcColor);

        ctx.fillStyle = theme.accentDeep;
        ctx.textAlign = 'center';
        ctx.font = '600 18px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(kmText || (yearStr ? String(yearStr) : '10TH ANNIVERSARY'), arcMidX, midY + 30);
      }
    } else {
      // Honest destination-only boarding pass stub (never invents an unstated origin)
      ctx.fillStyle = theme.mutedInk;
      ctx.textAlign = 'left';
      ctx.font = '600 16px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(lang === 'zh-Hant' ? '目的地' : 'DESTINATION', leftX, y + 36);

      ctx.fillStyle = theme.titleInk;
      ctx.font = '700 42px "Garet", "Inter", -apple-system, sans-serif';
      ctx.fillText(destCode, leftX, midY + 18);

      ctx.fillStyle = theme.mutedInk;
      ctx.font = '500 20px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(destCity, leftX + 124, midY + 12);

      // Decorative flight line on right side leading to year badge
      var lineStart = x + w * 0.54;
      var lineEnd = rightX - 118;
      if (lineEnd - lineStart > 50) {
        ctx.save();
        ctx.strokeStyle = theme.arcMuted;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(lineStart, midY + 4);
        ctx.lineTo(lineEnd, midY + 4);
        ctx.stroke();
        ctx.restore();
        drawPlaneIcon(ctx, (lineStart + lineEnd) / 2, midY + 4, theme.arcColor);
      }

      ctx.fillStyle = theme.mutedInk;
      ctx.textAlign = 'right';
      ctx.font = '600 16px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(lang === 'zh-Hant' ? '年份' : 'YEAR', rightX, y + 36);

      ctx.fillStyle = theme.accentDeep;
      ctx.font = '700 36px "Garet", "Inter", sans-serif';
      ctx.fillText(yearStr ? String(yearStr) : '2026', rightX, midY + 18);
    }

    ctx.restore();
  }

  function renderCardCanvas(dot, lang, format, themeOrCallback, maybeCallback) {
    var themeKey = 'paper';
    var callback = themeOrCallback;
    if (typeof themeOrCallback === 'string') {
      themeKey = THEMES[themeOrCallback] ? themeOrCallback : 'paper';
      callback = maybeCallback;
    }
    var theme = THEMES[themeKey] || THEMES.paper;

    var isStory = format === '9:16';
    var W = 1080;
    var H = isStory ? 1920 : 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    // Safe-zone framing: Story leaves 210px top & 210px bottom clear for Instagram UI
    var cardX = 52;
    var cardW = W - cardX * 2;
    var cardY = isStory ? 210 : 48;
    var cardH = isStory ? (H - 420) : (H - 96);
    var padX = 56;
    var contentW = cardW - padX * 2;

    // Background mat with rich tonal gradient + subtle editorial flight-path arcs
    var outerGrad = ctx.createLinearGradient(0, 0, W, H);
    outerGrad.addColorStop(0, theme.outerBg);
    outerGrad.addColorStop(1, theme.outerBgEnd || theme.outerBg);
    ctx.fillStyle = outerGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    var glow = ctx.createRadialGradient(W * 0.5, H * 0.22, 40, W * 0.5, H * 0.5, W * 0.9);
    glow.addColorStop(0, theme.useWhiteLogo ? 'rgba(137, 195, 225, 0.12)' : 'rgba(13, 133, 178, 0.08)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = theme.arcMuted;
    ctx.globalAlpha = theme.useWhiteLogo ? 0.28 : 0.45;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.moveTo(-40, isStory ? 175 : 30);
    ctx.quadraticCurveTo(W * 0.5, isStory ? 60 : -10, W + 40, isStory ? 190 : 44);
    ctx.stroke();
    if (isStory) {
      ctx.beginPath();
      ctx.moveTo(-40, H - 150);
      ctx.quadraticCurveTo(W * 0.5, H - 60, W + 40, H - 170);
      ctx.stroke();
    }
    ctx.restore();

    if (isStory) {
      ctx.save();
      ctx.fillStyle = theme.mutedInk;
      ctx.globalAlpha = 0.72;
      ctx.textAlign = 'center';
      ctx.font = '600 17px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(
        lang === 'zh-Hant' ? 'AVIATION COLLECTIVE HK · 十週年旅程檔案 · 2016–2026' : 'AVIATION COLLECTIVE HK · 10TH ANNIVERSARY ARCHIVE · 2016-2026',
        W / 2,
        cardY + cardH + 74
      );
      ctx.restore();
    }

    // Subtle elevation shadow + rounded archival card
    ctx.save();
    ctx.shadowColor = theme.cardShadow;
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
    var cardSurfGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    cardSurfGrad.addColorStop(0, theme.cardBg);
    cardSurfGrad.addColorStop(1, theme.cardBgEnd || theme.cardBg);
    ctx.fillStyle = cardSurfGrad;
    ctx.fill();
    ctx.restore();

    // Card border + subtle material foil/paper sheen + guilloché compass watermark
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.clip();

    var sheenGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    if (themeKey === 'golden') {
      sheenGrad.addColorStop(0, 'rgba(255, 250, 235, 0.36)');
      sheenGrad.addColorStop(0.32, 'rgba(255, 244, 214, 0.06)');
      sheenGrad.addColorStop(0.58, 'rgba(255, 250, 235, 0.24)');
      sheenGrad.addColorStop(1, 'rgba(62, 43, 14, 0.14)');
    } else if (themeKey === 'dusk') {
      sheenGrad.addColorStop(0, 'rgba(137, 195, 225, 0.14)');
      sheenGrad.addColorStop(0.45, 'rgba(13, 133, 178, 0.03)');
      sheenGrad.addColorStop(1, 'rgba(9, 25, 36, 0.16)');
    } else {
      sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
      sheenGrad.addColorStop(0.5, 'rgba(244, 240, 232, 0.25)');
      sheenGrad.addColorStop(1, 'rgba(226, 232, 240, 0.20)');
    }
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    ctx.fillStyle = theme.topBar;
    ctx.fillRect(cardX, cardY, cardW, 10);

    // Subtle tactile paper/foil micro-grain so gradients feel printed
    try {
      var grainPat = ctx.createPattern(getGrainCanvas(), 'repeat');
      if (grainPat) {
        ctx.save();
        ctx.globalAlpha = themeKey === 'paper' ? 0.032 : 0.042;
        ctx.fillStyle = grainPat;
        ctx.fillRect(cardX, cardY, cardW, cardH);
        ctx.restore();
      }
    } catch (e) {}

    if (theme.hasCornerEmblem) {
      // Bold cropped white corner medallion (inspired by Threads milestone graphic card)
      ctx.save();
      ctx.fillStyle = '#FAF6EE';
      ctx.beginPath();
      ctx.arc(cardX + cardW - 42, cardY + 72, isStory ? 185 : 158, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      drawGuillocheRings(ctx, cardX + cardW - 128, cardY + 188, theme);
    }

    ctx.strokeStyle = theme.arcMuted;
    ctx.globalAlpha = theme.useWhiteLogo ? 0.22 : 0.34;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.moveTo(cardX + cardW * 0.38, cardY + 16);
    ctx.quadraticCurveTo(cardX + cardW * 0.76, cardY + 62, cardX + cardW + 20, cardY + 265);
    ctx.stroke();
    ctx.restore();

    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.strokeStyle = theme.frameStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    loadBrandAssets(function (logoColoured, logoWhite, anniBlue, anniWhite) {
      var leftX = cardX + padX;
      var rightX = cardX + cardW - padX;
      var y = cardY + (isStory ? 56 : 46);

      // Header lockup: cropped ACHK logo + divider + cropped 10 mark (exact optical match on all themes)
      var activeLogo = theme.useWhiteLogo ? (logoWhite || logoColoured) : logoColoured;
      var activeAnni = theme.useWhiteLogo ? (anniWhite || anniBlue) : anniBlue;
      var logoH = isStory ? 38 : 34;

      if (activeLogo) {
        var logoW = Math.round(logoH * (activeLogo.naturalWidth / activeLogo.naturalHeight));
        ctx.drawImage(activeLogo, leftX, y, logoW, logoH);
        if (activeAnni) {
          var divX = leftX + logoW + 18;
          ctx.fillStyle = theme.divider;
          ctx.fillRect(divX, y + 5, 2, logoH - 10);
          var anniH = Math.round(logoH * 0.94);
          var anniW = Math.round(anniH * (activeAnni.naturalWidth / activeAnni.naturalHeight));
          ctx.drawImage(activeAnni, divX + 18, y + Math.round((logoH - anniH) / 2), anniW, anniH);
        }
      }

      if (theme.hasCornerEmblem && anniBlue) {
        var bigH = isStory ? 116 : 98;
        var bigW = Math.round(bigH * (anniBlue.naturalWidth / anniBlue.naturalHeight));
        ctx.drawImage(anniBlue, cardX + cardW - bigW - 38, cardY + (isStory ? 56 : 46), bigW, bigH);
      } else {
        // Anniversary date stamp top right
        ctx.fillStyle = theme.mutedInk;
        ctx.textAlign = 'right';
        ctx.font = '500 19px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(lang === 'zh-Hant' ? '2026 年 12 月 17 日' : '17 DEC 2026', rightX, y + Math.round(logoH * 0.65));
        ctx.textAlign = 'left';
      }

      y += logoH + (isStory ? 40 : 32);

      // Campaign eyebrow
      ctx.fillStyle = theme.accentInk;
      ctx.font = '600 18px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(lang === 'zh-Hant' ? '紙上重逢 · 十週年旅程檔案' : 'SOME PAPER STILL TRAVELS', leftX, y);
      y += isStory ? 62 : 52;

      // Destination city (clean, no country suffix)
      var citiesRef = global.ACHK_CITIES || {};
      var cityObj = citiesRef.findCity ? citiesRef.findCity(dot.destinationCode || dot.destination) : null;
      var destLabel = cityObj
        ? (lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
        : String(dot.destination || '').split(',')[0].trim();
      var destCode = cityObj ? cityObj.code : (dot.destinationCode || destLabel.toUpperCase().slice(0, 3));

      ctx.fillStyle = theme.titleInk;
      ctx.font = '700 ' + (isStory ? '66px' : '58px') + ' "Garet", "Avenir Next", "PingFang HK", "Noto Sans TC", sans-serif';
      var destLines = wrapLines(ctx, destLabel, contentW, 2);
      destLines.forEach(function (line) {
        ctx.fillText(line, leftX, y);
        y += isStory ? 74 : 64;
      });

      // Year + Reason subtitle
      var reasonText = global.ACHK_I18N ? global.ACHK_I18N.getReasonLabel(dot.reason, lang) : dot.reason;
      if (dot.reasonDetail) {
        reasonText = reasonText + ' · ' + dot.reasonDetail;
      }
      var metaParts = [];
      if (dot.year) metaParts.push(String(dot.year));
      if (reasonText) metaParts.push(reasonText);

      ctx.fillStyle = theme.mutedInk;
      ctx.font = '500 ' + (isStory ? '26px' : '23px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var metaLines = wrapLines(ctx, metaParts.join('  ·  '), contentW, 2);
      metaLines.forEach(function (line) {
        ctx.fillText(line, leftX, y);
        y += isStory ? 34 : 30;
      });

      y += isStory ? 22 : 16;
      drawPerforatedTearLine(ctx, cardX, cardW, y, padX, theme);
      y += isStory ? 54 : 44;

      // Compute bottom anchors: footer -> route strip -> boarding-pass meta row
      var footerY = cardY + cardH - (isStory ? 42 : 34);
      var routeH = isStory ? 142 : 124;
      var routeY = footerY - routeH - (isStory ? 36 : 28);
      var metaRowH = isStory ? 82 : 70;
      var metaRowY = routeY - metaRowH - (isStory ? 24 : 18);
      var bodyTop = y;
      var bodyBottom = metaRowY - (isStory ? 26 : 20);
      var availBodyH = Math.max(120, bodyBottom - bodyTop);

      // Dynamic editorial story typography based on story length
      var snippet = truncateStory(dot.whatHappened, 240);
      var sLen = snippet.length;
      var storyFontSize, storyLineH, maxStoryLines;
      if (sLen <= 70) {
        storyFontSize = isStory ? 48 : 40;
        storyLineH = isStory ? 64 : 52;
        maxStoryLines = 4;
      } else if (sLen <= 145) {
        storyFontSize = isStory ? 40 : 34;
        storyLineH = isStory ? 55 : 46;
        maxStoryLines = 5;
      } else {
        storyFontSize = isStory ? 34 : 29;
        storyLineH = isStory ? 48 : 40;
        maxStoryLines = isStory ? 6 : 5;
      }

      ctx.font = '400 ' + storyFontSize + 'px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var storyLines = wrapLines(ctx, snippet, contentW, maxStoryLines);

      var feelLines = [];
      var feelFontSize = isStory ? 28 : 24;
      var feelLineH = isStory ? 38 : 32;
      if (dot.howItFeelsNow) {
        ctx.font = '400 ' + feelFontSize + 'px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        feelLines = wrapLines(ctx, dot.howItFeelsNow, contentW, 3);
      }

      // Measure total block height to vertically centre comfortably (eliminates empty void)
      var quoteMarkH = isStory ? 46 : 36;
      var blockH = quoteMarkH + storyLines.length * storyLineH;
      if (feelLines.length) {
        blockH += (isStory ? 36 : 26) + (isStory ? 32 : 26) + feelLines.length * feelLineH;
      }
      if (dot.hasCapsule) {
        blockH += isStory ? 54 : 44;
      }

      var curY = bodyTop + Math.max(0, Math.round((availBodyH - blockH) * 0.44));

      // Oversized soft editorial quotation mark
      ctx.save();
      ctx.fillStyle = theme.accentInk;
      ctx.globalAlpha = 0.28;
      ctx.font = '700 ' + (isStory ? '96px' : '78px') + ' "Garet", Georgia, serif';
      ctx.fillText('“', leftX - 6, curY + (isStory ? 52 : 42));
      ctx.restore();
      curY += quoteMarkH + (isStory ? 14 : 10);

      // Story lines
      ctx.fillStyle = theme.bodyInk;
      ctx.font = '400 ' + storyFontSize + 'px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      storyLines.forEach(function (line) {
        if (curY + 8 < bodyBottom) {
          ctx.fillText(line, leftX, curY);
          curY += storyLineH;
        }
      });

      // How it feels now (with subtle accent left bar)
      if (feelLines.length && curY + 64 < bodyBottom) {
        curY += isStory ? 28 : 20;
        var feelStartY = curY;
        ctx.fillStyle = theme.accentInk;
        ctx.font = '600 17px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(lang === 'zh-Hant' ? '現在感覺如何' : 'HOW IT FEELS NOW', leftX + 18, curY);
        curY += isStory ? 34 : 28;

        ctx.fillStyle = theme.subInk;
        ctx.font = '400 ' + feelFontSize + 'px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        feelLines.forEach(function (line) {
          if (curY + 8 < bodyBottom) {
            ctx.fillText(line, leftX + 18, curY);
            curY += feelLineH;
          }
        });

        ctx.save();
        ctx.fillStyle = theme.accentInk;
        ctx.globalAlpha = 0.42;
        ctx.fillRect(leftX, feelStartY - 14, 4, Math.max(36, curY - feelStartY - 6));
        ctx.restore();
      }

      // Optional 5-year capsule pill
      if (dot.hasCapsule && curY + 34 < bodyBottom) {
        curY += isStory ? 22 : 16;
        var badgeTxt = lang === 'zh-Hant' ? '五年時間囊已封存 · 2031' : '5-YEAR CAPSULE SEALED · 2031';
        ctx.font = '600 16px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        var bw = ctx.measureText(badgeTxt).width + 28;
        drawRoundedRect(ctx, leftX, curY - 22, bw, 34, 999);
        ctx.fillStyle = theme.capsuleBg;
        ctx.fill();
        ctx.strokeStyle = theme.capsuleStroke;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = theme.capsuleInk;
        ctx.fillText(badgeTxt, leftX + 14, curY);
      }

      // Boarding-pass metadata row (3 columns: PASSENGER / CHAPTER / YEAR)
      ctx.save();
      ctx.strokeStyle = theme.divider;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(leftX, metaRowY);
      ctx.lineTo(rightX, metaRowY);
      ctx.stroke();

      var colW = contentW / 3;
      var metaFields = [
        {
          label: lang === 'zh-Hant' ? '旅客' : 'PASSENGER',
          value: dot.displayName ? truncateStory(dot.displayName, 18) : (lang === 'zh-Hant' ? '匿名旅客' : 'Anonymous')
        },
        {
          label: lang === 'zh-Hant' ? '旅程' : 'CHAPTER',
          value: truncateStory(global.ACHK_I18N ? global.ACHK_I18N.getReasonLabel(dot.reason, lang) : (dot.reason || ''), 18)
        },
        {
          label: lang === 'zh-Hant' ? '年份' : 'YEAR',
          value: dot.year ? String(dot.year) : '2026'
        }
      ];
      metaFields.forEach(function (mf, idx) {
        var cx = leftX + colW * idx;
        ctx.fillStyle = theme.mutedInk;
        ctx.font = '600 15px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(mf.label, cx, metaRowY + (isStory ? 30 : 26));
        ctx.fillStyle = theme.titleInk;
        ctx.font = '600 ' + (isStory ? '22px' : '19px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(mf.value, cx, metaRowY + (isStory ? 62 : 52));
      });
      ctx.restore();

      // Boarding-pass route / destination strip (only shows Origin when user actually provided one)
      var originRaw = String(dot.origin || '').trim();
      var fromCode = '';
      var fromCity = '';
      var kmText = '';

      if (originRaw) {
        var originCodeMatch = originRaw.match(/\(([A-Z]{3})\)/i) || originRaw.match(/^([A-Z]{3})$/i);
        var originCode = originCodeMatch ? originCodeMatch[1].toUpperCase() : '';
        var originCityObj = originCode && citiesRef.byCode
          ? citiesRef.byCode[originCode]
          : (citiesRef.findCity ? citiesRef.findCity(originRaw) : null);

        fromCode = originCityObj ? originCityObj.code : (originCode || originRaw.toUpperCase().slice(0, 3));
        fromCity = originCityObj
          ? (lang === 'zh-Hant' ? originCityObj.zhCity : originCityObj.city)
          : originRaw.replace(/\s*\([A-Z]{3}\)\s*/i, '').trim();

        var lat = parseFloat(dot.lat);
        var lon = parseFloat(dot.lon);
        if (originCityObj && !isNaN(lat) && !isNaN(lon)) {
          var km = haversineKm(originCityObj.lat, originCityObj.lon, lat, lon);
          if (km >= 50) {
            kmText = lang === 'zh-Hant' ? (formatKm(km) + ' 公里') : (formatKm(km) + ' KM');
          }
        }
      }

      drawBoardingPassRouteStrip(
        ctx, leftX, routeY, contentW, routeH,
        fromCode, fromCity, destCode, destLabel,
        kmText, dot.year, theme, lang
      );

      // Footer line inside the card (dynamic live domain, never hardcoded)
      var domain = getDisplayDomain();
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '500 19px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Aviation Collective HK', leftX, footerY);

      ctx.fillStyle = theme.accentInk;
      ctx.textAlign = 'right';
      ctx.font = '600 19px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var ctaFooter = domain === 'Aviation Collective HK'
        ? (lang === 'zh-Hant' ? '紙上重逢 · 十週年' : 'Some Paper Still Travels')
        : (lang === 'zh-Hant' ? ('分享你的故事 · ' + domain) : ('Pin yours · ' + domain));
      ctx.fillText(ctaFooter, rightX, footerY);
      ctx.textAlign = 'left';

      // Subtle decorative boarding-pass barcode tucked in upper-right below date stamp
      if (!theme.hasCornerEmblem) drawDecorativeBarcode(
        ctx,
        rightX - 150,
        cardY + (isStory ? 114 : 96),
        150,
        24,
        (destCode || 'HKG') + String(dot.year || '2026') + String(dot.submissionId || ''),
        theme
      );

      // Authentic top & bottom semicircular ticket punch notches
      drawTicketPunchNotches(ctx, cardX, cardY, cardW, cardH, theme);

      if (callback) callback(canvas);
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
