/* Stage 3: HARVEST — STP (Role 3) — slides 10–12. Script: SCRIPT_STP.md */
(function () {
  const D = () => CONTENT.data;
  const field = Kit.earth(150, "#C98B4E");
  const PAPER = `#F8EBDA`;

  // ---------------- 10. What matters: fruit fills six baskets ----------------
  Deck.add({
    n: 10, stage: "harvest", title: "What matters", budget: 30,
    notes: "Role 3 · STP opening, the baseline before any grouping. Each of the 55 respondents split 100 points across six factors (02_importance.csv): taste 28% takes the biggest pile, price 22%, then health 14%, convenience 13%, waiting time 11%, freshness 11%. So whatever we build, taste comes first. Honest limit: a convenience sample of 55 CUHK students — read these shares as direction, not proof. So what: the drink promises taste first, then fresh — the same order our promotion leads with. Chip: Friedman + Holm — one ranking, many people — backs taste first, under the title. Click its (i) button to open the explainer panel (Esc or Close dismisses it); clicking (i) does not advance the slide.",
    html: () => {
      const rows = D()["02_importance"] || [];
      const DOT = ["#E3B23C", "#B5506A", "#E3B23C", "#B5506A"];
      return `<div style="position:absolute;inset:0;color:#25292B">${field}
      <div class="pad" style="bottom:auto">
        <div class="s-kicker" style="color:#B83A32">Harvest: what matters</div>
        <h2 class="s-title tt" style="font-size:104px;margin:12px 0 0;color:#25292B">Taste comes first.</h2>
        <div class="sow" style="font-size:30px;font-weight:700;color:#B83A32;margin-top:16px">So what: promise taste first, then fresh — the same order our promotion leads with.</div>
      </div>
      ${Evidence.chip("friedman", {style:"position:absolute;left:130px;top:340px;opacity:0"})}
      <div class="baskets" style="position:absolute;left:130px;right:130px;bottom:150px;display:grid;grid-template-columns:repeat(${rows.length},1fr);gap:34px;align-items:end">
        ${rows.map((r, i) => `
          <div class="bk" style="display:flex;flex-direction:column;align-items:center;gap:12px">
            <div class="pile" style="position:relative;width:100%;height:${Math.ceil(Math.round(r.mean * 50) / 4) * 40 + 20}px">
              ${Array.from({ length: Math.round(r.mean * 50) }, (_, k) => { const row = Math.floor(k / 4), col = k % 4; return `<span class="fr" style="position:absolute;left:${14 + col * 24 + (row % 2) * 10}%;bottom:${row * 40}px;width:34px;height:34px;border-radius:50%;background:${DOT[(k + i) % 4]};border:2px solid #25292B;transform:translateX(-50%)"></span>`; }).join("")}
            </div>
            <div style="width:100%;height:120px;border-radius:0 0 40px 40px;background:repeating-linear-gradient(45deg,#EBCDB1 0 14px,#F2D9C2 14px 28px);border:2px solid #25292B;display:grid;place-items:center;color:#25292B;font-family:var(--font-display);font-weight:800;font-size:${i === 0 ? 64 : 48}px">${Math.round(r.mean * 100)}%</div>
            <div style="font-weight:700;font-size:32px;color:${i === 0 ? "#B83A32" : "#25292B"}">${r.factor}</div>
          </div>`).join("")}
      </div>
      </div>`;
    },
    steps: [
      (el) => {
        const tl = gsap.timeline().from(el.querySelector(".tt"), { y: 40, opacity: 0, duration: 0.5, ease: "power2.out" });
        el.querySelectorAll(".bk").forEach((b, i) => {
          tl.from(b, { y: 300, opacity: 0, duration: 0.5, ease: "power2.out" }, 0.1 + i * 0.08);
          tl.from(b.querySelectorAll(".fr"), { y: -900, opacity: 0, duration: 0.6, ease: "power2.out", stagger: 0.035 }, 0.5 + i * 0.12);
        });
        return tl.add(() => Deck.ctx.sfx("drop"), 0.6).add(() => Deck.ctx.sfx("tada"), 2.2)
          .to(el.querySelector(".bk"), { scale: 1.06, transformOrigin: "50% 100%", duration: 0.3, yoyo: true, repeat: 1, ease: "power2.inOut" }, 2.2)
          .fromTo(el.querySelector('.evchip[data-test="friedman"]'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }, 2.4);
      }
    ]
  });

  // ---------------- 10.5 Segmentation: one honest three-way overlap ----------------
  Deck.add({
    n: 10.5, stage: "harvest", title: "How we split them", budget: 40,
    notes: "Role 3 · SEGMENT. We group customers by needs and occasions, not demographics: the sample is uniformly CUHK — 93% undergraduates (02_sample_profile.csv), 55 people — so demographics cannot separate customers, but what they value can. One honest three-way overlap: three large translucent circles that genuinely overlap, from left: Taste + value, Convenience, Study breaks + social — needs and occasions, not boxes, and one person can sit in more than one. Each circle carries exactly one number type, its size in people: 13 / 23 / 19 (left to right), the k-means cluster sizes from 05_segments.csv (k = 3 on the six importance shares; sum 55) read as a directional size for each group. Every other figure sits in a small caption under its circle: Taste + value — taste 28 + price 22 points of the 100-point constant-sum split (02_importance.csv); Convenience — convenience 13 + waiting 11 points, and 65% agree they would use a pre-order app (02_likert_summary.csv); Study breaks + social — 40% drink while studying, 51% with friends (04_occasion.csv). One quiet footnote line under the circles replaces the old dashed K-means bar-box: 'K-means keeps taste first in every cluster' — all three clusters rank taste first, and 2 of 3 also put real weight on convenience + waiting (28 and 33 points; cluster 1 gives them just 6). Honest limit: convenience sample of 55 — a direction, not proof. Chip: K-means clustering — let the answers form their own groups — is the footnote that keeps taste first in every cluster; it is descriptive, not a test. Click its (i) button to open the explainer panel (Esc or Close dismisses it); clicking (i) does not advance the slide.\nDETAIL (moved off-screen): Circle labels: name + people count only — 13 / 23 / 19 of 55 (05_segments.csv, k-means k = 3). Captions in full: 'Taste + value — 28 + 22 points in the 100-point split.'; 'Convenience — 13 + 11 points; 65% would pre-order.'; 'Study breaks + social — 40% drink while studying, 51% with friends.' Footnote in full: 'K-means keeps taste first in every cluster.' Motion: the three circles slide in and overlap (step 1), names and counts pop after (step 2), captions and footnote fade up (step 3); beats ≤ 1 s.",
    html: () => {
      const dd = D() || {};
      const imp = dd["02_importance"] || [];
      const impPct = (name) => { const r = imp.find(x => x.factor === name); return r && typeof r.mean === "number" ? Math.round(r.mean * 100) : 0; };
      const lk = (item) => { const r = (dd["02_likert_summary"] || []).find(x => x.item === item); return r && typeof r.pct_agree === "number" ? Math.round(r.pct_agree * 100) : 0; };
      const occ = (key) => { const r = (dd["04_occasion"] || []).find(x => x.key === key); return r && typeof r.pct === "number" ? Math.round(r.pct * 100) : 0; };
      const segs = dd["05_segments"] || [];
      const S = {}; segs.forEach((s) => { S[s.segment] = s; });
      const TP = impPct("Taste"), PP = impPct("Price"), CP = impPct("Convenience"), WP = impPct("Wait time");
      const PRE = lk("Would use pre-order app"), STUDY = occ("studying"), FRIENDS = occ("friends");
      const GROUP = [
        { cx: 660, name: "Taste + value", n: S[1] ? S[1].n : 0, cap: `<b>${TP}</b> + <b>${PP}</b> points in the 100-point split.` },
        { cx: 960, name: "Convenience", n: S[2] ? S[2].n : 0, cap: `<b>${CP}</b> + <b>${WP}</b> points; <b>${PRE}%</b> would pre-order.` },
        { cx: 1260, name: "Study breaks<br>+ social", n: S[3] ? S[3].n : 0, cap: `<b>${STUDY}%</b> drink while studying, <b>${FRIENDS}%</b> with friends.` }
      ];
      const CIRC = [
        { cx: 660, bg: "rgba(184,58,50,.26)" },
        { cx: 960, bg: "rgba(158,196,192,.48)" },
        { cx: 1260, bg: "rgba(232,194,106,.55)" }
      ];
      return `<div style="position:absolute;inset:0;color:#25292B">${field}
      <div class="pad" style="bottom:auto">
        <div class="s-kicker" style="color:#B83A32">Harvest: how we segment</div>
        <h2 class="s-title tt" style="font-size:88px;margin:12px 0 0;color:#25292B">How we split them.</h2>
      </div>
      <div class="venn" style="position:absolute;left:0;top:262px;width:100%;height:640px">
        ${CIRC.map((c) => `<div class="vc" style="position:absolute;left:${c.cx - 235}px;top:0;width:470px;height:470px;border-radius:50%;background:${c.bg};border:4px solid #25292B;mix-blend-mode:multiply;box-sizing:border-box"></div>`).join("")}
        ${GROUP.map((g) => `
          <div class="vin" style="position:absolute;left:${g.cx - 170}px;top:120px;width:340px;height:230px;text-align:center;opacity:0">
            <div class="vname" style="height:84px;display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:800;font-size:34px;line-height:1.1;color:#B83A32">${g.name}</div>
            <div class="vnum" style="font-family:var(--font-display);font-weight:800;font-size:100px;line-height:0.95;color:#25292B">${g.n}</div>
            <div class="vpeople" style="font-size:25px;font-weight:700;color:#25292B;margin-top:6px">people</div>
          </div>
          <div class="vcap" style="position:absolute;left:${g.cx - 150}px;top:492px;width:300px;text-align:center;font-size:28px;line-height:1.3;font-weight:600;color:#25292B;opacity:0">${g.cap}</div>`).join("")}
        <div class="kf" style="position:absolute;left:130px;right:130px;top:622px;text-align:center;opacity:0">${Evidence.chip("kmeans")}</div>
      </div>
      </div>`;
    },
    steps: [
      (el) => gsap.timeline()
        .from(el.querySelector(".tt"), { y: 40, opacity: 0, duration: 0.45, ease: "power2.out" })
        .from(el.querySelectorAll(".vc"), { x: (i) => (i - 1) * 210, opacity: 0, duration: 0.55, stagger: 0.06, ease: "power3.out" }, 0.25)
        .add(() => Deck.ctx.sfx("swoosh"), 0.25),
      (el) => {
        const tl = gsap.timeline();
        el.querySelectorAll(".vin").forEach((t, i) => {
          tl.fromTo(t, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }, i * 0.15)
            .add(() => Deck.ctx.sfx("pop"), i * 0.15);
        });
        return tl;
      },
      (el) => {
        const tl = gsap.timeline();
        el.querySelectorAll(".vcap").forEach((c, i) => tl
          .fromTo(c, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power3.out" }, i * 0.12)
          .add(() => Deck.ctx.sfx("step"), i * 0.12));
        return tl
          .fromTo(el.querySelector(".kf"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }, 0.42)
          .add(() => Deck.ctx.sfx("click"), 0.42);
      }
    ]
  });

  // ---------------- 11. Would they buy? — stated intent, with uncertainty shown ----------------
  const CUP_LEFT = 150, CUP_TOP = 285, CUP_W = 440, CUP_H = 700;
  const IN_TOP = 188, IN_BOT = 656;                 // cup interior (svg units)
  Deck.add({
    n: 11, stage: "harvest", title: "Would they buy?", budget: 35,
    notes: "Role 3 · WOULD THEY BUY? Overall stated intent: 69% chose probably or definitely would buy — 38 of 55 (results.json intent.top2 = 0.691, mirrored in content/data.js; distribution in 05_intent_distribution.csv: 10.9% no, 20% maybe, 52.7% probably, 16.4% definitely). The 95% range around the 69% is 56–80% (results.json intent ci_lo 0.56, ci_hi 0.797). Treat this as stated intent, not a sales forecast; a live pilot is needed to measure actual buying. Click 1 adds the per-segment top-2 shares (05_segments.csv): Fresh seekers 79%, Price + health watchers 69%, Queue dodgers 61%. Read the segment split as direction — the scorecard on the next slide picks the target. Honest limit: convenience sample, n = 55 — a direction, not proof. The ANOVA chip has a smallest group of only 3 people; describe that result as a hint, not proof. Click its (i) button to open the explainer panel (Esc or Close dismisses it); clicking (i) does not advance the slide.\nDETAIL (moved off-screen): Panel header: 'What 55 students told us'. Second card: big 'yes > buy' with the line 'people say yes more than they buy'. Bottom caption: 'Stated top-2 buy: 69% (95% range 56–80%). This is stated intent, so we need a live pilot to measure actual buying.' Survey question card: 'Survey question — asked to all 55 · 1–5 likelihood scale', item as asked: 'Considering the drink options currently available on campus, how likely would you be to purchase the smoothie you created (including the fruits, base, and add-ons selected above) if it were offered at a price you consider fair?', scale chips: '2 · Probably would not', '3 · Might or might not', '4 · Probably would', '5 · Definitely would', with 'top 2 = 69%'.",
    html: () => {
      const segs = D()["05_segments"] || [];
      const R = D()["results"] || {};
      const I = R.intent || {};
      const TOP2 = Math.round((I.top2 == null ? 0.691 : I.top2) * 100);
      const LO = Math.round((I.ci_lo == null ? 0.56 : I.ci_lo) * 100);
      const HI = Math.round((I.ci_hi == null ? 0.797 : I.ci_hi) * 100);
      const H = IN_BOT - IN_TOP;
      const LIQ_TOP = +(IN_BOT - (TOP2 / 100) * H).toFixed(1);
      const wave = `M46 ${LIQ_TOP} Q 92 ${+(LIQ_TOP - 9).toFixed(1)} 138 ${LIQ_TOP} Q 184 ${+(LIQ_TOP + 9).toFixed(1)} 230 ${LIQ_TOP} Q 276 ${+(LIQ_TOP - 9).toFixed(1)} 322 ${LIQ_TOP} Q 360 ${+(LIQ_TOP + 7).toFixed(1)} 394 ${LIQ_TOP} L394 700 L46 700 Z`;
      const SEGNAME = { 1: "Price + health watchers", 2: "Queue dodgers", 3: "Fresh seekers" };
      const rows = segs.map((s) => `<div class="segrow" style="display:flex;align-items:center;gap:18px;background:#FFF1DD;border:3px solid #25292B;border-radius:16px;padding:8px 24px;margin-bottom:0;opacity:0">
            <b style="font-family:var(--font-display);font-weight:800;font-size:32px;color:${s.segment === 3 ? "#B83A32" : "#25292B"};width:340px">${SEGNAME[s.segment]}</b>
            <span style="font-size:27px;opacity:.8">${s.n} people</span>
            <b style="font-family:var(--font-display);font-weight:800;font-size:44px;margin-left:auto;color:${s.segment === 3 ? "#B83A32" : "#25292B"}">${Math.round(s.pct_top2 * 100)}%</b>
          </div>`).join("");
      return `<div style="position:absolute;inset:0;color:#25292B">${field}
      <div class="pad" style="bottom:auto">
        <div class="s-kicker" style="color:#B83A32">Harvest: would they buy?</div>
        <h2 class="s-title tt" style="font-size:88px;margin:12px 0 0;color:#25292B">7 in 10 said yes.</h2>
      </div>
      <div class="cupwrap" style="position:absolute;left:${CUP_LEFT}px;top:${CUP_TOP}px;width:${CUP_W}px;height:${CUP_H}px">
        <svg width="${CUP_W}" height="${CUP_H}" viewBox="0 0 440 700">
          <defs>
            <clipPath id="cupIntClip"><path d="M68 190 L372 190 L336 634 Q334 656 314 656 L126 656 Q106 656 104 634 L68 190 Z"/></clipPath>
            <pattern id="cupIntHatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="16" height="16" fill="none"/><rect width="4" height="16" fill="#25292B" opacity=".14"/></pattern>
            <pattern id="strawStripe" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="26" height="26" fill="#FFF1DD"/><rect width="10" height="26" fill="#B83A32"/></pattern>
          </defs>
          <path d="M64 188 L376 188 L338 634 Q336 656 314 656 L126 656 Q104 656 102 634 Z" fill="#FFF1DD" stroke="#25292B" stroke-width="6" stroke-linejoin="round"/>
          <g class="cuplidsvg">
            <path d="M66 186 Q78 112 220 112 Q362 112 374 186 Z" fill="#FFF1DD" stroke="#25292B" stroke-width="6" stroke-linejoin="round"/>
            <ellipse cx="220" cy="186" rx="156" ry="26" fill="#FFF1DD" stroke="#25292B" stroke-width="6"/>
          </g>
          <g clip-path="url(#cupIntClip)">
            <g class="liquid">
              <path d="${wave}" fill="#E3B23C"/>
              <path d="${wave}" fill="url(#cupIntHatch)"/>
            </g>
          </g>
          <g class="cupstraw">
            <path d="M 212 216 L 219 348" fill="none" stroke="#25292B" stroke-width="44"/>
            <path d="M 212 216 L 219 348" fill="none" stroke="url(#strawStripe)" stroke-width="34"/>
            <ellipse cx="219" cy="348" rx="16.5" ry="5" fill="#25292B" opacity=".45"/>
            <path d="M 196 46 Q 198 88 206 126" fill="none" stroke="#25292B" stroke-width="44"/>
            <path d="M 196 46 Q 198 88 206 126" fill="none" stroke="url(#strawStripe)" stroke-width="34"/>
            <ellipse cx="196" cy="46" rx="17.5" ry="6.5" transform="rotate(3 196 46)" fill="#FFF1DD" stroke="#25292B" stroke-width="5"/>
            <ellipse cx="196" cy="46" rx="11.5" ry="4" transform="rotate(3 196 46)" fill="#25292B"/>
            <ellipse cx="206" cy="126" rx="20" ry="6" fill="#25292B"/>
          </g>
        </svg>
        <div class="cupcount" style="position:absolute;left:0;width:100%;top:${Math.round(LIQ_TOP + 34)}px;text-align:center;font-family:var(--font-display);font-weight:800;font-size:92px;line-height:1;color:#25292B;opacity:0">0%</div>
      </div>
      <div class="segwrap" style="position:absolute;left:820px;right:140px;top:268px;display:grid;gap:16px">
        <div class="segrow" style="background:#FFF1DD;border:3px solid #25292B;border-radius:20px;padding:26px 34px 22px;opacity:0;box-shadow:0 8px 0 rgba(37,41,43,.2)">
          <div style="position:relative;height:196px">
            <div style="position:absolute;left:${TOP2}%;top:0;transform:translateX(-50%);text-align:center;white-space:nowrap">
              <div style="font-family:var(--font-display);font-weight:800;font-size:56px;line-height:1">${TOP2}%</div>
              <div style="font-size:24px;font-weight:700">said they would buy</div></div>
            <div style="position:absolute;left:0;right:0;top:112px;height:30px;border:3px solid #25292B;border-radius:15px;background:rgba(37,41,43,.1)"></div>
            <div style="position:absolute;left:${LO}%;width:${HI - LO}%;top:112px;height:30px;border:3px solid #25292B;border-radius:15px;background:#6A9467"></div>
            <div style="position:absolute;left:${TOP2}%;top:104px;width:22px;height:46px;margin-left:-11px;border-radius:11px;background:#25292B;border:3px solid #FFF1DD"></div>
            <div style="position:absolute;left:${LO}%;width:${HI - LO}%;top:156px;text-align:center;font-size:24px;font-weight:700;color:#2F6B44;white-space:nowrap">95% range ${LO}–${HI}%</div>
            <div style="position:absolute;left:0;top:156px;font-size:22px;font-weight:600;opacity:.65">0%</div>
            <div style="position:absolute;right:0;top:156px;font-size:22px;font-weight:600;opacity:.65">100%</div>
          </div>
        </div>
        </div>
      </div>
      <div class="segrows" style="position:absolute;left:820px;right:140px;top:560px;display:grid;gap:10px">${rows}</div>
      ${Evidence.chip("anova", {style:"position:absolute;left:820px;top:880px;max-width:960px;border-radius:28px;opacity:0"})}
      </div>`;
    },
    steps: [
      (el) => {
        const out = el.querySelector(".cupcount");
        const I = (D()["results"] || {}).intent || {};
        const TOP2 = Math.round(((I.top2 == null ? 0.691 : I.top2) * 100));
        const o = { v: 0 };
        return gsap.timeline()
          .from(el.querySelector(".tt"), { y: 40, opacity: 0, duration: 0.5, ease: "power2.out" })
          .from(el.querySelector(".cuplidsvg"), { y: -60, opacity: 0, duration: 0.5, ease: "back.out(1.5)" }, 0.15)
          .from(el.querySelector(".cupstraw"), { y: -320, opacity: 0, duration: 0.55, ease: "back.out(1.4)" }, 0.3)
          .fromTo(el.querySelector(".liquid"), { y: 470 }, { y: 0, duration: 1.1, ease: "power2.out" }, 0.5)
          .to(out, { opacity: 1, duration: 0.2 }, 0.55)
          .to(o, { v: TOP2, duration: 1.0, ease: "power1.out", onUpdate: () => out.textContent = Math.round(o.v) + "%" }, 0.55)
          .add(() => Deck.ctx.sfx("pop"), 0.15)
          .add(() => Deck.ctx.sfx("pour"), 0.5)
          .add(() => Deck.ctx.sfx("tada"), 1.7);
      },
      (el) => gsap.timeline()
        .set(el.querySelectorAll(".segrow"), { opacity: 1 }, 0.45)
        .from(el.querySelectorAll(".segrow"), { y: 60, stagger: 0.12, duration: 0.4, ease: "back.out(1.5)" }, 0.45)
        .fromTo(el.querySelector('.evchip[data-test="anova"]'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }, 1.0)
        .add(() => Deck.ctx.sfx("thunk"), 0.25)
        .add(() => Deck.ctx.sfx("thunk"), 0.9)
        .add(() => Deck.ctx.sfx("pop"), 1.15)
    ]
  });

  // ---------------- 11.2 Targeting: the bullseye ----------------
  Deck.add({
    n: 11.2, stage: "harvest", title: "Who we pick", budget: 40,
    notes: "Role 3 · TARGET — who we aim at and how we reach them, as three rings. PRIMARY (centre): CUHK students who want a tasty, affordable, convenient drink that fits the daily campus routine — segmentation groups 1 and 2 together, because taste, price and convenience are the top three of the 100-point split (taste 28, price 22, convenience 13; 02_importance.csv, n = 55). 65% would use the pre-order app (02_likert_summary.csv) and 47% pick YIA (04_where.csv). SECONDARY: students buying during study breaks or time with friends — reached with afternoon offers and the Buddy Bundle (buy 2, get 10% off): friends 51%, while studying 40%, afternoon snack 35% (04_occasion.csv). OUTER ring, deliberately not a target: fitness-oriented customers served only through the optional Power Up protein add-on — 51% want protein (04_addons.csv) but just 15% drink after exercise (04_occasion.csv). Supporting data point, not the target definition: the 19-person 'taste + fresh' k-means cluster (05_segments.csv) has the highest stated buy intent (79% top-2) and median would-pay HK$30; price barely separates the clusters (HK$28 / 29 / 30). It backs the primary choice but is too small (13–23 of 55) to define it. Treat stated intent as hypothetical and test actual demand with a live pilot. Honest limit: convenience sample, n = 55 — a direction, not proof. Chip: Welch t-test — two groups compared — backs we chose on fit, not price: willingness to pay does not separate the groups. Click its (i) button to open the explainer panel (Esc or Close dismisses it); clicking (i) does not advance the slide.\nDETAIL (moved off-screen): Sub-headline: 'One ring at a time — the groups overlap, so one daily cup serves several.' Primary card detail: 'Taste 28 + price 22 + convenience 13 — the top three of 100 points. 65% would pre-order, 47% pick YIA.' Secondary card detail: 'Reach: afternoon offers + the Buddy Bundle (buy 2, get 10% off). Out with friends 51%, while studying 40%, afternoon snack 35%.' Fitness card detail: 'Only 15% drink after exercise — serve it with the optional protein add-on (51% want protein).' Bottom note: 'Groups overlap — a person can sit in more than one. Clusters were 13 / 23 / 19 of 55, so the groups are a direction, not proof.'",
    html: () => {
      const dd = D() || {};
      const imp = dd["02_importance"] || [];
      const impPct = (name) => { const r = imp.find(x => x.factor === name); return r && typeof r.mean === "number" ? Math.round(r.mean * 100) : 0; };
      const lk = (item) => { const r = (dd["02_likert_summary"] || []).find(x => x.item === item); return r && typeof r.pct_agree === "number" ? Math.round(r.pct_agree * 100) : 0; };
      const occ = (key) => { const r = (dd["04_occasion"] || []).find(x => x.key === key); return r && typeof r.pct === "number" ? Math.round(r.pct * 100) : 0; };
      const TP = impPct("Taste"), PP = impPct("Price"), CP = impPct("Convenience");
      const PRE = lk("Would use pre-order app");
      const FRIENDS = occ("friends"), STUDY = occ("studying"), AFTER = occ("afternoon_snack"), EXER = occ("after_exercise");
      const prot = (dd["04_addons"] || []).find(x => x.key === "protein") || {};
      const PROT = typeof prot.pct === "number" ? Math.round(prot.pct * 100) : 0;
      const yiaRow = (dd["04_where"] || []).find(x => x.key === "yia") || {};
      const YIA = typeof yiaRow.pct === "number" ? Math.round(yiaRow.pct * 100) : 0;
      const segs = dd["05_segments"] || [];
      const sizes = segs.map(s => s.n).join(" / ");
      const card = (cls, top, tag, tagBg, tagCol, title, why) => `
        <div class="tcard ${cls}" style="position:absolute;left:850px;top:${top}px;width:940px;background:#FFF1DD;border:4px solid #25292B;border-radius:20px;padding:16px 24px;box-sizing:border-box;opacity:0">
          <div style="display:flex;align-items:center;gap:14px">
            <span style="background:${tagBg};color:${tagCol};border:3px solid #25292B;border-radius:999px;padding:4px 16px;font-size:26px;font-weight:800;white-space:nowrap">${tag}</span>
            <b style="font-family:var(--font-display);font-weight:800;font-size:32px;color:#25292B">${title}</b>
          </div>
          <div style="font-size:30px;line-height:1.3;margin-top:8px;color:#25292B">${why}</div>
        </div>`;
      return `<div style="position:absolute;inset:0;color:#25292B">${field}
      <div class="pad" style="bottom:auto">
        <div class="s-kicker" style="color:#B83A32">Harvest: targeting</div>
        <h2 class="s-title tt" style="font-size:88px;margin:12px 0 0;color:#25292B">Who we pick.</h2>
      </div>
      <div class="bull" style="position:absolute;left:140px;top:300px;width:640px;height:640px">
        <div class="ring-out" style="position:absolute;inset:0;border-radius:50%;background:rgba(255,241,221,.45);border:4px solid #25292B;opacity:0"></div>
        <div class="ring-mid" style="position:absolute;left:85px;top:85px;width:470px;height:470px;border-radius:50%;background:rgba(158,196,192,.6);border:4px solid #25292B;opacity:0"></div>
        <div class="ring-core" style="position:absolute;left:180px;top:180px;width:280px;height:280px;border-radius:50%;background:#B83A32;border:4px solid #25292B;opacity:0"></div>
        <div class="rlab-fit" style="position:absolute;left:230px;top:26px;width:180px;text-align:center;font-size:28px;font-weight:800;color:#25292B;opacity:0">Fitness</div>
        <div class="rlab-sec" style="position:absolute;left:230px;top:118px;width:180px;text-align:center;font-size:28px;font-weight:800;color:#25292B;opacity:0">Secondary</div>
        <div class="coretxt" style="position:absolute;left:200px;top:278px;width:240px;text-align:center;color:#FFF1DD;opacity:0">
          <div style="font-family:var(--font-display);font-weight:800;font-size:32px;line-height:1">Primary</div>
          <div style="font-size:26px;line-height:1.2;margin-top:6px">groups 1 + 2</div>
        </div>
      </div>
      ${card("p1", 300, "Primary", "#B83A32", "#F8EBDA", "Tasty, affordable, convenient daily drinks",
        `Taste <b>${TP}</b>, price <b>${PP}</b>, convenience <b>${CP}</b> of 100`)}
      ${card("p2", 480, "Secondary", "#E8C26A", "#25292B", "Study breaks + friends",
        `Friends <b>${FRIENDS}%</b>, studying <b>${STUDY}%</b>`)}
      ${card("p3", 680, "Fitness", "#FFF1DD", "#25292B", "Optional protein add-on only",
        `Only <b>${EXER}%</b> after exercise, <b>${PROT}%</b> want protein`)}
      <div class="wnote" style="position:absolute;left:850px;top:830px;white-space:nowrap;font-size:28px;font-weight:700;color:#25292B;opacity:0">Price doesn’t separate them: median would-pay HK$${[1,2,3].map(k=>{const r=(D()["05_segments"]||[]).find(x=>+x.segment===k);return r?Math.round(r.median_wtp):"–"}).join(" / ")}.</div>
      ${Evidence.chip("welch", {style:"position:absolute;left:850px;top:884px;max-width:940px;border-radius:28px;opacity:0"})}
      </div>`;
    },
    steps: [
      (el) => gsap.timeline()
        .from(el.querySelector(".tt"), { y: 40, opacity: 0, duration: 0.5, ease: "power2.out" })
        .set(el.querySelector(".ring-core"), { opacity: 1 }, 0.35)
        .from(el.querySelector(".ring-core"), { scale: 0.4, duration: 0.5, ease: "back.out(1.6)" }, 0.35)
        .set(el.querySelector(".coretxt"), { opacity: 1 }, 0.6)
        .from(el.querySelector(".coretxt"), { scale: 0.6, duration: 0.35, ease: "back.out(1.8)" }, 0.6)
        .set(el.querySelector(".tcard.p1"), { opacity: 1 }, 0.8)
        .from(el.querySelector(".tcard.p1"), { x: 70, duration: 0.4, ease: "power3.out" }, 0.8)
        .add(() => Deck.ctx.sfx("pop"), 0.3)
        .add(() => Deck.ctx.sfx("thunk"), 0.8),
      (el) => gsap.timeline()
        .set(el.querySelector(".ring-mid"), { opacity: 1 }, 0)
        .from(el.querySelector(".ring-mid"), { scale: 0.7, duration: 0.5, ease: "back.out(1.5)" }, 0)
        .set(el.querySelector(".rlab-sec"), { opacity: 1 }, 0.3)
        .from(el.querySelector(".rlab-sec"), { y: -12, duration: 0.3, ease: "power3.out" }, 0.3)
        .set(el.querySelector(".tcard.p2"), { opacity: 1 }, 0.5)
        .from(el.querySelector(".tcard.p2"), { x: 70, duration: 0.4, ease: "power3.out" }, 0.5)
        .add(() => Deck.ctx.sfx("whoosh"), 0)
        .add(() => Deck.ctx.sfx("thunk"), 0.5),
      (el) => gsap.timeline()
        .set(el.querySelector(".ring-out"), { opacity: 1 }, 0)
        .from(el.querySelector(".ring-out"), { scale: 0.75, duration: 0.5, ease: "back.out(1.5)" }, 0)
        .set(el.querySelector(".rlab-fit"), { opacity: 1 }, 0.3)
        .from(el.querySelector(".rlab-fit"), { y: -12, duration: 0.3, ease: "power3.out" }, 0.3)
        .set(el.querySelector(".tcard.p3"), { opacity: 1 }, 0.5)
        .from(el.querySelector(".tcard.p3"), { x: 70, duration: 0.4, ease: "power3.out" }, 0.5)
        .add(() => Deck.ctx.sfx("whoosh"), 0)
        .add(() => Deck.ctx.sfx("thunk"), 0.5)
        .add(() => Deck.ctx.sfx("tada"), 1)
        .fromTo(el.querySelector(".wnote"), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }, 0.7)
        .fromTo(el.querySelector('.evchip[data-test="welch"]'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }, 0.9)
    ]
  });

  // ---------------- 12. Positioning: fresh + fair + fast (plain slide, no map, no bubbles) ----------------
  const POS = "For CUHK students who want a tasty, affordable drink between classes, CUE is the fresh, customisable smoothie with grab-and-go pickup and a place to stay and study.";
  Deck.add({
    n: 12, stage: "harvest", title: "How we position CUE", budget: 35,
    notes: "Role 3 · POSITION. Positioning statement, then four pillars and a contrast bar. The next slide maps the strategic opening. Statement: 'For CUHK students who want a tasty, affordable drink between classes, CUE is the fresh, customisable smoothie with student pricing and grab-and-go pickup.' Pillars: FRESH — 58% would pay more for fresh; canteens 78% and vending 61% used today. FAIR — student pricing with a CUHK ID. FAST — 65% would use pre-order; 47% picked YIA for purchase or pickup. YOUR OWN — choose from 9 fruits, 4 bases and 7 extras, with the first extra free. Contrast: familiar campus options are close by; CUE combines fresh fruit, a customisable drink, student pricing and a pickup point. Study seating is a later test, not part of the core promise. Honest limit: n = 55, convenience sample — a direction, not proof.\nDETAIL: The map on 12.01 is a strategic interpretation, not a measured competitor scorecard.",
    html: () => {
      const dd = D() || {};
      const lk = (item) => { const r = (dd["02_likert_summary"] || []).find(x => x.item === item); return r && typeof r.pct_agree === "number" ? Math.round(r.pct_agree * 100) : null; };
      const shop = (k) => { const r = (dd["02_shops_used"] || []).find(x => x.shop === k); return r && typeof r.share === "number" ? Math.round(r.share * 100) : null; };
      const wtpRow = (dd["03_price_summary"] || []).find(x => /smoothie\s*\+\s*1\s*add-on/i.test(x.variable || "")) || {};
      const wtp = typeof wtpRow.median_clean === "number" ? Math.round(wtpRow.median_clean) : null;
      const yiaRow = (dd["04_where"] || []).find(x => x.key === "yia") || {};
      const yia = typeof yiaRow.pct === "number" ? Math.round(yiaRow.pct * 100) : null;
      const regRow = (((typeof CONTENT !== "undefined") && CONTENT.menu && CONTENT.menu.sizes) || []).find(x => x.key === "S") || {};
      const price = typeof regRow.price === "number" ? regRow.price : null;
      const canteen = shop("canteens"), vending = shop("vending");
      const fresh = lk("Would pay more for fresh"), pre = lk("Would use pre-order app");
      const menuC = (typeof CONTENT !== "undefined" && CONTENT.menu) || {};
      const nF = (menuC.fruits || []).length, nB = (menuC.bases || []).length, nA = (menuC.addons || []).length, nMax = menuC.maxFruits || 2;
      const stuRow = (dd["04_occasion"] || []).find(x => x.key === "studying") || {};
      const study = typeof stuRow.pct === "number" ? Math.round(stuRow.pct * 100) : null;
      const P = (v) => v == null ? "–" : v + "%";
      const HK = (v) => v == null ? "HK$—" : "HK$" + v;
      const card = (word, num, proof) => `
        <div class="pl" style="background:#FFF1DD;border:4px solid #25292B;border-radius:20px;padding:14px 22px;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;opacity:0">
          <div style="font-family:var(--font-display);font-weight:800;font-size:44px;color:#25292B">${word}</div>
          <div style="font-family:var(--font-display);font-weight:800;font-size:92px;line-height:1;color:#B83A32">${num}</div>
          <div style="font-size:34px;line-height:1.25;color:#25292B">${proof}</div>
        </div>`;
      return `<div style="position:absolute;inset:0;color:#25292B">
      <div style="position:absolute;left:130px;top:96px;right:130px">
        <div class="s-kicker" style="color:#B83A32">Harvest: positioning</div>
        <h2 class="s-title tt" style="font-size:96px;margin:10px 0 0;color:#25292B">How we position CUE</h2>
      </div>
      <div class="poscard" style="position:absolute;left:130px;top:272px;width:1660px;height:140px;box-sizing:border-box;background:#FFF1DD;border:5px solid #25292B;border-radius:22px;padding:16px 32px;transform:rotate(-1.2deg)">
        <div style="display:flex;align-items:center;font-family:var(--font-display);font-weight:800;font-size:32px;line-height:1.25;color:#25292B"><span class="typed"></span><span class="caret" style="color:#F2D9C2">|</span></div>
      </div>
      <div class="pillars" style="position:absolute;left:130px;top:444px;width:1660px;height:300px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px">
        ${card("Fresh", P(fresh), `would pay more for fresh`)}
        ${card("Fast", P(pre), `pre-order, <b>${P(yia)}</b> pick YIA`)}
        ${card("Stay", P(study), `buy while studying — a <b>2-week</b> seating test`)}
      </div>
      <div class="rowbar" style="position:absolute;left:130px;top:790px;width:1660px;height:100px;box-sizing:border-box;background:#25292B;color:#F8EBDA;border-radius:18px;display:grid;place-items:center;font-size:34px;font-weight:700;opacity:0;padding:0 30px;text-align:center;line-height:1.2">Today: canteen ${P(canteen)}, vending ${P(vending)} — cheap and right there, never fresh-made. CUE adds fresh, fast and a place to stay.</div>
      </div>`;
    },
    steps: [
      (el) => {
        const o = { n: 0 }, out = el.querySelector(".typed");
        return gsap.timeline()
          .from(el.querySelector(".tt"), { y: 40, opacity: 0, duration: 0.5, ease: "power2.out" })
          .to(o, { n: POS.length, duration: 2.2, ease: "none", onUpdate: () => out.textContent = POS.slice(0, Math.round(o.n)) }, 0.2)
          .add(() => Deck.ctx.sfx("step"), 0)
          .add(() => Deck.ctx.sfx("click"), 0.2);
      },
      (el) => {
        const tl = gsap.timeline();
        el.querySelectorAll(".pl").forEach((c, i) => {
          const t = i * 0.35;
          tl.set(c, { opacity: 1 }, t)
            .from(c, { scale: 0.55, y: 26, duration: 0.45, ease: "back.out(1.7)" }, t)
            .add(() => Deck.ctx.sfx("pop"), t);
        });
        return tl;
      },
      (el) => gsap.timeline()
        .set(el.querySelector(".rowbar"), { opacity: 1 }, 0)
        .from(el.querySelector(".rowbar"), { y: 26, duration: 0.4, ease: "power3.out" }, 0)
        .add(() => Deck.ctx.sfx("thunk"), 0.1)
        .add(() => Deck.ctx.sfx("tada"), 0.7)
    ]
  });
})();
