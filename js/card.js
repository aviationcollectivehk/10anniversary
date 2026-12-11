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
      outerBg: '#EEF2F6',
      cardBg: '#FFFFFF',
      cardShadow: 'rgba(15, 23, 42, 0.08)',
      frameStroke: '#E2E8F0',
      topBar: '#0D85B2',
      titleInk: '#0F172A',
      bodyInk: '#1E293B',
      subInk: '#475569',
      mutedInk: '#64748B',
      accentInk: '#0D85B2',
      accentDeep: '#145E80',
      divider: '#E2E8F0',
      perfStroke: '#CBD5E1',
      routeBg: '#F8FAFC',
      routeStroke: '#E2E8F0',
      arcColor: '#0D85B2',
      arcMuted: '#CBD5E1',
      capsuleBg: '#EBF6FC',
      capsuleStroke: '#B8DFF2',
      capsuleInk: '#145E80',
      useWhiteLogo: false
    },
    dusk: {
      outerBg: '#091924',
      cardBg: '#102A3A',
      cardShadow: 'rgba(0, 0, 0, 0.34)',
      frameStroke: 'rgba(137, 195, 225, 0.22)',
      topBar: '#89C3E1',
      titleInk: '#FFFFFF',
      bodyInk: '#F1F5F9',
      subInk: '#CBD5E1',
      mutedInk: '#94A3B8',
      accentInk: '#89C3E1',
      accentDeep: '#BAE6FD',
      divider: 'rgba(255, 255, 255, 0.14)',
      perfStroke: 'rgba(137, 195, 225, 0.28)',
      routeBg: '#0C212E',
      routeStroke: 'rgba(137, 195, 225, 0.18)',
      arcColor: '#89C3E1',
      arcMuted: 'rgba(137, 195, 225, 0.28)',
      capsuleBg: 'rgba(137, 195, 225, 0.14)',
      capsuleStroke: 'rgba(137, 195, 225, 0.42)',
      capsuleInk: '#E0F2FE',
      useWhiteLogo: true
    },
    golden: {
      outerBg: '#12161B',
      cardBg: '#1C222A',
      cardShadow: 'rgba(0, 0, 0, 0.38)',
      frameStroke: 'rgba(217, 167, 96, 0.24)',
      topBar: '#D9A760',
      titleInk: '#F8FAFC',
      bodyInk: '#E2E8F0',
      subInk: '#CBD5E1',
      mutedInk: '#94A3B8',
      accentInk: '#D9A760',
      accentDeep: '#ECC88E',
      divider: 'rgba(255, 255, 255, 0.12)',
      perfStroke: 'rgba(217, 167, 96, 0.28)',
      routeBg: '#161B22',
      routeStroke: 'rgba(217, 167, 96, 0.20)',
      arcColor: '#D9A760',
      arcMuted: 'rgba(217, 167, 96, 0.28)',
      capsuleBg: 'rgba(217, 167, 96, 0.14)',
      capsuleStroke: 'rgba(217, 167, 96, 0.42)',
      capsuleInk: '#F3D8A8',
      useWhiteLogo: true
    }
  };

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

    // Safe-zone framing: Story leaves 260px top & 260px bottom clear for Instagram UI
    var cardX = 56;
    var cardW = W - cardX * 2;
    var cardY = isStory ? 260 : 52;
    var cardH = isStory ? (H - 520) : (H - 104);
    var padX = 56;
    var contentW = cardW - padX * 2;

    // Background mat
    ctx.fillStyle = theme.outerBg;
    ctx.fillRect(0, 0, W, H);

    // Subtle elevation shadow + rounded archival card
    ctx.save();
    ctx.shadowColor = theme.cardShadow;
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 16;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.fillStyle = theme.cardBg;
    ctx.fill();
    ctx.restore();

    // Card border + top accent bar
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.clip();
    ctx.fillStyle = theme.topBar;
    ctx.fillRect(cardX, cardY, cardW, 10);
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

      // Anniversary date stamp top right
      ctx.fillStyle = theme.mutedInk;
      ctx.textAlign = 'right';
      ctx.font = '500 19px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(lang === 'zh-Hant' ? '2026 年 12 月 17 日' : '17 DEC 2026', rightX, y + Math.round(logoH * 0.65));
      ctx.textAlign = 'left';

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

      // Compute route strip anchor first so text never collides with it
      var footerY = cardY + cardH - (isStory ? 42 : 36);
      var routeH = isStory ? 138 : 126;
      var routeY = footerY - routeH - (isStory ? 38 : 30);
      var maxTextBottom = routeY - 36;

      // Story body (up to 240 chars, cleanly bounded above route strip)
      var snippet = truncateStory(dot.whatHappened, 240);
      var storyFontSize = isStory ? 35 : 30;
      var storyLineH = isStory ? 50 : 42;
      ctx.fillStyle = theme.bodyInk;
      ctx.font = '400 ' + storyFontSize + 'px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var storyLines = wrapLines(ctx, snippet, contentW, isStory ? 6 : 5);
      storyLines.forEach(function (line) {
        if (y + 10 < maxTextBottom) {
          ctx.fillText(line, leftX, y);
          y += storyLineH;
        }
      });

      // How it feels now
      if (dot.howItFeelsNow && y + 70 < maxTextBottom) {
        y += isStory ? 24 : 18;
        ctx.fillStyle = theme.accentInk;
        ctx.font = '600 17px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(lang === 'zh-Hant' ? '現在感覺如何' : 'HOW IT FEELS NOW', leftX, y);
        y += isStory ? 34 : 28;

        ctx.fillStyle = theme.subInk;
        ctx.font = '400 ' + (isStory ? '28px' : '24px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        var feelLines = wrapLines(ctx, dot.howItFeelsNow, contentW, 3);
        feelLines.forEach(function (line) {
          if (y + 10 < maxTextBottom) {
            ctx.fillText(line, leftX, y);
            y += isStory ? 38 : 32;
          }
        });
      }

      // Optional display name + 5-year capsule badge
      if ((dot.displayName || dot.hasCapsule) && y + 26 < maxTextBottom) {
        y += isStory ? 22 : 16;
        if (dot.displayName) {
          ctx.fillStyle = theme.mutedInk;
          ctx.font = '500 22px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
          ctx.fillText(dot.displayName, leftX, y);
        }
        if (dot.hasCapsule) {
          var badgeTxt = lang === 'zh-Hant' ? '五年時間囊已封存' : '5-YEAR CAPSULE SEALED';
          ctx.font = '600 16px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
          var bw = ctx.measureText(badgeTxt).width + 24;
          var bx = rightX - bw;
          var by = y - 22;
          drawRoundedRect(ctx, bx, by, bw, 32, 8);
          ctx.fillStyle = theme.capsuleBg;
          ctx.fill();
          ctx.strokeStyle = theme.capsuleStroke;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = theme.capsuleInk;
          ctx.fillText(badgeTxt, bx + 12, by + 22);
        }
      }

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
