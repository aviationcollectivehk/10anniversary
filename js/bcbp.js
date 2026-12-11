/* 100% Client-Side IATA Resolution 792 (BCBP) Boarding Pass Decoder
   Reads PDF417, Aztec, QR, and ITF barcodes strictly in the browser.
   Extracts Destination IATA code, Travel Month (from Julian day), optional Year
   (from conditional YDDD block), and optional Passenger Name (opt-in only; default off).
   Booking reference (PNR), flight number, raw barcode, and image are discarded immediately. */
(function (global) {
  'use strict';

  var ZXING_CDN_URL = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
  var zxingPromise = null;

  var MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var HONORIFICS = {
    MR: true, MRS: true, MS: true, MISS: true, MSTR: true,
    DR: true, PROF: true, SIR: true, LADY: true, REV: true
  };

  function julianToMonth(julianStr) {
    var d = parseInt(String(julianStr || '').trim(), 10);
    if (isNaN(d) || d < 1 || d > 366) return '';
    var rem = d;
    for (var m = 0; m < 12; m++) {
      if (rem <= MONTH_DAYS[m]) {
        return (m + 1 < 10 ? '0' : '') + (m + 1);
      }
      rem -= MONTH_DAYS[m];
    }
    return '12';
  }

  function toTitleWord(w) {
    if (!w) return '';
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  }

  function formatNameTokens(str) {
    var parts = String(str || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    // Strip trailing airline honorific (e.g. "JANE MS" or "TAI MAN MR")
    while (parts.length > 1 && HONORIFICS[parts[parts.length - 1].toUpperCase()]) {
      parts.pop();
    }
    // Also handle concatenated trailing honorific when no space (e.g. "JANEMS" is ambiguous, so only strip spaced tokens)
    return parts.map(toTitleWord).join(' ');
  }

  function parsePassengerName(rawSlice) {
    var cleaned = String(rawSlice || '').trim();
    if (!cleaned || !/[A-Za-z]/.test(cleaned)) return '';
    var slashIdx = cleaned.indexOf('/');
    var formatted = '';
    if (slashIdx !== -1) {
      var surname = formatNameTokens(cleaned.slice(0, slashIdx));
      var given = formatNameTokens(cleaned.slice(slashIdx + 1));
      formatted = given && surname ? (given + ' ' + surname) : (given || surname);
    } else {
      formatted = formatNameTokens(cleaned);
    }
    return formatted.slice(0, 40).trim();
  }

  /**
   * Detect an IATA Resolution 740 10-digit baggage tag License Plate barcode.
   * Baggage tag barcodes contain ONLY a 10-digit tracking number (leading digit +
   * 3-digit airline prefix + 6-digit bag serial), never destination or travel date.
   */
  function isBaggageTagCode(rawText) {
    var s = String(rawText || '').trim();
    return /^[0-9]{10}$/.test(s);
  }

  /**
   * Parse an IATA BCBP string (Resolution 792).
   * Mandatory unique + repeated leg block (minimum 47 chars):
   *   [0]      Format code ('M')
   *   [1]      Number of legs ('1'..'9')
   *   [2..21]  Passenger name (returned only for explicit opt-in; never auto-filled)
   *   [22]     Electronic ticket indicator
   *   [23..29] PNR / Operating carrier reference (DISCARDED)
   *   [30..32] From City Airport Code (3 letters)
   *   [33..35] To City Airport Code (3 letters)
   *   [36..38] Operating Carrier Designator (DISCARDED)
   *   [39..43] Flight Number (DISCARDED)
   *   [44..46] Date of Flight (Julian Day 001..366 -> Month only)
   */
  function parseBcbp(rawText) {
    var s = String(rawText || '').replace(/[\r\n]+/g, '');
    if (s.length < 47) return null;
    if (s.charAt(0) !== 'M' || !/[1-9]/.test(s.charAt(1))) return null;

    var origin = s.slice(30, 33).trim().toUpperCase();
    var dest = s.slice(33, 36).trim().toUpperCase();
    var julian = s.slice(44, 47).trim();

    if (!/^[A-Z]{3}$/.test(dest)) return null;
    var month = julianToMonth(julian);
    var passengerName = parsePassengerName(s.slice(2, 22));

    // Optional IATA Resolution 792 conditional section (> + version + 2-hex len + 3 flags + YDDD date of issue)
    var year = '';
    var condIdx = s.indexOf('>', 58);
    if (condIdx !== -1 && s.length >= condIdx + 11) {
      var issueYddd = s.slice(condIdx + 7, condIdx + 11);
      if (/^[0-9]{4}$/.test(issueYddd)) {
        var yDigit = parseInt(issueYddd.charAt(0), 10);
        var jDay = parseInt(issueYddd.slice(1, 4), 10);
        if (jDay >= 1 && jDay <= 366) {
          var currentYear = 2026;
          var candidate = currentYear - ((currentYear - yDigit + 10) % 10);
          if (candidate >= 2000 && candidate <= currentYear) {
            year = String(candidate);
          }
        }
      }
    }

    return {
      origin: /^[A-Z]{3}$/.test(origin) ? origin : '',
      destinationCode: dest,
      month: month,
      year: year,
      passengerName: passengerName
    };
  }

  function classifyBarcodeText(rawText) {
    var text = String(rawText || '').trim();
    if (!text) return { status: 'no_barcode' };
    var parsed = parseBcbp(text);
    if (parsed) return { status: 'ok', data: parsed };
    if (isBaggageTagCode(text)) return { status: 'baggage_tag' };
    return { status: 'not_bcbp' };
  }

  function loadZxing() {
    if (global.ZXing && global.ZXing.BrowserMultiFormatReader) {
      return Promise.resolve(global.ZXing);
    }
    if (zxingPromise) return zxingPromise;
    zxingPromise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = ZXING_CDN_URL;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = function () {
        if (global.ZXing && global.ZXing.BrowserMultiFormatReader) {
          resolve(global.ZXing);
        } else {
          reject(new Error('ZXing unavailable'));
        }
      };
      script.onerror = function () {
        zxingPromise = null;
        reject(new Error('Failed to load barcode decoder'));
      };
      document.head.appendChild(script);
    });
    return zxingPromise;
  }

  function buildZxingHints(ZX) {
    var hints = new Map();
    if (ZX.DecodeHintType && ZX.BarcodeFormat) {
      var formats = [
        ZX.BarcodeFormat.PDF_417,
        ZX.BarcodeFormat.AZTEC,
        ZX.BarcodeFormat.QR_CODE
      ];
      if (ZX.BarcodeFormat.ITF) formats.push(ZX.BarcodeFormat.ITF);
      if (ZX.BarcodeFormat.CODE_128) formats.push(ZX.BarcodeFormat.CODE_128);
      hints.set(ZX.DecodeHintType.POSSIBLE_FORMATS, formats);
      hints.set(ZX.DecodeHintType.TRY_HARDER, true);
    }
    return hints;
  }

  function detectWithNativeDetector(imageSource) {
    if (typeof global.BarcodeDetector !== 'function') {
      return Promise.resolve({ status: 'no_barcode' });
    }
    return global.BarcodeDetector.getSupportedFormats()
      .then(function (supported) {
        var wanted = ['pdf417', 'aztec', 'qr_code', 'itf', 'code_128'].filter(function (f) {
          return supported.indexOf(f) !== -1;
        });
        if (!wanted.length) return { status: 'no_barcode' };
        var detector = new global.BarcodeDetector({ formats: wanted });
        return detector.detect(imageSource).then(function (codes) {
          if (!codes || !codes.length) return { status: 'no_barcode' };
          var fallback = { status: 'not_bcbp' };
          for (var i = 0; i < codes.length; i++) {
            var res = classifyBarcodeText(codes[i].rawValue || '');
            if (res.status === 'ok') return res;
            if (res.status === 'baggage_tag') fallback = res;
          }
          return fallback;
        });
      })
      .catch(function () {
        return { status: 'no_barcode' };
      });
  }

  function decodeImageFile(file) {
    return new Promise(function (resolve) {
      if (!file) {
        resolve({ status: 'no_barcode' });
        return;
      }
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        function cleanup(result) {
          try { URL.revokeObjectURL(objUrl); } catch (e) {}
          resolve(result || { status: 'no_barcode' });
        }
        detectWithNativeDetector(img).then(function (nativeRes) {
          if (nativeRes && nativeRes.status === 'ok') {
            cleanup(nativeRes);
            return;
          }
          loadZxing()
            .then(function (ZX) {
              var reader = new ZX.BrowserMultiFormatReader(buildZxingHints(ZX));
              return reader.decodeFromImageElement(img);
            })
            .then(function (res) {
              var zxingRes = res && res.getText ? classifyBarcodeText(res.getText()) : { status: 'no_barcode' };
              if (zxingRes.status === 'ok') {
                cleanup(zxingRes);
              } else if (nativeRes && nativeRes.status !== 'no_barcode') {
                cleanup(nativeRes);
              } else {
                cleanup(zxingRes);
              }
            })
            .catch(function () {
              cleanup(nativeRes && nativeRes.status !== 'no_barcode' ? nativeRes : { status: 'no_barcode' });
            });
        });
      };
      img.onerror = function () {
        try { URL.revokeObjectURL(objUrl); } catch (e) {}
        resolve({ status: 'no_barcode' });
      };
      img.src = objUrl;
    });
  }

  /**
   * Live camera scanner with clear diagnostic callbacks:
   *   handlers.onParsed(result)  -> valid BCBP decoded ({ status: 'ok', data })
   *   handlers.onStatus(code)    -> 'searching' | 'no_barcode_yet' | 'baggage_tag' | 'not_bcbp'
   *   handlers.onError(code)     -> 'camera_unsupported' | 'camera_denied' | 'decoder_unavailable'
   */
  function startCameraScan(videoEl, handlers) {
    var cb = typeof handlers === 'function' ? { onParsed: handlers } : (handlers || {});
    var stopped = false;
    var zxingReader = null;
    var activeStream = null;
    var rafTimer = null;
    var noDetectTimer = null;
    var lastNonBcbpAt = 0;

    function clearNoDetectTimer() {
      if (noDetectTimer) {
        clearTimeout(noDetectTimer);
        noDetectTimer = null;
      }
    }

    function armNoDetectTimer() {
      clearNoDetectTimer();
      noDetectTimer = setTimeout(function () {
        if (!stopped && cb.onStatus) {
          cb.onStatus('no_barcode_yet');
        }
      }, 6000);
    }

    function stop() {
      stopped = true;
      clearNoDetectTimer();
      if (rafTimer) {
        clearTimeout(rafTimer);
        rafTimer = null;
      }
      if (zxingReader) {
        try { zxingReader.reset(); } catch (e) {}
        zxingReader = null;
      }
      if (activeStream) {
        try {
          activeStream.getTracks().forEach(function (tr) { tr.stop(); });
        } catch (e) {}
        activeStream = null;
      }
      if (videoEl) {
        try { videoEl.srcObject = null; } catch (e) {}
      }
    }

    function handleClassified(res) {
      if (stopped || !res) return;
      if (res.status === 'ok') {
        stop();
        if (cb.onParsed) cb.onParsed(res);
        return;
      }
      if (res.status === 'baggage_tag' || res.status === 'not_bcbp') {
        var now = Date.now();
        if (now - lastNonBcbpAt > 1800) {
          lastNonBcbpAt = now;
          armNoDetectTimer();
          if (cb.onStatus) cb.onStatus(res.status);
        }
      }
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (cb.onError) cb.onError('camera_unsupported');
      return { stop: stop };
    }

    if (cb.onStatus) cb.onStatus('searching');

    loadZxing()
      .then(function (ZX) {
        if (stopped) return;
        zxingReader = new ZX.BrowserMultiFormatReader(buildZxingHints(ZX));
        var constraints = { video: { facingMode: { ideal: 'environment' } }, audio: false };
        armNoDetectTimer();
        return zxingReader.decodeFromConstraints(constraints, videoEl, function (result) {
          if (stopped || !result) return;
          var classified = classifyBarcodeText(result.getText ? result.getText() : '');
          handleClassified(classified);
        });
      })
      .catch(function () {
        if (stopped) return;
        if (typeof global.BarcodeDetector !== 'function') {
          stop();
          if (cb.onError) cb.onError('decoder_unavailable');
          return;
        }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
          .then(function (stream) {
            if (stopped) {
              stream.getTracks().forEach(function (tr) { tr.stop(); });
              return;
            }
            activeStream = stream;
            videoEl.srcObject = stream;
            videoEl.play();
            armNoDetectTimer();
            function tick() {
              if (stopped) return;
              detectWithNativeDetector(videoEl).then(function (res) {
                if (stopped) return;
                if (res && res.status === 'ok') {
                  handleClassified(res);
                } else {
                  if (res && (res.status === 'baggage_tag' || res.status === 'not_bcbp')) {
                    handleClassified(res);
                  }
                  rafTimer = setTimeout(tick, 350);
                }
              });
            }
            rafTimer = setTimeout(tick, 400);
          })
          .catch(function () {
            stop();
            if (cb.onError) cb.onError('camera_denied');
          });
      });

    return { stop: stop };
  }

  global.ACHK_BCBP = {
    parseBcbp: parseBcbp,
    parsePassengerName: parsePassengerName,
    isBaggageTagCode: isBaggageTagCode,
    classifyBarcodeText: classifyBarcodeText,
    julianToMonth: julianToMonth,
    decodeImageFile: decodeImageFile,
    startCameraScan: startCameraScan
  };
})(window);
