/* Crosshatch kit for the CUE deck (technique from cth9191/animate, "crosshatch" style).
   - Ink boil: outlines are re-drawn every 2 frames of a 24 fps clock (12 fps). Class "ink" on any svg element or
     group runs it through #ink-boil, whose noise seed steps 1..6.
   - Hatching: patterns #hx-a (45deg), #hx-b (135deg), #hx-x (cross) and #hx-dot (stipple). Fill a SHAPE with
     Hatch.shade(d, {kind, op}) on top of its flat colour. Never hatch text, charts or photos.
   - Draw-on: Hatch.prep(els) sets pathLength=1 + hidden dash; Hatch.draw(tl, els, at, dur) writes them on.
   Reduced motion: the filter stays on one seed (static wobble). */
(function () {
  "use strict";
  if (window.Hatch) return;
  var NS = "http://www.w3.org/2000/svg";
  var INK = "#25292B";
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("id", "hatch-defs"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true"); svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  function pat(id, rot, gap, w, op) {
    return '<pattern id="' + id + '" width="' + gap + '" height="' + gap + '" patternUnits="userSpaceOnUse" patternTransform="rotate(' + rot + ')">' +
      '<line x1="0" y1="0" x2="0" y2="' + gap + '" stroke="' + INK + '" stroke-width="' + w + '" stroke-opacity="' + op + '"/></pattern>';
  }
  svg.innerHTML =
    '<filter id="ink-boil" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">' +
    '<feTurbulence id="ink-turb" type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="1" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>' +
    "<defs>" + pat("hx-a", 45, 9, 1.7, 0.55) + pat("hx-b", -45, 9, 1.7, 0.55) +
    '<pattern id="hx-x" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
    '<line x1="0" y1="0" x2="0" y2="12" stroke="' + INK + '" stroke-width="1.5" stroke-opacity=".5"/>' +
    '<line x1="0" y1="0" x2="12" y2="0" stroke="' + INK + '" stroke-width="1.5" stroke-opacity=".5"/></pattern>' +
    '<pattern id="hx-dot" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="' + INK + '" fill-opacity=".55"/><circle cx="6.5" cy="6.5" r="1" fill="' + INK + '" fill-opacity=".45"/></pattern></defs>';
  function mount() { (document.body || document.documentElement).appendChild(svg); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

  var reduce = false;
  try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]print/.test(location.search); } catch (e) {}
  if (!reduce) {
    var seed = 1, last = 0;
    (function tick(t) {
      if (t - last >= 83) { // 12 fps
        last = t; seed = seed % 6 + 1;
        var el = document.getElementById("ink-turb");
        if (el && !document.hidden) el.setAttribute("seed", String(seed));
      }
      requestAnimationFrame(tick);
    })(0);
  }

  var KINDS = { a: "hx-a", b: "hx-b", x: "hx-x", dot: "hx-dot" };
  window.Hatch = {
    INK: INK,
    // A hatch overlay for a path: <path d fill=url(#hx-*)>. op = 0..1 strength.
    shade: function (d, o) {
      o = o || {};
      return '<path d="' + d + '" fill="url(#' + (KINDS[o.kind] || "hx-a") + ')" opacity="' + (o.op == null ? 0.6 : o.op) + '" ' + (o.attrs || "") + "/>";
    },
    // Flat colour + hatch + ink outline in one call. Returns an svg string.
    paint: function (d, o) {
      o = o || {};
      return '<g class="' + (o.cls || "") + '"><path d="' + d + '" fill="' + (o.fill || "none") + '"/>' +
        (o.kind ? Hatch.shade(d, { kind: o.kind, op: o.op }) : "") +
        '<path class="ln" d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (o.w || 4) + '" stroke-linejoin="round" stroke-linecap="round" pathLength="1"/></g>';
    },
    prep: function (els) {
      [].forEach.call(els, function (e) {
        e.setAttribute("pathLength", "1");
        e.style.strokeDasharray = "1"; e.style.strokeDashoffset = "1";
      });
    },
    draw: function (tl, els, at, dur, stagger) {
      return tl.to(els, { strokeDashoffset: 0, duration: dur || 0.9, ease: "power1.inOut", stagger: stagger || 0 }, at || 0);
    }
  };
})();
