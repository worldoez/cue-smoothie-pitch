/* Shared "evidence" helpers (deck v5): statistical tests are woven INTO the STP and price slides as small chips,
   not shown on a separate slide. Every chip carries an (i) button that opens ONE explainer panel listing the test types.
   Numbers are read from CONTENT.data (08_course_tests_summary / 12_factor_ranking_tests, tier B = our 55 usable answers). */
(function () {
  const D = () => CONTENT.data;
  const fmtP = (p) => p < 0.001 ? "p < .001" : "p = " + (p < 0.01 ? (+p).toFixed(3) : (+p).toFixed(2)).replace(/^0/, "");
  const row = (test, q) => (D()["08_course_tests_summary"] || []).find(r => r.tier === "B" && r.test === test && r.question === q) || {};
  const rank = () => (D()["12_factor_ranking_tests"] || []).find(r => r.tier === "B") || {};

  // Test glossary shown in the (i) panel: plain words first, then what it says on THIS slide set.
  const TESTS = {
    friedman: { name: "Friedman test + Holm", plain: "One ranking, many people.", use: "Do the six factors really differ in importance, or is taste's lead just noise? Each student ranks the same six things, so we compare within people; Holm corrects for checking many pairs.", where: "What matters (taste first)" },
    kmeans:   { name: "K-means clustering", plain: "Let the answers form their own groups.", use: "Groups students by how they split the 100 points. A descriptive grouping, not a test: it shows structure, it cannot prove the groups are real.", where: "How we split them" },
    anova:    { name: "One-way ANOVA", plain: "Several groups at once.", use: "Do three or more groups (e.g. days on campus) differ on a number such as buying intent? Eta squared says how much of the spread the groups explain. Small groups make it a hint only.", where: "Would they buy / Who we pick" },
    welch:    { name: "Welch t-test", plain: "Two groups, compared.", use: "Do two groups (gender, residence, origin) differ on willingness to pay? Not significant means no group looks priced out.", where: "Who we pick" },
    paired:   { name: "Paired t-test", plain: "Same person, two prices.", use: "Compares what each student says they would pay for a smoothie with what they spend on a drink today. Pairing removes differences between people.", where: "Price" },
    logit:    { name: "Logistic regression", plain: "Odds of a yes/no, given a trait.", use: "Odds ratios for already buying smoothies. Every 95% interval crosses 1, so it is directional only.", where: "Who we pick" }
  };

  function chips() {
    const t = row("paired t", "smoothie WTP vs usual drink spend");
    const a = row("ANOVA", "intent by campus_freq");
    const g = row("Welch t", "wtp by gender_mf");
    const r = rank();
    const diff = ((t.note || "").match(/[\d.]+/) || ["0"])[0];
    const eta = ((a.note || "").match(/eta2 = ([\d.]+)/) || [])[1];
    return {
      friedman: { test: "friedman", tone: "good", label: "Friedman + Holm", result: `taste ${Math.round(r.top_share * 100)}% beats price ${Math.round(r.second_share * 100)}%, ${fmtP(+r.friedman_p)}`, verdict: "Taste first is real", sig: "Significant" },
      kmeans:   { test: "kmeans", tone: "flat", label: "K-means check", result: "taste first in every cluster", verdict: "Groups are descriptive", sig: "Descriptive check" },
      anova:    { test: "anova", tone: "warn", label: "One-way ANOVA", result: `buying intent by days on campus: F = ${(+a.stat).toFixed(2)}, ${fmtP(a.p)}, eta² ${eta}`, verdict: "Campus regulars keener, smallest group only 3", sig: "Significant, caution" },
      welch:    { test: "welch", tone: "flat", label: "Welch t-tests", result: `gender, residence, origin vs willingness to pay: none differ (e.g. gender t = ${(+g.stat).toFixed(2)}, ${fmtP(g.p)})`, verdict: "No group priced out", sig: "Not significant (good news)" },
      paired:   { test: "paired", tone: "good", label: "Paired t-test", result: `+HK$${(+diff).toFixed(2)}, t(${t.n - 1}) = ${(+t.stat).toFixed(2)}, ${fmtP(t.p)}`, verdict: "Room to price above today's spend", sig: "Significant" }
    };
  }
  const TONE = { good: "#6A9467", flat: "#5C7C8A", warn: "#E08A45" };

  // One chip: [dot] Test name — result  (i). Place it inside a slide's HTML where the finding is stated.
  // opts: { style } extra inline CSS (position etc).
  function chip(key, opts) {
    const c = chips()[key]; if (!c) return "";
    const style = (opts && opts.style) || "";
    return `<div class="evchip" data-test="${c.test}" style="position:relative;margin-top:18px;display:inline-flex;align-items:center;gap:12px;background:#FFF1DD;border:3px solid #25292B;border-radius:999px;padding:8px 10px 8px 16px;font-size:24px;color:#25292B;line-height:1.15;${style}">
      <span class="evsig" style="position:absolute;top:-17px;right:22px;background:${TONE[c.tone]};color:#FFF1DD;border:3px solid #25292B;border-radius:999px;padding:2px 14px;font:700 20px/1.2 var(--font-body,sans-serif);white-space:nowrap">${c.sig}</span>
      <span style="width:20px;height:20px;border-radius:50%;background:${TONE[c.tone]};border:3px solid #25292B;flex:none"></span>
      <span><b>${c.label}</b>: ${c.result}<span style="opacity:.75"> · ${c.verdict}</span></span>
      <button class="evinfo" type="button" aria-label="About the tests" data-test="${c.test}" style="width:36px;height:36px;border-radius:50%;border:3px solid #25292B;background:#F2D9C2;color:#25292B;font:italic 800 24px/1 var(--font-display,serif);cursor:pointer;flex:none">i</button>
    </div>`;
  }

  // Single explainer panel (created once, on #stage's parent so it survives slide changes).
  function panel() {
    let p = document.getElementById("evpanel");
    if (p) return p;
    p = document.createElement("div");
    p.id = "evpanel";
    p.setAttribute("data-interactive", "");
    p.style.cssText = "position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:rgba(37,41,43,.55)";
    p.innerHTML = `<div style="width:min(880px,92vw);max-height:86vh;overflow:auto;background:#FFF1DD;border:4px solid #25292B;border-radius:18px;padding:26px 32px;color:#25292B;font-family:var(--font-body,sans-serif)">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:20px"><h3 style="margin:0;font:800 34px var(--font-display,serif);color:#B83A32">The tests behind these numbers</h3><button class="evclose" type="button" style="font-size:22px;border:3px solid #25292B;background:#F2D9C2;border-radius:10px;padding:4px 14px;cursor:pointer">Close</button></div>
      <p style="font-size:18px;margin:6px 0 14px">55 usable answers, a convenience sample of CUHK students. A significant result is evidence of direction, not proof.</p>
      ${Object.keys(TESTS).map(k => { const t = TESTS[k]; return `<div class="evrow" data-test="${k}" style="border-top:2px solid #25292B;padding:10px 6px"><div style="font-size:24px"><b>${t.name}</b> <i style="opacity:.8">${t.plain}</i></div><div style="font-size:19px;margin-top:3px">${t.use} <span style="opacity:.7">Used in: ${t.where}.</span></div></div>`; }).join("")}
    </div>`;
    document.body.appendChild(p);
    const close = () => { p.style.display = "none"; };
    p.addEventListener("click", (e) => { if (e.target === p || e.target.closest(".evclose")) close(); e.stopPropagation(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && p.style.display !== "none") close(); }, true);
    return p;
  }
  function open(key) {
    const p = panel();
    p.querySelectorAll(".evrow").forEach(r => { r.style.background = r.dataset.test === key ? "#F2D9C2" : "transparent"; });
    p.style.display = "flex";
    const hit = p.querySelector(`.evrow[data-test="${key}"]`); if (hit && hit.scrollIntoView) hit.scrollIntoView({ block: "nearest" });
  }
  // Delegated: works for chips on any slide, including print mode (button just does nothing there).
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".evinfo"); if (!b) return;
    e.stopPropagation(); open(b.dataset.test);
  }, true);

  window.Evidence = { chip, chips, open, TESTS, fmtP };
})();
