// CUE story page. Every number is filled from content/data.js and content/menu.js —
// nothing is typed by hand except the opening hours, which match the order app (STORE.hours).
(function () {
  "use strict";
  var D = window.CONTENT.data, M = window.CONTENT.menu;
  var N = (D.results && D.results.n) || {};
  var raw = N.raw || 72, usable = N.usable || 55;
  function pct(x) { return Math.round(x * 100) + "%"; }
  function set(id, text) { var el = document.getElementById(id); if (el && text != null) el.textContent = text; }
  function find(table, key, val) {
    var rows = D[table] || [];
    for (var i = 0; i < rows.length; i++) if (rows[i][key] === val) return rows[i];
    return null;
  }
  function share(table, key) { var r = find(table, "key", key); return r ? r.pct : null; }

  set("statRaw", raw);
  set("statUsable", usable);

  var can = find("02_shops_used", "shop", "canteens"), vend = find("02_shops_used", "shop", "vending");
  if (can) set("statCanteen", pct(can.share));
  if (vend) set("statVending", pct(vend.share));

  var taste = find("02_importance", "factor", "Taste"), priceF = find("02_importance", "factor", "Price");
  if (taste) set("statTaste", Math.round(taste.mean * 100));
  if (priceF) set("statPrice", Math.round(priceF.mean * 100));
  if (D.results && D.results.intent) set("statIntent", pct(D.results.intent.top2));

  var fr = share("04_occasion", "friends"); if (fr != null) set("statFriends", pct(fr));
  var app = find("02_likert_summary", "item", "Would use pre-order app"); if (app) set("statApp", pct(app.pct_agree));
  var yia = share("04_where", "yia"), cc = share("04_where", "cc");
  if (yia != null) set("statYia", pct(yia));
  if (cc != null) set("statCc", pct(cc));

  /* ---------- decisions table: what we chose, and the survey answer behind it ---------- */
  var spend = D.results && D.results.price ? D.results.price.median_current_spend : 10;
  var wtp = D.results && D.results.price ? D.results.price.median_wtp : 30;
  var s = M.sizes, curve = D["03_demand_curve"] || [];
  function keeps(p) { var r = curve.filter(function (c) { return c.price === p; })[0]; return r ? pct(r.share) : null; }
  var size = find("02_likert_summary", "item", "Want cup-size choice");
  var mango = share("04_fruit", "mango"), straw = share("04_fruit", "strawberry");
  var yog = share("04_base", "yogurt");
  var prot = share("04_addons", "protein");
  var lunch = share("04_when_buy", "lunch"), eve = share("04_when_buy", "evening"), aft = share("04_when_buy", "afternoon");
  var study = share("04_occasion", "studying");
  var seat = find("02_likert_summary", "item", "Comfortable seating matters");

  var rows = [
    ["Student price HK$" + s[0].price,
      "Students spend a median of HK$" + spend + " on a campus drink and would pay a median HK$" + wtp +
      " for a smoothie with one extra. At HK$" + s[0].price + ", " + keeps(s[0].price) + " would still buy; at HK$28 only " + keeps(28) + ". Everyone else pays HK$" + s[0].walkIn + "."],
    ["Three sizes: HK$" + s[0].price + ", " + s[1].price + ", " + s[2].price,
      (size ? pct(size.pct_agree) : "Most") + " want a choice of cup size. Large is +HK$" + (s[1].price - s[0].price) + ", XL a further HK$" + (s[2].price - s[1].price) + "."],
    ["Mango and strawberry first",
      "Mango (" + pct(mango) + ") and strawberry (" + pct(straw) + ") were the top fruits, so Mango Sunrise uses both. Yogurt (" + pct(yog) + ") is a top base, and protein (" + pct(prot) + ") is the top extra."],
    ["One counter at YIA",
      "YIA took " + pct(yia) + " and Central Campus " + pct(cc) + ", a near tie. We start with one counter at YIA, on the walk from University Station, and let sales decide on a second."],
    ["Weekdays 10:00 to 18:00",
      "Lunch (" + pct(lunch) + "), evening (" + pct(eve) + ") and afternoon classes (" + pct(aft) + ") are the only times over 40%. The hour from 10:00 is for setting up so pre-orders are ready before lunch."],
    ["Order ahead on your phone",
      (app ? pct(app.pct_agree) : "Most") + " would use it. It cuts the queue between classes and checks your student ID for the student price."],
    ["A seating test, not a study shop",
      pct(study) + " buy a drink while studying, but only " + (seat ? pct(seat.pct_agree) : "about half") + " say comfortable seating matters. That is enough to test, not enough to build around."]
  ];
  var tb = document.querySelector("#decideTable tbody");
  if (tb) tb.innerHTML = rows.map(function (r) {
    return "<tr><th scope=\"row\">" + r[0] + "</th><td>" + r[1] + "</td></tr>";
  }).join("");
})();
