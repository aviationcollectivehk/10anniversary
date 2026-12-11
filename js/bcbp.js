/* 100% Client-Side IATA Resolution 792 (BCBP) Boarding Pass Decoder
   Reads PDF417, Aztec, and QR barcodes strictly in the browser.
   Extracts ONLY Destination IATA code and Travel Month (from Julian day).
   Passenger name, PNR/booking reference, flight number, and raw barcode are discarded immediately. */
(function (global) {
  'use strict';

  var ZXING_CDN_URL = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
  var zxingPromise = null;

  var MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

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

  /**
   * Parse an IATA BCBP string (Resolution 792).
   * Mandatory unique + repeated leg block (minimum 48 chars):
   *   [0]     Format code ('M')
   *   [1]     Number of legs ('1'..'9')
   *   [2..21] Passenger name (DISCARDED)
   *   [22]    Electronic ticket indicator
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

    return {
      origin: /^[A-Z]{3}$/.test(origin) ? origin : '',
      destinationCode: dest,
      month: month
    };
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

  function decodeWithNativeDetector(imageSource) {
    if (typeof global.BarcodeDetector !== 'function') {
      return Promise.resolve(null);
    }
    return global.BarcodeDetector.getSupportedFormats()
      .then(function (supported) {
        var wanted = ['pdf417', 'aztec', 'qr_code'].filter(function (f) {
          return supported.indexOf(f) !== -1;
        });
        if (!wanted.length) return null;
        var detector = new global.BarcodeDetector({ formats: wanted });
        return detector.detect(imageSource).then(function (codes) {
          for (var i = 0; i < codes.length; i++) {
            var parsed = parseBcbp(codes[i].rawValue || '');
            if (parsed) return parsed;
          }
          return null;
        });
      })
      .catch(function () {
        return null;
      });
  }

  function decodeImageFile(file) {
    return new Promise(function (resolve) {
      if (!file) {
        resolve(null);
        return;
      }
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        function cleanup(result) {
          try { URL.revokeObjectURL(objUrl); } catch (e) {}
          resolve(result);
        }
        decodeWithNativeDetector(img).then(function (nativeRes) {
          if (nativeRes) {
            cleanup(nativeRes);
            return;
          }
          loadZxing()
            .then(function (ZX) {
              var hints = new Map();
              if (ZX.DecodeHintType && ZX.BarcodeFormat) {
                hints.set(ZX.DecodeHintType.POSSIBLE_FORMATS, [
                  ZX.BarcodeFormat.PDF_417,
                  ZX.BarcodeFormat.AZTEC,
                  ZX.BarcodeFormat.QR_CODE
                ]);
                hints.set(ZX.DecodeHintType.TRY_HARDER, true);
              }
              var reader = new ZX.BrowserMultiFormatReader(hints);
              return reader.decodeFromImageElement(img);
            })
            .then(function (res) {
              var parsed = res && res.getText ? parseBcbp(res.getText()) : null;
              cleanup(parsed);
            })
            .catch(function () {
              cleanup(null);
            });
        });
      };
      img.onerror = function () {
        try { URL.revokeObjectURL(objUrl); } catch (e) {}
        resolve(null);
      };
      img.src = objUrl;
    });
  }

  function startCameraScan(videoEl, onParsed, onError) {
    var stopped = false;
    var zxingReader = null;
    var activeStream = null;
    var rafTimer = null;

    function stop() {
      stopped = true;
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

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (onError) onError('camera_unsupported');
      return { stop: stop };
    }

    // Prefer ZXing live camera scanner for consistent PDF417 + Aztec + QR support across browsers
    loadZxing()
      .then(function (ZX) {
        if (stopped) return;
        var camHints = new Map();
        if (ZX.DecodeHintType && ZX.BarcodeFormat) {
          camHints.set(ZX.DecodeHintType.POSSIBLE_FORMATS, [
            ZX.BarcodeFormat.PDF_417,
            ZX.BarcodeFormat.AZTEC,
            ZX.BarcodeFormat.QR_CODE
          ]);
          camHints.set(ZX.DecodeHintType.TRY_HARDER, true);
        }
        zxingReader = new ZX.BrowserMultiFormatReader(camHints);
        var constraints = { video: { facingMode: { ideal: 'environment' } }, audio: false };
        return zxingReader.decodeFromConstraints(constraints, videoEl, function (result) {
          if (stopped || !result) return;
          var parsed = parseBcbp(result.getText ? result.getText() : '');
          if (parsed) {
            stop();
            if (onParsed) onParsed(parsed);
          }
        });
      })
      .catch(function () {
        if (stopped) return;
        // Fallback to native BarcodeDetector with getUserMedia if CDN is blocked
        if (typeof global.BarcodeDetector !== 'function') {
          stop();
          if (onError) onError('decoder_unavailable');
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
            function tick() {
              if (stopped) return;
              decodeWithNativeDetector(videoEl).then(function (parsed) {
                if (stopped) return;
                if (parsed) {
                  stop();
                  if (onParsed) onParsed(parsed);
                } else {
                  rafTimer = setTimeout(tick, 350);
                }
              });
            }
            rafTimer = setTimeout(tick, 400);
          })
          .catch(function () {
            stop();
            if (onError) onError('camera_denied');
          });
      });

    return { stop: stop };
  }

  global.ACHK_BCBP = {
    parseBcbp: parseBcbp,
    julianToMonth: julianToMonth,
    decodeImageFile: decodeImageFile,
    startCameraScan: startCameraScan
  };
})(window);
