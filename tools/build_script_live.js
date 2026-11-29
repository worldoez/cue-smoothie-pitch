#!/usr/bin/env node
/* Regenerates SCRIPT_LIVE.md from the real deck: loads every deck/slides/*.js with stubbed browser globals,
 * collects each Deck.add({...}) object, skips `disabled` slides, sorts by n and writes n / stage / title / budget / notes.
 * Run: node tools/build_script_live.js   (never edit SCRIPT_LIVE.md by hand) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const slides = [];
const deep = () => new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : k === "then" ? undefined : deep()),
  apply: () => deep(), construct: () => deep(), set: () => true
});
const sandbox = {
  console, setTimeout, clearTimeout, Math, JSON, Date, Object, Array, String, Number, RegExp, Promise,
  Deck: { add: (s) => slides.push(s), ctx: deep() },
  // Kit.content forwards into Deck.add for real (deck/slides/kit.js), so capture those objects too
  // (2026-11-29: 5.5 "Why CUHK", 13 "Place" etc. were silently missing from the generated script).
  Kit: new Proxy({}, {
    get: (t, k) => k === "content"
      ? (s) => { if (s && s.n != null) slides.push(s); return deep(); }
      : deep(),
    apply: () => deep(), construct: () => deep(), set: () => true
  }), CONTENT: deep(), gsap: deep(), Hatch: deep(),
  Backdrop: deep(), SectionFX: deep(), FinaleEnd: deep(), CueCount: deep(),
  document: deep(), localStorage: deep(), sessionStorage: deep(), location: { hash: "", search: "" }, navigator: {},
  SproutArt: deep(), SproutOrders: deep()
};
// Browser globals some slide files touch at load time: stub them so every slide parses (2026-11-29).
sandbox.addEventListener = () => {};
sandbox.removeEventListener = () => {};
sandbox.matchMedia = () => ({ matches: false, addEventListener: () => {}, addListener: () => {} });
sandbox.requestAnimationFrame = () => {};
sandbox.URLSearchParams = deep(); // constructible via the proxy's construct trap
sandbox.WebSocket = deep();
sandbox.history = deep();
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const dir = path.join(root, "deck", "slides"), failed = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js")).sort()) {
  try { vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), sandbox, { filename: f }); }
  catch (e) { failed.push(f + ": " + e.message); }
}
const live = slides.filter(s => !s.disabled).sort((a, b) => a.n - b.n);
const total = live.reduce((t, s) => t + (s.budget || 0), 0);
let md = `# SCRIPT_LIVE (generated ${new Date().toISOString().slice(0, 10)}; do not edit, run \`node tools/build_script_live.js\`)\n\n` +
  `${live.length} live slides, ${slides.length - live.length} disabled. Budgets are relative weights inside a section.\n\n` +
  `| n | stage | title | budget |\n|---|---|---|---|\n` +
  live.map(s => `| ${s.n} | ${s.stage} | ${s.title} | ${s.budget || ""} |`).join("\n") + "\n\n## Speaker notes by slide\n";
for (const s of live) md += `\n### ${s.n} · ${s.title} (${s.stage})\n${(s.notes || "(no notes)").toString().trim()}\n`;
if (slides.length - live.length) md += `\n## Disabled slides\n` + slides.filter(s => s.disabled).map(s => `- ${s.n} ${s.title}`).join("\n") + "\n";
if (failed.length) md += `\n## Files that failed to load in the stub\n` + failed.map(x => "- " + x).join("\n") + "\n";
fs.writeFileSync(path.join(root, "SCRIPT_LIVE.md"), md);
console.log("wrote SCRIPT_LIVE.md:", live.length, "slides; failed:", failed.length);
