// CUE site chrome: one source for the sticky nav and the footer, injected on every
// page in /site/. Classic script, no fetch, no modules — everything is a plain
// relative href so the pages also work from file://.
(function () {
  "use strict";

  var PICKUP = "YIA Building, ground floor, next to the stairwell. Weekdays 10:00 to 18:00.";
  var IMG = "../assets/img/cue-logo.png";
  var FALLBACK = "onerror=\"this.parentNode.classList.add('txt')\"";

  // Site links (relative to /site/). "Survey" points at the untouched /survey page.
  var PAGES = [
    { href: "menu.html", label: "Menu" },
    { href: "story.html", label: "Our story" },
    { href: "finds.html", label: "Research" },
    { href: "find.html", label: "Find us" },
    { href: "support.html", label: "Help" }
  ];
  // Project work lives in the footer, not the nav: customers do not need it, the class panel can find it.
  var WORK = [
    { href: "qa.html", label: "Questions and answers" },
    { href: "finds.html", label: "What we learned" },
    { href: "../survey/index.html", label: "The survey" },
    { href: "../deck/index.html", label: "The pitch" }
  ];

  // The project root page (../index.html) is the hub card for the whole project:
  // website, order app and pitch deck. One link back to it lives in the nav (left of
  // the site links on desktop, first item of the burger drawer on phone) and in the
  // footer, on every page.
  var HUB_HREF = "../index.html";
  var HUB_LABEL = "All CUE";
  var HUB_ICO =
    '<span class="hub-ico" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
    ' stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
    '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 10.2V20h13v-9.8"/><path d="M10 20v-5h4v5"/>' +
    "</svg></span>";
  function hubLink(cls) {
    return '<a class="' + cls + '" href="' + HUB_HREF + '">' + HUB_ICO + HUB_LABEL + "</a>";
  }

  var here = location.href.split("#")[0].split("?")[0].split("/").pop() || "index.html";
  function link(p, extraCls) {
    var cur = p.href === here ? " cur" : "";
    var aria = p.href === here ? ' aria-current="page"' : "";
    return '<a class="' + extraCls + cur + '" href="' + p.href + '"' + aria + ">" + p.label + "</a>";
  }
  var FOOT = PAGES;

  var brandmark =
    '<span class="brandmark">' +
    '<img src="' + IMG + '" alt="CUE logo sticker" ' + FALLBACK + ">" +
    '<span class="bm-text display">CUE</span></span>';

  var header = document.createElement("header");
  header.className = "nav on-dark dark";
  header.innerHTML =
    '<div class="nav-inner">' +
    '<a class="nav-logo" href="index.html" aria-label="CUE — home">' +
    brandmark + '<span class="nav-word">CUE</span></a>' +
    '<nav class="nav-links" id="siteLinks" aria-label="Site">' +
    hubLink("nav-link nav-hub") +
    PAGES.map(function (p) { return link(p, "nav-link"); }).join("") +
    '<a class="nav-link nav-link-drawer-order" href="../order/index.html">Order ahead</a>' +
    '</nav>' +
    '<a class="btn nav-order" href="../order/index.html">Order ahead</a>' +
    '<button class="nav-burger" type="button" aria-expanded="false" aria-controls="siteLinks" aria-label="Menu">' +
    '<span></span><span></span><span></span></button>' +
    "</div>";
  document.body.insertBefore(header, document.body.firstChild);

  // Phone menu (under 760 px): the burger toggles the link drawer; any link click,
  // Escape, or a resize past the breakpoint closes it again.
  (function () {
    var burger = header.querySelector(".nav-burger");
    if (!burger) return;
    function setOpen(open) {
      header.classList.toggle("nav-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    }
    burger.addEventListener("click", function () {
      setOpen(!header.classList.contains("nav-open"));
    });
    header.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".nav-links a")) setOpen(false);
    });
    header.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) setOpen(false);
    }, { passive: true });
    // shrink the bar once the page scrolls
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle("scrolled", (window.scrollY || 0) > 24);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  var footer = document.createElement("footer");
  footer.className = "foot dark on-dark";
  footer.innerHTML =
    '<div class="wrap foot-grid">' +
    '<p class="foot-logo">' + brandmark + "</p>" +
    '<div class="foot-col"><p class="foot-h">Visit</p><p class="foot-pickup">' + PICKUP + "</p>" +
    '<a class="foot-link" href="../order/index.html">Order ahead</a></div>' +
    '<nav class="foot-col" aria-label="Site links"><p class="foot-h">The shop</p>' +
    hubLink("foot-link foot-hub") +
    FOOT.map(function (p) { return link(p, "foot-link"); }).join("") +
    "</nav>" +
    '<nav class="foot-col" aria-label="Project work"><p class="foot-h">Behind the shop</p>' +
    WORK.map(function (p) { return link(p, "foot-link"); }).join("") +
    "</nav>" +
    '<p class="foot-team" id="footTeam"></p>' +
    "</div>";
  document.body.appendChild(footer);

  // Team name + course credit. The team name, if the brand file carries one, wins;
  // otherwise the line still credits the course — nothing is invented.
  var COURSE = "MKTG3010 Marketing Research, CUHK";
  var brand = (window.CONTENT && window.CONTENT.brand) || null;
  var teamName = brand ? String(brand.team || brand.team_name || "").trim() : "";
  var footTeam = document.getElementById("footTeam");
  footTeam.textContent = teamName ? teamName + " — " + COURSE : COURSE;

  // The readable labels of the sticker fallback are set here (nav + footer).
  Array.prototype.forEach.call(document.querySelectorAll(".bm-text"), function (el) {
    el.textContent = "CUE";
  });
})();
