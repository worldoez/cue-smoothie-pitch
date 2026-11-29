/* Harvest: "Is it real?" — the statistical tests, ONE compact result row per test (deck v3).
   Every number is read from CONTENT.data (08_course_tests_summary, 12_factor_ranking_tests), tier B = our reported sample.
   The pricing story lives once, on the Serve slide "Room to price above the canteen" (03-pricing): this slide only
   records the paired t-test as a validity check — no hero number, no price retelling. */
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
      { name: "Paired t-test", gloss: "Plainly: same person, two prices.", claim: "Students would pay meaningfully more than they spend today — a HK$" + (+diff).toFixed(2) + " premium.",
        stat: `t(${t.n - 1}) = ${(+t.stat).toFixed(2)}, ${fmtP(t.p)}`, verdict: "Significant", tone: "good" },
      { name: "Friedman test + Holm", gloss: "Plainly: one ranking, many people.", claim: "Taste beats every other factor when students split 100 points.",
        stat: `${Math.round(r.top_share * 100)}% taste vs ${Math.round(r.second_share * 100)}% for ${r.second}, ${fmtP(+r.friedman_p)}`, verdict: "Significant", tone: "good" },
      { name: "Welch t-tests", gloss: "Plainly: two groups, compared.", claim: "Gender, residence, origin don't affect willingness to pay.",
        stat: `e.g. WTP by gender, t = ${(+g.stat).toFixed(2)}, ${fmtP(g.p)} — all group tests p > .10`, verdict: "Not significant (good news)", tone: "flat" },
      { name: "One-way ANOVA", gloss: "Plainly: several groups at once.", claim: "Campus regulars are keener to buy than occasional visitors.",
        stat: `F = ${(+a.stat).toFixed(2)}, ${fmtP(a.p)}, eta squared ${eta} — 3 groups: 1 to 2 days (3 students), 3 to 4 days (16), every day (36)`, verdict: "Caution: only 3 students come 1 to 2 days", tone: "warn" }
    ];
  }
  const BACKS = {
  "Paired t-test": "Backs: the price plan",
  "Friedman test + Holm": "Backs: taste first — the menu and the segments",
  "Welch t-tests": "Backs: the price plan works for every group",
  "One-way ANOVA": "Backs: order-ahead demand from campus regulars"
};

  const TONE = { good: "#6A9467", flat: "#5C7C8A", warn: "#E08A45" };

  Deck.add({
    n: 11.5, stage: "harvest", title: "Is it real? The tests", budget: 25,
    notes: "Role 3 · honesty check on the method. Plain takeaway first: it is a direction, not proof. Four tests on the 55 usable answers (tier B), shown as ONE compact result row each — no hero numbers on this slide.\n1) Paired t-test (plainly: same person, two prices): students would pay meaningfully more than they spend today — a HK$12.67 premium (mean diff 12.67), t(50) = 6.08, p < .001. This is recorded once, as a compact row: the full pricing discussion lives in the Serve section, on the Serve slide 'Room to price above the canteen' — tell the price story there and do not retell it here.\n2) Friedman test with Holm correction (plainly: one ranking, many people): taste 28% beats every other factor (second is price 22%), p < .001.\n3) Welch t-tests (plainly: two groups, compared) by gender, residence and origin: all not significant — e.g. willingness to pay by gender, t = 0.68, p = .50 — so no group is priced out; good news.\n4) One-way ANOVA (plainly: several groups at once): intent by days on campus, F = 6.63, p = .003, eta squared 0.20 — but the smallest group has only 3 people, so a hint only.\n5) The extra logit model on past buying (05_logit_odds_ratios.csv) is directional only: every odds ratio's 95% CI crosses 1.\nNote for the Serve price slide owner: this slide no longer retells the pricing argument — one compact paired t-test row only (HK$12.67 premium, significant). All price-ladder numbers (HK$25 with CUHK ID vs HK$30 median willingness to pay, the 75%-would-buy curve, the revenue index) live once, on the Serve price slides.\nBudget 25 s in the 180 s STP block (slides 10, 10.5, 11, 11.2, 11.5, 12).\nDETAIL (moved off-screen): the plain-words gloss and the exact test statistics for all four tests are listed in the numbered lines above.",
    html: () => `
      <div class="pad" style="inset:60px 130px 90px">
        <div class="s-kicker" style="font-size:32px">Harvest</div>
        <h2 class="s-title tt" style="font-size:88px;margin:4px 0 10px">Is it real? The tests.</h2>
        <div class="sow" style="font-size:30px;font-weight:700;color:#B83A32;margin-bottom:10px">Direction, not proof — n = 55.</div>
        <div class="subtitle" style="font-size:28px;color:#25292B;margin-bottom:20px">Every big finding gets a check.</div>
        <div class="cards" style="display:grid;grid-template-columns:repeat(2,1fr);gap:30px;margin-top:24px">
          ${cards().map((c,i)=>`
            <div class="card" data-i="${i}" style="background:#FFF1DD;border:5px solid #25292B;border-radius:16px;padding:16px 20px;box-sizing:border-box;opacity:0">
              <div style="font-family:var(--font-display);font-weight:800;font-size:28px;color:#B83A32;margin-bottom:6px">${c.name}</div>
              <div style="font-size:22px;color:#25292B;margin-bottom:4px">${c.gloss}</div>
              <div style="font-size:30px;line-height:1.3;color:#25292B;margin:8px 0">${c.claim}</div>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                <span class="vd" style="display:inline-block;background:${TONE[c.tone]};color:#FFF1DD;border:3px solid #25292B;border-radius:14px;padding:4px 12px;font-weight:700;font-size:20px;line-height:1.15">${c.verdict}</span>
                <div style="font-size:22px;color:#25292B">${c.stat}</div>
              </div>
              <div style="font-size:18px;color:#25292B;font-style:italic">${BACKS[c.name]}</div>
            </div>`).join("")}
        </div>
      </div>
      <div class="source">08_course_tests_summary.csv and 12_factor_ranking_tests.csv, tier B (n = ${Kit.nUsable()}); logit on buying is directional only — every 95% CI crosses 1 (05_logit_odds_ratios.csv); convenience sample</div>`,
    steps: [
      (el) => { gsap.set(el.querySelectorAll(".card"), { opacity: 0 }); return gsap.timeline().from(el.querySelectorAll(".s-kicker, .tt, .sow, .subtitle"), { y: 40, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" }); },
      ...[[0, 1], [2, 3]].map(pair => (el) => {
        const tl = gsap.timeline();
        pair.forEach((i, k) => {
          const c = el.querySelector(`.card[data-i="${i}"]`);
          if (!c) return;
          const st = c.querySelector(".vd");
          tl.fromTo(c, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, k * 0.5)
            .add(() => Deck.ctx.sfx("pop"), k * 0.5)
            .fromTo(st, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power3.in" }, k * 0.5 + 0.28)
            .add(() => Deck.ctx.sfx("thunk"), k * 0.5 + 0.4);
        });
        return tl;
      })
    ]
  });
})();
