/* Real cartographic world map controller powered by Leaflet + CARTO Positron (no labels)
   Automatically falls back to ACHK_MAP_SVG if offline or tiles unavailable. */
(function (global) {
  'use strict';

  var CONTINENT_BOUNDS = {
    'World': [[-48, -155], [70, 175]],
    'Asia': [[-8, 62], [58, 152]],
    'Europe': [[35, -12], [64, 38]],
    'North America': [[14, -140], [60, -56]],
    'Oceania': [[-46, 110], [0, 179]],
    'South America': [[-54, -84], [12, -34]],
    'Africa': [[-35, -18], [37, 52]]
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
    if (count >= 10) return { outerR: 15, innerR: 8, tier: 'xl' };
    if (count >= 5) return { outerR: 12, innerR: 6.5, tier: 'lg' };
    if (count >= 2) return { outerR: 9.5, innerR: 5, tier: 'md' };
    return { outerR: 7.5, innerR: 4.2, tier: 'sm' };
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
    var arcLayer = null;
    var pinLayer = null;
    var currentGroups = [];
    var activeCityKey = null;
    var focusedContinent = null;
    var fallbackCtrl = null;
    var tileErrorCount = 0;
    var lastDots = [];
    var currentLang = 'en';

    function initMapIfNeeded() {
      if (map || fallbackCtrl) return true;
      try {
        containerEl.innerHTML = '<div class="leaflet-map-canvas" aria-label="World map of travel stories"></div>';
        var el = containerEl.querySelector('.leaflet-map-canvas');
        map = global.L.map(el, {
          center: [24, 30],
          zoom: 2,
          minZoom: 2,
          maxZoom: 5,
          maxBounds: [[-62, -180], [82, 180]],
          maxBoundsViscosity: 0.9,
          zoomControl: false,
          scrollWheelZoom: false,
          attributionControl: true
        });

        map.attributionControl.setPrefix('');

        var tileLayer = global.L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png', {
          subdomains: 'abcd',
          minZoom: 2,
          maxZoom: 5,
          noWrap: true,
          attribution: '&copy; OpenStreetMap &copy; CARTO'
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
        map.fitBounds(CONTINENT_BOUNDS.World, { padding: [10, 10] });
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

      // Subtle HKG home-base marker
      global.L.circleMarker([22.31, 113.91], {
        radius: 4.5,
        color: '#1D6C8F',
        weight: 1.5,
        fillColor: '#258FBC',
        fillOpacity: 0.2,
        interactive: false
      }).addTo(arcLayer);

      currentGroups.forEach(function (g) {
        if (g.code !== 'HKG') {
          var arcPts = buildArcLatLngs(22.31, 113.91, g.lat, g.lon);
          if (arcPts) {
            global.L.polyline(arcPts, {
              color: '#258FBC',
              weight: 1.25,
              opacity: 0.28,
              dashArray: '3 5',
              interactive: false
            }).addTo(arcLayer);
          }
        }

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

    function zoomIn() {
      if (fallbackCtrl) return fallbackCtrl.zoomIn();
      if (map) map.zoomIn();
    }

    function zoomOut() {
      if (fallbackCtrl) return fallbackCtrl.zoomOut();
      if (map) map.zoomOut();
    }

    function reset() {
      focusedContinent = null;
      if (fallbackCtrl) return fallbackCtrl.reset();
      if (map) map.flyToBounds(CONTINENT_BOUNDS.World, { padding: [10, 10], duration: 0.5 });
    }

    function zoomToContinent(name) {
      if (fallbackCtrl) return fallbackCtrl.zoomToContinent(name);
      if (!name || name === 'World') {
        reset();
        return;
      }
      var b = CONTINENT_BOUNDS[name];
      if (!b || !map) {
        reset();
        return;
      }
      focusedContinent = name;
      map.flyToBounds(b, { padding: [14, 14], maxZoom: 5, duration: 0.55 });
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
      setActiveCityKey: setActiveCityKey,
      getGroups: getGroups,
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
