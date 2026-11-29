// CUE order app — home / menu / drink detail / your order (review) / order status / me.
// ONE DRINK PER PERSON for now: a single drink, a one-item review, a live status screen.
// Submit contract (do not change): CueOrders.submit({ name, fruits, base, addons, size, price, drinkName, items })
//   with items = [one item]. Every price goes through CONTENT.menu.priceOf(sizeKey, nExtras, walkIn).
(function () {
  "use strict";
  var B = window.CONTENT.brand;
  var M = window.CONTENT.menu;
  var $ = function (s) { return document.querySelector(s); };
  var pct = function (x) { return Math.round(x * 100); };
  var by = function (arr, k) { return arr.filter(function (o) { return o.key === k; })[0]; };
  var fruit = function (k) { return by(M.fruits, k); };
  var base = function (k) { return by(M.bases, k); };
  var addon = function (k) { return by(M.addons, k); };
  var size = function (k) { return by(M.sizes, k); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var priceOf = function (sizeKey, nExtras, walkIn, bag) { return M.priceOf(sizeKey, nExtras, walkIn, bag); };

  // ---------- extras popularity (real survey numbers, content/data.js 04_addons) ----------
  // The app names a few extras differently from the table, so map menu key -> table key first.
  var ADDON_TABLE_KEY = { wake: "energy", nuts: "nut_butter", probiotic: "probiotics" };
  var ADDONS_ROWS = (window.CONTENT.data || {})["04_addons"] || [];
  var addonPop = function (key) {
    var want = ADDON_TABLE_KEY[key] || key, row = null;
    for (var i = 0; i < ADDONS_ROWS.length; i++) if (ADDONS_ROWS[i].key === want) row = ADDONS_ROWS[i];
    return row && row.pct != null ? row.pct : null;
  };
  var SURVEY_N = (ADDONS_ROWS[0] && ADDONS_ROWS[0].n_answered) || null;
  // Highest share first; extras with no table row keep their menu order at the end.
  var sortedAddons = function () {
    return M.addons.slice().sort(function (a, b) {
      var pa = addonPop(a.key), pb = addonPop(b.key);
      return (pb == null ? -1 : pb) - (pa == null ? -1 : pa);
    });
  };
  // A 3-segment meter (3 filled from 40% up, 2 from 20%, 1 below) + a human label.
  function popBadge(key, label) {
    var p = addonPop(key);
    if (p == null) return "";
    var n = Math.round(p * 100);
    var seg = function (on) { return '<i class="sg' + (on ? " on" : "") + '"></i>'; };
    var filled = p >= 0.4 ? 3 : p >= 0.2 ? 2 : 1;
    var meter = '<span class="pop-meter" aria-hidden="true">' + seg(filled > 0) + seg(filled > 1) + seg(filled > 2) + "</span>";
    return '<span class="pop">' + meter +
      '<span class="pop-label">Popular with ' + n + "% of CUHK students</span>" +
      '<span class="vh">' + (label || "Popularity " + n + " out of 100") + "</span></span>";
  }
  // The compact chip version (review screen): meter + the bare percentage.
  function popMini(key) {
    var p = addonPop(key);
    if (p == null) return "";
    var filled = p >= 0.4 ? 3 : p >= 0.2 ? 2 : 1;
    var seg = function (on) { return '<i class="sg' + (on ? " on" : "") + '"></i>'; };
    return '<span class="pop-mini"><span class="pop-meter" aria-hidden="true">' + seg(filled > 0) + seg(filled > 1) + seg(filled > 2) +
      "</span><span class=\"pop-pct\">" + Math.round(p * 100) + "%</span></span>";
  }
  function surveyNote() {
    return SURVEY_N ? '<p class="me-note addon-note">Based on our survey of ' + SURVEY_N + " students</p>" : "";
  }

  // Sweetness is no longer a choice: the fruit balance governs it (the designed drinks
  // each have their own spec), so the step was cut.

  // ---------- storage ----------
  // demo=1 (the deck's slide 18 embeds this app): orders stay in memory only — no history,
  // no saved current order, nothing on the relay — so rehearsals never pollute Order #1.
  var DEMO = false;
  try { DEMO = new URLSearchParams(location.search).get("demo") === "1"; } catch (e) {}
  var ORDER_KEY = "cue_app_order", NAME_KEY = "cue_app_name", RECENT_KEY = "cue_app_recent", ASKED_KEY = "cue_app_notify_asked";
  var HISTORY_KEY = "cue_app_history", HISTORY_MAX = 20;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

  // ---------- fresh session: a brand-new browser session starts the app empty ----------
  // Cleared on a NEW session: saved orders history, the live tracker, the cart config,
  // the remembered name, and the local orders shared/orders.js keeps. A reload in the
  // SAME session clears nothing (the professor's order keeps its live tracker).
  // The room link ("cue_order_join", sessionStorage) is never touched.
  var SESSION_KEY = "cue_app_session";
  var APP_STATE_KEYS = [ORDER_KEY, HISTORY_KEY, NAME_KEY, RECENT_KEY, ASKED_KEY, "cue_orders_local"];
  function clearAppState() {
    APP_STATE_KEYS.forEach(function (k) { set(k, null); });
  }
  try {
    if (!sessionStorage.getItem(SESSION_KEY)) {
      clearAppState();
      sessionStorage.setItem(SESSION_KEY, "1");
    }
  } catch (e) {}
  var loadName = function () { return get(NAME_KEY) || ""; };
  var loadOrder = function () {
    try { return JSON.parse(get(ORDER_KEY) || "null"); } catch (e) { return null; }
  };
  // Order history: newest first, newest capped at HISTORY_MAX. One entry per placed order.
  var loadHistory = function () {
    var list = null;
    try { list = JSON.parse(get(HISTORY_KEY) || "null"); } catch (e) { list = null; }
    if (!Array.isArray(list)) list = [];
    return list.filter(function (e) { return e && e.id; });
  };
  var saveHistory = function (list) { set(HISTORY_KEY, JSON.stringify(list)); };
  function findHistory(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return -1;
  }
  // Insert or update the entry for this order. Existing entries stay in place;
  // a new order is unshifted to the front and the oldest beyond the cap is dropped.
  function putHistory(o) {
    if (!o || !o.id) return;
    var list = loadHistory();
    var entry = {
      id: o.id, name: o.name, drinkName: o.drinkName,
      summary: buildSummary(o), size: o.size, price: o.price,
      at: o.at || new Date().toISOString(), status: o.status || "received"
    };
    var i = findHistory(list, o.id);
    if (i > -1) {
      entry.at = list[i].at || entry.at;
      list[i] = entry;
    } else {
      list.unshift(entry);
      if (list.length > HISTORY_MAX) list.length = HISTORY_MAX;
    }
    saveHistory(list);
  }
  function markPicked(id) {
    var list = loadHistory();
    var i = findHistory(list, id);
    if (i < 0 || list[i].status !== "ready") return;
    list[i].status = "picked";
    saveHistory(list);
    renderOrders("fade");
  }

  // ---------- named drinks (content/menu.js is the single source of truth) ----------
  var slugify = function (s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  };
  var PRESETS = M.drinks.map(function (d) {
    return {
      slug: slugify(d.name), name: d.name, desc: d.desc, section: d.section,
      fruits: d.fruits.slice(), base: d.base, addons: (d.addons || []).slice(),
      signature: !!d.signature,
      image: d.image || null                       // ONLY designed drinks have a render
    };
  });
  function preset(slug) { return PRESETS.filter(function (x) { return x.slug === slug; })[0]; }
  var SIGNATURE = PRESETS.filter(function (p) { return p.signature; })[0] || PRESETS[0];

  var STORE = { line: "CUE · YIA Building", where: "YIA Building, CUHK", hours: "Weekdays 10:00 to 18:00", how: "Pick up at YIA · Ground floor · pickup counter, seating nearby" };

  var state = {
    tab: "home", q: "",
    cfg: null,                 // the one drink being customised
    reviewName: "", walkIn: false, placing: false,
    order: DEMO ? null : loadOrder()   // the placed drink + its status ("received" | "making" | "ready")
  };

  // ---------- tiny svg icons (no emoji as UI) ----------
  var ICON = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M6 10.5V20h4.5v-5h3V20H18v-9.5"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16.5l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5Z"/><path d="M9.5 9h5M9.5 13h5"/></svg>'
  };

  // ---------- pricing + art ----------
  function fruitColors(fruits) {
    var f = (fruits || []).map(fruit).filter(Boolean).map(function (o) { return o.color; });
    return { colorA: f[0] || "#E3B23C", colorB: f[1] || f[0] || "#E08A45" };
  }
  // A picture ONLY when the drink has a designed render. Otherwise nothing — no blank box.
  function photoOf(cfg) {
    if (cfg.image) return cfg.image;
    if (cfg.preset) return null;
    return window.CONTENT.drinkPhoto(cfg.fruits, cfg.base);
  }
  function chipDot(fruits, cls) {
    return '<span class="chip-dot' + (cls ? " " + cls : "") + '" style="background:' + fruitColors(fruits).colorA + '"></span>';
  }
  function fruitBadge(f) {
    if (!f || f.pct == null) return "";
    return '<span class="svy-badge">' + pct(f.pct) + "% picked " + esc(f.name.toLowerCase()) + "</span>";
  }
  function sizeBadge() {
    if (M.sizeEvidence == null || M.sizeEvidence.pct == null) return "";
    return '<span class="svy-badge">' + pct(M.sizeEvidence.pct) + "% want a size choice</span>";
  }

  // ---------- screen plumbing ----------
  var screens = $("#screens"), current = null, backFn = null;
  function setBack(fn) {
    backFn = fn || null;
    var b = $("#topBack");
    if (b) b.hidden = !backFn;
  }
  function show(html, dir, onMount) {
    var old = current;
    var el = document.createElement("section");
    el.className = "screen " + (dir === "push" ? "in-right" : dir === "pop" ? "in-left" : "in-fade");
    el.innerHTML = html;
    screens.appendChild(el);
    current = el;
    if (onMount) onMount(el);
    void el.offsetWidth;
    el.className = "screen";
    if (old) {
      old.classList.add(dir === "push" ? "out-left" : dir === "pop" ? "out-right" : "out-fade");
      setTimeout(function () { old.remove(); }, 300);
    }
    el.scrollTop = 0;
    return el;
  }
  function syncBadge() {
    var b = $("#orderBadge");
    if (b) b.hidden = !state.order;
  }
  // The fruits/base/add-ons line, worded exactly as the review and status screens.
  function buildSummary(o) {
    var fr = (o.fruits || []).map(function (k) { return fruit(k) ? fruit(k).name.toLowerCase() : k; });
    var s = fr.length === 2 ? fr[0] + " and " + fr[1] : (fr[0] || "no fruit");
    var b = o.base ? (base(o.base) ? base(o.base).name.toLowerCase() : o.base) : "no base";
    s += " with " + b;
    var ex = (o.addons || []).map(function (k) { var a = addon(k); return a ? a.fancy : k; });
    if (ex.length) s += ", " + ex.join(", ");
    if (o.bag) s += ", takeaway bag";
    return s;
  }
  function setTab(tab) {
    // One Orders tab since the Order/Orders merge: a stale "orders" route lands there too.
    if (tab === "orders") tab = "order";
    state.tab = tab;
    setBack(null);
    document.querySelectorAll(".tab").forEach(function (t) {
      t.classList.toggle("on", t.dataset.tab === tab);
      t.setAttribute("aria-current", t.dataset.tab === tab ? "page" : "false");
    });
    if (tab === "home") renderHome("fade");
    else if (tab === "menu") renderMenu("fade");
    else if (tab === "order") renderOrders("fade");
    else renderMe("fade");
    syncBadge();
  }

  // ---------- one drink per person ----------
  function tryOpen(fn) {
    if (state.order) return onePerPerson();
    fn();
  }
  function onePerPerson() {
    openSheet(
      '<div class="notice"><h2 class="display">One drink per person for now</h2>' +
      "<p>You already have a drink on the way. Follow it on the order screen.</p></div>" +
      '<div class="foot-cta"><button type="button" class="btn ghost" data-close>Close</button>' +
      '<button type="button" class="btn" id="toStatus" style="flex:1;justify-content:center">See order status</button></div>',
      function (el) {
        el.addEventListener("click", function (e) {
          if (e.target.closest("[data-close]")) return closeSheet();
          if (e.target.closest("#toStatus")) { closeSheet(); setTab("order"); }
        });
      }
    );
  }

  // ---------- home ----------
  function greeting() {
    var h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  }
  // Home rail: the drink's survey pick share as one plain line, built from the fruit
  // shares in content/menu.js ("Mango 73% + Strawberry 60% picked"). No share, no line.
  function pickLine(p) {
    var parts = [];
    p.fruits.forEach(function (k) {
      var f = fruit(k);
      if (f && f.pct != null) parts.push(f.name + " " + pct(f.pct) + "%");
    });
    if (!parts.length) return "";
    return '<span class="pick-line">' + esc(parts.join(" + ")) + " picked</span>";
  }
  // Transparent cut-out drink art on a soft tinted circle (assets/img/cutouts/<slug>.png,
  // the drink slug in kebab case). The circle anchors the cup's foot; the cup pokes above it.
  function railCard(p) {
    var tint = fruitColors(p.fruits).colorA + "3D";
    var img = '<img src="../assets/img/cutouts/' + p.slug + '.png" alt="" loading="lazy" onerror="this.style.display=\'none\'">';
    return '<button type="button" class="rail-card" data-open="' + p.slug + '">' +
      '<span class="art" style="--tint:' + tint + '">' + img + "</span>" +
      '<span class="nm">' + esc(p.name) + "</span>" +
      pickLine(p) +
      '<span class="price-chip">HK$' + priceOf("S", 0) + "</span></button>";
  }
  function byoTile() {
    return '<button type="button" class="byo-tile" data-open="build">' +
      '<span class="ds">Pick 1–' + M.maxFruits + " fruits, one base and up to " + M.maxAddons + " extras. First extra free, then HK$5 each.</span>" +
      '<span class="price">from HK$' + priceOf("S", 0) + "</span></button>";
  }
  function renderHome(dir) {
    var sig = SIGNATURE;
    var recent = preset(get(RECENT_KEY));
    var rail = PRESETS.slice();
    if (recent) rail = [recent].concat(rail.filter(function (p) { return p.slug !== recent.slug; }));
    show(
      '<p class="hi">' + greeting() + "</p>" +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<h2 class="hero-ttl display">Skip the queue for your CUE.</h2>' +
          '<span class="hero-nm display">' + esc(sig.name) + "</span>" +
          '<span class="hero-price display">HK$' + priceOf("S", 0) + "</span>" +
          '<button type="button" class="btn" id="heroOrder">Order now</button>' +
        "</div>" +
        '<span class="hero-art" aria-hidden="true">' +
          '<img class="hero-cup" src="../assets/img/cutouts/' + sig.slug + '.png" alt="" onerror="this.style.display=\'none\'">' +
          '<i class="hero-ground"></i>' +
        "</span>" +
      "</section>" +
      '<h3 class="rail-head display">Popular</h3>' +
      '<div class="rail">' + rail.map(railCard).join("") + "</div>" +
      byoTile() +
      '<h3 class="h3 display">How pickup works</h3>' +
      '<ol class="how">' +
        '<li><b>1</b><span class="t">Order here</span><span class="d">Pick a blend and send it to the counter.</span></li>' +
        '<li><b>2</b><span class="t">We blend it</span><span class="d">Made fresh while you walk over.</span></li>' +
        '<li><b>3</b><span class="t">Collect at the CUE counter</span><span class="d">Say your name at the ground-floor counter.</span></li>' +
      "</ol>" +
      '<div class="info-strip"><span>CUHK ID price <b class="price">HK$' + priceOf("S", 0) + "</b></span>" +
      '<span class="vs">vs</span><span>walk-in <b>HK$' + priceOf("S", 0, true) + "</b></span></div>",
      dir,
      function (el) {
        el.addEventListener("click", function (e) {
          if (e.target.closest("#heroOrder")) return tryOpen(function () { openDetail(newCfg(sig), "push"); });
          var card = e.target.closest("[data-open]");
          if (!card) return;
          var open = card.dataset.open;
          tryOpen(function () {
            if (open === "build") return openDetail(newCfg(null), "push");
            var p = preset(open);
            if (p) openDetail(newCfg(p), "push");
          });
        });
      }
    );
  }

  // ---------- menu ----------
  function rowCard(p) {
    var thumb = p.image
      ? '<span class="thumb"><img src="../' + p.image + '" alt=""></span>'
      : '<span class="thumb ph" aria-hidden="true"><img src="../assets/img/cue-logo.png" alt=""></span>';
    return '<button type="button" class="row-card" data-open="' + p.slug + '">' + thumb +
      '<span class="body"><span class="line1"><span class="nm">' + esc(p.name) +
      (p.signature ? '<span class="sig-pill">Signature</span>' : "") + '</span><span class="lead"></span>' +
      '<span class="price">HK$' + priceOf("S", 0) + "</span></span>" +
      '<span class="ds">' + esc(p.desc) + "</span></span></button>";
  }
  function extraRow(a) {
    return '<button type="button" class="row-card extra-row" data-extra="' + a.key + '">' +
      '<span class="body"><span class="line1"><span class="nm">' + esc(a.name) + '</span><span class="lead"></span>' +
      '<span class="price">+HK$' + a.price + "</span></span>" +
      '<span class="ds">' + esc(a.what) + "</span>" + popBadge(a.key) + "</span></button>";
  }
  function matches(p, q) {
    var hay = (p.name + " " + p.desc + " " + p.fruits.map(function (k) { return fruit(k).name; }).join(" ")).toLowerCase();
    return hay.indexOf(q) > -1;
  }
  function menuFeed() {
    var q = state.q.trim().toLowerCase();
    if (q) {
      var hits = PRESETS.filter(function (p) { return matches(p, q); });
      var extraHits = M.addons.filter(function (a) { return (a.name + " " + a.what).toLowerCase().indexOf(q) > -1; });
      var wantByo = /(build|own|custom|your|mix)/.test(q);
      if (!hits.length && !extraHits.length && !wantByo) {
        return '<p class="empty">Nothing matches “' + esc(state.q) + "”. Try mango, or mix your own.</p>" +
          '<div class="empty-acts"><button type="button" class="btn ghost" id="menuEmptyHome">' + ICON.home + "Home</button></div>";
      }
      return (hits.length ? '<div class="rows">' + hits.map(rowCard).join("") + "</div>" : "") +
        (extraHits.length ? extrasHead() + '<div class="rows">' + extraHits.map(extraRow).join("") + "</div>" : "") +
        (wantByo ? byoTile() : "");
    }
    return M.sections.map(function (s) {
      var list = PRESETS.filter(function (p) { return p.section === s.title; });
      return '<h3 class="sec-head display">' + esc(s.title) +
        '<span class="sec-meta">' + list.length + " blends</span></h3>" +
        '<div class="rows">' + list.map(rowCard).join("") + "</div>";
    }).join("") +
      extrasHead() + extrasListHTML(extraRow) +
      '<h3 class="sec-head display">Mix your own</h3>' + byoTile();
  }
  function extrasHead() {
    return '<h3 class="sec-head display">Extras<span class="sec-meta">first extra free, then HK$5 each</span></h3>';
  }
  // The extras list, popularity-sorted: a "Most picked" header over the top 3, then the rest.
  function extrasListHTML(cardHTML, cls) {
    var list = sortedAddons();
    var hasData = addonPop((list[0] || {}).key) != null;
    var top = hasData ? list.slice(0, 3) : [];
    var rest = hasData ? list.slice(3) : [];
    var head = hasData ? '<h3 class="most-picked display">Most picked</h3>' : "";
    var rows = (hasData ? top : list).map(cardHTML).join("") + (hasData ? rest.map(cardHTML).join("") : "");
    return '<div class="rows ' + (cls || "") + '">' + head + rows + "</div>" + surveyNote();
  }
  function renderMenu(dir) {
    show(
      '<h2 class="h2 display">Menu</h2>' +
      '<div class="search">' + ICON.search +
      '<input id="q" type="search" placeholder="Search drinks" value="' + esc(state.q) + '" aria-label="Search drinks"></div>' +
      '<div id="feed">' + menuFeed() + "</div>" +
      '<p class="me-note">' + esc(M.pickupLine) + "</p>",
      dir,
      function (el) {
        var qi = el.querySelector("#q");
        qi.addEventListener("input", function () {
          state.q = qi.value;
          el.querySelector("#feed").innerHTML = menuFeed();
        });
        el.addEventListener("click", function (e) {
          if (e.target.closest("#menuEmptyHome")) return setTab("home");
          var card = e.target.closest("[data-open], [data-extra]");
          if (!card) return;
          var extraKey = card.dataset.extra, open = card.dataset.open;
          tryOpen(function () {
            if (extraKey) return openDetail(newCfg(null, { addons: [extraKey] }), "push");
            if (open === "build") return openDetail(newCfg(null), "push");
            var p = preset(open);
            if (p) openDetail(newCfg(p), "push");
          });
        });
      }
    );
  }

  // ---------- drink detail ----------
  function newCfg(p, opts) {
    opts = opts || {};
    return {
      preset: p || null,
      name: p ? p.name : "Mix your own",
      desc: p ? p.desc : "Pick 1–" + M.maxFruits + " fruits, one base and up to " + M.maxAddons + " extras. We blend it fresh.",
      image: p ? p.image : null,
      fruits: p ? p.fruits.slice() : [],
      base: p ? p.base : null,
      addons: (opts.addons || (p ? p.addons : [])).slice(),
      size: "S",
      bag: false
    };
  }
  function heroHTML(cfg) {
    var photo = photoOf(cfg);
    if (photo) {
      return '<div class="detail-hero"><div class="hero-photo"><img class="drink-img" src="../' + photo +
        '" alt="' + esc(cfg.name) + ' render"></div>' +
        '<div class="hero-txt"><h2 class="display">' + esc(cfg.name) + '</h2><p class="ds">' + esc(cfg.desc) + "</p></div></div>";
    }
    return '<div class="detail-hero text-first">' + (cfg.fruits && cfg.fruits.length ? chipDot(cfg.fruits, "big") : "") +
      '<div class="hero-txt"><h2 class="display">' + esc(cfg.name) + '</h2><p class="ds">' + esc(cfg.desc) + "</p></div></div>";
  }
  function openDetail(cfg, dir) {
    state.cfg = cfg;
    if (cfg.preset && !DEMO) set(RECENT_KEY, cfg.preset.slug);
    setBack(function () { setTab(state.tab); });
    var fruitOpts = M.fruits.map(function (f) {
      if (cfg.preset) return '<button type="button" class="opt" data-act="fruit" data-key="' + f.key + '" aria-pressed="false" disabled aria-disabled="true">' +
        '<span class="dot" style="background:' + f.color + '"></span>' + f.name +
        (f.pct != null ? '<span class="svy">' + pct(f.pct) + "%</span>" : "") + "</button>";
      return '<button type="button" class="opt" data-act="fruit" data-key="' + f.key + '" aria-pressed="false">' +
        '<span class="dot" style="background:' + f.color + '"></span>' + f.name +
        (f.pct != null ? '<span class="svy">' + pct(f.pct) + "%</span>" : "") + "</button>";
    }).join("");
    var baseOpts = M.bases.map(function (b) {
      if (cfg.preset) return '<button type="button" class="opt" data-act="base" data-key="' + b.key + '" aria-pressed="false" disabled aria-disabled="true">' + b.name +
        (b.pct != null ? '<span class="svy">' + pct(b.pct) + "%</span>" : "") + "</button>";
      return '<button type="button" class="opt" data-act="base" data-key="' + b.key + '" aria-pressed="false">' + b.name +
        (b.pct != null ? '<span class="svy">' + pct(b.pct) + "%</span>" : "") + "</button>";
    }).join("");
    var sizeOpts = M.sizes.map(function (s) {
      return '<button type="button" class="size-opt" data-act="size" data-key="' + s.key + '" aria-pressed="false">' +
        '<span class="nm">' + esc(s.name) + '</span><span class="oz">' + s.oz + ' oz</span>' +
        '<span class="price">HK$' + priceOf(s.key, 0) + "</span></button>";
    }).join("");
    var extraCard = function (a) {
      return '<button type="button" class="extra-pick" data-act="addon" data-key="' + a.key + '" aria-pressed="false">' +
        '<span class="body"><span class="fancy">' + esc(a.fancy) + "</span>" +
        '<span class="plain">' + esc(a.what) + "</span>" + popBadge(a.key) + "</span>" +
        '<span class="price">+HK$' + a.price + '</span><span class="tick"></span></button>';
    };
    var extraOpts = extrasListHTML(extraCard, "extra-picks");
    var bagOpt = '<button type="button" class="extra-pick" data-act="bag" data-key="bag" aria-pressed="false">' +
      '<span class="body"><span class="fancy">' + esc(M.bag.name) + "</span>" +
      '<span class="plain">' + esc(M.bag.what) + "</span></span>" +
      '<span class="price">+HK$' + M.bag.price + '</span><span class="tick"></span></button>';

    show(
      heroHTML(cfg) +
      '<div class="sect"><div class="hd"><h3 class="display"><span class="stepn">1</span>Fruit</h3><span class="hint" id="fruitHint"></span></div>' +
      '<div class="opts">' + fruitOpts + "</div></div>" +
      '<div class="sect"><div class="hd"><h3 class="display"><span class="stepn">2</span>Base</h3><span class="hint" id="baseHint">pick one</span></div>' +
      '<div class="opts">' + baseOpts + "</div></div>" +
      '<div class="sect"><div class="hd"><h3 class="display"><span class="stepn">3</span>Size</h3><span class="hint">CUHK ID price</span></div>' +
      '<div class="size-row">' + sizeOpts + "</div>" +
      '<div class="size-note">' + sizeBadge() + "</div></div>" +
      '<div class="sect"><div class="hd"><h3 class="display"><span class="stepn">4</span>Extras</h3><span class="hint" id="extrasHint">first extra free, then HK$5 each</span></div>' +
      extraOpts + "</div>" +
      '<div class="sect"><div class="hd"><h3 class="display">Takeaway</h3><span class="hint">optional</span></div>' + bagOpt + "</div>" +
      '<div class="sticky-cta"><button type="button" class="btn split" id="placeBtn">' +
      '<span>Confirm your order</span><span class="cta-price" id="ctaPrice">HK$' + priceOf(cfg.size, cfg.addons.length) + "</span></button></div>",
      dir,
      function (el) {
        function sync() {
          el.querySelectorAll("[data-act]").forEach(function (b) {
            var a = b.dataset.act, k = b.dataset.key, on = false;
            if (a === "fruit") on = cfg.fruits.indexOf(k) > -1;
            if (a === "base") on = cfg.base === k;
            if (a === "addon") on = cfg.addons.indexOf(k) > -1;
            if (a === "size") on = cfg.size === k;
            if (a === "bag") on = !!cfg.bag;
            b.classList.toggle("sel", on);
            b.setAttribute("aria-pressed", on);
          });
          var fh = el.querySelector("#fruitHint");
          if (fh) fh.textContent = cfg.preset ? "Fixed in this design" : cfg.fruits.length + " of " + M.maxFruits + " picked";
          var bh = el.querySelector("#baseHint");
          if (bh) bh.textContent = cfg.preset ? "Fixed in this design" : "pick one";
          var eh = el.querySelector("#extrasHint");
          if (eh) eh.textContent = cfg.addons.length >= M.maxAddons
            ? "Max picked — tap an extra to swap it"
            : "first extra free, then HK$5 each";
          // the first extra really is free: the chip that currently is the free one says so,
          // and the others keep their +HK$5 (the rule is live, so labels move as you tap)
          el.querySelectorAll('.extra-pick[data-act="addon"]').forEach(function (b) {
            var p = b.querySelector(".price");
            if (!p) return;
            var i = cfg.addons.indexOf(b.dataset.key);
            if (i === 0 || (!b.classList.contains("sel") && cfg.addons.length === 0)) {
              p.textContent = i === 0 ? "FREE" : "1st FREE";
              p.classList.add("free");
            } else {
              var ac = addon(b.dataset.key);
              p.textContent = "+HK$" + (ac ? ac.price : 5);
              p.classList.remove("free");
            }
          });
          el.querySelector("#ctaPrice").textContent = "HK$" + priceOf(cfg.size, cfg.addons.length, false, cfg.bag);
        }
        el.addEventListener("click", function (e) {
          var b = e.target.closest("[data-act]");
          if (!b) return;
          var a = b.dataset.act, k = b.dataset.key;
          if (a === "fruit") {
            var i = cfg.fruits.indexOf(k);
            if (i > -1) cfg.fruits.splice(i, 1);
            else { if (cfg.fruits.length >= M.maxFruits) cfg.fruits.shift(); cfg.fruits.push(k); }
          } else if (a === "base") cfg.base = k;
          else if (a === "addon") {
            var j = cfg.addons.indexOf(k);
            if (j > -1) cfg.addons.splice(j, 1);
            else { if (cfg.addons.length >= M.maxAddons) cfg.addons.shift(); cfg.addons.push(k); }
          } else if (a === "size") cfg.size = k;
          else if (a === "bag") cfg.bag = !cfg.bag;
          else return;
          if (navigator.vibrate) try { navigator.vibrate(8); } catch (err) {}
          if (!cfg.preset && (a === "fruit" || a === "base")) {
            cfg.name = window.CONTENT.drinkName(cfg.fruits, cfg.base);
            var h = el.querySelector(".detail-hero h2");
            if (h) h.textContent = cfg.name;
          }
          sync();
        });
        el.querySelector("#placeBtn").addEventListener("click", function () { tryOpen(function () { openReview("push"); }); });
        sync();
      }
    );
  }

  // ---------- your order (one-item review) ----------
  function openReview(dir) {
    state.reviewName = state.reviewName || loadName();
    setBack(function () { openDetail(state.cfg, "pop"); });
    renderReview(dir);
  }
  function renderReview(dir) {
    var cfg = state.cfg;
    var n = cfg.addons.length;
    var photo = photoOf(cfg);
    var summary = buildSummary(cfg);
    show(
      '<h2 class="h2 display">Your order</h2>' +
      '<div class="review-card">' +
        (photo ? '<span class="thumb"><img src="../' + photo + '" alt=""></span>' : chipDot(cfg.fruits, "big")) +
        '<span class="body"><span class="nm display">' + esc(cfg.name) + '</span><span class="ds">' + esc(summary) + "</span></span>" +
      "</div>" +
      '<div class="name-field"><label for="rvName">Name for your order</label>' +
      '<p class="req">Required — it goes on the ticket.</p>' +
      '<input id="rvName" maxlength="24" autocomplete="off" placeholder="e.g. Wing" value="' + esc(state.reviewName) + '"></div>' +
      '<div class="sect"><div class="hd"><h3 class="display">Size</h3><span class="hint">CUHK ID price</span></div>' +
      '<div class="opts">' + M.sizes.map(function (s) {
        return '<button type="button" class="opt" data-act="size" data-key="' + s.key + '" aria-pressed="false">' +
          esc(s.name) + " " + s.oz + " oz</button>";
      }).join("") + "</div></div>" +
      '<div class="sect"><div class="hd"><h3 class="display">Extras</h3><span class="hint">first extra free, then HK$5 each</span></div>' +
      '<div class="opts">' + sortedAddons().map(function (a) {
        return '<button type="button" class="opt" data-act="addon" data-key="' + a.key + '" aria-pressed="false">' +
          esc(a.name) + popMini(a.key) + "</button>";
      }).join("") + "</div>" + surveyNote() + "</div>" +
      '<div class="sect"><div class="hd"><h3 class="display">Takeaway</h3><span class="hint">optional</span></div>' +
      '<div class="opts"><button type="button" class="opt" data-act="bag" data-key="bag" aria-pressed="false">' + esc(M.bag.name) + " +HK$" + M.bag.price + "</button></div></div>" +
      '<div class="total-row"><span class="tl">Total<small id="totNote">CUHK student-ID price</small></span>' +
      '<span class="price big" id="rvTotal">HK$' + priceOf(cfg.size, n, state.walkIn, cfg.bag) + "</span></div>" +
      '<button type="button" class="switch-row" id="walkIn" role="switch" aria-checked="' + state.walkIn + '">' +
      '<span class="body"><span class="t1">CUHK student — ID price</span>' +
      '<span class="t2">Verified by default · switch for walk-in HK$' + priceOf(cfg.size, n, true, cfg.bag) + "</span></span>" +
      '<span class="switch"></span></button>' +
      '<p class="me-note">Pay at the counter when you collect — cash or Octopus.</p>' +
      '<div class="sticky-cta"><button type="button" class="btn" id="placeBtn">Confirm your order</button></div>',
      dir,
      function (el) {
        function sync() {
          el.querySelectorAll("[data-act]").forEach(function (b) {
            var on = b.dataset.act === "size" ? cfg.size === b.dataset.key : b.dataset.act === "bag" ? !!cfg.bag : cfg.addons.indexOf(b.dataset.key) > -1;
            b.classList.toggle("sel", on);
            b.setAttribute("aria-pressed", on);
          });
          var total = priceOf(cfg.size, cfg.addons.length, state.walkIn, cfg.bag);
          el.querySelector("#rvTotal").textContent = "HK$" + total;
          el.querySelector("#totNote").textContent = state.walkIn ? "Walk-in price" : "CUHK student-ID price";
          el.querySelector("#walkIn .t2").textContent = "CUHK student by default · walk-in price HK$" + priceOf(cfg.size, cfg.addons.length, true, cfg.bag);
          el.querySelector("#walkIn").setAttribute("aria-checked", String(state.walkIn));
        }
        el.addEventListener("click", function (e) {
          if (e.target.closest("#walkIn")) { state.walkIn = !state.walkIn; return sync(); }
          if (e.target.closest("#placeBtn")) {
            if (!state.reviewName.trim()) {
              toast("Add your name first — it goes on the ticket");
              var nm = el.querySelector("#rvName");
              if (nm) { nm.classList.add("shake"); nm.focus(); setTimeout(function () { nm.classList.remove("shake"); }, 700); }
              return;
            }
            return place();
          }
          var b = e.target.closest("[data-act]");
          if (!b) return;
          if (b.dataset.act === "size") cfg.size = b.dataset.key;
          else if (b.dataset.act === "bag") cfg.bag = !cfg.bag;
          else if (b.dataset.act === "addon") {
            var j = cfg.addons.indexOf(b.dataset.key);
            if (j > -1) cfg.addons.splice(j, 1);
            else { if (cfg.addons.length >= M.maxAddons) cfg.addons.shift(); cfg.addons.push(b.dataset.key); }
          } else return;
          if (navigator.vibrate) try { navigator.vibrate(8); } catch (err) {}
          sync();
        });
        var nameIn = el.querySelector("#rvName");
        nameIn.addEventListener("input", function () {
          state.reviewName = nameIn.value;
          set(NAME_KEY, nameIn.value.trim() || null);
        });
        sync();
      }
    );
  }

  // ---------- place order + status ----------
  function shortCode(id) {
    var s = String(id || "").replace(/^o/, "");
    return (s.slice(-4) || "0000").toUpperCase();
  }
  function place() {
    if (state.placing || state.order) return;
    var cfg = state.cfg, name = state.reviewName.trim();
    if (!cfg || !name) return;
    state.placing = true;
    var btn = current.querySelector("#placeBtn");
    if (btn) btn.disabled = true;

    var price = priceOf(cfg.size, cfg.addons.length, state.walkIn, cfg.bag);
    var item = {
      drinkName: cfg.name, fruits: cfg.fruits.slice(0, M.maxFruits), base: cfg.base,
      addons: cfg.addons.slice(0, M.maxAddons), size: cfg.size,
      bag: !!cfg.bag, qty: 1, price: price
    };
    var payload = {
      name: name,
      fruits: item.fruits, base: item.base, addons: item.addons, size: item.size,
      price: price, drinkName: item.drinkName, items: [item]
    };
    var minWait = new Promise(function (r) { setTimeout(r, 600); });
    // In demo mode nothing leaves this page and nothing is stored: skip CueOrders.submit
    // (it writes to localStorage and, when linked, to the relay) and answer locally.
    var send = DEMO
      ? Promise.resolve({ ok: true, where: "demo", order: { id: "o" + Date.now().toString(36), at: new Date().toISOString() } })
      : window.CueOrders.submit(payload).catch(function () { return { ok: true, where: "local", order: payload }; });
    Promise.all([send, minWait]).then(function (r) {
      state.placing = false;
      var res = r[0] || {}, o = res.order || payload;
      var id = o.id || ("o" + Date.now().toString(36));
      state.order = {
        id: id,
        code: shortCode(id),
        name: name, drinkName: item.drinkName,
        fruits: item.fruits, base: item.base, addons: item.addons,
        size: item.size,
        price: price, walkIn: !!state.walkIn,
        status: "received", at: o.at || new Date().toISOString(), where: res.where || "local"
      };
      if (!DEMO) { set(ORDER_KEY, JSON.stringify(state.order)); putHistory(state.order); }
      state.cfg = null;
      toast("Order #1 placed — see you at the YIA counter");
      setTab("order");
      startWatch();
      if (DEMO) demoMakeLater(id, 1500);
      // Not linked to the pitch screen: the counter still starts blending right away,
      // so the tracker moves to "making" a beat later instead of sitting at Received.
      if (window.CueOrders && !CueOrders.linked() && !DEMO) {
        setTimeout(function () { if (state.order && state.order.id === id && state.order.status === "received") setOrderStatus("making"); }, 45000);
      }
    });
  }

  // Demo only: flip the tracker to "making" a beat after the order lands (the live
  // status normally arrives over the relay). Nothing about this touches storage.
  function demoMakeLater(id, ms) {
    setTimeout(function () {
      if (DEMO && state.order && state.order.id === id) setOrderStatus("making");
    }, ms);
  }

  var watchHandle = null;
  function startWatch() {
    if (watchHandle) { try { watchHandle.close(); } catch (e) {} watchHandle = null; }
    if (!state.order || !window.CueOrders || !CueOrders.watch) return;
    watchHandle = CueOrders.watch(state.order.id, setOrderStatus);
  }
  function setOrderStatus(s) {
    if (!state.order || state.order.status === s) return;
    state.order.status = s;
    if (!DEMO) { set(ORDER_KEY, JSON.stringify(state.order)); putHistory(state.order); }
    if (s === "ready") readyAlert();
    if (state.tab === "order") renderOrders("fade");
    syncBadge();
  }

  // How full the status cup sits for each stage (decorative, aria-hidden).
  var CUP_FILL = { received: 0.34, making: 0.67, ready: 1, picked: 1 };
  var trackerIcons = {
    received: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12V21l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21Z"/><path d="M9 8.5h6M9 12.5h6"/></svg>',
    making: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 7.5h13L17 21H7L5.5 7.5Z"/><path d="M4.5 4.5h15"/><path d="M13.5 4.5 15.5 2"/><path d="M8.5 13h6.5"/></svg>',
    ready: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a5 5 0 0 1 5 5v3.5l1.8 3H5.2l1.8-3V9a5 5 0 0 1 5-5Z"/><path d="M10.4 19.5a1.8 1.8 0 0 0 3.2 0"/></svg>'
  };
  // The status steps as a bold vertical timeline: filled dots behind, active dot pulsing.
  function trackerHTML(status) {
    var steps = [
      { t: "Received", d: "We have your order", icon: trackerIcons.received },
      { t: "Making", d: "Your smoothie is being blended", icon: trackerIcons.making },
      { t: "Ready for pickup", d: "Collect at the CUE counter", icon: trackerIcons.ready }
    ];
    var idx = status === "picked" ? 3 : status === "ready" ? 2 : status === "making" ? 1 : 0;
    return '<ol class="timeline">' + steps.map(function (s, i) {
      var cls = i < idx ? "done" : i === idx ? "on" : "";
      return '<li class="tstep ' + cls + '"' + (i === idx ? ' aria-current="step"' : "") + ">" +
        '<span class="t-ico" aria-hidden="true">' + s.icon + "</span>" +
        '<span class="t-body"><span class="t-lbl">' + s.t + '</span><span class="t-sub">' + s.d + "</span></span></li>";
    }).join("") + "</ol>";
  }
  function askNotifyHTML() {
    if (DEMO) return "";      // the demo playback should not ask about real notifications
    if (!state.order || state.order.status === "ready") return "";
    if (!window.Notification || Notification.permission !== "default" || get(ASKED_KEY)) return "";
    return '<div class="notice-strip" id="notifyStrip"><span>Want a note when it is ready?</span>' +
      '<span class="acts"><button type="button" class="lnk" id="notifyYes">Enable</button>' +
      '<button type="button" class="lnk" id="notifyNo">Not now</button></span></div>';
  }
  // Mini CUE cup (shared/art.js) for the ticket stub. The liquid level follows the order
  // status through the --sip variable on the wrapper (empty page 0, ready 1).
  function cupArtHTML(o) {
    if (!window.CueArt || !CueArt.cup) return "";
    try {
      var c = fruitColors(o.fruits);
      return CueArt.cup({ colorA: c.colorA, colorB: c.colorB });
    } catch (e) { return ""; }
  }
  function renderOrder(dir, entry, tail) {
    // A history entry can be shown read-only; the current order stays the live one.
    // tail: HTML placed under the ticket (the merged Orders tab adds its "Past orders" here).
    var o = entry && state.order && entry.id === state.order.id ? state.order : (entry || state.order);
    var live = !!(o && state.order && o.id === state.order.id);
    if (!o) return false;                 // the Orders tab draws the friendly empty state itself
    var addons = o.addons || [];
    var sz = size(o.size) || { name: o.size || "", oz: "" };
    var code = o.code || shortCode(o.id);
    var when = fmtWhen(o.at);
    var extras = addons.map(function (k) { var a = addon(k); return a ? a.fancy : k; });
    var linked = window.CueOrders && CueOrders.linked();
    var chip = o.status === "picked" ? "Picked up" : o.status === "ready" ? "Ready for pickup" : "Order in progress";
    // Paper ticket: cream stub with the big pickup number + status chip, a tear line, then the receipt.
    var ticket =
      '<div class="ticket" data-status="' + esc(o.status) + '">' +
        '<div class="tk-stub">' +
          '<div class="tk-main">' +
            '<div class="tk-top"><span class="tk-store">' + esc(STORE.line) + "</span>" + chipHTML(o.status) + "</div>" +
            '<span class="tk-label">Pickup</span>' +
            '<span class="tk-num">1</span>' +
            '<span class="tk-code">Code ' + esc(code) + '</span>' +
            '<span class="tk-who">Order #1 for ' + esc(o.name) + (when ? " · " + esc(when) : "") + "</span>" +
          "</div>" +
          (cupArtHTML(o) ? '<span class="tk-cup" style="--sip:' + (CUP_FILL[o.status] == null ? 1 : CUP_FILL[o.status]) + '" role="img" aria-label="Blender progress: ' + esc(chip.toLowerCase()) + '">' + cupArtHTML(o) + "</span>" : "") +
        "</div>" +
        '<div class="tk-tear" aria-hidden="true"></div>' +
        '<div class="tk-lines">' +
          '<div class="ln"><span>' + esc(o.drinkName) + "</span><span>HK$" + o.price + "</span></div>" +
          '<div class="ln"><span>' + esc(sz.name) + (sz.oz ? " " + sz.oz + " oz" : "") + "</span><span>" +
            (o.walkIn ? "walk-in" : "CUHK ID price") + "</span></div>" +
          '<div class="ln"><span>' + (extras.length ? esc(extras.join(", ")) : "No extras") + "</span><span>" +
            (addons.length ? addons.length + " of " + M.maxAddons : "") + "</span></div>" +
        "</div>" +
      "</div>";
    var eta = o.status === "received" || o.status === "making"
      ? '<p class="eta"><i aria-hidden="true">' + ICON.clock + "</i><span>Ready in <b>about 4 min</b></span>" +
        '<span class="eta-demo">demo estimate</span></p>'
      : "";
    var pickupCard = '<div class="pickup-card">' + ICON.pin +
      '<span class="pbody"><span class="t1">Pick up at the YIA counter, ground floor</span>' +
      '<span class="t2">Say your name and code · ' + esc(STORE.hours) + "</span></span></div>";
    show(
      '<h2 class="h2 display">' + (tail ? "Orders" : "Order") + "</h2>" +
      ticket +
      eta +
      trackerHTML(o.status) +
      pickupCard +
      (live ? (linked || DEMO ? "" : '<p class="me-note">Live updates are off. Open this page from the QR on the slide to follow along.</p>') + askNotifyHTML() : "") +
      (tail || ""),
      dir,
      function (el) {
        var rerender = function () { tail ? renderOrders("fade") : renderOrder("fade"); };
        el.addEventListener("click", function (e) {
          if (e.target.closest("#notifyYes")) {
            set(ASKED_KEY, "1");
            if (window.Notification && Notification.requestPermission) {
              Notification.requestPermission().then(rerender);
            }
            return;
          }
          if (e.target.closest("#notifyNo")) { set(ASKED_KEY, "1"); rerender(); }
        });
        if (tail) bindPast(el);
      }
    );
  }

  // ---------- Orders tab (current ticket on top, past orders below) ----------
  // The old "Order" and "Orders" tabs merged here. The ticket markup is untouched;
  // the past-orders half reuses the same history data and render functions.
  function pastTailHTML(excludeId) {
    var list = loadHistory().filter(function (e) { return !excludeId || e.id !== excludeId; });
    return '<h3 class="sec-head display">Past orders</h3>' + (list.length
      ? '<div class="hist-list">' + list.map(histCard).join("") + "</div>" +
        '<p class="me-note">History is kept on this device. The newest 20 orders stay here.</p>'
      : '<p class="empty">No past orders yet. Your first order will show up here.</p>');
  }
  function openPast(card) {
    var list = loadHistory();
    var i = findHistory(list, card.dataset.hist);
    if (i < 0) return;
    setBack(function () { renderOrders("pop"); });
    renderOrder("push", list[i]);
  }
  function bindPast(el) {
    el.addEventListener("click", function (e) {
      var pick = e.target.closest("[data-pick]");
      if (pick) { markPicked(pick.dataset.pick); return; }
      var card = e.target.closest("[data-hist]");
      if (card) openPast(card);
    });
    el.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var card = e.target.closest("[data-hist]");
      if (card) { e.preventDefault(); openPast(card); }
    });
  }
  function renderOrders(dir) {
    var o = state.order;
    if (o) { renderOrder(dir, null, pastTailHTML(o.id)); return; }
    var list = loadHistory();
    var emptyState =
      '<div class="orders-empty">' +
        '<svg class="oe-cup" viewBox="0 0 48 48" aria-hidden="true">' +
          '<path d="M13 17h22l-2.6 21.2a3 3 0 0 1-3 2.8H18.6a3 3 0 0 1-3-2.8Z"/>' +
          '<path d="M12 17h24"/>' +
          '<path d="M25 17 30 4" stroke="#B83A32"/>' +
          '<path d="M18 24h12M18 29h9"/>' +
        "</svg>" +
        '<p class="oe-title display">No orders yet</p>' +
        '<p class="oe-sub">Pick a drink and place Order #1. It shows here with live status.</p>' +
        '<div class="oe-acts">' +
          '<button type="button" class="btn" id="toMenu">Open the menu</button>' +
          '<button type="button" class="btn ghost" id="oeHome">' + ICON.home + "Home</button>" +
        "</div>" +
      "</div>";
    var past =
      '<h3 class="sec-head display">Past orders</h3>' + (list.length
        ? '<div class="hist-list">' + list.map(histCard).join("") + "</div>" +
          '<p class="me-note">History is kept on this device. The newest 20 orders stay here.</p>'
        : '<p class="empty">No past orders yet. Your first order will show up here.</p>');
    show('<h2 class="h2 display">Orders</h2>' + emptyState + past, dir, function (el) {
      el.addEventListener("click", function (e) {
        if (e.target.closest("#toMenu")) return setTab("menu");
        if (e.target.closest("#oeHome")) return setTab("home");
        var pick = e.target.closest("[data-pick]");
        if (pick) { markPicked(pick.dataset.pick); return; }
        var card = e.target.closest("[data-hist]");
        if (card) openPast(card);
      });
      el.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        var card = e.target.closest("[data-hist]");
        if (card) { e.preventDefault(); openPast(card); }
      });
    });
  }

  // ---------- order history ----------
  function histThumb(entry) {
    var C = window.CONTENT, src = null;
    if (C && typeof C.drinkProduct === "function") {
      try { src = C.drinkProduct(entry); } catch (e) { src = null; }
    }
    if (!src && C && typeof C.drinkImage === "function") {
      try { src = C.drinkImage({ drinkName: entry.drinkName }); } catch (e) { src = null; }
    }
    if (!src || typeof src !== "string") src = "assets/img/cue-logo.png";
    if (src === "assets/img/cue-logo.png") {
      return '<span class="thumb ph" aria-hidden="true"><img src="../' + src + '" alt=""></span>';
    }
    return '<span class="thumb"><img src="../' + src + '" alt=""></span>';
  }
  function chipHTML(status) {
    var map = { received: "Received", making: "Making", ready: "Ready for pickup", picked: "Picked up" };
    return '<span class="chip ' + esc(status) + '">' + (map[status] || String(status)) + "</span>";
  }
  function fmtWhen(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var hm = pad(d.getHours()) + ":" + pad(d.getMinutes());
    var midnight = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
    var diff = Math.round((midnight(new Date()) - midnight(d)) / 86400000);
    if (diff === 0) return "Today " + hm;
    if (diff === 1) return "Yesterday " + hm;
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return d.getDate() + " " + months[d.getMonth()] + " " + hm;
  }
  function histCard(entry) {
    var when = fmtWhen(entry.at);
    return '<div class="hist-card" role="button" tabindex="0" data-hist="' + esc(entry.id) + '" aria-label="Order from ' +
      (when || "earlier") + '">' +
      histThumb(entry) +
      '<span class="body"><span class="line1"><span class="nm">' + esc(entry.drinkName) + "</span>" +
      '<span class="price">HK$' + esc(entry.price) + '</span></span>' +
      '<span class="meta">' + esc(entry.name || "") + (when ? (entry.name ? " · " : "") + esc(when) : "") + "</span>" +
      '<span class="ds">' + esc(entry.summary || "") + "</span>" +
      (entry.status === "ready"
        ? '<button type="button" class="btn ghost pick" data-pick="' + esc(entry.id) + '">Mark as picked up</button>'
        : "") +
      "</span>" + chipHTML(entry.status) + "</div>";
  }

  function chime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = new AC();
      [880, 1318.5].forEach(function (f, i) {
        var t = ac.currentTime + i * 0.14;
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.connect(g); g.connect(ac.destination);
        o.start(t); o.stop(t + 0.6);
      });
      setTimeout(function () { try { ac.close(); } catch (e) {} }, 1400);
    } catch (e) {}
  }
  function readyAlert() {
    var o = state.order;
    if (!o) return;
    var host = $("#readyHost");
    host.innerHTML =
      '<div class="ready-card" role="alertdialog" aria-modal="true" aria-label="Your smoothie is ready">' +
      '<h2 class="display">Your smoothie is ready</h2>' +
      '<p class="rs">Collect at the CUE counter</p>' +
      '<div class="rcode"><span class="lbl">Code</span><span class="num">' + esc(o.code) + "</span>" +
      '<span class="who">Order #1 for ' + esc(o.name) + "</span></div>" +
      '<button type="button" class="btn" id="readyOk">Got it</button></div>';
    host.hidden = false;
    void host.offsetWidth;
    host.classList.add("open");
    host.querySelector("#readyOk").addEventListener("click", function () {
      host.classList.remove("open");
      host.hidden = true;
      host.innerHTML = "";
    });
    if (navigator.vibrate) try { navigator.vibrate([120, 60, 180]); } catch (e) {}
    chime();
    if (window.Notification && Notification.permission === "granted") {
      try { new Notification("Your CUE is ready", { body: "Collect at the CUE counter — code " + o.code }); } catch (e) {}
    }
  }

  // ---------- me ----------
  var LOGO_IMG = '<img src="../assets/img/cue-logo.png" alt="" onerror="this.style.display=\'none\'">';
  function avatarHTML(name) {
    var v = (name || "").trim();
    return v ? '<span class="letter">' + esc(v.charAt(0).toUpperCase()) + "</span>" : LOGO_IMG;
  }
  function renderMe(dir) {
    var on = window.CueOrders && CueOrders.linked();
    var room = window.CueOrders ? CueOrders.joinRoom() : "";
    var saved = loadName();
    show(
      '<h2 class="h2 display">Me</h2>' +
      '<div class="me-profile">' +
        '<span class="avatar" id="meAvatar" aria-hidden="true">' + avatarHTML(saved) + "</span>" +
        '<span class="me-prof-body">' +
          '<label class="prof-lbl" for="meName">Name on your tickets</label>' +
          '<span class="name-edit">' +
            '<input id="meName" maxlength="24" autocomplete="off" placeholder="e.g. Wing" value="' + esc(saved) + '">' +
            '<span class="name-saved" id="nameSaved" role="status">Saved</span>' +
          "</span>" +
          '<span class="req">Saved automatically on this device</span>' +
        "</span>" +
      "</div>" +
      '<p class="me-link-status"><span class="dot' + (on ? " dot-linked" : "") + '" aria-hidden="true"></span>' +
        (on ? "Linked to the pitch screen" : "Orders stay on this phone") + "</p>" +
      '<h3 class="me-grouph">Your orders</h3>' +
      '<button type="button" class="me-row" id="histRow">' + ICON.receipt +
        '<span class="body">Order history<span class="sub">Past orders on this device</span></span>' +
        '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button>' +
      '<div class="soon-block">' +
        '<h3 class="me-grouph">Coming soon</h3>' +
        '<div class="soon">' +
          '<span class="pill">Payments</span><span class="pill">Notifications</span><span class="pill">Loyalty and rewards</span>' +
          '<span class="soon-note">Pay at the counter for now — cash or Octopus.</span>' +
        "</div>" +
      "</div>" +
      '<h3 class="me-grouph">Explore</h3>' +
      '<div class="me-explore">' +
        '<a class="me-card" href="../site/index.html">' + ICON.home + '<span class="body"><span class="t1">Smoothie website</span><span class="t2">Menu, story, find us</span></span></a>' +
        '<a class="me-card" href="../deck/index.html"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg><span class="body"><span class="t1">Pitch deck</span><span class="t2">The slideshow</span></span></a>' +
      '</div>' +
      '<a class="me-hub-link" href="../index.html">Back to project hub</a>' +
      '<div class="fresh-block">' +
        '<button type="button" class="fresh-btn" id="freshStart">Reset demo data</button>' +
        '<p class="fresh-note">Demo: orders you place appear on the pitch screen.</p>' +
      "</div>" +
      '<details class="dev"><summary>Developer options</summary><div class="dev-body">' +
        '<div class="me-row"><span class="body">Stage connection<span class="sub">' +
          (on ? "Linked: orders go to the big screen" : "Not linked to a stage screen") + "</span></span>" +
          '<span class="dot' + (on ? " on" : "") + '"></span></div>' +
        '<div class="me-row"><span class="body">Room code<span class="sub">' + esc(room || "none") + "</span></span></div>" +
        '<div class="dev-acts">' +
          '<button type="button" class="btn ghost" id="markReady"' + (state.order ? "" : " disabled") + ">Mark as ready (demo)</button>" +
          '<button type="button" class="btn ghost" id="resetOrder"' + (state.order ? "" : " disabled") + ">Reset order</button>" +
        "</div>" +
      "</div></details>",
      dir,
      function (el) {
        var nameIn = el.querySelector("#meName");
        var savedPill = el.querySelector("#nameSaved");
        var savedTimer = null;
        function syncAvatar() {
          var a = el.querySelector("#meAvatar");
          if (a) a.innerHTML = avatarHTML(nameIn.value);
        }
        nameIn.addEventListener("input", function () {
          state.reviewName = nameIn.value;
          set(NAME_KEY, nameIn.value.trim() || null);
          syncAvatar();
        });
        // Confirmation without a button: the pill fades in a beat after typing stops.
        function flashSaved() {
          if (!savedPill) return;
          savedPill.classList.add("show");
          clearTimeout(savedTimer);
          savedTimer = setTimeout(function () { savedPill.classList.remove("show"); }, 1400);
        }
        nameIn.addEventListener("change", flashSaved);
        nameIn.addEventListener("blur", flashSaved);
        nameIn.addEventListener("keydown", function (e) {
          if (e.key === "Enter") { e.preventDefault(); nameIn.blur(); }
        });
        el.addEventListener("click", function (e) {
          if (e.target.closest("#histRow")) return setTab("order");
          if (e.target.closest("#freshStart")) {
            confirmFresh(function () { freshStart(); toast("Fresh start"); });
            return;
          }
          if (e.target.closest("#markReady")) return setOrderStatus("ready");
          if (e.target.closest("#resetOrder")) {
            if (watchHandle) { try { watchHandle.close(); } catch (err) {} watchHandle = null; }
            state.order = null;
            set(ORDER_KEY, null);
            var host = $("#readyHost");
            host.classList.remove("open"); host.hidden = true; host.innerHTML = "";
            syncBadge();
            renderMe("fade");
          }
        });
      }
    );
  }

  // ---------- sheets ----------
  var sheetHost = $("#sheetHost"), sheet = $("#sheet");
  function openSheet(html, onMount) {
    sheet.innerHTML = '<div class="handle" aria-hidden="true"></div>' + html;
    sheetHost.hidden = false;
    void sheetHost.offsetWidth;
    sheetHost.classList.add("open");
    if (onMount) onMount(sheet);
  }
  function closeSheet() {
    sheetHost.classList.remove("open");
    setTimeout(function () { if (!sheetHost.classList.contains("open")) { sheetHost.hidden = true; sheet.innerHTML = ""; } }, 300);
  }
  $("#sheetBackdrop").addEventListener("click", closeSheet);

  // ---------- fresh start (Me tab) ----------
  // Wipes the same saved state a new session clears (orders history, tracker, saved
  // name, local relay orders) and puts the app back on the empty home screen.
  function freshStart() {
    clearAppState();
    if (watchHandle) { try { watchHandle.close(); } catch (err) {} watchHandle = null; }
    state.order = null; state.cfg = null; state.placing = false; state.walkIn = false;
    state.reviewName = ""; state.q = "";
    var host = $("#readyHost");
    host.classList.remove("open"); host.hidden = true; host.innerHTML = "";
    closeSheet();
    syncBadge();
    setTab("home");
  }
  // The confirm step is a bottom sheet inside the page, not a browser confirm().
  function confirmFresh(onYes) {
    openSheet(
      '<div class="notice"><h2 class="display">Start fresh?</h2>' +
      "<p>This clears the saved name, the order history and the maker tracker on this phone. The link to the pitch screen stays.</p></div>" +
      '<div class="foot-cta"><button type="button" class="btn ghost" data-close>Cancel</button>' +
      '<button type="button" class="btn" id="freshGo" style="flex:1;justify-content:center">Clear demo data</button></div>',
      function (el) {
        el.addEventListener("click", function (e) {
          if (e.target.closest("[data-close]")) return closeSheet();
          if (e.target.closest("#freshGo")) onYes();
        });
      }
    );
  }

  // ---------- toast ----------
  var toastTimer = null;
  function toast(msg) {
    var host = $("#toastHost");
    if (!host) return;
    host.textContent = msg;
    host.hidden = false;
    void host.offsetWidth;
    host.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      host.classList.remove("show");
      setTimeout(function () { if (!host.classList.contains("show")) host.hidden = true; }, 250);
    }, 1800);
  }

  function openStore() {
    openSheet(
      '<div class="scroll store-sheet"><h2 class="display store-brand">' +
      '<img class="store-logo" src="../assets/img/cue-logo.png" alt="" onerror="this.style.display=\'none\'">' + esc(B.name) + "</h2>" +
      '<div class="rows"><div class="ln"><b>Where</b><span>' + STORE.where + "</span></div>" +
      '<div class="ln"><b>Open</b><span>' + STORE.hours + "</span></div>" +
      '<div class="ln"><b>Pickup</b><span>' + STORE.how + "</span></div></div></div>" +
      '<div class="foot-cta"><button type="button" class="btn" data-close style="flex:1;justify-content:center">Close</button></div>',
      function (el) { el.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeSheet(); }); }
    );
  }

  // ---------- boot ----------
  $("#topBack").addEventListener("click", function () { if (backFn) backFn(); });
  // ---------- chat (Help): Cuethie, the offline demo helper ----------
  // mount({ app: true }) puts the chat INSIDE the phone frame (.phone) and hides the
  // floating button; the header's Help link (#topHelp) is the only entry point.
  if (window.CueChat) {
    window.CueChat.mount({ app: true });
    var topHelp = $("#topHelp");
    if (topHelp) topHelp.addEventListener("click", function () { window.CueChat.open(); });
  }
  $("#tabs").addEventListener("click", function (e) {
    var t = e.target.closest(".tab");
    if (t) setTab(t.dataset.tab);
  });
  state.reviewName = DEMO ? "Alex" : loadName();           // demo: a name is ready, no typing needed
  if (state.order && findHistory(loadHistory(), state.order.id) < 0) putHistory(state.order); // backfill old saves
  syncBadge();
  setTab("home");
  if (state.order) startWatch();   // a reload keeps the order and follows it again

  // ---------- demo hooks (deck slide 18 drives these) ----------
  // The slide resets the app between runs and forces the tracker forward in print/PDF mode.
  window.CueAppDemo = {
    active: function () { return DEMO; },
    reset: function () {
      if (!DEMO) return false;
      if (watchHandle) { try { watchHandle.close(); } catch (e) {} watchHandle = null; }
      state.order = null; state.cfg = null; state.placing = false; state.walkIn = false;
      state.reviewName = "Alex"; state.q = "";
      var host = $("#readyHost");
      host.classList.remove("open"); host.hidden = true; host.innerHTML = "";
      closeSheet();
      syncBadge();
      setTab("home");
      return true;
    },
    status: function (s) { if (DEMO && (s === "making" || s === "ready")) setOrderStatus(s); }
  };
})();
