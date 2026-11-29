// CUE menu page. Renders the size-price strip, the three collections as poster cards, the mix-your-own panel,
// the extras list and the "Good to know" row. Every number comes from content/menu.js (M.sizes, M.addons, M.bag).
// Images: poster render (assets/img/posters/<key>.png), then the transparent cut-out (assets/img/cutouts/<key>.png),
// then the drink's own render (menu.drinks[].image). Every step falls back cleanly.
(function () {
  "use strict";

  var M = window.CONTENT.menu;
  var D = window.CONTENT.data;
  function pct(x) { return Math.round(x * 100); }

  function el(id) { return document.getElementById(id); }
  function escAttr(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  /* ---------- image chain (shared by the poster cards) ---------- */
  function drinkKey(name) { return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function posterImg(name, fallback, altText) {
    var key = drinkKey(name);
    var img = '<img src="../assets/img/posters/' + key + '.png" alt="' + altText + '" loading="lazy">';
    return img
      .replace("<img ", '<img data-fb0="../assets/img/cutouts/' + key + '.png" data-fb1="../' + fallback + '" ');
  }
  // wire the onerror chain after the markup is in the DOM
  function hookPosterFallbacks(rootEl) {
    Array.prototype.forEach.call(rootEl.querySelectorAll("img[data-fb0]"), function (im) {
      im.addEventListener("error", function () {
        var next = im.getAttribute("data-fb0"), after = im.getAttribute("data-fb1");
        if (next && !im.dataset.tried0) {
          im.dataset.tried0 = "1";
          im.removeAttribute("data-fb0");
          if (after) { im.setAttribute("data-fb1", after); } else { im.removeAttribute("data-fb1"); }
          im.src = next;
          if (!after) im.addEventListener("error", function () { im.remove(); });
        } else if (after && !im.dataset.tried1) {
          im.dataset.tried1 = "1";
          im.removeAttribute("data-fb1");
          im.src = after;
          im.addEventListener("error", function () { im.remove(); });
        } else {
          im.remove();
        }
      });
    });
  }

  // background tint per drink, from the fruit identity palette (content/menu.js fruits)
  var TINTS = {
    "Mango Sunrise": "#FFB020",  // mango warm yellow
    "Berry Dusk": "#4F5BD5",     // blueberry purple
    "Peach Cloud": "#FF9E7A",    // peach pink
    "Berry Blush": "#E8364F",    // strawberry berry
    "Banana Boost": "#E8C26A",   // banana
    "Peach Breeze": "#FF9E7A",
    "Blue Moon": "#4F5BD5",
    "Matcha Banana": "#9BB36A",  // matcha
    "Coffee Oat": "#6B4A36",     // coffee
    "Berry Oat": "#E8364F"
  };

  // one-line blurb per collection (the words from the old "Flavors" block)
  var BLURBS = {
    golden: "Visible layers of fruit purée, creamy bases and slush. The signature show.",
    classics: "Familiar combinations: an easy first order and dependable repeats.",
    morning: "Matcha, coffee and oats for a late-morning break."
  };

  var REG = M.sizes[0];  // Regular: the size the poster prices are shown in

  /* ---------- pricing strip ---------- */
  function sizeCard(s, i) {
    return '<article class="mnu-size' + (i === 0 ? " mnu-size-main" : "") + '">' +
      '<p class="mnu-size-name">' + s.name + " <span>" + s.oz + " oz</span></p>" +
      '<p class="mnu-size-price display">HK$' + s.price + "</p>" +
      '<p class="mnu-size-walk">HK$' + s.walkIn + " for non-students</p>" +
    "</article>";
  }
  var freeWord = M.freeExtras === 1 ? "First extra free" : M.freeExtras + " extras free";
  var strip =
    '<p class="mnu-eyebrow">Student price (CUHK ID), by cup size</p>' +
    '<div class="mnu-size-grid">' + M.sizes.map(sizeCard).join("") + "</div>" +
    '<div class="mnu-note-row">' +
      '<p class="mnu-note">Show your CUHK student ID for the student price. ' + freeWord + ", then HK$" + M.addons[0].price +
      " each. Takeaway bag HK$" + M.bag.price + ".</p>" +
      '<div class="mnu-actions"><button class="btn print-btn" type="button" onclick="window.print()">Print the menu</button> ' +
      '<a class="btn ghost" href="../ARTIFACTS/menu.pdf" target="_blank" rel="noopener">See the original menu (PDF)</a></div>' +
    "</div>";

  /* ---------- poster card ---------- */
  function posterCard(d) {
    var alt = "CUE " + d.name + " poster";
    return '<article class="mnu-card" data-drink="' + escAttr(d.name) + '" style="--tint:' + (TINTS[d.name] || "#EBCDB1") + '">' +
      '<div class="mnu-art">' + posterImg(d.name, d.image || "", alt) + "</div>" +
      '<div class="mnu-body">' +
        '<h3 class="mnu-name display">' + d.name + (d.signature ? ' <span class="mnu-pill">Signature</span>' : "") + "</h3>" +
        '<p class="mnu-ingr">' + d.desc + "</p>" +
        '<p class="mnu-price"><span class="mnu-badge display">HK$' + REG.price + '</span>' +
        '<span class="mnu-price-note">' + REG.name + " " + REG.oz + " oz · CUHK ID</span></p>" +
      "</div>" +
    "</article>";
  }

  /* ---------- the three collections ---------- */
  var board = M.sections.map(function (sec) {
    var cards = M.drinks.filter(function (d) { return d.section === sec.title; });
    return '<section class="mnu-coll menu-sec" id="' + sec.key + '" aria-labelledby="coll-' + sec.key + '">' +
      '<header class="mnu-coll-head">' +
        '<h2 class="mnu-coll-title display" id="coll-' + sec.key + '">' + sec.title + "</h2>" +
        '<p class="mnu-coll-blurb">' + (BLURBS[sec.key] || "") + "</p>" +
      "</header>" +
      '<div class="mnu-grid">' + cards.map(posterCard).join("") + "</div>" +
    "</section>";
  }).join("");

  /* ---------- mix your own + extras ---------- */
  var mix = '<section class="mnu-panel" id="mix" aria-labelledby="mix-title">' +
    '<svg class="mnu-sparkle" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 15,12 24,12 17,18 20,28 12,22 4,28 7,18 0,12 9,12" fill="var(--straw)"/></svg>' +
    '<h2 class="mnu-panel-title display" id="mix-title">Mix your own</h2>' +
    '<p class="mnu-panel-lede">Pick a base, add your extras, name it.</p>' +
    '<ul class="mnu-rules">' +
      "<li>Pick 1–" + M.maxFruits + " fruits <em>" + M.fruits.map(function (f) { return f.name; }).join(", ") + "</em></li>" +
      "<li>Pick 1 base <em>" + M.bases.map(function (b) { return b.name; }).join(", ") + "</em></li>" +
      "<li>Prices follow the cup sizes above</li>" +
    "</ul>" +
    '<a class="btn mnu-cta" href="../order/index.html">Build yours</a>' +
  "</section>";

  var extras = '<section class="mnu-panel" id="extras" aria-labelledby="extras-title">' +
    '<h2 class="mnu-panel-title display" id="extras-title">Add extras</h2>' +
    '<p class="mnu-panel-lede"><span class="mnu-pricepill">First extra free</span> <span class="mnu-pricepill alt">then HK$' + M.addons[0].price + ' each</span></p>' +
    '<ul class="mnu-extras">' +
      M.addons.map(function (a) {
        return '<li class="mnu-extra"><span class="mnu-extra-plus" aria-hidden="true">+</span><span class="mnu-extra-name display">' + a.name + "</span>" +
          '<span class="mnu-extra-what">' + a.what + "</span></li>";
      }).join("") +
    "</ul>" +
  "</section>";

  /* ---------- good to know: three small info cards (text unchanged from the old info blocks) ---------- */
  var mango = M.fruits.filter(function (f) { return f.key === "mango"; })[0];
  var strawb = M.fruits.filter(function (f) { return f.key === "strawberry"; })[0];
  var know =
    '<section class="mnu-know" aria-labelledby="know-title">' +
      '<h2 class="mnu-know-title display" id="know-title">Good to know</h2>' +
      '<div class="mnu-know-grid">' +
        '<article class="mnu-know-card" id="collections">' +
          "<h3>Flavors for different campus occasions</h3>" +
          "<p>CUE offers three collections. <strong>Golden Hour</strong> is the signature show — visible layers of fruit puree, creamy bases and slush. <strong>Fruit Classics</strong> are familiar combinations: an easy first order and dependable repeats. <strong>Morning Blends</strong> bring matcha, coffee and oats for a late-morning break.</p>" +
        "</article>" +
        '<article class="mnu-know-card" id="insight">' +
          "<h3>From the survey</h3>" +
          "<p>Mango (<strong>" + pct(mango.pct) + "%</strong>) and strawberry (<strong>" + pct(strawb.pct) + "%</strong>) were the two most selected fruits of the " +
          ((D.results.n && D.results.n.usable) || 55) + " usable respondents. Both anchor <strong>Mango Sunrise</strong>, the signature blend.</p>" +
        "</article>" +
        '<article class="mnu-know-card" id="packaging">' +
          "<h3>Packaging</h3>" +
          "<p>Clear cups that show the drink, in three sizes (<strong>" + pct(M.sizeEvidence.pct) + "%</strong> of respondents wanted a choice of cup sizes). Striped straws and vintage CUE labels. Kraft paper bags with fruit illustrations and a ticket-shaped tag for takeaway.</p>" +
        "</article>" +
      "</div>" +
    "</section>";

  // Inject. Pricing strip into the top band; collections, mix + extras and good-to-know into the board.
  el("mnuPrices").innerHTML = strip;
  el("menuBoard").innerHTML = board +
    '<div class="mnu-pair">' + mix + extras + "</div>" + know;
  hookPosterFallbacks(el("menuBoard"));
})();
