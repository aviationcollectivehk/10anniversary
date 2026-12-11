/* In-browser archival keepsake travel card generator
   Canvas 1080x1920 (9:16 Instagram Story) & 1080x1350 (4:5 Feed)
   3 curated editorial paper themes: 'paper' (Warm Paper), 'dusk' (Skyline Dusk), 'linen' (Linen Sand)
   Features auto-framed destination route drawing from HKG, poetic distance line,
   tilted circular archival passport stamp, perforated tear line, and optional 5-year capsule badge. */
(function (global) {
  'use strict';

  var HKG_LAT = 22.308;
  var HKG_LON = 113.9185;
  var cachedLogoColoured = null;
  var cachedLogoWhite = null;
  var cachedAnniImg = null;
  var assetsLoaded = false;
  var assetQueue = [];

  var THEMES = {
    paper: {
      outerBg: '#EFECE3',
      cardBg: '#FAF8F2',
      frameStroke: '#DDDAD0',
      topBar: '#258FBC',
      titleInk: '#191F28',
      bodyInk: '#1F2630',
      subInk: '#333D4B',
      mutedInk: '#64707D',
      accentInk: '#258FBC',
      accentDeep: '#1D6C8F',
      sepiaInk: '#7D735A',
      pillBg: '#FFFFFF',
      pillStroke: '#258FBC',
      capsuleBg: '#EBF6FC',
      capsuleStroke: '#89C3E1',
      capsuleInk: '#1D6C8F',
      perfStroke: '#DCD9CE',
      mapOcean: '#EFF5F9',
      mapOceanStroke: '#D2DCE4',
      mapGrat: '#DFEAf2',
      mapLand: '#E7E4DA',
      mapLandStroke: '#B5B1A4',
      arcColor: '#258FBC',
      arcArrow: '#1D6C8F',
      pinHalo: 'rgba(37,143,188,0.22)',
      pinCore: '#258FBC',
      pinBorder: '#FFFFFF',
      stripBg: '#FFFFFF',
      stampRing: 'rgba(125, 115, 90, 0.58)',
      stampText: 'rgba(125, 115, 90, 0.85)',
      stampCode: 'rgba(29, 108, 143, 0.90)',
      useWhiteLogo: false
    },
    dusk: {
      outerBg: '#123F54',
      cardBg: '#185470',
      frameStroke: 'rgba(255, 255, 255, 0.18)',
      topBar: '#89C3E1',
      titleInk: '#FFFFFF',
      bodyInk: '#F4F8FB',
      subInk: '#DCEAF2',
      mutedInk: 'rgba(255, 255, 255, 0.72)',
      accentInk: '#89C3E1',
      accentDeep: '#B5DEF2',
      sepiaInk: '#D8CDB4',
      pillBg: 'rgba(255, 255, 255, 0.10)',
      pillStroke: 'rgba(137, 195, 225, 0.65)',
      capsuleBg: 'rgba(137, 195, 225, 0.18)',
      capsuleStroke: 'rgba(137, 195, 225, 0.55)',
      capsuleInk: '#E3F4FC',
      perfStroke: 'rgba(255, 255, 255, 0.24)',
      mapOcean: '#12435A',
      mapOceanStroke: 'rgba(255, 255, 255, 0.16)',
      mapGrat: 'rgba(255, 255, 255, 0.08)',
      mapLand: '#216686',
      mapLandStroke: 'rgba(137, 195, 225, 0.35)',
      arcColor: '#89C3E1',
      arcArrow: '#FFFFFF',
      pinHalo: 'rgba(137, 195, 225, 0.32)',
      pinCore: '#89C3E1',
      pinBorder: '#185470',
      stripBg: '#134760',
      stampRing: 'rgba(216, 205, 180, 0.55)',
      stampText: 'rgba(216, 205, 180, 0.85)',
      stampCode: '#FFFFFF',
      useWhiteLogo: true
    },
    golden: {
      outerBg: '#332419',
      cardBg: '#422F20',
      frameStroke: 'rgba(244, 217, 178, 0.22)',
      topBar: '#E0A458',
      titleInk: '#FBF5EA',
      bodyInk: '#F5ECDD',
      subInk: '#E3D2BA',
      mutedInk: 'rgba(245, 236, 221, 0.72)',
      accentInk: '#E0A458',
      accentDeep: '#F2C585',
      sepiaInk: '#D5B58B',
      pillBg: 'rgba(224, 164, 88, 0.14)',
      pillStroke: 'rgba(224, 164, 88, 0.68)',
      capsuleBg: 'rgba(224, 164, 88, 0.18)',
      capsuleStroke: 'rgba(224, 164, 88, 0.55)',
      capsuleInk: '#F7DFB9',
      perfStroke: 'rgba(244, 217, 178, 0.25)',
      mapOcean: '#352519',
      mapOceanStroke: 'rgba(244, 217, 178, 0.16)',
      mapGrat: 'rgba(244, 217, 178, 0.08)',
      mapLand: '#523B29',
      mapLandStroke: 'rgba(224, 164, 88, 0.36)',
      arcColor: '#E0A458',
      arcArrow: '#FBF5EA',
      pinHalo: 'rgba(224, 164, 88, 0.32)',
      pinCore: '#E0A458',
      pinBorder: '#422F20',
      stripBg: '#37271B',
      stampRing: 'rgba(224, 164, 88, 0.58)',
      stampText: 'rgba(242, 197, 133, 0.88)',
      stampCode: '#FBF5EA',
      useWhiteLogo: true
    }
  };

  function loadImageOnce(src, fallbackSrc, cb) {
    if (!src) {
      cb(null);
      return;
    }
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
      cb(cachedLogoColoured, cachedLogoWhite, cachedAnniImg);
      return;
    }
    assetQueue.push(cb);
    if (assetQueue.length > 1) return;

    var cfg = global.ACHK_PORTAL_CONFIG || {};
    var logoCfg = cfg.CARD_LOGO || {};
    var anniCfg = cfg.CARD_ANNI_MARK || {};
    var pending = 3;

    function doneOne() {
      pending -= 1;
      if (pending <= 0) {
        assetsLoaded = true;
        var q = assetQueue.slice();
        assetQueue = [];
        q.forEach(function (fn) {
          fn(cachedLogoColoured, cachedLogoWhite, cachedAnniImg);
        });
      }
    }

    loadImageOnce(logoCfg.src, logoCfg.fallbackSrc, function (img) {
      cachedLogoColoured = img;
      doneOne();
    });
    loadImageOnce('assets/achk-logo-white.png', null, function (img) {
      cachedLogoWhite = img;
      doneOne();
    });
    loadImageOnce(anniCfg.src, null, function (img) {
      cachedAnniImg = img;
      doneOne();
    });
  }

  function truncateStory(text, maxLen) {
    var s = String(text || '').trim();
    if (s.length <= maxLen) return s;
    return s.slice(0, maxLen).trim() + '…';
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

  function wrapLines(ctx, text, maxWidth, maxLines) {
    var chars = Array.from(String(text || '').trim());
    var lines = [];
    var current = '';
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (ch === '\n') {
        lines.push(current.trim());
        current = '';
        if (maxLines && lines.length >= maxLines) break;
        continue;
      }
      var test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        var lastSpace = current.lastIndexOf(' ');
        if (lastSpace > current.length * 0.45 && /[A-Za-z0-9]/.test(ch)) {
          lines.push(current.slice(0, lastSpace).trim());
          current = current.slice(lastSpace + 1) + ch;
        } else {
          lines.push(current.trim());
          current = ch === ' ' ? '' : ch;
        }
        if (maxLines && lines.length >= maxLines) {
          lines[lines.length - 1] = lines[lines.length - 1].replace(/[.,;:\s]+$/, '') + '…';
          return lines;
        }
      } else {
        current = test;
      }
    }
    if (current.trim() && (!maxLines || lines.length < maxLines)) {
      lines.push(current.trim());
    }
    return lines;
  }

  /* Auto-framed destination route drawing SVG themed to match the selected paper stock */
  function buildRouteDrawingDataUrl(dot, theme) {
    var mapMod = global.ACHK_MAP_SVG || global.ACHK_MAP;
    if (!mapMod || !mapMod.projectCoords) return null;

    var lat = parseFloat(dot.lat);
    var lon = parseFloat(dot.lon);
    var hasCoords = !isNaN(lat) && !isNaN(lon);
    var mw = mapMod.MAP_W || 360;
    var mh = mapMod.MAP_H || 161.9;
    var aspect = mw / mh;

    var vbX = 0;
    var vbY = 0;
    var vbW = mw;
    var vbH = mh;
    var routeSvg = '';

    if (hasCoords) {
      var pHome = mapMod.projectCoords(HKG_LAT, HKG_LON);
      var pDest = mapMod.projectCoords(lat, lon);
      var dx = pDest.x - pHome.x;
      var dy = pDest.y - pHome.y;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 140) {
        var minX = Math.min(pHome.x, pDest.x);
        var maxX = Math.max(pHome.x, pDest.x);
        var minY = Math.min(pHome.y, pDest.y);
        var maxY = Math.max(pHome.y, pDest.y);
        var pad = Math.max(32, dist * 0.45);
        var targetW = Math.max(96, (maxX - minX) + pad * 2);
        var targetH = Math.max(targetW / aspect, (maxY - minY) + pad * 1.5);
        targetW = Math.min(mw, Math.max(targetW, targetH * aspect));
        targetH = targetW / aspect;
        var midBoxX = (minX + maxX) / 2;
        var midBoxY = (minY + maxY) / 2 - Math.min(10, dist * 0.08);
        vbW = targetW;
        vbH = targetH;
        vbX = Math.max(0, Math.min(mw - vbW, midBoxX - vbW / 2));
        vbY = Math.max(0, Math.min(mh - vbH, midBoxY - vbH / 2));
      }

      var scaleFactor = vbW / mw;
      var sw = Math.max(0.75, 1.85 * scaleFactor);
      var dashA = (3.4 * scaleFactor).toFixed(2);
      var dashB = (2.8 * scaleFactor).toFixed(2);
      var pinOuterR = (9.5 * scaleFactor).toFixed(2);
      var pinInnerR = (4.5 * scaleFactor).toFixed(2);
      var pinStroke = (1.5 * scaleFactor).toFixed(2);

      if (dist > 3.5) {
        var cx = (pHome.x + pDest.x) / 2;
        var cy = Math.max(6, (pHome.y + pDest.y) / 2 - Math.min(34, dist * 0.28));
        routeSvg +=
          '<path d="M' + pHome.x.toFixed(1) + ',' + pHome.y.toFixed(1) +
          ' Q' + cx.toFixed(1) + ',' + cy.toFixed(1) +
          ' ' + pDest.x.toFixed(1) + ',' + pDest.y.toFixed(1) +
          '" fill="none" stroke="' + theme.arcColor + '" stroke-width="' + sw.toFixed(2) + '" stroke-dasharray="' + dashA + ' ' + dashB + '" stroke-linecap="round" />';

        var midX = 0.25 * pHome.x + 0.5 * cx + 0.25 * pDest.x;
        var midY = 0.25 * pHome.y + 0.5 * cy + 0.25 * pDest.y;
        var angle = Math.atan2(pDest.y - pHome.y, pDest.x - pHome.x) * (180 / Math.PI);
        var cs = Math.max(0.45, scaleFactor);
        routeSvg +=
          '<g transform="translate(' + midX.toFixed(1) + ',' + midY.toFixed(1) + ') rotate(' + angle.toFixed(1) + ') scale(' + cs.toFixed(2) + ')">' +
            '<path d="M-3.8,-2.8 L4.2,0 L-3.8,2.8 L-2.0,0 Z" fill="' + theme.arcArrow + '" />' +
          '</g>';

        routeSvg +=
          '<circle cx="' + pHome.x.toFixed(1) + '" cy="' + pHome.y.toFixed(1) + '" r="' + (3.4 * scaleFactor).toFixed(2) + '" fill="' + theme.pinBorder + '" stroke="' + theme.arcArrow + '" stroke-width="' + pinStroke + '" />';
      }

      routeSvg +=
        '<circle cx="' + pDest.x.toFixed(1) + '" cy="' + pDest.y.toFixed(1) + '" r="' + pinOuterR + '" fill="' + theme.pinHalo + '" />' +
        '<circle cx="' + pDest.x.toFixed(1) + '" cy="' + pDest.y.toFixed(1) + '" r="' + pinInnerR + '" fill="' + theme.pinCore + '" stroke="' + theme.pinBorder + '" stroke-width="' + pinStroke + '" />';
    }

    var landStrokeW = (0.55 * (vbW / mw)).toFixed(2);
    var gratSvg = (mapMod.GRATICULE_SVG || '')
      .replace(/class="map-ocean-globe"/g, 'fill="' + theme.mapOcean + '" stroke="' + theme.mapOceanStroke + '" stroke-width="' + landStrokeW + '"')
      .replace(/<g class="map-graticule"[^>]*>/g, '<g fill="none" stroke="' + theme.mapGrat + '" stroke-width="' + (0.45 * (vbW / mw)).toFixed(2) + '">');
    var landSvg = (mapMod.WORLD_LAND_GROUPS || '')
      .replace(/class="map-land"/g, 'fill="' + theme.mapLand + '" stroke="' + theme.mapLandStroke + '" stroke-width="' + landStrokeW + '"');

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="912" height="410" viewBox="' +
      vbX.toFixed(2) + ' ' + vbY.toFixed(2) + ' ' + vbW.toFixed(2) + ' ' + vbH.toFixed(2) + '">' +
        '<rect x="' + vbX.toFixed(2) + '" y="' + vbY.toFixed(2) + '" width="' + vbW.toFixed(2) + '" height="' + vbH.toFixed(2) + '" fill="' + theme.mapOcean + '" />' +
        gratSvg +
        landSvg +
        routeSvg +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function drawArchivalPassportStamp(ctx, cx, cy, code, year, theme) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.14);

    ctx.strokeStyle = theme.stampRing;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = theme.stampText;
    ctx.textAlign = 'center';
    ctx.font = '600 13px "Inter", sans-serif';
    ctx.fillText('ACHK · 10', 0, -21);

    ctx.fillStyle = theme.stampCode;
    ctx.font = '700 24px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(code || 'PAPER', 0, 8);

    ctx.fillStyle = theme.stampText;
    var yrStr = String(year || '2026').trim();
    var stampYearLabel = (yrStr && yrStr !== '2026' && /^\d{4}$/.test(yrStr)) ? (yrStr + ' → 26') : (yrStr || '2026');
    ctx.font = '600 ' + (stampYearLabel.length > 6 ? '11.5px' : '14px') + ' "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(stampYearLabel, 0, 29);

    ctx.restore();
  }

  function drawPerforatedTearLine(ctx, W, y, padX, theme) {
    var frameX = 36;
    var notchR = 16;

    ctx.save();
    ctx.strokeStyle = theme.perfStroke;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(W - padX, y);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = theme.outerBg;
    ctx.strokeStyle = theme.frameStroke;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(frameX, y, notchR, -Math.PI / 2, Math.PI / 2, false);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(W - frameX, y, notchR, Math.PI / 2, -Math.PI / 2, false);
    ctx.fill();
    ctx.stroke();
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

    var padX = 84;
    var topY = isStory ? 104 : 68;
    var contentW = W - padX * 2;

    ctx.fillStyle = theme.outerBg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = theme.cardBg;
    ctx.fillRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = theme.frameStroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    ctx.fillStyle = theme.topBar;
    ctx.fillRect(36, 36, W - 72, 10);

    function drawRest(logoColoured, logoWhite, anniImg, mapImg) {
      var y = topY;
      var activeLogo = theme.useWhiteLogo ? (logoWhite || logoColoured) : logoColoured;

      if (activeLogo) {
        var logoH = isStory ? 48 : 42;
        var logoW = Math.round(logoH * (activeLogo.naturalWidth / activeLogo.naturalHeight));
        ctx.drawImage(activeLogo, padX, y, logoW, logoH);
        if (anniImg && !theme.useWhiteLogo) {
          var divX = padX + logoW + 20;
          ctx.fillStyle = theme.perfStroke;
          ctx.fillRect(divX, y + 8, 2, logoH - 16);
          var anniSize = Math.round(logoH * 1.62);
          var anniX = divX + 20 - Math.round(anniSize * 0.19);
          var anniY = y - Math.round((anniSize - logoH) / 2) + 2;
          ctx.drawImage(anniImg, anniX, anniY, anniSize, anniSize);
        }
      }

      // Anniversary date stamp on top right
      ctx.fillStyle = theme.sepiaInk;
      ctx.font = '500 22px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var dateStamp = lang === 'zh-Hant' ? '2026 年 12 月 17 日' : '17 DEC 2026';
      var dsW = ctx.measureText(dateStamp).width;
      ctx.fillText(dateStamp, W - padX - dsW, y + (isStory ? 30 : 26));

      y += isStory ? 96 : 74;

      // Single-language campaign eyebrow
      ctx.fillStyle = theme.mutedInk;
      ctx.font = '500 22px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText(lang === 'zh-Hant' ? '紙上重逢 · 十週年旅程檔案' : 'SOME PAPER STILL TRAVELS', padX, y);
      y += isStory ? 74 : 56;

      // Destination city + IATA badge
      var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
      var destLabel = cityObj
        ? (lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
        : String(dot.destination || '').split(',')[0].trim();
      var regionLabel = cityObj
        ? (lang === 'zh-Hant' ? cityObj.zhRegion : cityObj.region)
        : '';
      var iataCode = cityObj ? cityObj.code : (dot.destinationCode || '');

      ctx.fillStyle = theme.titleInk;
      ctx.font = '400 ' + (isStory ? '76px' : '64px') + ' "Garet", "Avenir Next", "PingFang HK", "Noto Sans TC", sans-serif';
      var destLines = wrapLines(ctx, destLabel, contentW - 148, 2);
      var firstDestY = y;
      destLines.forEach(function (line) {
        ctx.fillText(line, padX, y);
        y += isStory ? 84 : 72;
      });

      if (iataCode) {
        ctx.save();
        ctx.font = '600 28px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
        var codeW = ctx.measureText(iataCode).width;
        var pillW = codeW + 36;
        var pillH = 52;
        var pillX = W - padX - pillW;
        var pillY = firstDestY - 46;
        ctx.fillStyle = theme.pillBg;
        ctx.strokeStyle = theme.pillStroke;
        ctx.lineWidth = 2;
        ctx.fillRect(pillX, pillY, pillW, pillH);
        ctx.strokeRect(pillX, pillY, pillW, pillH);
        ctx.fillStyle = theme.accentDeep;
        ctx.fillText(iataCode, pillX + 18, pillY + 36);
        ctx.restore();
      }

      // Year + Region + Reason
      var reasonText = global.ACHK_I18N ? global.ACHK_I18N.getReasonLabel(dot.reason, lang) : dot.reason;
      if (dot.reasonDetail) {
        reasonText = reasonText + ' (' + dot.reasonDetail + ')';
      }
      var metaParts = [dot.year];
      if (regionLabel) metaParts.push(regionLabel);
      if (reasonText) metaParts.push(reasonText);

      ctx.fillStyle = theme.accentInk;
      ctx.font = '500 ' + (isStory ? '32px' : '28px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var metaLines = wrapLines(ctx, metaParts.join('  ·  '), contentW, 2);
      metaLines.forEach(function (line) {
        ctx.fillText(line, padX, y);
        y += isStory ? 44 : 38;
      });

      y += isStory ? 26 : 16;
      drawPerforatedTearLine(ctx, W, y, padX, theme);
      y += isStory ? 62 : 46;

      // Story body in literary editorial serif
      var snippet = truncateStory(dot.whatHappened, 140);
      ctx.fillStyle = theme.bodyInk;
      ctx.font = '400 ' + (isStory ? '40px' : '34px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var storyLines = wrapLines(ctx, snippet, contentW, isStory ? 6 : 4);
      storyLines.forEach(function (line) {
        ctx.fillText(line, padX, y);
        y += isStory ? 58 : 46;
      });

      // How it feels now (italic editorial serif)
      if (dot.howItFeelsNow) {
        y += isStory ? 24 : 14;
        ctx.fillStyle = theme.sepiaInk;
        ctx.font = '500 ' + (isStory ? '22px' : '20px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(lang === 'zh-Hant' ? '現在感覺如何' : 'HOW IT FEELS NOW', padX, y);
        y += isStory ? 42 : 34;

        ctx.fillStyle = theme.subInk;
        ctx.font = '400 ' + (isStory ? '34px' : '28px') + ' "Garet", "Avenir Next", "PingFang HK", "Noto Sans TC", sans-serif';
        var feelLines = wrapLines(ctx, dot.howItFeelsNow, contentW, 3);
        feelLines.forEach(function (line) {
          ctx.fillText(line, padX, y);
          y += isStory ? 48 : 38;
        });
      }

      // Optional display name + 5-year capsule sealed badge
      if (dot.displayName || dot.hasCapsule) {
        y += isStory ? 22 : 14;
        if (dot.displayName) {
          ctx.fillStyle = theme.mutedInk;
          ctx.font = '500 ' + (isStory ? '26px' : '22px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
          ctx.fillText(dot.displayName, padX, y);
        }
        if (dot.hasCapsule) {
          var badgeTxt = lang === 'zh-Hant' ? '五年時間囊已封存' : '5-YEAR CAPSULE SEALED';
          ctx.font = '600 18px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
          var bw = ctx.measureText(badgeTxt).width + 26;
          var bx = W - padX - bw;
          var by = y - 24;
          ctx.fillStyle = theme.capsuleBg;
          ctx.strokeStyle = theme.capsuleStroke;
          ctx.lineWidth = 1.5;
          ctx.fillRect(bx, by, bw, 34);
          ctx.strokeRect(bx, by, bw, 34);
          ctx.fillStyle = theme.capsuleInk;
          ctx.fillText(badgeTxt, bx + 13, by + 23);
        }
      }

      // Destination Route Drawing Panel
      var footerY = H - (isStory ? 92 : 68);
      var mapW = contentW;
      var mapH = isStory ? 390 : 276;
      var telemetryH = 48;
      var mapY = footerY - mapH - telemetryH - (isStory ? 40 : 26);

      if (mapImg) {
        ctx.drawImage(mapImg, padX, mapY, mapW, mapH);
        ctx.strokeStyle = theme.frameStroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(padX, mapY, mapW, mapH);

        drawArchivalPassportStamp(ctx, padX + mapW - 76, mapY + 72, iataCode, dot.year, theme);

        var stripY = mapY + mapH;
        ctx.fillStyle = theme.stripBg;
        ctx.fillRect(padX, stripY, mapW, telemetryH);
        ctx.strokeStyle = theme.frameStroke;
        ctx.strokeRect(padX, stripY, mapW, telemetryH);

        var lat = parseFloat(dot.lat);
        var lon = parseFloat(dot.lon);
        var routeStr = '';
        if (!isNaN(lat) && !isNaN(lon)) {
          var originRaw = String(dot.origin || '').trim();
          var originCodeMatch = originRaw.match(/\(([A-Z]{3})\)/i) || originRaw.match(/^([A-Z]{3})$/i);
          var originCode = originCodeMatch ? originCodeMatch[1].toUpperCase() : '';
          var citiesRef = global.ACHK_CITIES || {};
          var originCityObj = originCode && citiesRef.byCode ? citiesRef.byCode[originCode] : (originRaw && citiesRef.findCity ? citiesRef.findCity(originRaw) : null);
          var fromLat = originCityObj ? originCityObj.lat : HKG_LAT;
          var fromLon = originCityObj ? originCityObj.lon : HKG_LON;
          var fromToken = originCityObj ? originCityObj.code : (originCode || (originRaw ? originRaw.toUpperCase().slice(0, 12) : 'HKG'));
          var km = haversineKm(fromLat, fromLon, lat, lon);
          if (!originRaw && (iataCode === 'HKG' || km < 50)) {
            routeStr = lang === 'zh-Hant' ? '香港 · 出發的地方' : 'HONG KONG  ·  WHERE IT BEGAN';
          } else {
            var destToken = iataCode || destLabel.toUpperCase().slice(0, 12);
            if (originRaw && !originCityObj) {
              routeStr = fromToken + ' → ' + destToken;
            } else {
              routeStr = lang === 'zh-Hant'
                ? (fromToken + ' → ' + destToken + '  ·  距離 ' + formatKm(km) + ' 公里')
                : (fromToken + ' → ' + destToken + '  ·  ' + formatKm(km) + ' KM AWAY');
            }
          }
        } else {
          routeStr = lang === 'zh-Hant' ? '紙上重逢 · 旅程紀錄' : 'ARCHIVAL JOURNEY RECORD';
        }

        ctx.fillStyle = theme.accentDeep;
        ctx.font = '600 20px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(routeStr, padX + 20, stripY + 31);

        var rightTag = lang === 'zh-Hant' ? '紙上重逢' : 'PAPER ARCHIVE';
        ctx.fillStyle = theme.sepiaInk;
        ctx.font = '500 18px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        var rtW = ctx.measureText(rightTag).width;
        ctx.fillText(rightTag, padX + mapW - rtW - 20, stripY + 30);
      }

      // Footer brand line + URL prompt
      ctx.fillStyle = theme.titleInk;
      ctx.font = '500 24px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText('Aviation Collective HK', padX, footerY);

      ctx.fillStyle = theme.accentInk;
      ctx.font = '500 22px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var urlText = '10anniversary.vercel.app';
      var tw = ctx.measureText(urlText).width;
      ctx.fillText(urlText, W - padX - tw, footerY);

      if (callback) callback(canvas);
    }

    loadBrandAssets(function (logoColoured, logoWhite, anniImg) {
      var mapDataUrl = buildRouteDrawingDataUrl(dot, theme);
      if (!mapDataUrl) {
        drawRest(logoColoured, logoWhite, anniImg, null);
        return;
      }
      var mImg = new Image();
      mImg.onload = function () { drawRest(logoColoured, logoWhite, anniImg, mImg); };
      mImg.onerror = function () { drawRest(logoColoured, logoWhite, anniImg, null); };
      mImg.src = mapDataUrl;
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

  function formatCardCopyText(dot, lang) {
    var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
    var dest = cityObj
      ? (lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
      : String(dot.destination || '').split(',')[0].trim();
    var reason = global.ACHK_I18N ? global.ACHK_I18N.getReasonLabel(dot.reason, lang) : dot.reason;
    var lines = [
      lang === 'zh-Hant' ? '紙上重逢 · Aviation Collective HK 十週年' : 'Some Paper Still Travels · Aviation Collective HK 10th Anniversary',
      dest + ' (' + dot.year + ') · ' + reason,
      truncateStory(dot.whatHappened, 140),
      dot.howItFeelsNow
    ];
    if (dot.displayName) {
      lines.push(dot.displayName);
    }
    lines.push('https://10anniversary.vercel.app/');
    return lines.filter(Boolean).join('\n');
  }

  function shareToStoryOrFallback(dot, lang, themeOrFallback, maybeFallback) {
    var themeKey = 'paper';
    var onFallbackSaved = themeOrFallback;
    if (typeof themeOrFallback === 'string') {
      themeKey = themeOrFallback;
      onFallbackSaved = maybeFallback;
    }
    renderCardCanvas(dot, lang, '9:16', themeKey, function (canvas) {
      var filename = 'achk-paper-' + (dot.destinationCode || 'story').toLowerCase() + '-' + (dot.year || 'story') + '-' + themeKey + '-9x16.png';
      if (navigator.share && navigator.canShare && canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (!blob) {
            downloadCanvas(canvas, filename);
            if (onFallbackSaved) onFallbackSaved();
            return;
          }
          var file = new File([blob], filename, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            navigator.share({
              files: [file],
              title: lang === 'zh-Hant' ? '紙上重逢 | Aviation Collective HK' : 'Some Paper Still Travels | Aviation Collective HK'
            }).catch(function () {});
          } else {
            downloadCanvas(canvas, filename);
            if (onFallbackSaved) onFallbackSaved();
          }
        }, 'image/png');
      } else {
        downloadCanvas(canvas, filename);
        if (onFallbackSaved) onFallbackSaved();
      }
    });
  }

  global.ACHK_CARD = {
    THEMES: ['paper', 'dusk', 'golden'],
    renderCardCanvas: renderCardCanvas,
    downloadCanvas: downloadCanvas,
    formatCardCopyText: formatCardCopyText,
    shareToStoryOrFallback: shareToStoryOrFallback,
    truncateStory: truncateStory,
    haversineKm: haversineKm
  };
})(window);
