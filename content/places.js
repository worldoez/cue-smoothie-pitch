// PLACES on the CUHK campus for slide 13 (earth → CUHK dart throw).
// key must match a row "key" in output/tables/04_where.csv.
// Each spot is either:
//   type "point": lat/lng of the building centre, drawn as a clean 34 px circle.
//   type "area":  from/to (lat,lng) of the strip's two ends, drawn as a thick
//                 rounded (stadium) capsule between the projected points.
// Coordinates: YIA, University Station, LSK are building centres from the earlier
// OpenStreetMap pass (checked 2026-11-29). The Central Campus endpoints (University
// Library / Science Centre) and the college anchors (United / New Asia) are from
// best knowledge — live Nominatim queries were blocked from this sandbox, so
// re-check them when network access is available.
// label: "left" or "right" (default) of the dot; dy nudges the label vertically.
window.CONTENT = window.CONTENT || {};
window.CONTENT.places = {
  target: "yia",                // where the dart lands (our pick)
  landZoom: 17.8,               // satellite zoom when the dart lands: building level (higher = closer, max ~19)
  finalZoom: 16.5,              // pulled-back zoom that shows every hotspot
  spots: [
    // areas first (drawn under the points)
    { key: "cc",       name: "Central Campus", type: "area",
      from: { lat: 22.41823, lng: 114.20691 },   // University Library, north end of the strip
      to:   { lat: 22.41685, lng: 114.20851 },   // Science Centre, south end
      label: "left", dy: -26 },
    { key: "colleges", name: "College areas", type: "area",
      from: { lat: 22.41574, lng: 114.20654 },   // United College, southwest end of the colleges strip
      to:   { lat: 22.41441, lng: 114.20940 },   // New Asia College, northeast end
      label: "left", dy: 66 },
    { key: "yia",          name: "YIA Building",       lat: 22.41631, lng: 114.21110, label: "right", dy: -160 },
    { key: "lsk",          name: "LSK Building",       lat: 22.41948, lng: 114.20369, label: "left", dy: -70 },
    { key: "univ_station", name: "University Station", lat: 22.41506, lng: 114.21069, dy: 50 }
  ]
};
