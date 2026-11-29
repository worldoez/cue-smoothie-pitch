/* Promotion: the three posters get posted one per click (deck v3). Sits after slide 19, before the evidence slide.
   Posters are the team's AI-made art in ARTIFACTS/ (compressed copies in assets/img/posters/). */
(function () {
  const posters = [
    { src: "buddy-bundle.jpg",   alt: "CUHK Buddy Bundle: buy 2, get 10% off, 14:00 to 17:00 with CUHK ID", rot: -3.2, x: 130,  y: 215, tape: "#EFC94C" },
    { src: "skip-the-queue.jpg", alt: "Skip the queue: scan to order, no app download, pick up at YIA",    rot: 1.6,  x: 700,  y: 190, tape: "#EE8A78" },
    { src: "chill-hangout.jpg",  alt: "Your chill hangout spot: cozy seating, mellow playlist",             rot: -1.8, x: 1270, y: 220, tape: "#9EC9D3" }
  ];
  const W = 520, Hh = 780; // 2:3
  Deck.add({
    n: 19.5, stage: "serve", title: "Promotion: the posters", budget: 50, music: "brand", musicVol: 0.12,
    notes: "Click 1: Buddy Bundle (buy 2, get 10% off, 14:00-17:00, CUHK ID).\nClick 2: Skip the queue (scan to order, no app download, pick up at YIA).\nClick 3: Chill hangout spot (cozy seating, mellow playlist).\nThe brand jingle will play under this slide once assets/audio/brand-song.mp3 exists. Note: the QR printed on the poster is AI art and will not scan; use the live QR on the order slide.",
    html: () => `
      <div class="pad" style="inset:118px 130px auto"><div class="s-kicker" style="font-size:34px">Promotion</div>
        <h2 class="s-title" style="font-size:84px;margin-top:4px">Posted around campus.</h2></div>
      ${posters.map((p, i) => `
        <div class="poster" data-i="${i}" style="position:absolute;left:${p.x}px;top:${p.y + 40}px;width:${W}px;height:${Hh}px;transform:rotate(${p.rot}deg)">
          <img src="../assets/img/posters/${p.src}" alt="${p.alt}" style="width:100%;height:100%;display:block;object-fit:cover;border:10px solid #FFF1DD;border-radius:6px;box-sizing:border-box;filter:drop-shadow(0 22px 22px rgba(37,41,43,.38))">
          <span class="tape" style="position:absolute;left:50%;top:-22px;width:150px;height:46px;margin-left:-75px;background:${p.tape};opacity:.88;transform:rotate(${-p.rot * 1.5 + 2}deg);box-shadow:inset 0 0 0 2px rgba(37,41,43,.35)"></span>
        </div>`).join("")}`,
    steps: [
      (el) => { gsap.set(el.querySelectorAll(".poster"), { opacity: 0 }); return gsap.timeline().from(el.querySelector(".pad"), { y: -40, opacity: 0, duration: 0.5, ease: "power2.out" }); },
      ...posters.map((p, i) => (el) => {
        const e = el.querySelector(`.poster[data-i="${i}"]`);
        return gsap.timeline()
          .add(() => Deck.ctx.sfx("whoosh"), 0)
          .fromTo(e, { opacity: 1, scale: 1.45, y: -120, rotate: p.rot + (i % 2 ? 9 : -9) }, { scale: 1, y: 0, rotate: p.rot, duration: 0.32, ease: "power3.in" }, 0)
          .add(() => Deck.ctx.sfx("thunk"), 0.32)
          .to(e, { y: 8, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" }, 0.32)
          .from(e.querySelector(".tape"), { scale: 0, opacity: 0, duration: 0.18, ease: "back.out(3)" }, 0.34);
      })
    ]
  });
})();
