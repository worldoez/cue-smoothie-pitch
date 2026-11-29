// CUE find-us page. A real Leaflet map (CARTO light tiles) with one large straw-red
// pin for the CUE cart at YIA and small hairline dots for the other survey spots.
// If Leaflet or the tiles fail (offline / file:// without net), a tidy fallback card
// lists the places instead — never an empty box.
(function () {
  "use strict";

  var P = window.CONTENT.places;
  var M = window.CONTENT.menu;

  function el(id) { return document.getElementById(id); }

  /* ---------- pickup line, straight from menu.js ---------- */
  el("pickLineFallback").textContent = M.pickupLine;

  // The "Why YIA?" write-up and the place-ranking table moved to the research
  // page (finds.html#where); this page keeps the map and the fallback card only.
  /* ---------- offline fallback: a tidy card, never an empty box ---------- */
  function showFallback(reason) {
    var map = el("map");
    if (map) map.setAttribute("hidden", "");
    el("mapBox").setAttribute("hidden", "");
    var fb = el("mapFallback");
    fb.removeAttribute("hidden");
    fb.querySelector(".find-line").textContent =
      "The map could not load " + reason + ". The places it was going to show:";
    el("fallbackList").innerHTML = P.spots.map(function (s) {
      return '<li class="rank-row"><span class="rank-name">' + s.name +
        (s.key === P.target ? " — CUE cart" : "") + "</span></li>";
    }).join("");
  }

  if (typeof window.L === "undefined") { showFallback("offline"); return; }

  /* ---------- the map ---------- */
  // Every spot has coords: "point" rows carry lat/lng, "area" rows carry
  // from/to ends a midpoint is drawn between. Missing numbers here would
  // poison the centre, the markers and the frame all at once, so resolve
  // them in one place and bail to the card if anything is missing.
  var spots = P.spots;
  var coords = spots.map(function (s) {
    if (s.lat == null || s.lng == null) {
      var f = s.from || {}, t = s.to || {};
      if (f.lat == null || f.lng == null || t.lat == null || t.lng == null) return null;
      return { lat: (f.lat + t.lat) / 2, lng: (f.lng + t.lng) / 2 };
    }
    return { lat: s.lat, lng: s.lng };
  });
  var pts = coords.filter(function (c) { return c; });
  if (!pts.length) { showFallback("the campus coordinates"); return; }
  var midLat = pts.reduce(function (a, c) { return a + c.lat; }, 0) / pts.length;
  var midLng = pts.reduce(function (a, c) { return a + c.lng; }, 0) / pts.length;

  try {
  var map = L.map("map", {
    center: [midLat, midLng],
    zoom: 15,
    scrollWheelZoom: false           // page scroll must not be hijacked
  });

  var tilesOk = true;
  // CARTO's keyless "light_all" basemap now serves "API KEY REQUIRED" placeholder
  // tiles from every mirror, so the map draws from standard OpenStreetMap tiles
  // instead; the .map filter in site.css pulls them back to a quiet near-grey.
  var tileLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
    maxZoom: 19
  });
  var tileErrors = 0;
  tileLayer.on("tileerror", function () {
    tileErrors += 1;
    if (tileErrors >= 4 && tilesOk) { tilesOk = false; showFallback("offline"); }
  });
  tileLayer.addTo(map);
  map.on("click", function () { map.scrollWheelZoom.enable(); });
  map.on("mouseout", function () { map.scrollWheelZoom.disable(); });

  /* ---------- markers ---------- */
  function yiaIcon() {
    // Large straw-red teardrop with a permanent label, built as one divIcon.
    return L.divIcon({
      className: "cue-yia-icon",
      html:
        '<span class="yia-wrap">' +
        '<svg class="yia-pin" viewBox="0 0 32 44" aria-hidden="true">' +
        '<path d="M16 2C7.7 2 1 8.4 1 16.4 1 27 16 42 16 42S31 27 31 16.4C31 8.4 24.3 2 16 2Z"/>' +
        '<circle cx="16" cy="16" r="5.5"/></svg>' +
        '<span class="yia-label">CUE cart: YIA Building</span>' +
        "</span>",
      iconSize: [210, 46],
      iconAnchor: [16, 44]
    });
  }
  function dotIcon(spot) {
    var label = '<span class="dot-label dot-' + (spot.label || "right") + '">' + spot.name + "</span>";
    return L.divIcon({
      className: "cue-dot-icon",
      html: '<span class="dot"></span>' + label,
      iconSize: [0, 0]
    });
  }

  spots.forEach(function (s, i) {
    var c = coords[i];
    if (!c) return;   // a spot with no resolvable coordinates is skipped
    if (s.key === P.target) {
      L.marker([c.lat, c.lng], { icon: yiaIcon(), keyboard: true, title: "CUE cart: YIA Building" }).addTo(map);
    } else {
      L.marker([c.lat, c.lng], { icon: dotIcon(s), keyboard: true, title: s.name }).addTo(map);
    }
  });

  // Frame every spot.
  var lats = pts.map(function (c) { return c.lat; });
  var lngs = pts.map(function (c) { return c.lng; });
  map.fitBounds([[Math.min.apply(null, lats), Math.min.apply(null, lngs)],
                 [Math.max.apply(null, lats), Math.max.apply(null, lngs)]],
                { paddingTopLeft: [90, 40], paddingBottomRight: [170, 40], maxZoom: P.finalZoom || 16 });
  } catch (e) { showFallback("the campus coordinates"); }
})();
