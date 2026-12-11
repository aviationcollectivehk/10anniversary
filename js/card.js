/* In-browser shareable card generator (Canvas, 1080x1920 9:16 Story & 1080x1350 4:5 Feed) */
(function (global) {
  'use strict';

  var cachedLogoImg = null;
  var logoAttempted = false;
  var cachedAnniImg = null;
  var anniAttempted = false;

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
    var cfg = global.ACHK_PORTAL_CONFIG || {};
    var logoCfg = cfg.CARD_LOGO || {};
    var anniCfg = cfg.CARD_ANNI_MARK || {};

    function nextAnni() {
      if (anniAttempted) {
        cb(cachedLogoImg, cachedAnniImg);
        return;
      }
      anniAttempted = true;
      loadImageOnce(anniCfg.src, null, function (img) {
        cachedAnniImg = img;
        cb(cachedLogoImg, cachedAnniImg);
      });
    }

    if (logoAttempted) {
      nextAnni();
      return;
    }
    logoAttempted = true;
    loadImageOnce(logoCfg.src, logoCfg.fallbackSrc, function (img) {
      cachedLogoImg = img;
      nextAnni();
    });
  }

  function truncateStory(text, maxLen) {
    var s = String(text || '').trim();
    if (s.length <= maxLen) return s;
    return s.slice(0, maxLen).trim() + '…';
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

  function buildMiniMapDataUrl(dot) {
    var mapMod = global.ACHK_MAP;
    if (!mapMod) return null;
    var lat = parseFloat(dot.lat);
    var lon = parseFloat(dot.lon);
    var pinSvg = '';
    if (!isNaN(lat) && !isNaN(lon)) {
      var pt = mapMod.projectCoords(lat, lon);
      pinSvg =
        '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="8.5" fill="rgba(37,143,188,0.28)" />' +
        '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="4.5" fill="#258FBC" />' +
        '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="2.1" fill="#FFFFFF" />';
    }
    var gratSvg = (mapMod.GRATICULE_SVG || '')
      .replace(/class="map-ocean-globe"/g, 'fill="#EBF2F7" stroke="#D2DCE4" stroke-width="0.6"')
      .replace(/<g class="map-graticule"[^>]*>/g, '<g fill="none" stroke="#DCE5EC" stroke-width="0.45">');
    var landSvg = (mapMod.WORLD_LAND_GROUPS || '').replace(/class="map-land"/g, 'fill="#E5E3DB" stroke="#B5B3A8" stroke-width="0.45"');
    var mh = mapMod.MAP_H || 161.9;
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="405" viewBox="0 0 360 ' + mh + '">' +
        '<rect x="0" y="0" width="360" height="' + mh + '" rx="8" fill="#FAF9F6" />' +
        gratSvg +
        landSvg +
        pinSvg +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function renderCardCanvas(dot, lang, format, callback) {
    var isStory = format === '9:16';
    var W = 1080;
    var H = isStory ? 1920 : 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    var padX = 84;
    var topY = isStory ? 120 : 72;
    var contentW = W - padX * 2;

    // Cream paper card background (card accent only)
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(0, 0, W, H);

    // Subtle border frame
    ctx.strokeStyle = '#E5E8EB';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    function drawRest(logoImg, anniImg, mapImg) {
      var y = topY;

      // Exact ACHK logo + 10th anniversary mark lockup (preserving native aspect ratio)
      if (logoImg) {
        var logoH = 54;
        var logoW = Math.round(logoH * (logoImg.naturalWidth / logoImg.naturalHeight));
        ctx.drawImage(logoImg, padX, y, logoW, logoH);
        if (anniImg) {
          var divX = padX + logoW + 18;
          ctx.fillStyle = '#E5E8EB';
          ctx.fillRect(divX, y + 9, 2, 36);
          ctx.drawImage(anniImg, divX + 18, y, logoH, logoH);
        }
        y += logoH + (isStory ? 56 : 42);
      } else {
        ctx.fillStyle = '#258FBC';
        ctx.fillRect(padX, y, 64, 4);
        y += 32;
      }

      // Small campaign title
      ctx.fillStyle = '#6B7684';
      ctx.font = '500 24px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText('Some Paper Still Travels  /  紙上重逢', padX, y);
      y += isStory ? 84 : 62;

      // Destination (Garet Book)
      var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
      var destLabel = cityObj
        ? (lang === 'zh-Hant' ? cityObj.zhCity : cityObj.city)
        : String(dot.destination || '').split(',')[0].trim();
      var regionLabel = cityObj
        ? (lang === 'zh-Hant' ? cityObj.zhRegion : cityObj.region)
        : '';

      ctx.fillStyle = '#191F28';
      ctx.font = '400 ' + (isStory ? '74px' : '64px') + ' "Garet", "Avenir Next", "PingFang HK", "Noto Sans TC", sans-serif';
      var destLines = wrapLines(ctx, destLabel, contentW, 2);
      destLines.forEach(function (line) {
        ctx.fillText(line, padX, y);
        y += isStory ? 86 : 74;
      });

      // Year + Region + Reason in #258FBC
      var reasonText = global.ACHK_I18N ? global.ACHK_I18N.getReasonLabel(dot.reason, lang) : dot.reason;
      if (dot.reasonDetail) {
        reasonText = reasonText + ' (' + dot.reasonDetail + ')';
      }
      var metaParts = [dot.year];
      if (regionLabel) metaParts.push(regionLabel);
      if (reasonText) metaParts.push(reasonText);

      ctx.fillStyle = '#258FBC';
      ctx.font = '500 ' + (isStory ? '34px' : '30px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var metaLines = wrapLines(ctx, metaParts.join('  ·  '), contentW, 2);
      metaLines.forEach(function (line) {
        ctx.fillText(line, padX, y);
        y += isStory ? 48 : 42;
      });

      y += isStory ? 30 : 18;

      // Divider
      ctx.strokeStyle = '#E5E8EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(W - padX, y);
      ctx.stroke();
      y += isStory ? 60 : 44;

      // What happened (first 140 chars + ellipsis)
      var snippet = truncateStory(dot.whatHappened, 140);
      ctx.fillStyle = '#191F28';
      ctx.font = '400 ' + (isStory ? '40px' : '34px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var storyLines = wrapLines(ctx, snippet, contentW, isStory ? 7 : 5);
      storyLines.forEach(function (line) {
        ctx.fillText(line, padX, y);
        y += isStory ? 56 : 46;
      });

      // How it feels now
      if (dot.howItFeelsNow) {
        y += isStory ? 28 : 18;
        ctx.fillStyle = '#7D735A';
        ctx.font = '500 ' + (isStory ? '24px' : '22px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(lang === 'zh-Hant' ? '現在感覺如何' : 'HOW IT FEELS NOW', padX, y);
        y += isStory ? 44 : 36;

        ctx.fillStyle = '#333D4B';
        ctx.font = '400 ' + (isStory ? '36px' : '30px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        var feelLines = wrapLines(ctx, dot.howItFeelsNow, contentW, 4);
        feelLines.forEach(function (line) {
          ctx.fillText(line, padX, y);
          y += isStory ? 48 : 40;
        });
      }

      // Optional display name (only if opted in)
      if (dot.displayName) {
        y += isStory ? 24 : 16;
        ctx.fillStyle = '#6B7684';
        ctx.font = '500 ' + (isStory ? '28px' : '24px') + ' "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
        ctx.fillText(dot.displayName, padX, y);
      }

      // Mini world map anchored near bottom
      var mapW = contentW;
      var mapH = Math.round(mapW * (134 / 360));
      var footerY = H - (isStory ? 104 : 74);
      var mapY = footerY - mapH - (isStory ? 48 : 34);

      if (mapImg) {
        ctx.drawImage(mapImg, padX, mapY, mapW, mapH);
        ctx.strokeStyle = '#E5E8EB';
        ctx.lineWidth = 2;
        ctx.strokeRect(padX, mapY, mapW, mapH);
      }

      // Footer brand line
      ctx.fillStyle = '#191F28';
      ctx.font = '500 24px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      ctx.fillText('Aviation Collective HK', padX, footerY);

      ctx.fillStyle = '#6B7684';
      ctx.font = '400 22px "Inter", "PingFang HK", "Noto Sans TC", sans-serif';
      var rightText = lang === 'zh-Hant' ? '紙上重逢' : 'Some Paper Still Travels';
      var tw = ctx.measureText(rightText).width;
      ctx.fillText(rightText, W - padX - tw, footerY);

      callback(canvas);
    }

    loadBrandAssets(function (logoImg, anniImg) {
      var mapDataUrl = buildMiniMapDataUrl(dot);
      if (!mapDataUrl) {
        drawRest(logoImg, anniImg, null);
        return;
      }
      var mImg = new Image();
      mImg.onload = function () { drawRest(logoImg, anniImg, mImg); };
      mImg.onerror = function () { drawRest(logoImg, anniImg, null); };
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
      lang === 'zh-Hant' ? '紙上重逢 / Some Paper Still Travels' : 'Some Paper Still Travels / 紙上重逢',
      dest + ' (' + dot.year + ') · ' + reason,
      truncateStory(dot.whatHappened, 140),
      dot.howItFeelsNow
    ];
    if (dot.displayName) {
      lines.push(dot.displayName);
    }
    lines.push('Aviation Collective HK');
    return lines.filter(Boolean).join('\n');
  }

  function shareToStoryOrFallback(dot, lang, onFallbackSaved) {
    renderCardCanvas(dot, lang, '9:16', function (canvas) {
      var filename = 'achk-paper-' + (dot.destinationCode || 'story').toLowerCase() + '-' + (dot.year || 'story') + '-9x16.png';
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
              title: 'Some Paper Still Travels / 紙上重逢'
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
    renderCardCanvas: renderCardCanvas,
    downloadCanvas: downloadCanvas,
    formatCardCopyText: formatCardCopyText,
    shareToStoryOrFallback: shareToStoryOrFallback,
    truncateStory: truncateStory
  };
})(window);
