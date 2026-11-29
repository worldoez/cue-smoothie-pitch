// CUE site chrome: one source for the sticky nav and the footer, injected on every
// page in /site/. Classic script, no fetch, no modules — everything is a plain
// relative href so the pages also work from file://.
(function () {
  "use strict";

  var IMG = "../assets/img/cue-logo.png";
  var FALLBACK = "onerror=\"this.parentNode.classList.add('txt')\"";

  // Main shop links (relative to /site/); the survey is linked from Research.
  var PAGES = [
    { href: "menu.html", label: "Menu" },
    { href: "story.html", label: "Our story" },
    { href: "finds.html", label: "Research" },
    { href: "find.html", label: "Find us" },
    { href: "support.html", label: "Help" }
  ];
  // The shop home is part of the site navigation. The project hub stays outside
  // the customer-facing site chrome.
  var HUB_HREF = "../index.html";
  var HUB_LABEL = "Project hub";
  var FOOTER = [
    { href: HUB_HREF, label: HUB_LABEL },
    { href: "menu.html", label: "Menu" },
    { href: "story.html", label: "Our story" },
    { href: "find.html", label: "Find us" },
    { href: "../order/index.html", label: "Order ahead" },
    { href: "../deck/index.html", label: "Watch the pitch" }
  ];
  var HUB_ICO =
    '<span class="hub-ico" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"' +
    ' stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
    '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 10.2V20h13v-9.8"/><path d="M10 20v-5h4v5"/>' +
    "</svg></span>";
  function hubLink(cls) {
    var cur = (location.pathname.split("/").pop() || "index.html") === HUB_HREF;
    return '<a class="' + cls + (cur ? " cur" : "") + '" href="' + HUB_HREF + '"' + (cur ? ' aria-current="page"' : "") + ">" + HUB_ICO + HUB_LABEL + "</a>";
  }

  var here = location.href.split("#")[0].split("?")[0].split("/").pop() || "index.html";
  function link(p, extraCls) {
    var cur = p.href === here ? " cur" : "";
    var aria = p.href === here ? ' aria-current="page"' : "";
    return '<a class="' + extraCls + cur + '" href="' + p.href + '"' + aria + ">" + p.label + "</a>";
  }
  var brandmark =
    '<span class="brandmark">' +
    '<img src="' + IMG + '" alt="CUE logo sticker" ' + FALLBACK + ">" +
    '<span class="bm-text display">CUE</span></span>';

  var header = document.createElement("header");
  header.className = "nav on-dark dark";
  header.innerHTML =
    '<div class="nav-inner">' +
    '<a class="nav-logo" href="index.html" aria-label="CUE — home">' +
    brandmark + '<span class="nav-word">Smoothie</span></a>' +
    '<nav class="nav-links" id="siteLinks" aria-label="Site">' +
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
    // a tap outside the bar closes the drawer
    document.addEventListener("click", function (e) {
      if (header.classList.contains("nav-open") && !header.contains(e.target)) setOpen(false);
    }, true);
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
    '<div class="wrap foot-inner">' +
    '<a class="foot-logo" href="index.html" aria-label="CUE Smoothie home">' + brandmark + "</a>" +
    '<nav class="foot-links" aria-label="Footer">' +
    FOOTER.map(function (p) { return link(p, "foot-link"); }).join("") +
    "</nav>" +
    '<p class="foot-pickup">Find us at the YIA Building, ground floor, next to the stairwell.</p>' +
    '<p class="foot-open-hours">Weekdays 10:00 to 18:00</p>' +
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
