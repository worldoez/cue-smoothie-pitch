/* Product, the poster wall (n 12.35): the Golden Hour signatures as printed posters on the wall.
   Berry Dusk and Mango Sunrise are the risograph posters (assets/img/posters/berry-dusk.jpg and
   mango-sunrise.jpg; sources in ARTIFACTS/). Peach Cloud would use the product print (assets/img/products/). To swap in more
   posters, change POSTERS below. The sticker on each poster shows the survey share of the drink's two
   fruits, read through PCT() from content/data.js (04_fruit): never typed by hand. */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32", PAPER = "#F8EBDA";
  const DATA = () => (window.CONTENT || {}).data || {};
  const MENU = () => (window.CONTENT || {}).menu || {};
  const PCT = (key) => {
    const r = (DATA()["04_fruit"] || []).find((x) => x.key === key) || {};
    return r.pct == null ? null : Math.round(r.pct * 100);
  };
  const fruitName = (key) => ((MENU().fruits || []).find((f) => f.key === key) || {}).name || key;

  // Left, hero (centre, bigger), right. rot = tilt in degrees; tape = colour of the two tape strips.
  const POSTERS = [
    { drink: "Mango Sunrise", img: "../assets/img/posters/mango-sunrise.jpg", ratio: 1162 / 1560, h: 600, top: 300, rot: -2.5, tape: "#F6C27A" },
    { drink: "Berry Dusk",    img: "../assets/img/posters/berry-dusk.jpg",     ratio: 1144 / 1560, h: 600, top: 300, rot: 2, tape: "#C9B6E8" }
  ];
  const GAP = 150;
  const widths = POSTERS.map((p) => Math.round(p.h * p.ratio));
  const startX = Math.round((1920 - (widths.reduce((a, b) => a + b, 0) + GAP * 2)) / 2);

  function sticker(p) {
    const d = (MENU().drinks || []).find((x) => x.name === p.drink) || {};
    const txt = (d.fruits || [])
      .map((k) => [fruitName(k), PCT(k)])
      .filter((x) => x[1] != null)
      .sort((a, b) => b[1] - a[1])
      .map(([n, v]) => `${n} <b>${v}%</b>`)
      .join(" + ");
    return txt;
  }

  Deck.add({
    n: 12.35, stage: "blend", title: "The poster wall", budget: 30,
    notes: "The Golden Hour signatures, printed like posters. Mango Sunrise and Berry Dusk are two of the layered drinks built on the fruits our survey picked most: mango 73%, strawberry 60%. Each sticker shows the survey share of that drink's two fruits. These are the faces of CUE: we print them as posters for the YIA spot and the menu board.",
    html: () => {
      let x = startX;
      const cards = POSTERS.map((p, i) => {
        const w = widths[i], left = x; x += w + GAP;
        const st = sticker(p);
        return `<div class="poster" data-i="${i}" style="position:absolute;left:${left}px;top:${p.top}px;width:${w}px;height:${p.h}px;transform:rotate(${p.rot}deg);transform-origin:50% 0">
          <div style="position:absolute;left:-14px;top:-18px;width:120px;height:36px;background:${p.tape};opacity:.85;transform:rotate(-14deg);z-index:3;box-shadow:0 2px 0 rgba(37,41,43,.12)"></div>
          <div style="position:absolute;right:-14px;top:-18px;width:120px;height:36px;background:${p.tape};opacity:.85;transform:rotate(12deg);z-index:3;box-shadow:0 2px 0 rgba(37,41,43,.12)"></div>
          <img src="${p.img}" alt="${p.drink} poster" style="display:block;width:100%;height:100%;object-fit:cover;border:6px solid ${CREAM};box-sizing:border-box;box-shadow:0 14px 0 rgba(37,41,43,.2)">
          ${st ? `<div class="sticker" style="position:absolute;left:50%;top:calc(100% + 26px);transform:translateX(-50%);width:max-content;max-width:${w + 120}px;text-align:center;background:${PAPER};border:4px solid ${INK};border-radius:18px;padding:8px 24px 10px;color:${INK};z-index:4;opacity:0">
            <div style="font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:32px;line-height:1.1">${p.drink}</div>
            <div style="font-size:26px;font-weight:600;line-height:1.25;white-space:nowrap">${st}</div></div>` : ""}
        </div>`;
      }).join("");
      return `<div style="position:absolute;inset:0;color:${INK}">
        <div class="s-kicker" style="position:absolute;left:130px;top:106px;color:${STRAW}">Product: the signatures</div>
        <h2 class="s-title" style="position:absolute;left:130px;top:146px;font-size:96px;margin:0;color:${INK}">Poster-ready drinks</h2>
        ${cards}
      </div>`;
    },
    steps: [
      (el) => {
        const tl = gsap.timeline();
        tl.from(el.querySelectorAll(".s-kicker,.s-title"), { y: 46, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0);
        el.querySelectorAll(".poster").forEach((p, i) => {
          const at = 0.25 + i * 0.28;
          tl.from(p, { y: -90, opacity: 0, scale: 1.12, duration: 0.5, ease: "back.out(1.5)" }, at)
            .add(() => Deck.ctx.sfx("pop"), at + 0.25);
        });
        tl.fromTo(el.querySelectorAll(".sticker"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "back.out(1.7)", stagger: 0.12 }, 1.1);
        return tl;
      }
    ]
  });
})();
