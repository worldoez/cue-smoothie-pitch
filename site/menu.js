// CUE menu page. Renders the collections, the size-price table, the extras panel,
// the mix-your-own panel and the background info blocks from content/menu.js.
// Images: transparent cut-outs first (assets/img/cutouts/<key>.png), then the
// drink's own render, then the studio shot. Shadows are CSS ellipses, never baked.
(function () {
  "use strict";

  var M = window.CONTENT.menu;
  var D = window.CONTENT.data;
  function pct(x) { return Math.round(x * 100); }

  function el(id) { return document.getElementById(id); }

  /* ---------- product posters (site/menu.html #posters) ---------- */
  // Image chain: a poster render in assets/img/posters/<key>.png if the team drops one in,
  // else the transparent cutout assets/img/cutouts/<key>.png (generated for 8 drinks),
  // else the drink's own render (menu.drinks[].image). Every step falls back cleanly.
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

  function posterCard(d, hero) {
    var alt = "CUE " + d.name + " poster — " + d.desc;
    var sizes = M.sizes.map(function (s) { return s.name + " HK$" + s.price; }).join(", ");
    return '<article class="poster-card" data-drink="' + escAttr(d.name) + '" style="--tint:' + (TINTS[d.name] || "#EBCDB1") + '">' +
      '<div class="poster-art">' + posterImg(d.name, d.image || "", alt) + "</div>" +
      '<div class="poster-body">' +
      '<p class="poster-sec">' + d.section + (d.signature ? " — signature" : "") + "</p>" +
      '<h3 class="poster-name display">' + d.name + "</h3>" +
      '<p class="poster-layers">' + d.desc + "</p>" +
      '<p class="poster-price">' + sizes + " <small>with a CUHK student ID</small></p>" +
      '<a class="poster-cta" href="../order/index.html">Pre-order in the app</a>' +
      "</div></article>";
  }
  function escAttr(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  var carouselEl = el("posCarousel"), dotsEl = el("posDots"), gridEl = el("posGrid");
  if (carouselEl && dotsEl && gridEl) {
    var hero = M.drinks.filter(function (d) { return d.section === "Golden Hour"; });
    var rest = M.drinks.filter(function (d) { return d.section !== "Golden Hour"; });
    carouselEl.innerHTML = hero.map(function (d) { return posterCard(d, true); }).join("");
    gridEl.innerHTML = rest.map(function (d) { return posterCard(d, false); }).join("");
    hookPosterFallbacks(carouselEl);
    hookPosterFallbacks(gridEl);
    // carousel dots: scroll follow + tap to jump
    var cards = Array.prototype.slice.call(carouselEl.children);
    var state0 = 0;
    function setDot(i) {
      state0 = i;
      Array.prototype.forEach.call(dotsEl.children, function (dd, j) { dd.classList.toggle("on", j === i); });
    }
    dotsEl.innerHTML = hero.map(function (d, i) {
      return '<button type="button" class="pos-dot' + (i === 0 ? " on" : "") + '" aria-label="Show ' + d.name + '" data-i="' + i + '"></button>';
    }).join("");
    dotsEl.addEventListener("click", function (e) {
      var b = e.target.closest(".pos-dot");
      if (!b) return;
      var i = +b.getAttribute("data-i");
      cards[i].scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      setDot(i);
    });
    var raf = null;
    carouselEl.addEventListener("scroll", function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        if (!cards.length) return;
        var x = carouselEl.scrollLeft + carouselEl.clientWidth / 2;
        var best = 0, bestDist = Infinity;
        cards.forEach(function (c, i) {
          var dist = Math.abs(c.offsetLeft + c.offsetWidth / 2 - x);
          if (dist < bestDist) { bestDist = dist; best = i; }
        });
        setDot(best);
      });
    }, { passive: true });
  }

  /* ---------- drink rows ---------- */
  // Transparent cut-outs first (assets/img/cutouts/<key>.png), then the drink's own
  // render, then the studio shot where it exists. Shadows are CSS ellipses; the
  // cut-out art carries no baked shadow.
  var PHOTOS = {
    "Mango Sunrise": "assets/img/products/mango-sunrise.jpg",
    "Peach Cloud": "assets/img/products/peach-cloud.jpg",
    "Berry Blush": "assets/img/products/berry-blush.jpg",
    "Peach Breeze": "assets/img/products/peach-breeze.jpg",
    "Blue Moon": "assets/img/products/blue-moon.jpg",
    "Coffee Oat": "assets/img/products/coffee-oat.jpg",
    "Berry Oat": "assets/img/products/berry-oat.jpg"
  };
  function rowImg(d) {
    var key = drinkKey(d.name);
    var steps = ["../assets/img/cutouts/" + key + ".png"];
    if (d.image) steps.push("../" + d.image);
    if (PHOTOS[d.name]) steps.push("../" + PHOTOS[d.name]);
    if (!steps.length || steps[0].indexOf("cutouts/") < 0) return "";
    return '<span class="row-cup"><img class="row-img" src="' + steps[0] +
      '" alt="CUE cup of the ' + escAttr(d.name) + ' smoothie" loading="lazy" data-steps="' +
      escAttr(steps.join("|")) + '"></span>';
  }
  // wire the onerror chain after the markup is in the DOM
  function hookRowFallbacks(rootEl) {
    Array.prototype.forEach.call(rootEl.querySelectorAll("img[data-steps]"), function (im) {
      var steps = (im.getAttribute("data-steps") || "").split("|").filter(Boolean);
      if (steps.length < 2) { im.removeAttribute("data-steps"); return; }
      var i = 0;
      im.addEventListener("error", function () {
        i += 1;
        if (i >= steps.length) {
          if (im.parentNode && im.parentNode.classList.contains("row-cup")) im.parentNode.remove();
          else im.remove();
          return;
        }
        im.src = steps[i];
        if (steps[i].indexOf("/products/") > -1) im.classList.add("row-fall-photo");
      });
      im.removeAttribute("data-steps");
    });
  }
  function drinkRow(d) {
    var img = rowImg(d);
    return '<li class="menu-row' + (img ? "" : " row-noimg") + '">' + img +
      '<div class="row-body">' +
      '<div class="row-main">' +
      '<span class="row-name">' + d.name + (d.signature ? ' <span class="sig-pill">Signature</span>' : "") + "</span>" +
      "</div>" +
      '<p class="row-desc">' + d.desc + "</p>" +
      "</div></li>";
  }

  /* ---------- the three collections ---------- */
  var board = M.sections.map(function (sec) {
    var rows = M.drinks.filter(function (d) { return d.section === sec.title; });
    return '<section class="menu-sec" id="' + sec.key + '">' +
      '<div class="menu-sec-head"><h2 class="menu-sec-title">' + sec.title + "</h2></div>" +
      '<ul class="menu-list">' + rows.map(drinkRow).join("") + "</ul>" +
      "</section>";
  }).join("");

  /* ---------- size table: two price rows, three cup columns, straight from menu.sizes ---------- */
  var table = '<section class="menu-sec" id="sizes">' +
    '<div class="menu-sec-head"><h2 class="menu-sec-title">Cup sizes and prices</h2></div>' +
    '<p class="panel-lede">Pick your cup — the price follows the size, not the drink.</p>' +
    '<div class="table-scroll"><table class="size-table">' +
    "<thead><tr><th scope=\"col\">Cup</th>" +
    M.sizes.map(function (s) { return '<th scope="col">' + s.name + " " + s.oz + " oz</th>"; }).join("") +
    "</tr></thead><tbody>" +
    '<tr><th scope="row">CUHK students with student ID</th>' +
    M.sizes.map(function (s) { return '<td class="row-price">HK$' + s.price + "</td>"; }).join("") + "</tr>" +
    '<tr><th scope="row">Everyone else</th>' +
    M.sizes.map(function (s) { return '<td class="row-price">HK$' + s.walkIn + "</td>"; }).join("") + "</tr>" +
    "</tbody></table></div></section>";

  /* ---------- extras panel: first one free, then HK$5 ---------- */
  var extras = '<section class="menu-sec" id="extras">' +
    '<div class="menu-sec-head"><h2 class="menu-sec-title">Extras — first one free, then HK$5 each</h2></div>' +
    '<p class="panel-lede">One extra comes with every drink. Add a second for HK$5.</p>' +
    '<ul class="extra-list">' +
    M.addons.map(function (a) {
      return '<li class="extra"><span class="row-name">' + a.name + "</span>" +
        '<span class="row-dots" aria-hidden="true"></span>' +
        '<span class="extra-what">' + a.what + "</span></li>";
    }).join("") +
    "</ul></section>";

  /* ---------- mix your own: 1–2 fruits, 1 base ---------- */
  var mix = '<section class="mix-panel" id="mix">' +
    '<h2 class="menu-sec-title">Mix your own</h2>' +
    '<ul class="mix-rules">' +
    "<li>Pick 1–" + M.maxFruits + " fruits <em>" +
    M.fruits.map(function (f) { return f.name; }).join(", ") + "</em></li>" +
    "<li>Pick 1 base <em>" +
    M.bases.map(function (b) { return b.name; }).join(", ") + "</em></li>" +
    "<li>Prices follow the cup sizes above</li>" +
    "</ul>" +
    '<a class="btn mix-btn" href="../order/index.html">Mix it in the order app</a>' +
    "</section>";

  /* ---------- background info blocks ---------- */
  var mango = M.fruits.filter(function (f) { return f.key === "mango"; })[0];
  var strawb = M.fruits.filter(function (f) { return f.key === "strawberry"; })[0];

  var info =
    '<section class="info-block" id="collections">' +
    "<h2>Flavors for different campus occasions</h2>" +
    '<p>CUE offers three collections. <strong>Golden Hour</strong> is the signature show — visible layers of fruit puree, creamy bases and slush. <strong>Fruit Classics</strong> are familiar combinations: an easy first order and dependable repeats. <strong>Morning Blends</strong> bring matcha, coffee and oats for a late-morning break.</p>' +
    "</section>" +
    '<section class="info-block" id="insight">' +
    "<h2>From the survey</h2>" +
    "<p>Mango (<strong>" + pct(mango.pct) + "%</strong>) and strawberry (<strong>" + pct(strawb.pct) + "%</strong>) were the two most selected fruits of the " +
    ((D.results.n && D.results.n.usable) || 55) + " usable respondents. Both anchor <strong>Mango Sunrise</strong>, the signature blend.</p>" +
    "</section>" +
    '<section class="info-block" id="packaging">' +
    "<h2>Packaging</h2>" +
    "<p>Clear cups that show the drink, in three sizes (<strong>" + pct(M.sizeEvidence.pct) + "%</strong> of respondents wanted a choice of cup sizes). Striped straws and vintage CUE labels. Kraft paper bags with fruit illustrations and a ticket-shaped tag for takeaway.</p>" +
    "</section>";

  el("menuBoard").innerHTML = board + table + extras + mix + info;
  hookRowFallbacks(el("menuBoard"));
})();
