(function () {
  "use strict";
  var D = window.CONTENT.data || {};
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function set(id, value) {
    var el = document.getElementById(id);
    if (el && value != null) el.textContent = String(value);
  }
  function pct(value) { return Math.round((Number(value) || 0) * 100); }
  function pctTxt(value) { return pct(value) + "%"; }
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function hideSec(id) {
    var sec = document.getElementById(id);
    if (sec) sec.setAttribute("hidden", "");
  }
  function tableRow(rows, key, value) {
    for (var i = 0; i < (rows || []).length; i++) if (rows[i][key] === value) return rows[i];
    return null;
  }

  // Preference facts shown above the detailed findings.
  (function () {
    var rows = D["02_likert_summary"] || [];
    var pre = tableRow(rows, "item", "Would use pre-order app");
    var size = tableRow(rows, "item", "Want cup-size choice");
    if (pre) set("nPre", pct(pre.pct_agree));
    if (size) set("nSize", pct(size.pct_agree));
    var intent = D.results && D.results.intent;
    if (intent && intent.ci_lo != null && intent.ci_hi != null) {
      set("intentRange", "(95% range: " + pct(intent.ci_lo) + "–" + pct(intent.ci_hi) + "%)");
    }
  })();

  // Sample flow. Counts are calculated from the generated cleaning funnel.
  (function () {
    var rows = D["01_funnel"] || [];
    var list = document.getElementById("cleaningFlow");
    if (!rows.length) { hideSec("research-method"); return; }
    var raw = Number(rows[0].n) || 0;
    var kept = Number(rows[rows.length - 1].n) || 0;
    var note = document.getElementById("sampleNote");
    if (note && rows.length >= 4) {
      var screened = Math.max(0, Number(rows[0].n) - Number(rows[1].n));
      // The funnel has distinct eligibility, duplicate and attention-check stages.
      var afterUnique = Number(rows[3].n) || 0;
      var duplicate = Math.max(0, Number(rows[2].n) - afterUnique);
      var attention = Math.max(0, afterUnique - kept);
      note.textContent = raw + " survey replies: " + screened + " screened out, " + duplicate +
        " duplicate removed and " + attention + " failed the attention check. " + kept + " remained for the main analysis.";
    }
    if (!list) return;
    list.innerHTML = rows.map(function (r) {
      var n = Number(r.n) || 0;
      var width = raw ? Math.max(0, Math.min(100, n / raw * 100)) : 0;
      return '<li class="funnel-step">' +
        '<div class="funnel-label"><span>' + esc(r.step) + '</span><strong>' + n + '</strong></div>' +
        '<div class="research-track" role="img" aria-label="' + esc(r.step + ": " + n + " of " + raw) + '"><span style="width:' + width.toFixed(1) + '%"></span></div>' +
        '</li>';
    }).join("");
  })();

  (function () {
    var rows = D["02_sample_profile"] || [];
    var undergrad = null;
    var total = 0;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].variable === "affil_group") {
        total += Number(rows[i].n) || 0;
        if (rows[i].level === "Undergraduate") undergrad = rows[i];
      }
    }
    if (undergrad) set("sampleProfile", undergrad.n + " of " + total + " usable respondents (" +
      Math.round(Number(undergrad.pct)) + "%) were undergraduates, so the findings mainly describe undergraduate views.");
  })();

  (function () {
    var rows = D["02_smoothie_3m"] || [];
    var buyer = tableRow(rows, "smoothie_3m", "Yes");
    if (buyer) set("smoothieHabit", pctTxt(buyer.pct) + " had bought a smoothie in the previous three months. That gap between current habit and stated interest makes a real-world sales check important.");
  })();

  // A shared, accessible horizontal bar renderer for the survey tables.
  function renderBars(id, rows, options) {
    var root = document.getElementById(id);
    if (!root || !rows || !rows.length) { hideSec(options && options.section); return; }
    options = options || {};
    var selected = options.limit ? rows.slice(0, options.limit) : rows;
    root.innerHTML = selected.map(function (r) {
      var value = Number(options.value(r)) || 0;
      var width = Math.max(0, Math.min(100, value * 100));
      var label = options.label(r);
      var note = options.note ? options.note(r) : "";
      var highlighted = options.highlight && options.highlight(r) ? " is-highlighted" : "";
      return '<li class="research-bar' + highlighted + '">' +
        '<div class="research-bar-head"><span class="research-bar-label">' + esc(label) + '</span>' +
        '<strong class="research-bar-value">' + esc(options.display ? options.display(r) : pctTxt(value)) + '</strong></div>' +
        '<div class="research-track" role="img" aria-label="' + esc(label + ": " + pctTxt(value)) + '"><span style="width:' + width.toFixed(1) + '%"></span></div>' +
        (note ? '<p class="research-bar-note">' + esc(note) + '</p>' : "") +
        '</li>';
    }).join("");
  }

  // Importance split: each bar shows that factor's share of the 100-point allocation.
  renderBars("factorChart", D["02_importance"] || [], {
    section: "drivers",
    label: function (r) { return r.factor; },
    value: function (r) { return r.mean; },
    note: function (r) { return "Average share of 100 points"; }
  });

  // Product choices, seasonal interest and service preferences.
  renderBars("fruitChart", D["04_fruit"] || [], {
    section: "product", limit: 5,
    label: function (r) { return r.option; },
    value: function (r) { return r.pct; },
    note: function (r) { return r.count + " of " + r.n_answered + " respondents"; }
  });
  renderBars("addonChart", D["04_addons"] || [], {
    section: "product", limit: 5,
    label: function (r) { return r.option; },
    value: function (r) { return r.pct; },
    note: function (r) { return r.count + " of " + r.n_answered + " respondents"; }
  });
  renderBars("baseChart", D["04_base"] || [], {
    section: "product", limit: 5,
    label: function (r) { return r.option; },
    value: function (r) { return r.pct; },
    note: function (r) { return r.count + " of " + r.n_answered + " respondents"; }
  });
  (function () {
    var root = document.getElementById("productSignals");
    if (!root) return;
    var rows = D["02_likert_summary"] || [];
    var items = [
      { key: "Want cup-size choice", label: "want a choice of cup size" },
      { key: "Interested in seasonal items", label: "are interested in seasonal items" },
      { key: "Would use pre-order app", label: "would use order-ahead" }
    ];
    root.innerHTML = items.map(function (item) {
      var row = tableRow(rows, "item", item.key);
      if (!row || row.pct_agree == null) return "";
      return '<div class="research-note"><strong>' + pctTxt(row.pct_agree) + '</strong><span>' +
        esc(item.label) + '</span></div>';
    }).join("");
  })();

  // Place and occasion data. The first two location intervals overlap, so the copy
  // describes them as close preferences rather than a clear statistical winner.
  renderBars("whereRankList", D["04_where"] || [], {
    section: "where",
    label: function (r) { return r.option; },
    value: function (r) { return r.pct; },
    note: function (r) { return r.count + " of " + r.n_answered + " selections"; }
  });
  (function () {
    var rows = D["04_where"] || [];
    var src = document.getElementById("whereRankSrc");
    if (!src || rows.length < 2) return;
    var a = rows[0], b = rows[1];
    var overlap = a.lo != null && a.hi != null && b.lo != null && b.hi != null && a.lo <= b.hi && b.lo <= a.hi;
    src.textContent = "Up to two selections, n = " + a.n_answered + ". " + a.option + " (" + pctTxt(a.pct) +
      ") and " + b.option + " (" + pctTxt(b.pct) + ") are " + (overlap ? "within overlapping sample ranges; read them as close preferences." : "the two most selected locations.");
  })();
  renderBars("occasionChart", D["04_occasion"] || [], {
    section: "where", limit: 5,
    label: function (r) { return r.option; },
    value: function (r) { return r.pct; },
    note: function (r) { return r.count + " of " + r.n_answered + " respondents"; }
  });

  // Segment cards use the labels and measures in the analysis table. A small
  // sample's highest intent is shown as a directional signal, not a market claim.
  (function () {
    var rows = D["05_segments"] || [];
    var grid = document.getElementById("segGrid");
    if (!grid || !rows.length) { hideSec("segments"); return; }
    var highest = Math.max.apply(null, rows.map(function (r) { return Number(r.pct_top2) || 0; }));
    var fields = [
      { f: "sh_taste", name: "taste" }, { f: "sh_price", name: "price" },
      { f: "sh_health", name: "health" }, { f: "sh_conv", name: "convenience" },
      { f: "sh_wait", name: "wait time" }, { f: "sh_fresh", name: "freshness" }
    ];
    grid.innerHTML = rows.map(function (r) {
      var drivers = fields.map(function (d) { return { name: d.name, value: Number(r[d.f]) || 0 }; })
        .sort(function (a, b) { return b.value - a.value; }).slice(0, 3)
        .map(function (d) { return '<span>' + esc(d.name) + ' ' + pctTxt(d.value) + '</span>'; }).join("");
      var isTop = Number(r.pct_top2) === highest;
      return '<article class="seg' + (isTop ? ' seg-top' : '') + '">' +
        (isTop ? '<p class="seg-badge">Highest stated buy intent in this sample</p>' : '') +
        '<h3 class="seg-name display">' + esc(r.label) + '</h3>' +
        '<p class="seg-size">' + Number(r.n) + ' students in this cluster</p>' +
        '<p class="seg-score"><strong>' + pctTxt(r.pct_top2) + '</strong><span>said probably or definitely</span></p>' +
        '<p class="seg-text">Median most they would pay: <strong>HK$' + esc(r.median_wtp) + '</strong>. ' +
        pctTxt(r.pct_buyer) + ' had bought a smoothie in the previous three months.</p>' +
        '<div class="seg-drivers" aria-label="Top factors">' + drivers + '</div>' +
        '</article>';
    }).join("");
  })();

  // Price medians and stated demand curve at the decision points used in the deck.
  function payRow(name, median, n) {
    return '<li class="rank-row"><span class="rank-name">' + esc(name) + '</span>' +
      '<span class="rank-count">n = ' + esc(n) + '</span>' +
      '<strong class="rank-pct display">HK$' + esc(Math.round(median)) + '</strong></li>';
  }
  (function () {
    var rows = D["03_price_summary"] || [];
    var list = document.getElementById("payRows");
    if (!list || !rows.length) { hideSec("price"); return; }
    var spend = tableRow(rows, "variable", "Usual spend today (Q5)");
    var addon = tableRow(rows, "variable", "Max for smoothie+1 add-on (Q23)");
    var out = "";
    if (spend && spend.median_clean != null) out += payRow("Median current spend on a campus drink", spend.median_clean, spend.n_clean);
    if (addon && addon.median_clean != null) out += payRow("Median maximum for a smoothie plus one add-on", addon.median_clean, addon.n_clean);
    list.innerHTML = out;

    var curveRoot = document.getElementById("priceCurve");
    var candidates = D["03_candidate_prices"] || [];
    var shownPrices = [25, 28, 30, 35];
    var curve = candidates.filter(function (r) { return shownPrices.indexOf(Number(r.price)) >= 0; });
    var peak = candidates.reduce(function (best, r) {
      return !best || Number(r.revenue_index) > Number(best.revenue_index) ? r : best;
    }, null);
    if (curveRoot && curve.length) {
      curveRoot.innerHTML = curve.map(function (r) {
        var isPeak = peak && Number(r.price) === Number(peak.price);
        return '<li class="research-bar' + (isPeak ? ' is-highlighted' : '') + '">' +
          '<div class="research-bar-head"><span class="research-bar-label">HK$' + esc(r.price) + '</span>' +
          '<strong class="research-bar-value">' + pctTxt(r.share) + '</strong></div>' +
          '<div class="research-track" role="img" aria-label="At HK$' + esc(r.price) + ', ' + pctTxt(r.share) + ' said they would still pay"><span style="width:' + Math.max(0, Math.min(100, pct(r.share))) + '%"></span></div>' +
          (isPeak ? '<p class="research-bar-note">Highest revenue index among the tested prices</p>' : "") +
          '</li>';
      }).join("");
    }

    var note = document.getElementById("payNote");
    if (note) {
      var sizes = (window.CONTENT.menu && window.CONTENT.menu.sizes) || [];
      var studentPrices = sizes.map(function (s) { return "HK$" + s.price; }).join(" / ");
      var walkPrices = sizes.map(function (s) { return "HK$" + s.walkIn; }).join(" / ");
      note.textContent = "CUE's current student prices are " + studentPrices + " by size; walk-in prices are " + walkPrices +
        ". The demand curve is based on stated willingness to pay, not purchases.";
    }
  })();

  var SHOP_NAMES = {
    canteens: "Campus canteens",
    vending: "Vending machines",
    uc_boba: "UC Boba",
    tuck_shop: "Tuck shops",
    cafe_tolo: "Cafe Tolo"
  };
  renderBars("competitionChart", D["02_shops_used"] || [], {
    section: "price", limit: 5,
    label: function (r) { return SHOP_NAMES[r.shop] || r.shop; },
    value: function (r) { return r.share; }
  });

  // Re-check headline measures across the generated cleaning sensitivity table.
  (function () {
    var root = document.getElementById("robustnessGrid");
    var rows = D["11_robustness_by_cleaning_tier"] || [];
    if (!root || !rows.length) { hideSec("hold"); return; }
    root.innerHTML = rows.map(function (r) {
      return '<article class="robust-card"><h3>' + esc(r.tier) + '</h3>' +
        '<p class="robust-n">n = ' + esc(r.n) + '</p>' +
        '<dl><div><dt>Median smoothie WTP</dt><dd>HK$' + esc(r.median_wtp) + '</dd></div>' +
        '<div><dt>Stated buy intent</dt><dd>' + pctTxt(r.intent_top2) + '</dd></div>' +
        '<div><dt>Revenue-index peak</dt><dd>HK$' + esc(r.revenue_max_price) + '</dd></div></dl></article>';
    }).join("");
  })();

  // Opening-time chart is tied to the same generated table as the site hours page.
  (function () {
    var DAYPARTS = [
      { key: "early", id: "when-open-bar-early" },
      { key: "late_morning", id: "when-open-bar-late-morning" },
      { key: "lunch", id: "when-open-bar-lunch" },
      { key: "afternoon", id: "when-open-bar-afternoon" },
      { key: "evening", id: "when-open-bar-evening" }
    ];
    var rows = D["04_when_buy"] || [];
    function whenRow(key) { return tableRow(rows, "key", key); }
    DAYPARTS.forEach(function (d) {
      var bar = document.getElementById(d.id);
      var r = whenRow(d.key);
      if (!bar || !r || r.pct == null) return;
      var v = pct(r.pct);
      bar.style.width = v + "%";
      bar.classList.add(v >= 40 ? "hot" : "muted");
      var label = bar.querySelector(".when-pct");
      if (label) label.textContent = v + "%";
    });
    var lunch = whenRow("lunch"), early = whenRow("early");
    if (lunch && early && lunch.pct != null && early.pct != null) {
      set("when-open-takeaway", "Lunch is the peak at " + pctTxt(lunch.pct) + ". Before 10:00, " + pctTxt(early.pct) + " selected that time.");
    }
    if (rows.length && rows[0].n_answered != null) set("when-open-sample-note", "Reported buying times from " + rows[0].n_answered + " student answers.");
    var DAY0 = 8, DAY1 = 20, OPEN = 10, CLOSE = 18;
    function hourPct(h) { return ((h - DAY0) / (DAY1 - DAY0)) * 100; }
    var band = document.getElementById("when-open-band");
    if (band) { band.style.left = hourPct(OPEN) + "%"; band.style.width = (hourPct(CLOSE) - hourPct(OPEN)) + "%"; }
    $all(".when-tick").forEach(function (tick) {
      var hour = parseFloat(tick.getAttribute("data-h"));
      if (isFinite(hour)) tick.style.left = hourPct(hour) + "%";
    });
  })();

  // Scroll reveals are optional and respect the user's reduced-motion setting.
  (function () {
    if ((window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || !window.gsap || !window.ScrollTrigger) return;
    try { gsap.registerPlugin(ScrollTrigger); } catch (e) {}
    $all("[data-reveal]").forEach(function (el) {
      gsap.from(el, { y: 22, opacity: 0, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 86%" } });
    });
    var clock = $("#when-open-clock");
    if (clock) $all(".when-bar", clock).forEach(function (bar, i) {
      if (!bar.style.width) return;
      gsap.fromTo(bar, { width: "0%" }, { width: bar.style.width, duration: 0.75, ease: "power3.out", delay: i * 0.06, scrollTrigger: { trigger: clock, start: "top 86%" } });
    });
  })();
})();
