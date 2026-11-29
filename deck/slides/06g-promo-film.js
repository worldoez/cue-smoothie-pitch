/* Promotion: the 15-second CUE reel (deck v4). Sits after the posters (19.5), before the Buddy Bundle (19.6).
   The video carries the brand song itself, so the slide's background loop is off and the video plays WITH sound
   on the first click (a user gesture, so the browser allows it). If the browser blocks sound it falls back to muted
   and a click on the phone unmutes. Source film: ad/pieces/cue-ad-paper (cut-paper style), copy at assets/video/. */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", RED = "#B83A32";
  const VIDEO = "../assets/video/cue-promo.mp4", POSTER = "../assets/video/cue-promo-poster.jpg";
  const points = [
    "A 15-second vertical reel made to stop the scroll.",
    "Our song does the selling: I want CUE, you want CUE.",
    "It ends on the logo, so people know where to go."
  ];
  Deck.add({
    n: 19.55, stage: "serve", title: "Promotion: the film", budget: 20, music: "none",
    notes: "Click 1: the CUE reel plays with sound (about 15 s). The brand song is the voice of the ad: the whole chorus 'I want CUE, you want CUE, "
      + "fresh smoothies made for you' lands inside it, and the ad ends on the logo.\n"
      + "Click 2: the three reasons. Do not talk over the chorus; start speaking when the logo appears.\n"
      + "If the sound is blocked the film plays muted: click the phone once to unmute.\n"
      + "File: assets/video/cue-promo.mp4 (source film in ad/pieces/cue-ad-paper). Hook claims on screen are jokes, no survey numbers here.",
    html: () => `
      <div class="pf" style="position:absolute;inset:0;color:${INK}">
        <div class="pad" style="inset:118px auto auto 130px;width:900px">
          <div class="s-kicker" style="font-size:34px">Promotion</div>
          <h2 class="s-title pf-title" style="font-size:104px;margin:6px 0 44px;line-height:1.02">Made to get stuck in your head.</h2>
          <ul class="pf-pts" style="list-style:none;margin:0;padding:0">
            ${points.map(t => `<li class="pf-pt" style="font-size:40px;line-height:1.25;margin:0 0 26px;padding-left:44px;position:relative;max-width:820px">
              <i style="position:absolute;left:0;top:14px;width:20px;height:20px;border-radius:50%;background:${RED}"></i>${t}</li>`).join("")}
          </ul>
        </div>
        <div class="pf-phone" style="position:absolute;left:1190px;top:62px;width:540px;height:956px;border-radius:64px;background:${INK};padding:18px;box-sizing:border-box;box-shadow:0 30px 40px rgba(37,41,43,.35);transform:rotate(2deg);cursor:pointer">
          <div style="position:relative;width:100%;height:100%;border-radius:46px;overflow:hidden;background:#F6E3A1">
            <video class="pf-video" src="${VIDEO}" poster="${POSTER}" playsinline muted preload="auto" style="width:100%;height:100%;object-fit:cover;display:block"></video>
            <div class="pf-play" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:22px;background:rgba(37,41,43,.28)">
              <div style="width:150px;height:150px;border-radius:50%;background:${CREAM};display:flex;align-items:center;justify-content:center;box-shadow:0 10px 22px rgba(37,41,43,.3)">
                <div style="margin-left:14px;border-left:50px solid ${RED};border-top:32px solid transparent;border-bottom:32px solid transparent"></div></div>
              <div style="font-family:var(--font-display);font-weight:800;font-size:34px;color:${CREAM};text-shadow:0 2px 8px rgba(37,41,43,.6)">click to play, sound on</div>
            </div>
            <div class="pf-hint" style="position:absolute;left:0;right:0;bottom:26px;text-align:center;font-size:26px;font-weight:700;color:${CREAM};text-shadow:0 2px 8px rgba(37,41,43,.7);opacity:0">sound blocked: click the phone, or press any key</div>
          </div>
      </div>`,
    ambient: (el) => {
      const v = el.querySelector(".pf-video"), tl = gsap.timeline(), kill = tl.kill.bind(tl);
      // the slide DOM is thrown away on leave; a detached video keeps playing, so stop it when the engine kills the ambient timeline
      const phone = el.querySelector(".pf-phone");
      // Sound blocked (no user activation, e.g. presenter driven by the phone remote): the film
      // still plays muted, and ANY next interaction on the laptop — a key, a click anywhere —
      // unmutes it, so the presenter never needs a precise click on the phone.
      const unmute = () => {
        if (!el.isConnected || !v.muted) return;
        v.muted = false; v.volume = 0.9;
        try { v.play(); } catch (e) {}
        gsap.set(el.querySelector(".pf-hint"), { opacity: 0 });
      };
      const onInteract = () => unmute();
      document.addEventListener("pointerdown", onInteract, true);
      document.addEventListener("keydown", onInteract, true);
      if (phone) phone.addEventListener("click", () => { if (v.muted) { v.muted = false; v.volume = 0.9; gsap.set(el.querySelector(".pf-hint"), { opacity: 0 }); } });
      tl.kill = function () {
        document.removeEventListener("pointerdown", onInteract, true);
        document.removeEventListener("keydown", onInteract, true);
        try { v.pause(); } catch (e) {}
        return kill.apply(this, arguments);
      };
      return tl;
    },
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".pf-pt"), { opacity: 0, x: -30 });
        return gsap.timeline()
          .from(el.querySelector(".s-kicker"), { y: 40, opacity: 0, duration: 0.4, ease: "back.out(1.6)" }, 0)
          .from(el.querySelector(".pf-title"), { y: 50, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0.08)
          .from(el.querySelector(".pf-phone"), { y: -900, rotate: -8, duration: 0.8, ease: "bounce.out" }, 0.3)
          .add(() => Deck.ctx.sfx("thunk"), 0.75);
      },
      (el) => {
        const v = el.querySelector(".pf-video"), badge = el.querySelector(".pf-play"), hint = el.querySelector(".pf-hint");
        const start = () => {
          try {
            v.currentTime = 0; v.muted = false; v.volume = 0.9;
            const p = v.play();
            if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => {}); gsap.to(hint, { opacity: 1, duration: 0.3 }); });
          } catch (e) { /* print mode or no media: the poster stays */ }
        };
        return gsap.timeline()
          .to(badge, { opacity: 0, scale: 1.15, duration: 0.25, ease: "power2.in" }, 0)
          .set(badge, { display: "none" })
          .add(start, 0.05);
      },
      (el) => gsap.timeline()
        .to(el.querySelector(".pf-phone"), { rotate: 0, x: 20, duration: 0.4, ease: "power2.out" }, 0)
        .to(el.querySelectorAll(".pf-pt"), { opacity: 1, x: 0, stagger: 0.18, duration: 0.45, ease: "power3.out" }, 0.1)
    ],
    // Print/PDF: no playback; keep the poster (the logo end card) and show the points.
    printFix: (el) => {
      const v = el.querySelector(".pf-video"); if (v) { try { v.pause(); } catch (e) {} }
      gsap.set(el.querySelector(".pf-play"), { display: "none" });
      gsap.set(el.querySelectorAll(".pf-pt"), { opacity: 1, x: 0 });
    }
  });
})();
