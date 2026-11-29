// CUE home page. Reads CONTENT.brand / CONTENT.menu / CONTENT.data and CueArt.
// Works from file:// : classic script, no fetch, no modules. No GSAP — the only
// entrances are small CSS fades, disabled under reduced motion.
// Nav and footer come from chrome.js; this file runs on the home page and the research page (finds.html), filling only ids each page has.
// Every number is filled from content/data.js — nothing hand-typed except the
// fallbacks, which carry the printed finals that consumers of data.js verify.
(function () {
  "use strict";

  var B = window.CONTENT.brand;
  var M = window.CONTENT.menu;
  var D = window.CONTENT.data;

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pct(x) { return Math.round(x * 100); }
  function set(id, text) { var el = document.getElementById(id); if (el && text != null) el.textContent = String(text); }

  /* ---------- real numbers, straight from the generated tables ---------- */
  var usableN = (D.results && D.results.n && D.results.n.usable) || 55;
  var rawN = (D.results && D.results.n && D.results.n.raw) || 72;
  var intentPct = (D.results && D.results.intent && D.results.intent.top2 != null)
    ? pct(D.results.intent.top2) : 69;
  var price = (D.results && D.results.price) || {};
  var wtp = price.median_wtp != null ? price.median_wtp : 30;
  var spend = price.median_current_spend != null ? price.median_current_spend : 10;
  var yiaRow = null;
  if (D["04_where"]) {
    D["04_where"].forEach(function (r) { if (r.key === "yia") yiaRow = r; });
  }
  var yiaPct = yiaRow ? pct(yiaRow.pct) : 47;

  /* ---------- page copy ---------- */
  var hs = $("#heroSlogan");
  if (hs) { hs.textContent = B.slogan; document.title = B.name + " — " + B.slogan; }
  var ht = $("#heroTagline");
  if (ht) ht.textContent = B.tagline;

  /* ---------- hero: Cuethie waves at 440px, a cup tucked in his hand ---------- */
  set("heroBuilt", usableN);
  var mo = $("#heroMo");
  if (mo && window.CueArt) mo.innerHTML = CueArt.mascot({ wave: true, boil: false });

  // hero cup: transparent cutout first, then the drink's own render (never a boxed photo)
  var heroCup = $("#heroCup");
  if (heroCup) {
    var sig = (M.sections && M.sections[0] && M.sections[0].title === "Golden Hour"
      ? M.drinks.filter(function (d) { return d.section === "Golden Hour"; })[0]
      : M.drinks[0]) || M.drinks[0];
    if (sig) {
      heroCup.setAttribute("alt", "CUE cup of the " + sig.name + " smoothie");
      chainImg(heroCup, [
        "../assets/img/cutouts/" + drinkKey(sig.name) + ".png",
        sig.image ? "../" + sig.image : ""
      ]);
    }
  }

  // Set src step by step, hiding the image when every step has failed.
  function chainImg(img, steps) {
    var i = 0;
    function next() {
      while (i < steps.length && !steps[i]) i++;
      if (i >= steps.length) { img.hidden = true; return; }
      img.hidden = false;
      img.src = steps[i++];
    }
    img.addEventListener("error", next);
    next();
  }
  function drinkKey(name) {
    return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  /* ---------- why CUE: the three facts ---------- */
  set("nIntent", intentPct);
  set("nWtp", wtp);
  set("nSpend", spend);
  set("nYia", yiaPct);
  var factsSrc = $("#factsSrc");
  if (factsSrc) factsSrc.textContent = "From our survey: " + usableN + " usable answers out of " + rawN +
    ". Purchase intent is hypothetical, so a small live pilot is needed to measure actual buying.";

  /* ---------- how we built it ---------- */
  set("stepRaw", rawN);
  set("stepUsable", usableN);
  var words = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  var nDrinks = (M.drinks && M.drinks.length) || 10;
  set("stepDrinks", words[nDrinks] || nDrinks);

  /* ---------- menu teaser: every cup, drifting, straight from the cutouts ---------- */
  var st = $("#stripTrack");
  if (st) {
    st.innerHTML = M.drinks.map(function (d) {
      return '<figure><img src="../assets/img/cutouts/' + drinkKey(d.name) + '.png" alt="" loading="lazy">' +
        "<figcaption>" + d.name + "</figcaption></figure>";
    }).join("");
    // cutout misses fall back to the drink's own render, then quietly drop out —
    // a strip is doubled for the loop, so a missing cup must disappear, not break
    var fb = $all("img", st);
    fb.forEach(function (im, i) {
      var d = M.drinks[i % M.drinks.length];
      if (!d) return;
      var fallback = d.image ? "../" + d.image : "";
      im.addEventListener("error", function () {
        if (fallback && !im.dataset.tried) { im.dataset.tried = "1"; im.src = fallback; }
        else im.remove();
      });
    });
  }

  /* ---------- where and when: hours follow the data table ---------- */
  // CONTENT.data["04_when_buy"] backs the hours; if that key is missing the
  // whole line is omitted rather than guessed. (Times as printed in the order app.)
  // Prices on the ticket stub come from the menu, so they cannot drift from the order app.
  if (M.sizes && M.sizes[0]) {
    set("stubPrice", M.sizes[0].price);
    set("stubWalk", M.sizes[0].walkIn);
  }
  var addon = M.addons && M.addons[0];
  if (addon) set("stubExtra", addon.price);

  /* ---------- panel: the sample size, live from the data ---------- */
  set("panelN", usableN);

  /* ---------- count-up on the facts; finals already sit in the markup ---------- */
  var ioOK = typeof IntersectionObserver === "function";
  function countTo(el) {
    var end = parseFloat(el.getAttribute("data-final"));
    if (reduce || !isFinite(end)) return;    // reduced motion: keep the final number
    var t0 = null, dur = 900;
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      p = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(end * p));
      if (p < 1) requestAnimationFrame(frame);
    }
    el.textContent = "0";
    requestAnimationFrame(frame);
  }
  if (ioOK) {
    $all(".fact .num").forEach(function (el) {
      var final = parseInt(el.textContent, 10);
      if (!isFinite(final)) return;
      el.setAttribute("data-final", final);
      var counted = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { counted.unobserve(en.target); countTo(en.target); }
        });
      }, { threshold: 0.6 });
      counted.observe(el);
    });
  }
})();
