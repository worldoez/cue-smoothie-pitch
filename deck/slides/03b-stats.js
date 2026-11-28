/* Harvest: "Is it real?" — the statistical tests, one card per click pair (deck v3).
   Every number is read from CONTENT.data (08_course_tests_summary, 12_factor_ranking_tests), tier B = our reported sample. */
(function () {
  const D = () => CONTENT.data;
  const fmtP = (p) => p < 0.001 ? "p < .001" : "p = " + (p < 0.01 ? p.toFixed(3) : p.toFixed(2)).replace(/^0/, "");
  const row = (test, q) => (D()["08_course_tests_summary"] || []).find(r => r.tier === "B" && r.test === test && r.question === q) || {};
  const rank = () => (D()["12_factor_ranking_tests"] || []).find(r => r.tier === "B") || {};

  function cards() {
    const t = row("paired t", "smoothie WTP vs usual drink spend");
    const a = row("ANOVA", "intent by campus_freq");
    const g = row("Welch t", "wtp by gender_mf");
    const r = rank();
    const diff = ((t.note || "").match(/[\d.]+/) || [""])[0];
    const eta = ((a.note || "").match(/eta2 = ([\d.]+)/) || [])[1];
    return [
      { name: "Paired t-test", claim: "Students would pay more for a smoothie than they spend on a drink today.",
        big: "+HK$" + Math.round(diff * 100) / 100, stat: `t(${t.n - 1}) = ${(+t.stat).toFixed(2)}, ${fmtP(t.p)}`, verdict: "Significant", tone: "good" },
      { name: "Friedman test + Holm", claim: "Taste beats every other factor when students split 100 points.",
        big: Math.round(r.top_share * 100) + "% taste", stat: `vs ${Math.round(r.second_share * 100)}% for ${r.second}, ${fmtP(+r.friedman_p)}`, verdict: "Significant", tone: "good" },
      { name: "Welch t-tests", claim: "No group is priced out: gender, residence and origin do not change willingness to pay.",
        big: "all p > .10", stat: `e.g. WTP by gender, t = ${(+g.stat).toFixed(2)}, ${fmtP(g.p)}`, verdict: "Not significant (good news)", tone: "flat" },
      { name: "One-way ANOVA", claim: "Students on campus most days are keener to buy than occasional visitors.",
        big: "F = " + (+a.stat).toFixed(2), stat: `intent by days on campus, ${fmtP(a.p)}, eta squared ${eta}`, verdict: "Caution: smallest group n = 3", tone: "warn" }
    ];
  }
  const TONE = { good: "#6A9467", flat: "#5C7C8A", warn: "#E08A45" };

  Deck.add({
    n: 11.5, stage: "harvest", title: "Is it real? The tests", budget: 50,
    notes: "Role 3. Four tests on the 55 usable answers (tier B).\n1) Paired t-test: smoothie willingness to pay is about HK$12.67 above what students spend on a drink now, t(50) = 6.08, p < .001.\n2) Friedman test with Holm correction: taste beats every other factor.\n3) Welch t-tests by gender, residence and origin: all not significant, so no group is priced out. Say it plainly: a null result is good news here.\n4) One-way ANOVA: intent differs by how often students are on campus (p = .003), but the smallest group has only 3 people, so treat it as a hint.\nWith n = 55 we only claim large effects.",
    html: () => `
      <div class="pad" style="inset:60px 130px 90px">
        <div class="s-kicker" style="font-size:32px">Harvest: is it real?</div>
        <h2 class="s-title tt" style="font-size:96px;margin:4px 0 36px">Four tests, one plain answer each.</h2>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:34px 44px">
          ${cards().map((c, i) => `
          <div class="tc" data-i="${i}" style="position:relative;background:#FFF1DD;border:5px solid #25292B;border-radius:22px;padding:26px 34px 24px;color:#25292B;transform:rotate(${[-1.1, 0.9, 0.8, -0.9][i]}deg)">
            <div style="font-weight:700;font-size:26px;color:#B83A32">${c.name}</div>
            <div style="font-size:30px;line-height:1.2;margin:6px 0 12px;min-height:72px">${c.claim}</div>
            <div style="display:flex;align-items:baseline;gap:18px;flex-wrap:wrap"><span style="font-family:var(--font-display);font-weight:800;font-size:60px;line-height:1">${c.big}</span><span style="font-size:25px;opacity:.85">${c.stat}</span></div>
            <span class="vd" style="white-space:nowrap;position:absolute;right:20px;top:-22px;background:${TONE[c.tone]};color:#FFF1DD;border:4px solid #25292B;border-radius:999px;padding:6px 20px;font-weight:700;font-size:24px;transform:rotate(3deg)">${c.verdict}</span>
          </div>`).join("")}
        </div>
      </div>
      <div class="source">08_course_tests_summary.csv and 12_factor_ranking_tests.csv, tier B (n = ${Kit.nUsable()}); small samples, so we only claim large effects</div>`,
    steps: [
      (el) => { gsap.set(el.querySelectorAll(".tc"), { opacity: 0 }); return gsap.timeline().from(el.querySelectorAll(".s-kicker, .tt"), { y: 40, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" }); },
      ...[[0, 1], [2, 3]].map(pair => (el) => {
        const tl = gsap.timeline();
        pair.forEach((i, k) => {
          const c = el.querySelector(`.tc[data-i="${i}"]`); if (!c) return; const st = c.querySelector(".vd");
          tl.fromTo(c, { opacity: 1, y: 90, scale: 0.92 }, { y: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, k * 0.9)
            .add(() => Deck.ctx.sfx("pop"), k * 0.9)
            .fromTo(st, { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power3.in" }, k * 0.9 + 0.5)
            .add(() => Deck.ctx.sfx("thunk"), k * 0.9 + 0.7);
        });
        return tl;
      })
    ]
  });
})();
