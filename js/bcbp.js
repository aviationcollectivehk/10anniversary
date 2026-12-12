/* 100% Client-Side IATA Resolution 792 (BCBP) Boarding Pass Decoder
   Uses ZXing-C++ WebAssembly (zxing-wasm) for high-accuracy PDF417 / Aztec / QR / ITF decoding,
   with native BarcodeDetector and ZXing-JS fallbacks, continuous autofocus, and multi-region crop retries.
   Extracts Destination IATA code, Origin IATA code, Travel Month, optional Year, and opt-in Name.
   Booking reference (PNR), flight number, raw barcode, and image are discarded immediately. */
(function (global) {
  'use strict';

  var ZXING_WASM_URL = 'https://cdn.jsdelivr.net/npm/zxing-wasm@2.2.1/dist/iife/reader/index.js';
  var ZXING_JS_URL = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
  var zxingWasmPromise = null;
  var zxingJsPromise = null;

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
    while (parts.length > 1 && HONORIFICS[parts[parts.length - 1].toUpperCase()]) {
      parts.pop();
    }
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

  function isBaggageTagCode(rawText) {
    var s = String(rawText || '').trim();
    return /^[0-9]{10}$/.test(s);
  }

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

  function loadZxingWasm() {
    if (global.ZXingWASM && typeof global.ZXingWASM.readBarcodes === 'function') {
      return Promise.resolve(global.ZXingWASM);
    }
    if (zxingWasmPromise) return zxingWasmPromise;
    zxingWasmPromise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = ZXING_WASM_URL;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = function () {
        if (global.ZXingWASM && typeof global.ZXingWASM.readBarcodes === 'function') {
          resolve(global.ZXingWASM);
        } else {
          zxingWasmPromise = null;
          reject(new Error('ZXingWASM unavailable'));
        }
      };
      script.onerror = function () {
        zxingWasmPromise = null;
        reject(new Error('Failed to load ZXingWASM'));
      };
      document.head.appendChild(script);
    });
    return zxingWasmPromise;
  }

  function loadZxingJs() {
    if (global.ZXing && global.ZXing.BrowserMultiFormatReader) {
      return Promise.resolve(global.ZXing);
    }
    if (zxingJsPromise) return zxingJsPromise;
    zxingJsPromise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = ZXING_JS_URL;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = function () {
        if (global.ZXing && global.ZXing.BrowserMultiFormatReader) {
          resolve(global.ZXing);
        } else {
          zxingJsPromise = null;
          reject(new Error('ZXing unavailable'));
        }
      };
      script.onerror = function () {
        zxingJsPromise = null;
        reject(new Error('Failed to load barcode decoder'));
      };
      document.head.appendChild(script);
    });
    return zxingJsPromise;
  }

  function buildZxingJsHints(ZX, pdf417Only) {
    var hints = new Map();
    if (ZX.DecodeHintType && ZX.BarcodeFormat) {
      var formats = pdf417Only
        ? [ZX.BarcodeFormat.PDF_417]
        : [ZX.BarcodeFormat.PDF_417, ZX.BarcodeFormat.AZTEC, ZX.BarcodeFormat.QR_CODE];
      if (!pdf417Only && ZX.BarcodeFormat.ITF) formats.push(ZX.BarcodeFormat.ITF);
      if (!pdf417Only && ZX.BarcodeFormat.CODE_128) formats.push(ZX.BarcodeFormat.CODE_128);
      hints.set(ZX.DecodeHintType.POSSIBLE_FORMATS, formats);
      if (ZX.DecodeHintType.TRY_HARDER) hints.set(ZX.DecodeHintType.TRY_HARDER, true);
    }
    return hints;
  }

  function readImageDataWithWasm(WASM, imageData, pdf417Only) {
    var opts = {
      tryHarder: true,
      tryRotate: true,
      tryInvert: true,
      tryDownscale: true,
      binarizer: 'LocalAverage',
      formats: pdf417Only ? ['PDF417'] : ['PDF417', 'Aztec', 'QRCode', 'ITF', 'Code128']
    };
    return WASM.readBarcodes(imageData, opts)
      .then(function (results) {
        if (!results || !results.length) return { status: 'no_barcode' };
        var fallback = { status: 'no_barcode' };
        for (var i = 0; i < results.length; i++) {
          var txt = results[i].text || '';
          var res = classifyBarcodeText(txt);
          if (res.status === 'ok') return res;
          if (res.status !== 'no_barcode' && fallback.status === 'no_barcode') fallback = res;
        }
        return fallback;
      })
      .catch(function () {
        return { status: 'no_barcode' };
      });
  }

  function detectWithNativeDetector(source) {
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
        return detector.detect(source).then(function (codes) {
          if (!codes || !codes.length) return { status: 'no_barcode' };
          var fallback = { status: 'no_barcode' };
          for (var i = 0; i < codes.length; i++) {
            var res = classifyBarcodeText(codes[i].rawValue || '');
            if (res.status === 'ok') return res;
            if (res.status !== 'no_barcode' && fallback.status === 'no_barcode') fallback = res;
          }
          return fallback;
        });
      })
      .catch(function () {
        return { status: 'no_barcode' };
      });
  }

  function renderRegionCanvas(img, rx, ry, rw, rh, maxDim, rotateDeg, enhanceContrast) {
    var nw = img.naturalWidth || img.width || 1200;
    var nh = img.naturalHeight || img.height || 900;
    var sx = Math.round(nw * rx);
    var sy = Math.round(nh * ry);
    var sw = Math.max(1, Math.round(nw * rw));
    var sh = Math.max(1, Math.round(nh * rh));
    var scale = Math.min(1, maxDim / Math.max(sw, sh));
    var w = Math.max(1, Math.round(sw * scale));
    var h = Math.max(1, Math.round(sh * scale));
    var canvas = document.createElement('canvas');
    var swapped = rotateDeg === 90 || rotateDeg === 270;
    canvas.width = swapped ? h : w;
    canvas.height = swapped ? w : h;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (enhanceContrast) {
      ctx.filter = 'grayscale(100%) contrast(165%) brightness(105%)';
    }
    ctx.translate(canvas.width / 2, canvas.height / 2);
    if (rotateDeg) ctx.rotate((rotateDeg * Math.PI) / 180);
    ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    return canvas;
  }

  function decodeCanvasWithZxingJs(ZX, canvas, pdf417Only) {
    return new Promise(function (resolve) {
      var dataUrl = canvas.toDataURL('image/png');
      var tempImg = new Image();
      tempImg.onload = function () {
        var reader = new ZX.BrowserMultiFormatReader(buildZxingJsHints(ZX, pdf417Only));
        reader.decodeFromImageElement(tempImg)
          .then(function (res) {
            resolve(res && res.getText ? classifyBarcodeText(res.getText()) : { status: 'no_barcode' });
          })
          .catch(function () {
            resolve({ status: 'no_barcode' });
          });
      };
      tempImg.onerror = function () { resolve({ status: 'no_barcode' }); };
      tempImg.src = dataUrl;
    });
  }

  function runPassesSequentially(passes, initialBest) {
    var bestNonOk = initialBest || { status: 'no_barcode' };
    var idx = 0;
    return new Promise(function (resolve) {
      function nextPass() {
        if (idx >= passes.length) {
          resolve(bestNonOk);
          return;
        }
        passes[idx++]()
          .then(function (res) {
            if (res && res.status === 'ok') {
              resolve(res);
              return;
            }
            if (res && res.status !== 'no_barcode' && bestNonOk.status === 'no_barcode') {
              bestNonOk = res;
            }
            nextPass();
          })
          .catch(function () {
            nextPass();
          });
      }
      nextPass();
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
          URL.revokeObjectURL(objUrl);
          img.src = '';
          resolve(result || { status: 'no_barcode' });
        }

        // Primary: ZXing-C++ WASM (handles skewed, low-contrast, thermal PDF417 far better than JS decoders)
        loadZxingWasm()
          .then(function (WASM) {
            var wasmPasses = [
              // Pass 1: Full image up to 2200px (preserves fine PDF417 modules)
              function () {
                var c = renderRegionCanvas(img, 0, 0, 1, 1, 2200, 0, false);
                var id = c.getContext('2d').getImageData(0, 0, c.width, c.height);
                return readImageDataWithWasm(WASM, id, false);
              },
              // Pass 2: Full image with high-contrast thermal paper boost (PDF417 focused)
              function () {
                var c = renderRegionCanvas(img, 0, 0, 1, 1, 2200, 0, true);
                var id = c.getContext('2d').getImageData(0, 0, c.width, c.height);
                return readImageDataWithWasm(WASM, id, true);
              },
              // Pass 3: Right half crop (common paper boarding-pass PDF417 placement)
              function () {
                var c = renderRegionCanvas(img, 0.45, 0, 0.55, 1, 2000, 0, true);
                var id = c.getContext('2d').getImageData(0, 0, c.width, c.height);
                return readImageDataWithWasm(WASM, id, true);
              },
              // Pass 4: Bottom half crop (mobile wallet & home-printed passes)
              function () {
                var c = renderRegionCanvas(img, 0, 0.45, 1, 0.55, 2000, 0, true);
                var id = c.getContext('2d').getImageData(0, 0, c.width, c.height);
                return readImageDataWithWasm(WASM, id, true);
              },
              // Pass 5: Left half crop (vertical thermal passes)
              function () {
                var c = renderRegionCanvas(img, 0, 0, 0.55, 1, 2000, 0, true);
                var id = c.getContext('2d').getImageData(0, 0, c.width, c.height);
                return readImageDataWithWasm(WASM, id, true);
              },
              // Pass 6: Center band crop
              function () {
                var c = renderRegionCanvas(img, 0.1, 0.25, 0.8, 0.5, 2000, 0, true);
                var id = c.getContext('2d').getImageData(0, 0, c.width, c.height);
                return readImageDataWithWasm(WASM, id, true);
              }
            ];
            return runPassesSequentially(wasmPasses, { status: 'no_barcode' });
          })
          .catch(function () {
            return { status: 'no_barcode' };
          })
          .then(function (wasmRes) {
            if (wasmRes && wasmRes.status === 'ok') {
              cleanup(wasmRes);
              return;
            }
            // Secondary: Native BarcodeDetector + ZXing-JS multi-pass fallback
            detectWithNativeDetector(img).then(function (nativeRes) {
              if (nativeRes && nativeRes.status === 'ok') {
                cleanup(nativeRes);
                return;
              }
              var best = (wasmRes && wasmRes.status !== 'no_barcode') ? wasmRes : nativeRes;
              loadZxingJs()
                .then(function (ZX) {
                  var jsPasses = [
                    function () {
                      var c = renderRegionCanvas(img, 0, 0, 1, 1, 1800, 0, true);
                      return decodeCanvasWithZxingJs(ZX, c, true);
                    },
                    function () {
                      var c = renderRegionCanvas(img, 0, 0, 1, 1, 1800, 90, true);
                      return decodeCanvasWithZxingJs(ZX, c, true);
                    },
                    function () {
                      var c = renderRegionCanvas(img, 0.45, 0, 0.55, 1, 1600, 0, true);
                      return decodeCanvasWithZxingJs(ZX, c, true);
                    },
                    function () {
                      var c = renderRegionCanvas(img, 0, 0.45, 1, 0.55, 1600, 0, false);
                      return decodeCanvasWithZxingJs(ZX, c, false);
                    }
                  ];
                  return runPassesSequentially(jsPasses, best);
                })
                .then(cleanup)
                .catch(function () { cleanup(best); });
            });
          });
      };
      img.onerror = function () {
        URL.revokeObjectURL(objUrl);
        resolve({ status: 'no_barcode' });
      };
      img.src = objUrl;
    });
  }

  function applyContinuousFocus(stream) {
    try {
      var tracks = stream.getVideoTracks();
      if (!tracks || !tracks.length) return;
      var track = tracks[0];
      if (!track || typeof track.getCapabilities !== 'function' || typeof track.applyConstraints !== 'function') return;
      var caps = track.getCapabilities();
      var adv = [];
      if (caps && caps.focusMode && caps.focusMode.indexOf('continuous') !== -1) {
        adv.push({ focusMode: 'continuous' });
      }
      if (adv.length) {
        track.applyConstraints({ advanced: adv }).catch(function () {});
      }
    } catch (e) {}
  }

  function startCameraScan(videoEl, handlers) {
    var stopped = false;
    var stream = null;
    var zxingReader = null;
    var pollTimer = null;
    var noDetectTimer = null;
    var decodingFrame = false;
    var frameCount = 0;
    var cb = handlers || {};

    function clearTimers() {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (noDetectTimer) {
        clearTimeout(noDetectTimer);
        noDetectTimer = null;
      }
    }

    function armNoDetectTimer() {
      if (noDetectTimer) clearTimeout(noDetectTimer);
      noDetectTimer = setTimeout(function () {
        if (!stopped && cb.onStatus) {
          cb.onStatus('no_barcode_yet');
        }
      }, 6500);
    }

    function stop() {
      if (stopped) return;
      stopped = true;
      clearTimers();
      if (zxingReader) {
        try { zxingReader.reset(); } catch (e) {}
        zxingReader = null;
      }
      if (stream) {
        try {
          stream.getTracks().forEach(function (track) { track.stop(); });
        } catch (e) {}
        stream = null;
      }
      if (videoEl) {
        try { videoEl.srcObject = null; } catch (e) {}
      }
    }

    function handleClassified(res) {
      if (stopped || !res || res.status === 'no_barcode') return;
      if (res.status === 'ok') {
        stop();
        if (cb.onParsed) cb.onParsed(res);
        else if (cb.onSuccess) cb.onSuccess(res.data);
      } else if (res.status === 'baggage_tag') {
        armNoDetectTimer();
        if (cb.onStatus) cb.onStatus('baggage_tag');
      } else if (res.status === 'not_bcbp') {
        armNoDetectTimer();
        if (cb.onStatus) cb.onStatus('not_bcbp');
      }
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (cb.onError) cb.onError('camera_unsupported');
      return { stop: stop };
    }

    var hdConstraints = {
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1920, min: 1280 },
        height: { ideal: 1080, min: 720 }
      },
      audio: false
    };

    var sampleCanvas = document.createElement('canvas');
    var sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    function grabVideoImageData(centerStripOnly) {
      var vw = videoEl.videoWidth || 0;
      var vh = videoEl.videoHeight || 0;
      if (!vw || !vh) return null;
      var sx = centerStripOnly ? Math.round(vw * 0.06) : 0;
      var sy = centerStripOnly ? Math.round(vh * 0.24) : 0;
      var sw = centerStripOnly ? Math.round(vw * 0.88) : vw;
      var sh = centerStripOnly ? Math.round(vh * 0.52) : vh;
      var maxDim = centerStripOnly ? 1400 : 1280;
      var scale = Math.min(1, maxDim / Math.max(sw, sh));
      sampleCanvas.width = Math.max(1, Math.round(sw * scale));
      sampleCanvas.height = Math.max(1, Math.round(sh * scale));
      sampleCtx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, sampleCanvas.width, sampleCanvas.height);
      return sampleCtx.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height);
    }

    navigator.mediaDevices.getUserMedia(hdConstraints)
      .then(function (s) {
        if (stopped) {
          s.getTracks().forEach(function (t) { t.stop(); });
          return;
        }
        stream = s;
        applyContinuousFocus(stream);
        videoEl.srcObject = stream;
        videoEl.setAttribute('playsinline', 'true');
        videoEl.play().catch(function () {});
        armNoDetectTimer();

        // Try ZXing-C++ WASM first (works on iOS Safari, Chrome, Android, Desktop)
        loadZxingWasm()
          .then(function (WASM) {
            if (stopped) return;
            pollTimer = setInterval(function () {
              if (stopped || decodingFrame || !videoEl || videoEl.readyState < 2) return;
              decodingFrame = true;
              frameCount++;
              // Alternate between center PDF417 strip (even frames) and full frame (odd frames)
              var imgData = grabVideoImageData(frameCount % 2 === 0);
              if (!imgData) {
                decodingFrame = false;
                return;
              }
              readImageDataWithWasm(WASM, imgData, false)
                .then(function (res) {
                  decodingFrame = false;
                  handleClassified(res);
                })
                .catch(function () {
                  decodingFrame = false;
                });
            }, 280);
          })
          .catch(function () {
            if (stopped) return;
            // Fallback: Native BarcodeDetector, then ZXing-JS
            if (typeof global.BarcodeDetector === 'function') {
              pollTimer = setInterval(function () {
                if (stopped || decodingFrame || !videoEl || videoEl.readyState < 2) return;
                decodingFrame = true;
                detectWithNativeDetector(videoEl).then(function (res) {
                  decodingFrame = false;
                  handleClassified(res);
                }).catch(function () { decodingFrame = false; });
              }, 260);
            } else {
              loadZxingJs()
                .then(function (ZX) {
                  if (stopped) return;
                  zxingReader = new ZX.BrowserMultiFormatReader(buildZxingJsHints(ZX, false));
                  return zxingReader.decodeFromStream(stream, videoEl, function (result) {
                    if (stopped || !result) return;
                    var classified = classifyBarcodeText(result.getText ? result.getText() : '');
                    handleClassified(classified);
                  });
                })
                .catch(function () {
                  if (stopped) return;
                  stop();
                  if (cb.onError) cb.onError('camera_denied');
                });
            }
          });
      })
      .catch(function () {
        if (stopped) return;
        stop();
        if (cb.onError) cb.onError('camera_denied');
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
