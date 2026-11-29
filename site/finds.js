(function () {
  "use strict";
  var D = window.CONTENT.data;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function set(id, text) { var el = document.getElementById(id); if (el && text != null) el.textContent = String(text); }

  // 5. WHEN WE OPEN (day clock)
  (function () {
    var DAYPARTS = [
      { key: "early",        id: "when-open-bar-early" },
      { key: "late_morning", id: "when-open-bar-late-morning" },
      { key: "lunch",        id: "when-open-bar-lunch" },
      { key: "afternoon",    id: "when-open-bar-afternoon" },
      { key: "evening",      id: "when-open-bar-evening" }
    ];
    var rows = D["04_when_buy"] || [];
    function whenRow(key) { for (var i = 0; i < rows.length; i++) if (rows[i].key === key) return rows[i]; return null; }
    DAYPARTS.forEach(function (d) {
      var bar = document.getElementById(d.id);
      var r = whenRow(d.key);
      if (!bar || !r || r.pct == null) return;
      var v = Math.round(r.pct * 100);
      bar.style.width = v + "%";
      bar.classList.add(v >= 40 ? "hot" : "muted");
      var lab = bar.querySelector(".when-pct");
      if (lab) lab.textContent = v + "%";
    });
    var lunch = whenRow("lunch"), early = whenRow("early");
    if (lunch && early && lunch.pct != null && early.pct != null) {
      set("when-open-takeaway", "Lunch is the peak at " + Math.round(lunch.pct * 100) + "%. Before 10:00 only " + Math.round(early.pct * 100) + "% buy, so we start at 10:00.");
    }
    if (rows[0] && rows[0].n_answered != null) {
      set("when-open-sample-note", "Stated habits from " + rows[0].n_answered + " student answers.");
    }
    var DAY0 = 8, DAY1 = 20, OPEN = 10, CLOSE = 18;
    function hourPct(h) { return ((h - DAY0) / (DAY1 - DAY0)) * 100; }
    var band = document.getElementById("when-open-band");
    if (band) {
      band.style.left = hourPct(OPEN) + "%";
      band.style.width = (hourPct(CLOSE) - hourPct(OPEN)) + "%";
    }
    $all(".when-tick").forEach(function (t) {
      var h = parseFloat(t.getAttribute("data-h"));
      if (isFinite(h)) t.style.left = hourPct(h) + "%";
    });
  })();

  // 6. BIG NUMBERS (facts)
  (function () {
    var likert = {};
    (D["02_likert_summary"] || []).forEach(function (r) { likert[r.item] = r; });
    function setFact(id, row, fallback) {
      var el = document.getElementById(id);
      if (!el) return;
      var v = row && row.pct_agree != null ? Math.round(row.pct_agree * 100) : fallback;
      el.textContent = String(v);
      el.setAttribute("data-final", String(v));
    }
    setFact("nPre", likert["Would use pre-order app"], 65);
    setFact("nSize", likert["Want cup-size choice"], 75);
  })();

  // 8. REVEALS + CUP PARALLAX (shared reveal code)
  (function () {
    if ((window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || !window.gsap || !window.ScrollTrigger) return;
    try { gsap.registerPlugin(ScrollTrigger); } catch (e) {}
    $all("[data-reveal]").forEach(function (el) {
      gsap.from(el, { y: 26, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 84%" } });
    });
    var clock = $("#when-open-clock");
    if (clock) {
      $all(".when-bar", clock).forEach(function (bar, i) {
        if (!bar.style.width) return;
        gsap.fromTo(bar, { width: "0%" }, { width: bar.style.width, duration: 0.8, ease: "power3.out", delay: i * 0.07, scrollTrigger: { trigger: clock, start: "top 84%" } });
      });
    }
  })();
})();
