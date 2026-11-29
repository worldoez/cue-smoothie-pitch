// CUE home page v6 — hero motion, drink marquee, collections, phone mock, big numbers.
// Reads CONTENT.menu / CONTENT.data (same sources as site.js; brand copy is filled in
// by site.js). GSAP is optional: every reveal is a gsap.from, so without GSAP (or under
// reduced motion) the page is simply all-visible. Classic script, no fetch, no modules.
(function () {
  "use strict";

  var M = window.CONTENT.menu;
  var D = window.CONTENT.data;

  var reduce = false;
  var finePointer = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  try { finePointer = window.matchMedia("(pointer: fine)").matches; } catch (e) {}

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function set(id, text) { var el = document.getElementById(id); if (el && text != null) el.textContent = String(text); }
  function pct(x) { return Math.round(x * 100); }
  function drinkKey(name) {
    return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function fruitByKey(key) {
    var list = M.fruits || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }
  function baseByKey(key) {
    var list = M.bases || [];
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }

  /* ================= 1. HERO ================= */

  // Letter-by-letter reveal on the slogan (site.js already put B.slogan in there).
  (function () {
    var el = $("#heroSlogan");
    if (!el || reduce) return;
    var text = (el.textContent || "").trim();
    if (!text) return;
    var letters = [];
    el.setAttribute("aria-label", text);   // keep the full sentence for screen readers
    el.textContent = "";                   // clear the plain text so only the animated letters show
    text.split(" ").forEach(function (word, w, words) {
      var wordEl = document.createElement("span");
      wordEl.className = "hero2-word-mask";
      word.split("").forEach(function (ch) {
        var c = document.createElement("span");
        c.className = "ch";
        c.textContent = ch;
        c.style.transitionDelay = (letters.length * 34) + "ms";
        wordEl.appendChild(c);
        letters.push(c);
      });
      el.appendChild(wordEl);
      if (w < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.add("in"); });
    });
  })();


  /* ================= 2. RIBBON + DRINK MARQUEE ================= */

  (function () {
    var ribbon = $("#ribbonTrack");
    if (ribbon) {
      var segs = ["Fresh fruit", "Your cue", "Skip the queue"];
      var star = '<svg class="ribbon-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4z"/></svg>';
      var seg = segs.join(star) + star;
      ribbon.innerHTML = '<span class="ribbon-seg">' + seg.repeat(10) + '</span><span class="ribbon-seg">' + seg.repeat(10) + '</span>';
    }
    var rows = [$("#marqRow1"), $("#marqRow2")];
    if (!rows[0] && !rows[1]) return;
    var price = (M.sizes && M.sizes[0] && M.sizes[0].price) || "";
    var priceTxt = price !== "" ? "HK$" + price : "";

    function tintFor(d) {
      // tile colour follows the drink's lead fruit; the two morning specials get their own tokens
      if (d.name === "Matcha Banana") return "var(--p-matcha)";
      if (d.name === "Coffee Oat") return "var(--gold)";
      var f = fruitByKey(d.fruits && d.fruits[0]);
      return f ? f.color : "var(--paper-2)";
    }
    function tileLi(d) {
      var alt = "CUE cup of the " + d.name + " smoothie";
      var fb = d.image ? "../" + d.image : "";
      var img = '<img src="../assets/img/cutouts/' + drinkKey(d.name) + '.png" alt="' + alt + '" loading="lazy">';
      var li = document.createElement("li");
      li.className = "cup-tile";
      li.style.setProperty("--tint", tintFor(d));
      li.innerHTML = img + '<p class="cup-name">' + d.name + "</p>" +
        (priceTxt ? '<p class="cup-price">' + priceTxt + "</p>" : "");
      var im = li.querySelector("img");
      im.addEventListener("error", function () {
        if (fb && !im.dataset.tried) { im.dataset.tried = "1"; im.src = fb; }
        else im.remove();
      });
      return li;
    }
    function fill(row, drinks) {
      if (!row) return;
      drinks.forEach(function (d) { row.appendChild(tileLi(d)); });
      drinks.forEach(function (d) { row.appendChild(tileLi(d)); });
    }
    fill(rows[0], M.drinks || []);
    fill(rows[1], (M.drinks || []).slice().reverse());
  })();

  /* ================= 3. THREE COLLECTIONS ================= */

  (function () {
    var grid = $("#colsGrid");
    if (!grid) return;
    var sections = M.sections || [];
    sections.forEach(function (sec) {
      var drinks = (M.drinks || []).filter(function (d) { return d.section === sec.title; });
      var card = document.createElement("article");
      card.className = "col-card col-" + sec.key;
      // overlapping cups (up to three), each with a scroll parallax depth
      var cups = '<div class="col-cups" aria-hidden="false">';
      drinks.slice(0, 3).forEach(function (d, i) {
        var alt = "CUE cup of the " + d.name + " smoothie";
        var fb = d.image ? "../" + d.image : "";
        cups += '<img class="col-cup cup-' + i + '" data-drift="' + (4 + i * 4) +
          '" src="../assets/img/cutouts/' + drinkKey(d.name) + '.png" alt="' + alt + '" loading="lazy">';
      });
      cups += "</div>";
      var list = "<ul class=\"col-list\">" +
        drinks.map(function (d) {
          return "<li><p class=\"col-drink\">" + d.name + "</p>" +
            (d.desc ? "<p class=\"col-desc\">" + d.desc + "</p>" : "") + "</li>";
        }).join("") + "</ul>";
      card.innerHTML =
        "<div class=\"col-head\"><p class=\"col-no\">" + (sections.indexOf(sec) + 1) + "</p>" +
        "<h3 class=\"col-title\">" + sec.title + "</h3></div>" + cups + list +
        '<p class="col-link"><a href="menu.html#' + sec.key + '">See these drinks</a></p>';
      grid.appendChild(card);
    });
  })();

  /* ================= 4. PHONE MOCK CONTENT ================= */

  (function () {
    var o = M.exampleOrder || {};
    var base = baseByKey(o.base);
    var names = (o.fruits || []).map(function (k) {
      var f = fruitByKey(k);
      return f ? f.emoji + " " + f.name : "";
    }).filter(Boolean);
    var chips = $("#phChips");
    if (chips) {
      chips.innerHTML = names.map(function (n) { return '<span class="chip">' + n + "</span>"; }).join("") +
        (base ? '<span class="chip chip-base">' + base.name + "</span>" : "");
    }
    var drinkName = window.CONTENT.drinkName ? window.CONTENT.drinkName(o.fruits || [], o.base) : "";
    set("phName", drinkName && drinkName !== "Mix your own" ? drinkName : (o.drinkName || ""));
    var s = (M.sizes && M.sizes[0]) || null;
    if (s) set("phSize", s.name + " " + s.oz + " oz");
    set("phPrice", o.price != null ? "HK$" + o.price : (s ? "HK$" + s.price : ""));
    set("phPick", M.pickupLine || "");
  })();

  // The mock taps through the three steps; the matching step card lights up with it.
  (function () {
    var screens = $all(".ph-scr");
    var steps = $all(".how-step");
    if (!screens.length || reduce) return;
    var i = 0, timer = null;
    function show(n) {
      i = n % screens.length;
      screens.forEach(function (el, k) { el.classList.toggle("on", k === i); });
      steps.forEach(function (el, k) { el.classList.toggle("on", k === i); });
    }
    function play() {
      if (timer !== null) return;
      timer = window.setInterval(function () { show(i + 1); }, 2600);
    }
    function pause() {
      if (timer !== null) { window.clearInterval(timer); timer = null; }
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pause(); else play();
    });
    play();
  })();

  /* ================= 5. WHEN WE OPEN (the day clock, from content/data.js) ================= */

  (function () {
    // Five dayparts in clock order; ids match the markup in index.html.
    var DAYPARTS = [
      { key: "early",        id: "when-open-bar-early" },
      { key: "late_morning", id: "when-open-bar-late-morning" },
      { key: "lunch",        id: "when-open-bar-lunch" },
      { key: "afternoon",    id: "when-open-bar-afternoon" },
      { key: "evening",      id: "when-open-bar-evening" }
    ];
    var rows = D["04_when_buy"] || [];
    function whenRow(key) {
      for (var i = 0; i < rows.length; i++) if (rows[i].key === key) return rows[i];
      return null;
    }

    // Each bar: width + percentage from the data pct, colour class computed here
    // (hot = 40% or more, straw-red; under that the muted cream).
    DAYPARTS.forEach(function (d) {
      var bar = document.getElementById(d.id);
      var r = whenRow(d.key);
      if (!bar || !r || r.pct == null) return;
      var v = pct(r.pct);
      bar.style.width = v + "%";
      bar.classList.add(v >= 40 ? "hot" : "muted");
      var lab = bar.querySelector(".when-pct");
      if (lab) lab.textContent = v + "%";
    });

    // The takeaway sentence and the sample note, both built from the table.
    var lunch = whenRow("lunch"), early = whenRow("early");
    if (lunch && early && lunch.pct != null && early.pct != null) {
      set("when-open-takeaway",
        "Lunch is the peak at " + pct(lunch.pct) + "%. Before 10:00 only " + pct(early.pct) +
        "% buy, so we start at 10:00.");
    }
    if (rows[0] && rows[0].n_answered != null) {
      set("when-open-sample-note", "Stated habits from " + rows[0].n_answered + " student answers.");
    }

    // The "We are open" band sits on an 8:00-20:00 axis and is placed by the hour
    // values, so 10:00-18:00 lands proportionally across the day clock.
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

  /* ================= 6. BIG NUMBERS (all from content/data.js) ================= */

  (function () {
    var likert = {};
    (D["02_likert_summary"] || []).forEach(function (r) { likert[r.item] = r; });
    function setFact(id, row, fallback) {
      var el = document.getElementById(id);
      if (!el) return;
      var v = row && row.pct_agree != null ? pct(row.pct_agree) : fallback;
      el.textContent = String(v);
      // keep site.js's count-up in step with the data value
      el.setAttribute("data-final", String(v));
    }
    setFact("nPre", likert["Would use pre-order app"], 65);
    setFact("nSize", likert["Want cup-size choice"], 75);
  })();

  /* ================= 7. PACKAGING PRICE (from the menu) ================= */

  (function () {
    if (M.bag && M.bag.price != null) set("bagPrice", M.bag.price);
  })();

  /* ================= 8. REVEALS + CUP PARALLAX (GSAP, optional) ================= */

  (function () {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    try { gsap.registerPlugin(ScrollTrigger); } catch (e) { return; }
    $all("[data-reveal]").forEach(function (el) {
      gsap.from(el, {
        y: 26, opacity: 0, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 84%" }
      });
    });
    // day-clock bars grow from 0 to their data width (skipped entirely under reduced
    // motion — there they already sit at final width, with no transitions at all)
    var clock = $("#when-open-clock");
    if (clock) {
      $all(".when-bar", clock).forEach(function (bar, i) {
        if (!bar.style.width) return;   // no data row for this daypart: leave it alone
        gsap.fromTo(bar, { width: "0%" }, {
          width: bar.style.width, duration: 0.8, ease: "power3.out", delay: i * 0.07,
          scrollTrigger: { trigger: clock, start: "top 84%" }
        });
      });
    }
    // staggered entrance for collection cards, then parallax for their cups
    $all(".col-card").forEach(function (card, i) {
      gsap.from(card, {
        y: 40, opacity: 0, duration: 0.8, ease: "power3.out", delay: i * 0.08,
        scrollTrigger: { trigger: card, start: "top 84%" }
      });
      $all("[data-drift]", card).forEach(function (cup) {
        gsap.fromTo(cup,
          { yPercent: parseFloat(cup.dataset.drift) },
          {
            yPercent: -parseFloat(cup.dataset.drift), ease: "none",
            scrollTrigger: {
              trigger: card, scrub: true, start: "top bottom", end: "bottom top"
            }
          });
      });
    });
  })();
})();
