/* Real cartographic world map controller powered by Leaflet + Esri World Light Gray Base
   Automatically falls back to ACHK_MAP_SVG if offline or tiles unavailable. */
(function (global) {
  'use strict';

  var CONTINENT_VIEWS = {
    'World': { center: [22, 18], zoom: 1.5 },
    'Asia': { center: [26, 108], zoom: 3.5 },
    'Europe': { center: [50, 12], zoom: 4 },
    'North America': { center: [40, -98], zoom: 3.5 },
    'Oceania': { center: [-25, 138], zoom: 3.5 },
    'South America': { center: [-18, -60], zoom: 3.5 },
    'Africa': { center: [4, 20], zoom: 3.5 }
  };

  function getAirportContinent(lat, lon) {
    if (lat < -60) return 'Antarctica';
    if (lat >= 7 && lat <= 84 && lon >= -168 && lon <= -52) return 'North America';
    if (lat >= -56 && lat <= 12 && lon >= -81 && lon <= -34) return 'South America';
    if (lat >= 36 && lat <= 71 && lon >= -11 && lon <= 40) return 'Europe';
    if (lat >= -35 && lat <= 37 && lon >= -18 && lon <= 52) return 'Africa';
    if (lat >= -10 && lat <= 77 && ((lon >= 40 && lon <= 180) || (lon >= -180 && lon <= -168))) return 'Asia';
    if (lat >= -50 && lat <= 0 && ((lon >= 110 && lon <= 180) || (lon >= -180 && lon <= -150))) return 'Oceania';
    return 'Asia';
  }

  function getPinTier(count) {
    if (count >= 10) return { outerR: 11.5, innerR: 6.4, tier: 'xl' };
    if (count >= 5) return { outerR: 9.5, innerR: 5.4, tier: 'lg' };
    if (count >= 2) return { outerR: 7.6, innerR: 4.5, tier: 'md' };
    return { outerR: 6.2, innerR: 3.7, tier: 'sm' };
  }

  function groupDotsByCity(dots) {
    var groups = {};
    var order = [];
    (dots || []).forEach(function (dot) {
      var lat = parseFloat(dot.lat);
      var lon = parseFloat(dot.lon);
      if (isNaN(lat) || isNaN(lon)) return;
      var cityObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(dot.destinationCode || dot.destination);
      var key = cityObj ? cityObj.code : (lat.toFixed(2) + ',' + lon.toFixed(2));
      if (!groups[key]) {
        groups[key] = {
          key: key,
          code: cityObj ? cityObj.code : (dot.destinationCode || String(dot.destination || '').slice(0, 3).toUpperCase()),
          cityEn: cityObj ? cityObj.city : String(dot.destination || '').split(',')[0].trim(),
          cityZh: cityObj ? cityObj.zhCity : String(dot.destination || '').split(',')[0].trim(),
          region: cityObj ? cityObj.region : '',
          lat: cityObj ? cityObj.lat : lat,
          lon: cityObj ? cityObj.lon : lon,
          continent: getAirportContinent(cityObj ? cityObj.lat : lat, cityObj ? cityObj.lon : lon),
          dots: []
        };
        order.push(key);
      }
      groups[key].dots.push(dot);
    });
    return order.map(function (k) {
      var g = groups[k];
      g.count = g.dots.length;
      return g;
    });
  }

  function buildArcLatLngs(lat1, lon1, lat2, lon2) {
    var dLon = lon2 - lon1;
    var dLat = lat2 - lat1;
    if (Math.abs(dLon) > 180) return null; // avoid wrap-around streaks across antimeridian
    var dist = Math.sqrt(dLon * dLon + dLat * dLat);
    if (dist < 2) return null;
    var midLat = (lat1 + lat2) / 2 + Math.min(18, dist * 0.16);
    var midLon = (lon1 + lon2) / 2;
    var pts = [];
    var steps = 20;
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var inv = 1 - t;
      var lat = inv * inv * lat1 + 2 * inv * t * midLat + t * t * lat2;
      var lon = inv * inv * lon1 + 2 * inv * t * midLon + t * t * lon2;
      pts.push([Math.max(-75, Math.min(78, lat)), lon]);
    }
    return pts;
  }

  function createLeafletController(containerEl, options) {
    if (!containerEl || typeof global.L === 'undefined') {
      if (global.ACHK_MAP_SVG) {
        return global.ACHK_MAP_SVG.createMapController(containerEl, options);
      }
      return null;
    }

    var onSelectCity = (options && options.onSelectCity) || function () {};
    var map = null;
    var tileLayer = null;
    var arcLayer = null;
    var pinLayer = null;
    var currentGroups = [];
    var activeCityKey = null;
    var focusedContinent = null;
    var focusedCityView = null;
    var fallbackCtrl = null;
    var tileErrorCount = 0;
    var lastDots = [];
    var currentLang = 'en';

    function initMapIfNeeded() {
      if (map || fallbackCtrl) return true;
      try {
        containerEl.innerHTML = '<div class="leaflet-map-canvas" aria-label="World map of travel stories"></div>';
        var el = containerEl.querySelector('.leaflet-map-canvas');
        var stageW = Math.max(320, el.clientWidth || containerEl.clientWidth || 960);
        var fitMinZoom = Math.min(3, Math.max(2, Math.ceil(Math.log(stageW / 256) / Math.LN2)));
        CONTINENT_VIEWS.World.zoom = fitMinZoom;
        CONTINENT_VIEWS.World.center = stageW < 640 ? [18, 114] : [22, 18];

        map = global.L.map(el, {
          center: CONTINENT_VIEWS.World.center,
          zoom: fitMinZoom,
          minZoom: fitMinZoom,
          maxZoom: 5,
          zoomSnap: 1,
          zoomDelta: 1,
          maxBounds: [[-65, -179.9], [82, 179.9]],
          maxBoundsViscosity: 1.0,
          worldCopyJump: false,
          zoomControl: false,
          scrollWheelZoom: true,
          touchZoom: true,
          wheelDebounceTime: 60,
          wheelPxPerZoomLevel: 90,
          doubleClickZoom: true,
          attributionControl: true
        });

        map.attributionControl.setPrefix('');

        tileLayer = global.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
          minZoom: 2,
          maxZoom: 5,
          noWrap: true,
          bounds: [[-85, -180], [85, 180]],
          attribution: 'Tiles &copy; Esri'
        });

        tileLayer.on('tileerror', function () {
          tileErrorCount++;
          if (tileErrorCount >= 4 && !fallbackCtrl && global.ACHK_MAP_SVG) {
            try { map.remove(); } catch (e) {}
            map = null;
            fallbackCtrl = global.ACHK_MAP_SVG.createMapController(containerEl, options);
            if (fallbackCtrl) fallbackCtrl.render(lastDots, currentLang);
          }
        });

        tileLayer.addTo(map);
        arcLayer = global.L.layerGroup().addTo(map);
        pinLayer = global.L.layerGroup().addTo(map);
        var onZoomChange = (options && options.onZoomChange) || function () {};
        map.on('zoomend', function () {
          onZoomChange(map.getZoom(), map.getMinZoom(), map.getMaxZoom());
        });
        map.setView(CONTINENT_VIEWS.World.center, CONTINENT_VIEWS.World.zoom, { animate: false });
        onZoomChange(map.getZoom(), map.getMinZoom(), map.getMaxZoom());
        return true;
      } catch (err) {
        if (global.ACHK_MAP_SVG) {
          fallbackCtrl = global.ACHK_MAP_SVG.createMapController(containerEl, options);
          return !!fallbackCtrl;
        }
        return false;
      }
    }

    function render(dots, lang) {
      lastDots = dots || [];
      if (lang) currentLang = lang;
      if (!initMapIfNeeded()) return false;
      if (fallbackCtrl) return fallbackCtrl.render(lastDots, currentLang);

      currentGroups = groupDotsByCity(lastDots);
      arcLayer.clearLayers();
      pinLayer.clearLayers();

      // Draw route arcs ONLY for stories that explicitly specify an origin (never presume HKG)
      var drawnArcs = {};
      var destKeySet = {};
      currentGroups.forEach(function (g) { destKeySet[g.key] = true; });
      var drawnOriginDots = {};

      currentGroups.forEach(function (g) {
        (g.dots || []).forEach(function (dot) {
          var rawOrigin = String((dot && (dot.originCode || dot.origin)) || '').trim();
          if (!rawOrigin) return;
          var origObj = global.ACHK_CITIES && global.ACHK_CITIES.findCity(rawOrigin);
          var oLat = origObj ? origObj.lat : parseFloat(dot.originLat);
          var oLon = origObj ? origObj.lon : parseFloat(dot.originLon);
          if (isNaN(oLat) || isNaN(oLon)) return;
          var oKey = origObj ? origObj.code : (oLat.toFixed(2) + ',' + oLon.toFixed(2));
          if (oKey === g.key) return;
          var arcKey = oKey + '->' + g.key;
          if (!drawnArcs[arcKey]) {
            drawnArcs[arcKey] = true;
            var arcPts = buildArcLatLngs(oLat, oLon, g.lat, g.lon);
            if (arcPts) {
              global.L.polyline(arcPts, {
                color: '#258FBC',
                weight: 1.25,
                opacity: 0.30,
                dashArray: '3 5',
                interactive: false
              }).addTo(arcLayer);
            }
          }
          if (!destKeySet[oKey] && !drawnOriginDots[oKey]) {
            drawnOriginDots[oKey] = true;
            global.L.circleMarker([oLat, oLon], {
              radius: 3.5,
              color: '#1D6C8F',
              weight: 1.4,
              fillColor: '#258FBC',
              fillOpacity: 0.25,
              interactive: false
            }).addTo(arcLayer);
          }
        });

        var tier = getPinTier(g.count);
        var isActive = activeCityKey === g.key;

        // Soft halo
        global.L.circleMarker([g.lat, g.lon], {
          radius: tier.outerR,
          stroke: false,
          fillColor: isActive ? '#1D6C8F' : '#258FBC',
          fillOpacity: isActive ? 0.36 : 0.22,
          interactive: false
        }).addTo(pinLayer);

        // Main interactive dot
        var marker = global.L.circleMarker([g.lat, g.lon], {
          radius: tier.innerR,
          color: '#FFFFFF',
          weight: 2,
          fillColor: isActive ? '#191F28' : '#258FBC',
          fillOpacity: 1
        });

        var tipName = currentLang === 'zh-Hant' ? (g.cityZh || g.cityEn) : g.cityEn;
        marker.bindTooltip(tipName + ' (' + g.count + ')', {
          direction: 'top',
          offset: [0, -tier.innerR - 3],
          className: 'achk-map-tooltip'
        });

        marker.on('click', function () {
          activeCityKey = g.key;
          render(lastDots, currentLang);
          onSelectCity(g);
        });

        marker.addTo(pinLayer);
      });

      return true;
    }

    function getStoryClusterCenter() {
      // Default anchor: Hong Kong / East Asia story cluster rather than Africa/Atlantic
      var hkLat = 22.3193, hkLon = 114.1694;
      if (!currentGroups || !currentGroups.length) return [hkLat, hkLon];
      var latSum = hkLat * 2, lonSum = hkLon * 2, weightSum = 2;
      for (var i = 0; i < currentGroups.length; i++) {
        var g = currentGroups[i];
        if (typeof g.lat === 'number' && typeof g.lon === 'number' && g.lon > 65 && g.lon < 160 && g.lat > -15 && g.lat < 55) {
          var w = Math.min(4, (g.dots ? g.dots.length : 1));
          latSum += g.lat * w;
          lonSum += g.lon * w;
          weightSum += w;
        }
      }
      return [latSum / weightSum, lonSum / weightSum];
    }

    function zoomIn() {
      if (fallbackCtrl) return fallbackCtrl.zoomIn();
      if (!map) return;
      var curZ = map.getZoom();
      var worldZ = CONTINENT_VIEWS.World.zoom;
      var nextZ = Math.min(map.getMaxZoom(), curZ + 1);
      if (!focusedContinent && curZ <= worldZ + 0.15) {
        map.setView(getStoryClusterCenter(), Math.min(map.getMaxZoom(), Math.max(nextZ, worldZ + 1.0)), { animate: true });
      } else {
        map.setZoom(nextZ, { animate: true });
      }
    }

    function zoomOut() {
      if (fallbackCtrl) return fallbackCtrl.zoomOut();
      if (map) map.setZoom(Math.max(map.getMinZoom(), map.getZoom() - 1), { animate: true });
    }

    function reset() {
      focusedContinent = null;
      focusedCityView = null;
      if (fallbackCtrl) return fallbackCtrl.reset();
      if (map) {
        try { map.invalidateSize({ animate: false, pan: false }); } catch (e) {}
        if (tileLayer && typeof tileLayer.redraw === 'function') {
          try { tileLayer.redraw(); } catch (e) {}
        }
        map.setView(CONTINENT_VIEWS.World.center, CONTINENT_VIEWS.World.zoom, { animate: true });
        if (lastDots && lastDots.length) render(lastDots, currentLang);
      }
    }

    function zoomToContinent(name) {
      if (fallbackCtrl) return fallbackCtrl.zoomToContinent(name);
      if (!name || name === 'World') {
        reset();
        return;
      }
      var v = CONTINENT_VIEWS[name];
      if (!v || !map) {
        reset();
        return;
      }
      focusedContinent = name;
      focusedCityView = null;
      map.setView(v.center, v.zoom, { animate: true });
    }

    function focusCity(lat, lon, cityKey) {
      if (cityKey) activeCityKey = cityKey;
      focusedContinent = null;
      if (fallbackCtrl) {
        if (cityKey && typeof fallbackCtrl.setActiveCityKey === 'function') {
          fallbackCtrl.setActiveCityKey(cityKey);
        }
        return;
      }
      if (!initMapIfNeeded() || !map) return;
      var numLat = parseFloat(lat);
      var numLon = parseFloat(lon);
      if (isNaN(numLat) || isNaN(numLon)) {
        reset();
        return;
      }
      var applyFocus = function () {
        if (!map) return;
        try {
          var el = containerEl.querySelector('.leaflet-map-canvas');
          var stageW = Math.max(320, (el && el.clientWidth) || containerEl.clientWidth || 960);
          var fitMinZoom = Math.min(3, Math.max(2, Math.ceil(Math.log(stageW / 256) / Math.LN2)));
          CONTINENT_VIEWS.World.zoom = fitMinZoom;
          CONTINENT_VIEWS.World.center = stageW < 640 ? [18, 114] : [22, 18];
          map.setMinZoom(fitMinZoom);
          map.invalidateSize({ animate: false, pan: false });
          if (tileLayer && typeof tileLayer.redraw === 'function') {
            tileLayer.redraw();
          }
          var targetZoom = Math.min(map.getMaxZoom(), Math.max(fitMinZoom, 4));
          focusedCityView = { center: [numLat, numLon], zoom: targetZoom };
          map.setView(focusedCityView.center, targetZoom, { animate: false });
          if (lastDots && lastDots.length) render(lastDots, currentLang);
        } catch (e) {}
      };
      applyFocus();
      if (typeof global.requestAnimationFrame === 'function') {
        global.requestAnimationFrame(applyFocus);
      }
      setTimeout(applyFocus, 160);
    }

    function setActiveCityKey(key) {
      activeCityKey = key || null;
      if (fallbackCtrl) return fallbackCtrl.setActiveCityKey(key);
      if (map) render(lastDots, currentLang);
    }

    function getGroups() {
      if (fallbackCtrl) return fallbackCtrl.getGroups();
      return currentGroups.slice();
    }

    return {
      render: render,
      zoomIn: zoomIn,
      zoomOut: zoomOut,
      reset: reset,
      zoomToContinent: zoomToContinent,
      focusCity: focusCity,
      setActiveCityKey: setActiveCityKey,
      getGroups: getGroups,
      invalidateSize: function () {
        if (fallbackCtrl && typeof fallbackCtrl.invalidateSize === 'function') {
          fallbackCtrl.invalidateSize();
          return;
        }
        if (!map) return;
        var repair = function () {
          if (!map) return;
          try {
            var el = containerEl.querySelector('.leaflet-map-canvas');
            var stageW = Math.max(320, (el && el.clientWidth) || containerEl.clientWidth || 960);
            var fitMinZoom = Math.min(3, Math.max(2, Math.ceil(Math.log(stageW / 256) / Math.LN2)));
            CONTINENT_VIEWS.World.zoom = fitMinZoom;
            CONTINENT_VIEWS.World.center = stageW < 640 ? [18, 114] : [22, 18];
            map.setMinZoom(fitMinZoom);
            map.invalidateSize({ animate: false, pan: false });
            if (tileLayer && typeof tileLayer.redraw === 'function') {
              tileLayer.redraw();
            }
            var targetView = focusedCityView
              ? focusedCityView
              : ((focusedContinent && CONTINENT_VIEWS[focusedContinent])
                ? CONTINENT_VIEWS[focusedContinent]
                : CONTINENT_VIEWS.World);
            map.setView(targetView.center, Math.min(map.getMaxZoom(), Math.max(fitMinZoom, targetView.zoom)), { animate: false });
            render(lastDots, currentLang);
          } catch (e) {}
        };
        if (typeof global.requestAnimationFrame === 'function') {
          global.requestAnimationFrame(repair);
        } else {
          repair();
        }
        setTimeout(repair, 140);
      },
      getFocusedContinent: function () { return focusedContinent; }
    };
  }

  // Expose Leaflet controller as primary ACHK_MAP, preserving SVG map as ACHK_MAP_SVG fallback
  if (global.ACHK_MAP && !global.ACHK_MAP_SVG) {
    global.ACHK_MAP_SVG = global.ACHK_MAP;
  }

  global.ACHK_MAP = {
    createMapController: createLeafletController,
    projectCoords: global.ACHK_MAP_SVG ? global.ACHK_MAP_SVG.projectCoords : null,
    getAirportContinent: getAirportContinent,
    WORLD_LAND_GROUPS: global.ACHK_MAP_SVG ? global.ACHK_MAP_SVG.WORLD_LAND_GROUPS : '',
    GRATICULE_SVG: global.ACHK_MAP_SVG ? global.ACHK_MAP_SVG.GRATICULE_SVG : '',
    MAP_W: global.ACHK_MAP_SVG ? global.ACHK_MAP_SVG.MAP_W : 360,
    MAP_H: global.ACHK_MAP_SVG ? global.ACHK_MAP_SVG.MAP_H : 161.9
  };
})(window);
