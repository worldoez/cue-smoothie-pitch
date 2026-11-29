/* Stage 4 (4Ps): PRODUCT — packaging, slide 12.4 (Fruit Ticket: clear cups, three sizes, survey, kraft bag appears on click 3).
   New layout: LEFT half = three CUE cups at SCALE 0.42 on a raised ground line (y 760), with two caption
   lines under the size labels. RIGHT column (x 1040+, width 740) stacks, top to bottom: the cup-size survey
   stat (130px number), the compact agree/neutral/disagree bar + legend, and a landscape kraft‑bag card
   (cream, ink border, rotate -1.5deg) whose rotated bottom stays above the decorative wave (y ≈ 1000).
   Steps: entry = title + cups only; click 1 = stat + bar + legend; click 2 = captions; click 3 = kraft bag.
   (The kraft‑bag card now appears as click 3 on this slide; the disabled reference slide 12.5 is kept as source‑of‑record.)
   Slide 12.5 below is disabled and kept for reference only: it shows the old full mockup. Rows 3 and 4 of SCRIPT_4Ps_product_place.md.
   Stage "blend" (coral), cream cards, ink outlines boil via filter:url(#ink-boil) (class "ink" + inline filter,
   same as the sibling slides). Hatch only inside flat cup shapes; never on text, the stacked bar or the bag
   photo. Survey numbers come from content/data.js. */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", RED = "#B83A32";
  const BERRY = "#B5506A", MANGO = "#E3B23C"; // the Mango Sunrise layers

  // ---- survey row: "Want cup-size choice" (all labels computed, never hardcoded) ----
  const row = (((typeof CONTENT !== "undefined") && CONTENT.data && CONTENT.data["02_likert_summary"]) || [])
    .find(r => r.item === "Want cup-size choice") || {};
  const agreePct = Math.round((row.pct_agree || 0) * 100);
  const disagreePct = Math.round((row.pct_disagree || 0) * 100);
  const neutralPct = Math.max(0, Math.round((1 - (row.pct_agree || 0) - (row.pct_disagree || 0)) * 100));
  const nSize = row.n || 0;
  // Real deck: window.CONTENT.menu.bag.price (content/menu.js). Stub-safe: only trust a real number,
  // so the generated script docs (which run on stubbed CONTENT) still print HK$2.
  const MENU_BAG = (typeof CONTENT !== "undefined" && CONTENT.menu && typeof CONTENT.menu.bag === "object") ? CONTENT.menu.bag : null;
  const bagPrice = (MENU_BAG && typeof MENU_BAG.price === "number") ? MENU_BAG.price : 2;

  // ---- "backed by the survey" evidence for the drink LINEUP (fruits, bases, extras) ----
  // Price never appears here: pricing lives in the Serve section. Fallbacks only cover the
  // stubbed-content runs of tools/build_script_live.js, exactly like bagPrice above.
  const DTBL = (typeof CONTENT !== "undefined" && CONTENT.data) || null;
  const pRow = (tbl, key) => ((DTBL && DTBL[tbl]) || []).find(r => r.key === key || r.item === key);
  const fp = (r) => (r ? Math.round(((r.pct != null ? r.pct : r.pct_agree) || 0) * 100) : null);
  const mangoPct = fp(pRow("04_fruit", "mango")) ?? 73;
  const strawPct = fp(pRow("04_fruit", "strawberry")) ?? 60;
  const yogurtPct = fp(pRow("04_base", "yogurt")) ?? 53;
  const juicePct = fp(pRow("04_base", "juice")) ?? 53;
  const addonsPct = fp(pRow("02_likert_summary", "Want multiple add-ons")) ?? 62;

  // ================= 12.4 — A cup you can see through =================
  // The three cups are cut out of the CUE cup-size render (assets/img/cups/*.png). Native pixel sizes keep
  // the real 16 : 20 : 24 oz height ratio; SCALE just fits them beside the stat column.
  const SCALE = 0.42;
  const SIZES = [
    { file: "regular-16oz", w: 528, h: 799, label: "Regular 16 oz" },
    { file: "large-20oz",   w: 594, h: 913, label: "Large 20 oz" },
    { file: "xl-24oz",      w: 557, h: 1049, label: "XL 24 oz" },
  ];
  const CUP_GAP = 80;
  let cupX = 90;
  const CUPS = SIZES.map(s => {
    const placed = { file: s.file, label: s.label, w: Math.round(s.w * SCALE), h: Math.round(s.h * SCALE), x: cupX };
    cupX += placed.w + CUP_GAP;
    return placed;
  });
  const GROUND_X = 80, GROUND_W = cupX - CUP_GAP - GROUND_X; // ends at the XL cup edge so the right column (x 1040+) never crosses it
  const GROUND_Y = 760; // raised so the caption lines fit under the size labels

  function cupImg(c) {
    return `<img src="../assets/img/cups/${c.file}.png" alt="${c.label} CUE cup" width="${c.w}" height="${c.h}" style="display:block;filter:drop-shadow(0 8px 0 rgba(37,41,43,.14))">`;
  }

  Deck.add({
    n: 12.4, stage: "blend", title: "Our Fruit Ticket packaging", budget: 35,
    notes: "Product, packaging: our concept is Fruit Ticket. Click 1 — three clear cups, Regular 16, Large 20 and Extra Large 24 oz, plus the survey evidence strip for the whole lineup: mango " + mangoPct + "% and strawberry " + strawPct + "% picked first, yogurt and fruit juice " + yogurtPct + "% each as bases, and " + addonsPct + "% would add more than one extra — the lineup is what the fruit, base and extras questions asked for. No price on this slide: pricing is discussed later, in the Serve section. Click 2 — clear cups show the CUE Layers captions. Click 3 — kraft takeaway bag appears to the right of the survey evidence strip, printed front = back art, HK$" + bagPrice + ", added at checkout. (The order‑app slide still shows the bag popup at checkout.)",
    html: () => `<div style="position:absolute;inset:0;color:${INK}">
      <div class="s-kicker" style="position:absolute;left:130px;top:106px;color:${RED}">Product: packaging, the Fruit Ticket</div>
      <h2 class="s-title" style="position:absolute;left:130px;top:146px;font-size:96px;margin:0;color:${INK}">Our Fruit Ticket packaging</h2>
      <div class="cups" style="position:absolute;inset:0">
        ${CUPS.map((c) => `<div class="cupwrap" style="position:absolute;left:${c.x}px;top:${GROUND_Y - c.h}px">${cupImg(c)}</div>`).join("")}
        <svg class="ground ink" width="${GROUND_W}" height="10" viewBox="0 0 ${GROUND_W} 10" style="position:absolute;left:${GROUND_X}px;top:${GROUND_Y - 5}px;overflow:visible;filter:url(#ink-boil)" aria-hidden="true"><path d="M4 5 H${GROUND_W - 4}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></svg>
        ${CUPS.map((c, i) => `<div class="cuplab" style="position:absolute;left:${Math.round(c.x + c.w / 2 - 110)}px;top:780px;width:220px;text-align:center;font-size:30px;font-weight:600;white-space:nowrap">${c.label}</div>`).join("")}
      </div>
      <div class="caps" style="position:absolute;left:70px;top:836px;width:960px">
        <div class="cap" style="opacity:0;display:flex;gap:12px;align-items:flex-start;font-size:30px;line-height:1.3"><span style="flex:none;width:22px;height:22px;background:${RED};margin-top:8px"></span><span style="white-space:nowrap">Clear cups show the layers, colours and textures.</span></div>
        <div class="cap" style="opacity:0;display:flex;gap:12px;align-items:flex-start;font-size:30px;line-height:1.3;margin-top:12px"><span style="flex:none;width:22px;height:22px;background:${RED};margin-top:8px"></span><span style="white-space:nowrap">Striped straw and vintage label: easy to spot, easy to share.</span></div>
      </div>
      <div class="rightcol" style="position:absolute;left:1040px;top:300px;width:740px">
        <div class="statbox" style="position:absolute;left:0;top:0;width:740px;opacity:0">
          <div class="stat stat-v" style="font-size:130px;color:${RED};line-height:.9;font-variant-numeric:tabular-nums">0%</div>
          <div style="font-size:40px;font-weight:600;margin-top:12px;line-height:1.15;white-space:nowrap">wanted a choice of cup sizes</div>
        </div>
        <div class="stack" style="position:absolute;left:0;top:200px;display:flex;height:48px;width:740px;overflow:hidden;opacity:0">
          <div class="fillseg" data-w="${agreePct}%" style="width:0%;height:100%;background:#9BB36A"></div>
          <div class="fillseg" data-w="${neutralPct}%" style="width:0%;height:100%;background:#EBCDB1"></div>
          <div class="fillseg" data-w="${disagreePct}%" style="width:0%;height:100%;background:#B83A32"></div>
        </div>
        <div class="legend" style="position:absolute;left:0;top:266px;display:flex;gap:30px;font-size:30px;font-weight:600;line-height:1.15;opacity:0">
          <span><span style="display:inline-block;width:22px;height:22px;background:#9BB36A;margin-right:10px"></span>Agree ${agreePct}%</span>
          <span><span style="display:inline-block;width:22px;height:22px;background:#EBCDB1;margin-right:10px"></span>Neutral ${neutralPct}%</span>
          <span><span style="display:inline-block;width:22px;height:22px;background:#B83A32;margin-right:10px"></span>Disagree ${disagreePct}%</span>
        </div>
        <div class="bagcard" style="position:absolute;left:410px;top:350px;width:330px;box-sizing:border-box;min-height:356px;background:${CREAM};border:5px solid ${INK};border-radius:16px;padding:14px 18px 18px;opacity:0;transform:rotate(-1.5deg);filter:drop-shadow(0 10px 14px rgba(37,41,43,.18));display:flex;flex-direction:column;align-items:center;text-align:center">
          <div style="display:flex;align-items:center;justify-content:center;margin:2px 0 6px;height:150px">
            <img src="../assets/img/packaging/bag-front-cut.png" alt="Kraft takeaway bag, printed fruit art" style="width:104px;height:auto;transform:translateY(-10px) rotate(-2.5deg);filter:drop-shadow(0 5px 6px rgba(37,41,43,.2))"/>
            <img src="../assets/img/packaging/bag-back-cut.png" alt="Kraft takeaway bag, CUE stamp" style="width:104px;height:auto;margin-left:-16px;transform:translateY(12px) rotate(2deg);filter:drop-shadow(0 5px 6px rgba(37,41,43,.2))"/>
          </div>
          <div style="font-family:var(--font-display);font-size:27px;line-height:1.15;font-weight:800;color:${INK};margin-top:2px">Kraft takeaway bag</div>
          <div style="display:flex;align-items:baseline;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px;color:${INK};font-size:22px;line-height:1.2"><span style="font-family:var(--font-display);font-weight:800;font-size:34px;color:${RED}">HK$${bagPrice}</span><span>added at checkout</span></div>
        </div>
        <div class="evrows" style="position:absolute;left:0;top:350px;width:380px;display:grid;gap:12px;opacity:0">
          <div class="evrow" style="display:grid;grid-template-columns:96px 1fr;align-items:center;column-gap:12px;background:${CREAM};border:4px solid ${INK};border-radius:16px;padding:8px 14px;box-shadow:0 4px 0 rgba(37,41,43,.18)">
            <div style="font-family:var(--font-display);font-weight:800;font-size:46px;line-height:1;color:${RED}">${mangoPct}%</div>
            <div><div style="font-size:23px;font-weight:700;line-height:1.1;color:${INK}">Mango picked first</div><div style="font-size:20px;line-height:1.15;color:${INK};opacity:.8;margin-top:2px">strawberry ${strawPct}%</div></div>
          </div>
          <div class="evrow" style="display:grid;grid-template-columns:96px 1fr;align-items:center;column-gap:12px;background:${CREAM};border:4px solid ${INK};border-radius:16px;padding:8px 14px;box-shadow:0 4px 0 rgba(37,41,43,.18)">
            <div style="font-family:var(--font-display);font-weight:800;font-size:46px;line-height:1;color:${RED}">${yogurtPct}%</div>
            <div><div style="font-size:23px;font-weight:700;line-height:1.1;color:${INK}">Yogurt, top base</div><div style="font-size:20px;line-height:1.15;color:${INK};opacity:.8;margin-top:2px">fruit juice ${juicePct}%</div></div>
          </div>
          <div class="evrow" style="display:grid;grid-template-columns:96px 1fr;align-items:center;column-gap:12px;background:${CREAM};border:4px solid ${INK};border-radius:16px;padding:8px 14px;box-shadow:0 4px 0 rgba(37,41,43,.18)">
            <div style="font-family:var(--font-display);font-weight:800;font-size:46px;line-height:1;color:${RED}">${addonsPct}%</div>
            <div><div style="font-size:23px;font-weight:700;line-height:1.1;color:${INK}">Add 2+ extras</div><div style="font-size:20px;line-height:1.15;color:${INK};opacity:.8;margin-top:2px">would add more than one</div></div>
          </div>
        </div>
      </div>
      <div class="source" style="color:${INK}">Likert item: I would like a choice of cup sizes (n = ${nSize})</div>
      </div>`,
    steps: [
      (el) => {
        const tl = gsap.timeline();
        tl.from(el.querySelectorAll(".s-kicker,.s-title"), { y: 46, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0);
        tl.from(el.querySelectorAll(".cupwrap"), { scale: 0, transformOrigin: "50% 100%", duration: 0.55, ease: "back.out(1.6)", stagger: 0.15 }, 0.15)
          .add(() => Deck.ctx.sfx("pop"), 0.2);
        tl.from(el.querySelector(".ground"), { scaleX: 0, transformOrigin: "30px 50%", duration: 0.35, ease: "power2.out" }, 0.45)
          .from(el.querySelectorAll(".cuplab"), { opacity: 0, y: 14, duration: 0.3, stagger: 0.1, ease: "power2.out" }, 0.45);
        tl.set(el.querySelectorAll(".cap,.statbox,.stack,.legend,.bagcard,.evrows"), { opacity: 0 }, 0); // all new elements start hidden, replay safe
        tl.set(el.querySelectorAll(".bagcard"), { scale: 0.85, transformOrigin: "center center" }, 0);
        tl.set(el.querySelectorAll(".fillseg"), { width: "0%" }, 0)
          .add(() => { const s = el.querySelector(".stat-v"); if (s) s.textContent = "0%"; }, 0); // replay resets the counted-up stat
        return tl;
      },
      (el) => {
        const tl = gsap.timeline();
        const o = { v: 0 }, statEl = el.querySelector(".stat-v");
        tl.fromTo(el.querySelector(".statbox"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0)
          .to(o, { v: row.pct_agree || 0, duration: 0.55, ease: "power1.out", onUpdate: () => { if (statEl) statEl.textContent = Math.round(o.v * 100) + "%"; } }, 0.05);
        tl.fromTo(el.querySelector(".stack"), { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" }, 0.05);
        el.querySelectorAll(".fillseg").forEach((s, i) =>
          tl.to(s, { width: s.dataset.w, duration: 0.35, ease: "power2.out" }, 0.1 + i * 0.22));
        tl.to(el.querySelector(".legend"), { opacity: 1, duration: 0.3, ease: "power2.out" }, 0.15)
          .from(el.querySelectorAll(".legend span"), { x: -14, duration: 0.25, stagger: 0.08, ease: "power2.out" }, 0.15);
        // lineup evidence strip: how the fruits / bases / extras questions back this product
        tl.fromTo(el.querySelector(".evrows"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, 0.45)
          .from(el.querySelectorAll(".evrow"), { x: -12, duration: 0.25, stagger: 0.1, ease: "power2.out" }, 0.5);
        return tl;
      },
      (el) => {
        const tl = gsap.timeline();
        tl.fromTo(el.querySelectorAll(".cap"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.15, ease: "power2.out" }, 0);
        return tl;
      },
      (el) => {
        const tl = gsap.timeline();
        const bag = el.querySelector(".bagcard");
        tl.to(bag, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)" })
          .add(() => Deck.ctx.sfx("pop"), 0.1);
        return tl;
      }
    ]
  });

  // ================= 12.5 — Takeaway bag (a HK$2 add-on; just show it) =================
  // DISABLED: kept for reference only. The bag now lives as click 3 on 12.4 above, as the menu-card add-on, and as the checkout popup on the order-app slide (06e, n 18).
  Deck.add({
    disabled: true, n: 12.5, stage: "blend", title: "Takeaway bag", budget: 15,
    notes: "Need a bag for takeaway? Add the kraft paper bag for HK$2. Fruit prints on the front, the CUE cup stamp on the back, so it carries the brand around campus.",
    html: () => `<div style="position:absolute;inset:0;color:${INK}">
      <div class="s-kicker" style="position:absolute;left:130px;top:106px;color:${RED}">Product: packaging</div>
      <h2 class="s-title" style="position:absolute;left:130px;top:146px;font-size:96px;margin:0;color:${INK}">Takeaway bag</h2>
      <div class="bagtag" style="position:absolute;left:1330px;top:420px;width:440px;background:${CREAM};border:5px solid ${INK};border-radius:22px;padding:30px 34px;opacity:0;transform:rotate(2deg);box-shadow:0 22px 44px rgba(37,41,43,.22)">
        <div style="font-size:34px;font-weight:600">Need a bag?</div>
        <div style="font-family:var(--font-display);font-weight:800;font-size:92px;line-height:1;color:${RED};margin:10px 0 6px">+HK$2</div>
        <div style="font-size:34px;line-height:1.25">Add it at checkout, in the app or at the counter.</div>
      </div>
      </div>`,
    steps: [
      (el) => {
        const tl = gsap.timeline();
        tl.from(el.querySelectorAll(".s-kicker,.s-title"), { y: 46, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0)
          .add(() => Deck.ctx.sfx("thunk"), 0.55)
          .fromTo(el.querySelector(".bagtag"), { opacity: 0, y: 40, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.8)" }, 0.9)
          .add(() => Deck.ctx.sfx("pop"), 0.95);
        return tl;
      }
    ]
  });
})();
