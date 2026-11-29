/* Stage 1: PLANT THE SEED (Role 1) — slides 1–6 */
(function () {
  const B = () => CONTENT.brand;

  // Load the cel-line boil filter if the deck hasn't already. Idempotent.
  if (!document.getElementById("cue-boil-defs") && !window.__boilRequested) {
    window.__boilRequested = true;
    const s = document.createElement("script");
    s.src = "../shared/boil.js";
    document.head.appendChild(s);
  }

  // Seeded random so the splat looks identical every time (and in the PDF).
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  function blobPath(cx, cy, r, pts, seed, wob = 0.35) {
    const rand = rng(seed), p = [];
    for (let i = 0; i < pts; i++) { const a = (i / pts) * Math.PI * 2, rr = r * (1 - wob / 2 + rand() * wob); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    let d = `M${(p[0][0] + p[pts - 1][0]) / 2} ${(p[0][1] + p[pts - 1][1]) / 2}`;
    for (let i = 0; i < pts; i++) { const a = p[i], b = p[(i + 1) % pts]; d += ` Q${a[0]} ${a[1]} ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`; }
    return d + "Z";
  }
  function splatSVG() {
    const rand = rng(7);
    let drops = "";
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2, d = 380 + rand() * 520, r = 14 + rand() * 46;
      drops += `<circle class="sp-drop" cx="${960 + Math.cos(a) * d}" cy="${540 + Math.sin(a) * d * 0.7}" r="${r}" fill="${i % 3 ? "#E3B23C" : "#B5506A"}"/>`;
    }
    let drips = "";
    for (let i = 0; i < 9; i++) { const x = 640 + i * 80 + rand() * 30, w = 26 + rand() * 26; drips += `<rect class="sp-drip" x="${x}" y="560" width="${w}" height="${180 + rand() * 300}" rx="${w / 2}" fill="#E3B23C"/>`; }
    return `<svg class="splat" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" aria-hidden="true">
      <g class="sp-main" style="transform-origin:960px 540px">
        ${drips}
        <path d="${blobPath(960, 520, 470, 22, 3, 0.6)}" fill="#E3B23C"/>
        <path d="${blobPath(930, 520, 330, 16, 11, 0.5)}" fill="#EBCDB1"/>
        <path d="${blobPath(1010, 470, 190, 12, 5, 0.5)}" fill="#B5506A" opacity=".9"/>
        <ellipse cx="840" cy="400" rx="70" ry="30" fill="#F8EBDA" opacity=".7" transform="rotate(-25 840 400)"/>
      </g>
      ${drops}
    </svg>`;
  }

  // Walk cycle: legs swing, body bobs. Returns a repeating timeline (kill when done).
  function walkCycle(mo, cycles = 6) {
    return gsap.timeline({ repeat: cycles - 1 })
      .to(mo.querySelector(".mo-leg-l"), { rotate: 22, duration: 0.18, ease: "sine.inOut" }, 0)
      .to(mo.querySelector(".mo-leg-r"), { rotate: -22, duration: 0.18, ease: "sine.inOut" }, 0)
      .to(mo.querySelector(".mo-body"), { y: -8, duration: 0.18, ease: "sine.out" }, 0)
      .to(mo.querySelector(".mo-leg-l"), { rotate: -22, duration: 0.18, ease: "sine.inOut" }, 0.18)
      .to(mo.querySelector(".mo-leg-r"), { rotate: 22, duration: 0.18, ease: "sine.inOut" }, 0.18)
      .to(mo.querySelector(".mo-body"), { y: 0, duration: 0.18, ease: "sine.in" }, 0.18)
      .add(() => Deck.ctx.sfx("step"), 0.1);
  }
  // Ambient idle: barely-there breathing, one slow cycle every 8 s.
  const idle = (mo) => gsap.timeline({ repeat: -1, yoyo: true })
    .to(mo.querySelector(".mo-body"), { y: -4, duration: 4, ease: "sine.inOut" }, 0)
    .to(mo.querySelector(".mo-leaf"), { rotate: 4, duration: 4, ease: "sine.inOut" }, 0);

  const sceneBG = `<div style="position:absolute;inset:0;background:#F8EBDA"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:190px;background:#EBCDB1"></div>
    <div class="sun" style="position:absolute;right:180px;top:120px;width:170px;height:170px;border-radius:50%;background:transparent;border:2px solid #25292B"></div>
    <svg style="position:absolute;left:0;bottom:190px;width:100%" viewBox="0 0 1920 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 Q240 30 480 90 T960 70 T1440 90 T1920 50 V120Z" fill="#F2D9C2" stroke="#25292B" stroke-width="2"/></svg>`;

  Object.assign(Kit, { splatSVG, walkCycle, idle, sceneBG, blobPath });

  // Slides 1-3 (brand opener, Cuethie, the spill) now live in 00-opener.js (one scene, crosshatch).

  // =====================================================================================================
  // PLANT section, slides 4 to 6.6. One plant (Kit.sprout) grows a level per slide, right of every slide:
  //   4 seed drops · 5 root + shoot · 5.5 seed leaves · 6 first true leaves · 6.3 second pair · 6.6 bud
  // Story (team script): why a drink -> why CUHK -> where we drink now -> the gap -> the catch.
  // =====================================================================================================
  const INK4 = "#25292B", CREAM = "#FFF1DD", LEAF = "#4E9A45", LIME = "#D4EC9A", RED = "#B83A32";
  const ln4 = (d, w = 4) => `<path d="${d}" fill="none" stroke="${INK4}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const card = (extra = "") => `box-sizing:border-box;background:${CREAM};border:5px solid ${INK4};border-radius:18px;box-shadow:0 8px 0 rgba(37,41,43,.22);${extra}`;
  const stamp = (el, sel, tl, at, dy = -90) => tl.fromTo(el.querySelectorAll(sel), { y: dy, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.in" }, at).add(() => Deck.ctx.sfx("thunk"), at + 0.38);

  // A meadow at sunrise: sun peeking over green hills, a ploughed bed in front. Nothing planted yet.
  function meadow() {
    const rays = [...Array(14)].map((_, i) => { const a = i / 14 * Math.PI * 2; return `M${1700 + Math.cos(a) * 125} ${170 + Math.sin(a) * 125} L${1700 + Math.cos(a) * 175} ${170 + Math.sin(a) * 175}`; }).join(" ");
    let furrows = "";
    for (let i = 0; i < 5; i++) furrows += ln4(`M${-40 + i * 40} ${860 + i * 46} Q960 ${835 + i * 46 - 20} 1960 ${860 + i * 46}`, 2.5);
    return `<svg class="meadow ink" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;filter:url(#ink-boil)" aria-hidden="true">
      <rect width="1920" height="1080" fill="${LIME}"/>
      <rect width="1920" height="1080" fill="url(#hx-dot)" opacity=".25"/>
      <circle cx="1700" cy="170" r="95" fill="#FBEB9A"/>${ln4(rays, 5)}${ln4("M1605 170 a95 95 0 1 0 190 0 a95 95 0 1 0 -190 0", 4)}
      <path d="M0 790 Q520 690 980 740 T1920 715 V1080 H0Z" fill="#7DBB5A"/>${Hatch.shade("M0 790 Q520 690 980 740 T1920 715 V1080 H0Z", { kind: "a", op: 0.3 })}${ln4("M0 790 Q520 690 980 740 T1920 715", 5)}
      <path d="M0 880 Q480 830 960 860 T1920 850 V1080 H0Z" fill="#9A6A3E"/>${ln4("M0 880 Q480 830 960 860 T1920 850", 6)}
      ${furrows}
    </svg>`;
  }

  // ---------------- 4. What should we make? ----------------
  Deck.add({
    n: 4, stage: "plant", title: "What should we make?", budget: 30,
    notes: "SAY: \"Every great thing starts as a seed. So what should ours be? Professor, you're our first customer: scan, build whatever you like, and place Order #1. We'll reveal it later in the talk.\"\nHand the phone to the professor (order app already open). The seed is planted on the next slide.\nThe order is deliberately NOT shown here. It returns at the product reveal (press R there to pull in the newest order).",
    html: (ctx) => `${meadow()}
      <div class="pad" style="inset:70px 130px 90px">
        <h2 class="s-title big" style="font-size:176px;color:${INK4};line-height:.92;text-shadow:0 5px 0 rgba(248,235,218,.55)">${Kit.splitLetters("What should", "w")}<br>${Kit.splitLetters("we make?", "w")}</h2>
        <div class="ask" style="margin-top:34px;font-family:var(--font-display);font-weight:800;font-size:76px;line-height:1;color:${RED};transform:rotate(-2deg);transform-origin:0 50%">You decide.</div>
      </div>
      <div class="empty-cup" style="position:absolute;left:150px;top:560px;width:300px;height:330px">
        <svg viewBox="0 0 120 170" style="display:block;width:200px;height:290px;margin:0 auto;overflow:visible" aria-hidden="true">
          <path d="M16 30 L104 30 L94 160 Q60 168 26 160 Z" fill="rgba(248,235,218,.35)" stroke="${INK4}" stroke-width="4" stroke-dasharray="9 9" stroke-linejoin="round"/>
          <path d="M10 28 H110" stroke="${INK4}" stroke-width="4" stroke-dasharray="9 9" stroke-linecap="round"/>
          <path d="M70 26 L88 -22" stroke="${INK4}" stroke-width="5" stroke-dasharray="7 8" stroke-linecap="round"/>
          <text x="60" y="112" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="64" fill="${INK4}" opacity=".7">?</text>
        </svg>
      </div>
      <div class="qrbox" style="position:absolute;left:1020px;top:290px;width:560px;text-align:center;color:${INK4}">
        <div style="position:relative;width:440px;margin:0 auto">
          <div class="post" style="position:absolute;left:190px;top:420px;width:60px;height:190px;background:#8A5A2E;border:5px solid ${INK4};border-radius:6px"></div>
          <a href="../order/index.html?room=${CueOrders.room()}" target="_blank" rel="noopener" data-interactive style="position:relative;display:block;padding:16px;background:${CREAM};border:6px solid ${INK4};border-radius:24px;transform:rotate(-2deg);box-shadow:0 10px 0 rgba(37,41,43,.25)">${Kit.qrSVG(Kit.siteURL("order/index.html?room=" + CueOrders.room()), 380)}</a>
        </div>
        <div style="margin-top:34px;position:relative;z-index:2"><span style="${card("display:inline-block;white-space:nowrap;padding:10px 30px;border-radius:16px;font-family:var(--font-display);font-weight:800;font-size:44px")}">Scan now to place an order</span></div>
      </div>`,
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".qrbox, .empty-cup, .ask"), { opacity: 0, y: 40 });
        return gsap.timeline()
          .from(el.querySelector(".meadow"), { opacity: 0, duration: 0.5 })
          .add(() => Deck.ctx.sfx("pop"), 0.1)
          .from(el.querySelectorAll(".big .w"), { y: 110, opacity: 0, rotate: 6, duration: 0.55, ease: "back.out(1.7)", stagger: 0.035 }, 0.1);
      },
      (el) => gsap.timeline()
        .to(el.querySelector(".ask"), { opacity: 1, y: 0, duration: 0.4, ease: "back.out(1.6)" })
        .to(el.querySelector(".empty-cup"), { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.2)
        .to(el.querySelector(".qrbox"), { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.4)
        .add(() => Deck.ctx.sfx("sparkle"), 0.5)
    ]
  });

  // ---------------- 5.2. Our foundation (right after Why a drink) (dig the bed, stack the stones) ----------------
  const slabPath = (y, w) => { const L = 940 - w / 2, R = 940 + w / 2;
    return `M${L} ${y + 26} Q${L} ${y} ${L + 26} ${y} L${R - 26} ${y} Q${R} ${y} ${R} ${y + 26} L${R} ${y + 54} Q${R} ${y + 80} ${R - 26} ${y + 80} L${L + 26} ${y + 80} Q${L} ${y + 80} ${L} ${y + 54} Z`; };
  const stoneArt = (cls, y, w, fill, label) => `<g class="stone ${cls}" style="transform-box:fill-box;transform-origin:50% 100%">
      <path d="${slabPath(y, w)}" fill="${fill}"/>${Hatch.shade(slabPath(y, w), { kind: "a", op: 0.25 })}
      <path d="${slabPath(y, w)}" fill="none" stroke="${INK4}" stroke-width="5" stroke-linejoin="round"/>
      <text x="940" y="${y + 64}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="38" fill="${INK4}">${label}</text>
    </g>`;
  const clumpArt = (i, cx, cy, r, seed) => `<g class="clump cl${i}" style="transform-box:fill-box;transform-origin:50% 50%">
      <path d="${blobPath(cx, cy, r, 8, seed, 0.55)}" fill="#8A5A2E" stroke="${INK4}" stroke-width="4"/>
      <path d="${blobPath(cx + 4, cy - 6, r * 0.42, 7, seed + 40, 0.6)}" fill="#B98050" opacity=".8"/></g>`;
  // Shovel drawn with the blade TIP at local (0,0) and the handle rising to y -520, so rotating/translating it
  // moves the tip exactly where we aim (gsap sets x / y / rotation on .shv; transform-origin 0 0 = the tip).
  const shovelArt = `<g class="shv"><g class="shv-in">
      <path d="M-8 -470 L8 -470 L7 -96 L-7 -96 Z" fill="#C98A4B" stroke="${INK4}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M-2 -455 L-2 -120" stroke="#A8692F" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <path d="M-30 -520 H30 Q42 -520 42 -508 V-486 Q42 -474 30 -474 H-30 Q-42 -474 -42 -486 V-508 Q-42 -520 -30 -520 Z M-22 -506 Q-22 -498 -22 -492 Q-22 -488 -18 -488 H18 Q22 -488 22 -492 V-506 Q22 -510 18 -510 H-18 Q-22 -510 -22 -506 Z" fill="#C98A4B" fill-rule="evenodd" stroke="${INK4}" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="-12" y="-112" width="24" height="26" rx="5" fill="#8F8F86" stroke="${INK4}" stroke-width="4.5"/>
      <path d="M-9 -104 H9 M-9 -96 H9" stroke="${INK4}" stroke-width="2" opacity=".5"/>
      <path d="M-12 -96 L-46 -88 Q-58 -36 -20 -4 L0 10 L20 -6 Q54 -40 42 -90 L12 -96 Z" fill="#B0B0A7" stroke="${INK4}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M-40 -86 Q-47 -40 -17 -13 Q0 -1 16 -9 Q44 -42 37 -88 Q18 -70 0 -68 Q-18 -70 -40 -86 Z" fill="#8F8F86" stroke="${INK4}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-34 -80 Q-43 -40 -15 -11" fill="none" stroke="#E8E8E0" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>
      <path d="M-24 -34 Q0 -27 24 -33" fill="none" stroke="${INK4}" stroke-width="2.5" opacity=".3" stroke-linecap="round"/>
      <g class="blade-soil" opacity="0">
        <path d="M-36 -82 Q-42 -68 -32 -56 Q-38 -44 -24 -38 Q-8 -30 6 -38 Q22 -34 30 -44 Q40 -56 34 -80 Q28 -96 16 -102 Q10 -122 2 -134 Q-4 -120 -10 -106 Q-26 -98 -36 -82 Z" fill="#8A5A2E" stroke="${INK4}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-32 -58 Q-38 -46 -24 -38 Q-8 -30 6 -38 Q22 -34 30 -44 Q35 -52 34 -64 Q18 -52 4 -56 Q-14 -48 -32 -58 Z" fill="#6B4423"/>
        <path d="M-22 -94 Q-10 -102 2 -94 M10 -92 Q20 -100 28 -90 M-12 -74 Q0 -80 12 -70 M18 -66 Q24 -72 30 -64" fill="none" stroke="#B98050" stroke-width="3" stroke-linecap="round" opacity=".9"/>
        <circle cx="-14" cy="-118" r="4" fill="#B98050" opacity=".85"/>
        <circle cx="46" cy="-84" r="5" fill="#7A4D26" stroke="${INK4}" stroke-width="2.5"/>
        <circle cx="-45" cy="-80" r="4.5" fill="#7A4D26" stroke="${INK4}" stroke-width="2.5"/>
        <circle cx="-18" cy="-36" r="4" fill="#8A5A2E" stroke="${INK4}" stroke-width="2.5"/>
        <circle class="scrum" cx="-12" cy="-26" r="3.5" fill="#7A4D26" opacity="0"/>
        <circle class="scrum" cx="10" cy="-22" r="3" fill="#6B4423" opacity="0"/>
        <circle class="scrum" cx="0" cy="-30" r="2.5" fill="#8A5A2E" opacity="0"/>
      </g>
    </g></g>`;
  const dustArt = `<g class="dust">${[[792, 12], [850, 17], [1030, 17], [1088, 12], [820, 9], [1060, 9]].map(([x, r], i) => `<circle class="pf pf${i}" cx="${x}" cy="786" r="${r}" fill="#D9B98A" stroke="${INK4}" stroke-width="3" opacity="0"/>`).join("")}</g>`;
  const pileArt = `<g class="pile" style="transform-box:fill-box;transform-origin:50% 100%">
      <path d="M1120 790 Q1170 726 1240 716 Q1330 706 1400 790 Z" fill="#8A5A2E"/>
      <path d="M1120 790 Q1170 726 1240 716 Q1330 706 1400 790 Z" fill="url(#hx-a)" opacity=".3"/>
      <path d="M1120 790 Q1170 726 1240 716 Q1330 706 1400 790" fill="none" stroke="${INK4}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M1190 770 Q1230 742 1270 750 M1280 772 Q1320 750 1355 768" fill="none" stroke="#B98050" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>`;
  Deck.add({
    n: 5.2, stage: "plant", title: "Our foundation", budget: 22,
    notes: "SAY: \"We took inspiration from the Booster Juice company, which makes similar beverages and has the feature of add-ons. We kept that idea, and it became our foundation: fresh fruit, your base, your extras.\"\nIdea provenance only: Booster Juice is Canadian, sells fresh smoothies with add-in boosters; we borrow the base-plus-extras idea, not the price. CUE calls its own add-ins \"extras\", never boosters (content/menu.js): bases are yogurt, fruit juice, fresh milk, coconut milk.\nOne click plays everything: the shovel digs three scoops, the three foundation stones drop in (Fresh fruit, Your base, Your extras), then the Booster Juice card slides in. No seed and no plant here: the seed drops on the next slide.",
    html: () => `
      <div class="pad" style="color:${INK4}">
        <div class="s-kicker">Plant the seed</div>
        <h2 class="s-title tt" style="font-size:118px;margin:6px 0 0">Our foundation</h2>
      </div>
      <svg class="dig" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
        <rect x="0" y="790" width="1920" height="290" fill="#9A6A3E"/>
        <rect x="0" y="848" width="1920" height="232" fill="#7E5228" opacity=".45"/>
        <rect x="0" y="790" width="1920" height="290" fill="url(#hx-b)" opacity=".22"/>
        ${ln4("M0 790 H1920", 5.5)}
        ${ln4("M-20 894 Q480 878 960 890 T1940 886", 2.5)}
        ${ln4("M-20 988 Q480 974 960 986 T1940 980", 2.5)}
        <clipPath id="holeclip"><rect class="holeclip" x="840" y="780" width="200" height="0"/></clipPath>
        <g class="hole" clip-path="url(#holeclip)">
          <path d="M782 790 Q775 850 788 908 Q777 962 802 1000 Q807 1024 834 1019 Q895 1032 940 1028 Q986 1033 1046 1020 Q1069 1025 1076 1002 Q1101 964 1091 906 Q1104 850 1096 790 Q1058 781 1014 789 Q976 782 940 787 Q904 782 868 790 Q822 781 782 790 Z" fill="#5E3A20"/>
          <path d="M782 790 Q775 850 788 908 Q777 962 802 1000 Q807 1024 834 1019 Q895 1032 940 1028 Q986 1033 1046 1020 Q1069 1025 1076 1002 Q1101 964 1091 906 Q1104 850 1096 790" fill="none" stroke="${INK4}" stroke-width="5.5" stroke-linejoin="round"/>
          <path d="M796 802 Q788 872 798 934 Q790 984 816 1002 Q940 1016 1062 1002 Q1088 982 1080 930 Q1090 868 1082 802 Q1020 792 940 798 Q860 791 796 802 Z" fill="#46280F"/>
          <path d="M812 824 Q806 890 814 940 Q940 952 1066 938 Q1073 888 1066 824 Q1016 814 940 818 Q866 812 812 824 Z" fill="#2C1706"/>
          <path d="M790 788 Q940 779 1090 788" fill="none" stroke="#C9A876" stroke-width="4" stroke-linecap="round" opacity=".5"/>
          <path d="M806 822 l7 16 M810 894 l-6 14 M822 956 l5 12 M1072 826 l-7 16 M1068 898 l6 14 M1056 960 l-4 10" fill="none" stroke="#3A2210" stroke-width="3" stroke-linecap="round" opacity=".7"/>
          <path d="M884 838 Q890 868 882 896 M992 844 Q984 872 994 902 M940 900 Q946 918 938 934" fill="none" stroke="#8A5A2E" stroke-width="3" stroke-linecap="round" opacity=".85"/>
          <ellipse cx="908" cy="952" rx="11" ry="7" fill="#8F8F86" stroke="${INK4}" stroke-width="2.5"/>
          <ellipse cx="1002" cy="920" rx="8" ry="6" fill="#A5A59C" stroke="${INK4}" stroke-width="2.5" opacity=".9"/>
        </g>
        ${stoneArt("st1", 944, 268, "#E8A33C", "Fresh fruit")}
        ${stoneArt("st2", 866, 280, "#F2D9C2", "Your base")}
        ${stoneArt("st3", 788, 292, "#BFE08A", "Your extras")}
        ${pileArt}
        ${[0,1,2,3,4,5,6,7,8].map(i => clumpArt(i, 1155, 575, 14 + (i % 3) * 7 + (i > 5 ? 3 : 0), 23 + i * 17)).join("")}
        ${dustArt}
        ${shovelArt}
      </svg>
      <div class="bj" style="${card("position:absolute;left:130px;top:560px;width:680px;padding:20px 30px;transform:rotate(-2deg);color:" + INK4)}">
        <div style="font-family:var(--font-display);font-weight:800;font-size:40px;line-height:1.1">Inspired by Booster Juice</div>
        <div style="font-family:var(--font-body);font-size:29px;line-height:1.32;margin-top:10px">They blend smoothies and let you add extras on top. We kept that idea: pick a base, then add your own extras.</div>
      </div>`,
    steps: [
      (el) => { // title in, then three scoops: raise, stab (dust), lever the soil out, swing over, tip it onto the pile
        const DX = 940, GY = 790, dig = el.querySelector(".dig"), hole = el.querySelector(".dig .hole"), pile = el.querySelector(".dig .pile"),
          shv = el.querySelector(".shv"), blade = el.querySelector(".shv-in"), soil = el.querySelector(".blade-soil");
        gsap.set(el.querySelectorAll(".pad > *"), { opacity: 0, y: 46 });
        const hc = el.querySelector(".holeclip"); gsap.set(hc, { attr: { x: 850, width: 180, height: 0 } });
        gsap.set(pile, { scaleX: 0.3, scaleY: 0.05, opacity: 0 });
        gsap.set(el.querySelectorAll(".clump, .pf, .stone"), { opacity: 0 });
        gsap.set(shv, { x: DX + 330, y: GY - 420, rotation: 32, svgOrigin: "0 0", opacity: 0 });
        gsap.set(blade, { rotation: 0, svgOrigin: "0 -50" });
        gsap.set(soil, { opacity: 0 });
        const ti = gsap.timeline().to(el.querySelectorAll(".pad > *"), { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power3.out" }, 0);
        const tl = gsap.timeline();
        const SX = [0.5, 0.8, 1], SY = [0.4, 0.72, 1], PX = [0.6, 0.82, 1], PY = [0.4, 0.72, 1];
        for (let k = 0; k < 3; k++) {
          const t = 0.3 + k * 1.3; // timeline is sped up below
          if (k === 0) tl.set(shv, { opacity: 1 }, t - 0.1).set(pile, { opacity: 1 }, t + 1.0);
          // wind-up: shovel lifts straight above the hole, blade tip down
          tl.to(shv, { x: DX, y: GY - 150, rotation: 14, duration: 0.3, ease: "power2.out" }, t)
            // stab: fast, straight down; the blade disappears into the pit
            .to(shv, { x: DX, y: GY + 58 + k * 26, rotation: 2, duration: 0.2, ease: "power4.in" }, t + 0.3)
            .add(() => Deck.ctx.sfx("thunk"), t + 0.49)
            .to(hc, { attr: { x: 782 + (1 - SX[k]) * 70, width: 316 - (1 - SX[k]) * 140, height: [90, 180, 262][k] }, duration: 0.3, ease: "power2.out" }, t + 0.49)
            // impact: ground jolt + dust puffs thrown out of the hole's edges
            .fromTo(dig, { y: 0, immediateRender: false }, { y: 5, duration: 0.05, yoyo: true, repeat: 3, ease: "none", immediateRender: false }, t + 0.49)
            .fromTo(el.querySelectorAll(".pf"), { opacity: 0.85, scale: 0.4, y: 0, transformOrigin: "50% 50%", immediateRender: false },
              { opacity: 0, scale: 1.9, y: -46, duration: 0.55, ease: "power2.out", stagger: 0.02, immediateRender: false }, t + 0.49)
            // lever: handle pulls back, soil piles onto the blade
            .set(soil, { opacity: 1 }, t + 0.66)
            .to(blade, { rotation: -16, duration: 0.2, ease: "power2.inOut" }, t + 0.62)
            // lift out of the pit, keeping the blade level so the soil stays on
            .to(shv, { x: DX + 60, y: GY - 40, rotation: 8, duration: 0.3, ease: "power2.out" }, t + 0.7)
            .to(blade, { rotation: 4, duration: 0.3, ease: "power1.out" }, t + 0.8)
            // swing over the pile in an arc
            .to(shv, { x: DX + 215, y: GY - 215, rotation: -6, duration: 0.3, ease: "sine.inOut" }, t + 1.0);
          // a few crumbs shake loose while the loaded blade swings over the pile
          tl.set(el.querySelectorAll(".scrum"), { opacity: 0.9, y: 0 }, t + 0.92)
            .to(el.querySelectorAll(".scrum"), { y: 34, opacity: 0, duration: 0.35, ease: "power1.in", stagger: 0.05 }, t + 1.04)
            // tip it out: blade snaps forward; three clumps of different sizes tumble onto the pile
            .to(blade, { rotation: 62, duration: 0.16, ease: "power3.in" }, t + 1.3)
            .set(soil, { opacity: 0 }, t + 1.36);
          [0, 1, 2].forEach((j) => {
            const c = el.querySelector(".cl" + (k * 3 + j));
            const dx = 40 + j * 34 + k * 24, land = 200 + j * 16;
            tl.set(c, { opacity: 1, x: 0, y: 0, rotation: 0 }, t + 1.34 + j * 0.03)
              .to(c, { keyframes: [{ x: dx * 0.55, y: -48 - j * 10, rotation: 100, ease: "sine.out", duration: 0.16 }, { x: dx + 30, y: land, rotation: 260, ease: "sine.in", duration: 0.26 }] }, t + 1.34 + j * 0.03)
              .set(c, { opacity: 0 }, t + 1.76 + j * 0.03);
          });
          tl.add(() => Deck.ctx.sfx("pop"), t + 1.74)
            .to(pile, { scaleX: PX[k], scaleY: PY[k], duration: 0.24, ease: "back.out(2)" }, t + 1.74);
          if (k < 2) tl.to(blade, { rotation: 0, duration: 0.25, ease: "power2.out" }, t + 1.55)
            .to(shv, { x: DX, y: GY - 150, rotation: 14, duration: 0.34, ease: "power2.inOut" }, t + 1.5);
        }
        const te = 0.3 + 2 * 1.3 + 1.6;
        tl.to(blade, { rotation: 0, duration: 0.2 }, te - 0.1)
          .to(shv, { x: 1310, y: GY + 22, rotation: 9, duration: 0.45, ease: "power2.inOut" }, te)                 // shovel ends planted in the pile
          .add(() => Deck.ctx.sfx("thunk"), te + 0.42);
        tl.timeScale(1.5);
        gsap.set(el.querySelector(".bj"), { opacity: 0 });
        const st = gsap.timeline();
        el.querySelectorAll(".stone").forEach((s, i) => {
          const at = 0.05 + i * 0.5;
          st.set(s, { opacity: 1 }, at)
            .fromTo(s, { y: -560, rotation: i % 2 ? -7 : 7 }, { y: 0, rotation: 0, duration: 0.4, ease: "power2.in" }, at)
            .add(() => Deck.ctx.sfx("thunk"), at + 0.38)
            .to(s, { scaleY: 0.86, duration: 0.07, yoyo: true, repeat: 1 }, at + 0.4);
        });
        const card = gsap.timeline()
          .set(el.querySelector(".bj"), { opacity: 1 }, 0)
          .from(el.querySelector(".bj"), { x: -580, duration: 0.7, ease: "power3.out" }, 0)
          .add(() => Deck.ctx.sfx("sparkle"), 0.25);
        // one click plays the whole story in the order we tell it: title, the Booster Juice inspiration, THEN the foundation (dig, lay the stones)
        return gsap.timeline().add(ti).add(card, 0.25).add(tl, ">0.5").add(st, ">0.05");
      }
    ]
  });

  // ---------------- 5. Why a drink? ----------------
  const band = (cls, w, bg, fg, h1, h2, y) => `<div class="${cls} fn" style="${card(`position:absolute;left:${130 + (1060 - w) / 2}px;top:${y}px;width:${w}px;height:132px;background:${bg};color:${fg};padding:20px 34px;display:flex;flex-direction:column;justify-content:center;`)}">
      <div style="font-family:var(--font-display);font-weight:800;font-size:46px;line-height:1.05">${h1}</div>
      <div style="font-family:var(--font-body);font-size:27px;line-height:1.2;margin-top:6px;opacity:.9">${h2}</div></div>`;
  const chev = (y) => `<svg class="fn-ch" viewBox="0 0 60 30" style="position:absolute;left:630px;top:${y}px;width:60px;height:30px;overflow:visible" aria-hidden="true"><path d="M6 4 L30 26 L54 4Z" fill="${INK4}"/></svg>`;
  Deck.add({
    n: 5, stage: "plant", title: "Why a drink?", budget: 30,
    notes: "SAY: \"When we were choosing a new product or service, we thought about what we all commonly consume as consumers: food and beverage. And because we have limited time as university students, a beverage is the fitting choice: it lets us use a small, concise sample that includes every one of you, CUHK.\"\nClick 1 food and drink (the seed drops into the soil), click 2 beverages, click 3 CUHK (the seed just sits in the soil, waiting for water: the plant only grows in the next section).\nBooster Juice comes right after this on the next slide (Our foundation).",
    html: () => `${Kit.earth(200, "#9A6A3E")}
      <div class="pad" style="color:${INK4}">
        <div class="s-kicker">Plant the seed</div>
        <h2 class="s-title tt" style="font-size:132px;margin:6px 0 0">Why a drink?</h2>
      </div>
      ${band("fn1", 1060, CREAM, INK4, "Food and drink", "The one thing we all consume.", 320)}${chev(458)}
      ${band("fn2", 800, "#BFE08A", INK4, "Drinks", "Students have little time. A drink is quick.", 498)}${chev(634)}
      ${band("fn3", 540, RED, CREAM, "CUHK", "A small campus that includes all of you.", 676)}
      ${Kit.sprout(-1, 0)}`,
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".fn, .fn-ch"), { opacity: 0 });
        const tl = gsap.timeline().from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" });
        Kit.sproutGrow(el, tl, 0.8, false, 0); // the seed drops into the soil
        return stamp(el, ".fn1", tl, 0.4);
      },
      (el) => {
        const tl = gsap.timeline().fromTo(el.querySelector(".fn-ch"), { opacity: 0 }, { opacity: 1, duration: 0.2 });
        return stamp(el, ".fn2", tl, 0.1);
      },
      (el) => {
        const tl = gsap.timeline().fromTo(el.querySelectorAll(".fn-ch"), { opacity: 0 }, { opacity: 1, duration: 0.2 });
        stamp(el, ".fn3", tl, 0.1);
        return tl;
      }
    ]
  });

  // ---------------- 5.5. Why CUHK, why now ----------------
  const crowd = () => {
    const cols = ["#FFF1DD", "#F2C9A0", "#EFD27A", "#BFE08A", "#F7B8A2"];
    return `<svg class="crowd" viewBox="0 0 1160 110" style="position:absolute;left:130px;top:766px;width:1160px;height:110px;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">${[...Array(22)].map((_, i) => {
      const x = 28 + i * 52, you = i === 15, h = 40 + ((i * 7) % 3) * 6;
      return `<g class="pp-p${you ? " you" : ""}" style="transform-box:fill-box;transform-origin:50% 100%"><path d="M${x - 15} 108 Q${x - 15} ${108 - h} ${x} ${108 - h} Q${x + 15} ${108 - h} ${x + 15} 108Z" fill="${you ? RED : cols[i % 5]}" stroke="${INK4}" stroke-width="3.5"/><circle cx="${x}" cy="${108 - h - 17}" r="15" fill="${you ? RED : cols[(i + 2) % 5]}" stroke="${INK4}" stroke-width="3.5"/></g>`;
    }).join("")}</svg>
    <div class="you-tag" style="${card("position:absolute;left:" + (130 + 28 + 15 * 52) + "px;top:716px;transform:translateX(-50%);padding:4px 20px 6px;border-radius:14px;font-family:var(--font-display);font-weight:800;font-size:32px;white-space:nowrap;color:" + RED)}">that's you<svg viewBox="0 0 30 16" style="position:absolute;left:50%;bottom:-17px;width:30px;height:16px;margin-left:-15px"><path d="M2 0 L15 14 L28 0" fill="${CREAM}" stroke="${INK4}" stroke-width="4.5" stroke-linejoin="round"/><path d="M0 -3 H30" stroke="${CREAM}" stroke-width="7"/></svg></div>`;
  };
  Kit.content({
    n: 5.5, stage: "plant", title: "Why CUHK, why now", kicker: "A small sample that includes you", titleSize: 88, budget: 30,
    pointsStyle: "max-width:38ch;gap:14px;font-size:33px",
    points: [
      "About <b>25,000</b> people on campus every day, and <b>all of you</b> are in our sample.",
      "The old YIA café sold smoothies at <b>HK$25</b>. It closed, so <b>0</b> smoothie stalls remain.",
      "Health drinks in Hong Kong and the GBA grow <b>4.9%</b> a year."
    ],
    source: "CUHK Facts & Figures; CUHK Finance Office outlet list + our interviews; CRI (4.9%/yr to 2028)",
    extraHTML: `${Kit.earth(200, "#9A6A3E")}${crowd()}${Kit.sprout(0, 0)}`,
    onEnter: (el, tl) => { gsap.set(el.querySelectorAll(".pp-p, .you-tag"), { opacity: 0 }); },
    onPoints: (el, tl) => {
      tl.set(el.querySelectorAll(".pp-p, .you-tag"), { opacity: 1 }, 0.3)
        .fromTo(el.querySelectorAll(".pp-p"), { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.035 }, 0.3)
        .fromTo(el.querySelector(".you-tag"), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "back.out(2)" }, 1.1);
    },
    notes: "SAY: \"CUHK is a small, close population, and it includes every one of you. About 25,000 people are on campus every day, and none can buy a fresh smoothie today: the old YIA café sold them at about HK$25 and closed. Health drinks are also growing about 4.9% a year across Hong Kong and the GBA.\"\nSources: CUHK Facts & Figures (18,438 undergrads, 4,650 postgrads, 8,990 staff, roughly 25,000 to 32,000 on campus daily); CUHK Finance Office outlet list + our interviews; CRI report (4.9%/yr to 2028). Sha Tin is HK's most populous district but only 7.7% are aged 15 to 24 (C&SD 2025): the young market is the campus itself.\nClick 1 title, click 2 the points and the crowd walks in."
  });

  // ---------------- 6. Where CUHK drinks now (bars are stalks) ----------------
  const stalkRows = () => {
    const sh = (k) => ((CONTENT.data["02_shops_used"] || []).find(r => r.shop === k) || { share: 0 }).share;
    return [
      { k: "canteens", label: "Canteens", v: sh("canteens"), kind: "every" }, { k: "vending", label: "Vending", v: sh("vending"), kind: "every" },
      { k: "uc_boba", label: "UC Boba", v: sh("uc_boba"), kind: "spec" }, { k: "cafe_tolo", label: "Café Tolo", v: sh("cafe_tolo"), kind: "spec" },
      { k: "cc_kunkle", label: "Kunkle", v: sh("cc_kunkle"), kind: "spec" }, { k: "smoothie", label: "Smoothies", v: 0, kind: "none" }];
  };
  function stalks() {
    const K = 560;
    const leaf = (s) => `M0 0 C${-34 * s} ${-26 * s} ${-84 * s} ${-18 * s} ${-96 * s} ${22 * s} C${-56 * s} ${34 * s} ${-18 * s} ${28 * s} 0 0Z`;
    return `<svg class="stalks" viewBox="0 0 1200 760" style="position:absolute;left:100px;top:200px;width:1200px;height:760px;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">${stalkRows().map((r, i) => {
      const cx = 130 + i * 195, h = Math.max(r.v * K / 0.78 * 0.78, 0), top = 680 - h, col = r.kind === "every" ? "#3F8F3F" : "#8CCB5C", lc = r.kind === "every" ? "#7CC96A" : "#C4E79A";
      const lab = `<g class="st-lab"><rect x="${cx - 84}" y="702" width="168" height="48" rx="12" fill="${CREAM}" stroke="${INK4}" stroke-width="3.5"/><text x="${cx}" y="736" text-anchor="middle" font-family="Hanken Grotesk, sans-serif" font-weight="700" font-size="26" fill="${INK4}">${r.label}</text></g>`;
      if (r.kind === "none") return `<g class="st st-none">${lab}<g class="st-tip"><ellipse cx="${cx}" cy="662" rx="22" ry="14" fill="#3A2A1C" stroke="${INK4}" stroke-width="4"/><path d="M${cx} 646 V 560" stroke="${INK4}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round" fill="none"/><text x="${cx}" y="530" text-anchor="middle" font-family="Fraunces, serif" font-weight="800" font-size="46" fill="${RED}">0%</text></g></g>`;
      const sp = r.kind === "spec", R = 34 + r.v * 62, cy = top - R * 0.15;
      const circs = [[cx - R * 0.68, cy + R * 0.28, R * 0.66], [cx + R * 0.68, cy + R * 0.28, R * 0.66], [cx, cy - R * 0.25, R * 0.82]];
      const trunk = `M${cx - 16} 680 C${cx - 14} ${680 - h * 0.5} ${cx - 8} ${top + 20} ${cx - 7} ${top + 6} L${cx + 7} ${top + 6} C${cx + 8} ${top + 20} ${cx + 14} ${680 - h * 0.5} ${cx + 16} 680Z`;
      return `<g class="st ${sp ? "st-spec" : "st-every"}" data-h="${h.toFixed(0)}">${lab}
        <path class="st-stem" d="${trunk}" fill="#8A5A2E"/><path class="st-stem2" d="${trunk}" fill="url(#hx-a)" opacity=".3"/>
        <g class="st-tip"><g class="st-can" style="transform-box:fill-box;transform-origin:50% 100%">
          ${circs.map(([x, y, rr]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${INK4}" stroke="${INK4}" stroke-width="9"/>`).join("")}
          ${circs.map(([x, y, rr]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${col}"/>`).join("")}
          ${circs.map(([x, y, rr]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="url(#hx-b)" opacity=".22"/>`).join("")}
          <path d="M${(cx - R * 0.3).toFixed(1)} ${(cy - R * 0.5).toFixed(1)} q${(R * 0.18).toFixed(1)} ${(-R * 0.22).toFixed(1)} ${(R * 0.42).toFixed(1)} ${(-R * 0.1).toFixed(1)}" stroke="${lc}" stroke-width="6" stroke-linecap="round" fill="none"/></g>
        <text x="${cx}" y="${(cy - R * 1.1 - 12).toFixed(1)}" text-anchor="middle" font-family="Fraunces, serif" font-weight="800" font-size="50" fill="${INK4}">${Math.round(r.v * 100)}%</text></g>
        <path class="st-out" d="${trunk}" fill="none" stroke="${INK4}" stroke-width="4.5" stroke-linejoin="round"/></g>`;
    }).join("")}</svg>`;
  }
  const legend = `<div class="lg" style="position:absolute;left:640px;top:330px;display:grid;gap:12px;font-family:var(--font-body);font-weight:600;font-size:30px;color:${INK4}">
    <div><span style="display:inline-block;width:26px;height:26px;border-radius:8px;background:#3F8F3F;border:3.5px solid ${INK4};vertical-align:-3px;margin-right:12px"></span>Everyday drinks</div>
    <div><span style="display:inline-block;width:26px;height:26px;border-radius:8px;background:#92CE62;border:3.5px solid ${INK4};vertical-align:-3px;margin-right:12px"></span>Specialist drinks</div></div>`;
  Deck.add({
    n: 6, stage: "plant", title: "Where CUHK drinks now", budget: 45,
    notes: "SAY: \"Through our survey we found that the beverage services on campus, like Cafe Tolo, CC Kunkle and UC Boba, are widely used. But the most popular by far are non-specialist drinks: canteen drinks and vending machines. That does not mean specialist drinks like boba or smoothies have no fans. It shows they are not making a big enough impact or attraction on campus.\"\nShares come from 02_shops_used.csv (share of respondents who used each, n = 51 answering): canteens 78%, vending 61%, UC Boba 31%, Café Tolo 20%, CC Kunkle 14%.\nClick 1 the everyday stalks, click 2 the specialist stalks, click 3 the takeaway.",
    html: () => `${Kit.earth(200, "#9A6A3E")}
      <div class="pad" style="color:${INK4}">
        <div class="s-kicker">What our survey found</div>
        <h2 class="s-title tt" style="font-size:104px;margin:6px 0 0">Where CUHK drinks now</h2>
      </div>
      ${stalks()}${legend}
      <div class="take" style="${card("position:absolute;left:110px;top:915px;width:640px;padding:20px 30px;transform:rotate(-2deg);font-family:var(--font-display);font-weight:800;font-size:42px;line-height:1.1;color:" + INK4)}">Everyday drinks win.<br><span style="color:${RED}">Specialists barely register.</span></div>
      ${Kit.sprout(0, 0)}`,
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".st-spec, .st-none, .lg, .take"), { opacity: 0 });
        const tl = gsap.timeline().from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" });
        el.querySelectorAll(".st-every").forEach((g, i) => {
          const h = +g.dataset.h;
          tl.from(g.querySelector(".st-stem"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.8, ease: "power3.out" }, 0.3 + i * 0.25)
            .from(g.querySelector(".st-stem2"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.8, ease: "power3.out" }, 0.3 + i * 0.25)
            .from(g.querySelector(".st-out"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.8, ease: "power3.out" }, 0.3 + i * 0.25)
            .from(g.querySelector(".st-tip"), { y: h, duration: 0.8, ease: "power3.out" }, 0.3 + i * 0.25).from(g.querySelector(".st-can"), { scale: 0.3, transformOrigin: "50% 100%", duration: 0.8, ease: "back.out(1.5)" }, 0.3 + i * 0.25)
            .add(() => Deck.ctx.sfx("pop"), 0.9 + i * 0.25);
        });
        return tl;
      },
      (el) => {
        const tl = gsap.timeline();
        tl.set(el.querySelectorAll(".lg"), { opacity: 1 }, 0).from(el.querySelectorAll(".lg > div"), { x: -20, opacity: 0, stagger: 0.1, duration: 0.3 }, 0);
        el.querySelectorAll(".st-spec").forEach((g, i) => {
          const h = +g.dataset.h;
          tl.set(g, { opacity: 1 }, 0.1 + i * 0.2)
            .from(g.querySelector(".st-stem"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, ease: "power3.out" }, 0.1 + i * 0.2)
            .from(g.querySelector(".st-stem2"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, ease: "power3.out" }, 0.1 + i * 0.2)
            .from(g.querySelector(".st-out"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, ease: "power3.out" }, 0.1 + i * 0.2)
            .from(g.querySelector(".st-tip"), { y: h, duration: 0.6, ease: "power3.out" }, 0.1 + i * 0.2).from(g.querySelector(".st-can"), { scale: 0.3, transformOrigin: "50% 100%", duration: 0.6, ease: "back.out(1.5)" }, 0.1 + i * 0.2)
            .add(() => Deck.ctx.sfx("pop"), 0.5 + i * 0.2);
        });
        tl.set(el.querySelector(".st-none"), { opacity: 1 }, 0.8).from(el.querySelector(".st-none"), { y: -40, duration: 0.4, ease: "bounce.out" }, 0.8);
        return tl;
      },
      (el) => {
        const tl = gsap.timeline().set(el.querySelector(".take"), { opacity: 1 }, 0).from(el.querySelector(".take"), { scale: 0.6, rotate: 6, duration: 0.45, ease: "back.out(2)" }, 0).add(() => Deck.ctx.sfx("thunk"), 0.2);
        return tl;
      }
    ]
  });

  // ---------------- 6.3 The gap ----------------
  const sign = (cls, cx, h1, h2, tilt) => `<div class="${cls} sg" style="position:absolute;left:${cx - 190}px;top:420px;width:380px;height:460px;transform-origin:50% 100%">
      <div class="sg-post" style="position:absolute;left:156px;top:210px;width:68px;height:250px;background:#8A5A2E;border:5px solid ${INK4};border-radius:8px;transform-origin:50% 100%"></div>
      <div class="sg-board" style="${card(`position:absolute;left:0;top:0;width:380px;height:250px;padding:22px 26px;transform:rotate(${tilt}deg);transform-origin:50% 100%;`)}">
        <div style="font-family:var(--font-display);font-weight:800;font-size:52px;line-height:1;color:${INK4}">${h1}</div>
        <div style="font-family:var(--font-body);font-size:29px;line-height:1.22;margin-top:12px;color:${INK4}">${h2}</div></div></div>`;
  const lk = (item) => Math.round(((CONTENT.data["02_likert_summary"] || []).find(r => r.item === item) || { pct_agree: 0 }).pct_agree * 100);
  Deck.add({
    n: 6.3, stage: "plant", title: "The gap", budget: 30,
    notes: "SAY: \"That is the gap. We can fill it with a specialist beverage, while also meeting the rise in health consciousness and the need for smartly priced products on a student budget. None of the beverage specialists on CUHK are tapping into that bigger need, and we believe we can fulfil it.\"\nHealth: 55% agree smoothies are healthier than campus drinks (02_likert_summary). Price: median usual spend is only HK$10 (03_price_summary). Fresh: 58% agree they would pay more for fresh (02_likert_summary). Note: in the 100-point allocation, health is 14% vs taste 28%, so say 'health-conscious', not 'health first'; taste still leads.\nClick 1 the three signposts, click 2 the takeaway.",
    html: () => `${Kit.earth(200, "#9A6A3E")}
      <div class="pad" style="color:${INK4}">
        <div class="s-kicker">Where we fit</div>
        <h2 class="s-title tt" style="font-size:112px;margin:6px 0 14px">The gap in the market</h2>
        <div class="s-sub" style="font-size:36px;max-width:36ch">Specialist drinks aren't tapping into any of these three needs.</div>
      </div>
      ${sign("sg1", 330, "Healthy", lk("Smoothies healthier than campus drinks") + "% agree smoothies are healthier than campus drinks.", -3)}
      ${sign("sg2", 750, "Smart price", "Median usual spend is just HK$10. Student budgets are tight.", 2)}
      ${sign("sg3", 1170, "Fresh", lk("Would pay more for fresh") + "% would pay more for fresh.", -2)}
      <div class="open" style="${card(`position:absolute;left:400px;top:730px;padding:10px 34px;background:${RED};color:${CREAM};border-radius:16px;transform:rotate(-3deg);font-family:var(--font-display);font-weight:800;font-size:50px;white-space:nowrap`)}">Open plot. We'll fill it.</div>
      ${Kit.sprout(0, 0)}`,
    steps: [
      (el) => {
        gsap.set(el.querySelector(".open"), { opacity: 0 });
        const tl = gsap.timeline().from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" });
        el.querySelectorAll(".sg").forEach((g, i) => {
          tl.from(g.querySelector(".sg-post"), { scaleY: 0, duration: 0.35, ease: "power3.out" }, 0.4 + i * 0.35)
            .from(g.querySelector(".sg-board"), { y: -60, opacity: 0, rotate: "+=14", duration: 0.4, ease: "back.out(2)" }, 0.55 + i * 0.35)
            .add(() => Deck.ctx.sfx("thunk"), 0.6 + i * 0.35);
        });
        return tl;
      },
      (el) => {
        const tl = gsap.timeline().set(el.querySelector(".open"), { opacity: 1 }, 0).from(el.querySelector(".open"), { scale: 0.5, duration: 0.45, ease: "back.out(2.4)" }, 0);
        return tl;
      }
    ]
  });

  // ---------------- 6.6 The catch ----------------
  Deck.add({
    n: 6.6, stage: "plant", title: "The catch", budget: 30,
    notes: "SAY: \"A small problem can arise: the most popular competing drinks are cheap as an add-on to a meal, and they win on convenience because they are so easy to reach. So we must match that: smoothies that are fairly priced for their quality, and highly convenient in both location and time.\"\nPlace and time are the next sections: pick-up at the YIA Building and order-ahead on the phone (the app Order #1 came from). Don't give numbers here, they come later.\nClick 1 their edge, click 2 our match: the seesaw levels. Next: Water, where the watering can finally arrives.",
    html: () => `${Kit.earth(200, "#9A6A3E")}
      <div class="pad" style="color:${INK4}">
        <div class="s-kicker">The honest risk</div>
        <h2 class="s-title tt" style="font-size:124px;margin:6px 0 14px">The catch</h2>
        <div class="s-sub" style="font-size:36px;max-width:34ch">Canteen and vending drinks are cheap with a meal and right there.</div>
      </div>
      <svg class="pivot" viewBox="0 0 140 190" style="position:absolute;left:620px;top:700px;width:140px;height:190px;overflow:visible" aria-hidden="true"><path d="M70 6 L130 186 H10Z" fill="#8A5A2E" stroke="${INK4}" stroke-width="5" stroke-linejoin="round"/></svg>
      <div class="plank" style="position:absolute;left:90px;top:690px;width:1200px;height:26px;background:#C98A4B;border:5px solid ${INK4};border-radius:10px;transform-origin:50% 50%;transform:rotate(0deg)">
        <div class="c1" style="${card("position:absolute;left:40px;bottom:21px;width:470px;height:230px;padding:22px 28px;")}">
          <div style="font-family:var(--font-body);font-weight:700;font-size:28px;color:${RED}">Their edge</div>
          <div style="font-family:var(--font-display);font-weight:800;font-size:44px;line-height:1.08;margin-top:6px;color:${INK4}">Cheap with a meal. Right there.</div></div>
        <div class="c2" style="${card("position:absolute;right:40px;bottom:21px;width:470px;height:230px;padding:22px 28px;background:#CFEBA3;")}">
          <div style="font-family:var(--font-body);font-weight:700;font-size:28px;color:${RED}">Our match</div>
          <div style="font-family:var(--font-display);font-weight:800;font-size:44px;line-height:1.08;margin-top:6px;color:${INK4}">Fair price for the quality. Close in place and time.</div></div>
      </div>
      ${Kit.sprout(0, 0)}`,
    steps: [
      (el) => {
        gsap.set(el.querySelector(".c2"), { opacity: 0 });
        return gsap.timeline().from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" })
          .from(el.querySelector(".pivot"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.4, ease: "power3.out" }, 0.3)
          .from(el.querySelector(".plank"), { opacity: 0, y: 30, duration: 0.5, ease: "power2.out" }, 0.5)
          .from(el.querySelector(".c1"), { y: -320, duration: 0.5, ease: "power2.in" }, 0.9)
          .add(() => Deck.ctx.sfx("thunk"), 1.38)
          .to(el.querySelector(".c1"), { scaleY: 0.92, transformOrigin: "50% 100%", duration: 0.08, yoyo: true, repeat: 1 }, 1.4)
          .to(el.querySelector(".plank"), { rotate: -8, duration: 0.2, ease: "power2.in" }, 1.4)
          .to(el.querySelector(".plank"), { rotate: -5, duration: 0.9, ease: "elastic.out(1,0.35)" }, 1.6);
      },
      (el) => {
        const tl = gsap.timeline().set(el.querySelector(".c2"), { opacity: 1 }, 0)
          .from(el.querySelector(".c2"), { y: -420, duration: 0.5, ease: "power2.in" }, 0)
          .add(() => Deck.ctx.sfx("thunk"), 0.48)
          .to(el.querySelector(".c2"), { scaleY: 0.92, transformOrigin: "50% 100%", duration: 0.08, yoyo: true, repeat: 1 }, 0.5)
          .to(el.querySelector(".plank"), { rotate: 5, duration: 0.2, ease: "power2.in" }, 0.5)
          .to(el.querySelector(".plank"), { rotate: 0, duration: 1.3, ease: "elastic.out(1,0.3)" }, 0.7);
        return tl;
      }
    ]
  });
})();
