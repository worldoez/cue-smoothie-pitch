// CUE — "Support": a deliberately useless, fully offline joke support bot + a contact form that never works.
// (The old helpful menu bot was removed on purpose; RULES below are now unused.)
// No network, no tracking, no real personal data. Everything the bot knows comes
// from content/menu.js (lazily loaded if the page didn't include it) and the facts
// already printed on the site (cart location + hours echo order.js STORE).
//
// API: CueChat.mount({ app: true }?)  — injects the floating button + panel (once).
//      CueChat.open() / CueChat.close() / CueChat.isOpen()
// Mount from site/chrome.js (every site page) and from order/order.js (the app).
// Classic ES2015 script, no fetch, no modules — same rules as site/chrome.js.
(function () {
  "use strict";
  if (window.CueChat) return;

  var mounted = false, isOpen = false;
  var rootEl, fab, panel, msgsEl, chipsEl, formEl, inputEl;
  var transcript = [];
  var menuLoading = false, menuQueue = [];
  var KEY = "cue-chat-transcript", TRANS_MAX = 60;

  // Where this script file lives (…/shared/cue-chat.js) — lets us lazy-load the menu.
  var SCRIPT = (document.currentScript && document.currentScript.src) ||
    (document.querySelector('script[src$="cue-chat.js"]') || {}).src || "";

  // ---------- tiny helpers ----------
  function byId(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a)); }
  function pad(s) { return " " + s + " "; }

  // ---------- menu data (lazy) ----------
  // The chat works on any page. content/menu.js carries every menu fact; load it
  // lazily if the page didn't include it, and degrade gracefully if it can't be fetched.
  function menuNow() { return window.CONTENT && window.CONTENT.menu; }
  function withMenu(cb) {
    var m = menuNow();
    if (m) { cb(m); return; }
    menuQueue.push(cb);
    if (menuLoading || !SCRIPT) return;
    menuLoading = true;
    var s = document.createElement("script");
    s.src = SCRIPT.replace(/\/shared\/cue-chat\.js([^\/]*)$/, "/content/menu.js");
    s.onload = function () {
      var q = menuQueue; menuQueue = [];
      q.forEach(function (f) { if (menuNow()) f(menuNow()); });
    };
    s.onerror = function () { menuQueue = []; };
    document.head.appendChild(s);
  }

  // Site links, relative to whichever page mounts the chat (order app overrides these in mount()).
  var LINKS = { menu: "menu.html", find: "find.html", qa: "qa.html", order: "../order/index.html" };
  var SEC_ID = { "Golden Hour": "golden", "Fruit Classics": "classics", "Morning Blends": "morning" };

  // ---------- canned answers (menu facts come from content/menu.js, live) ----------
  function drinkAnswer(d, M) {
    var size = M.sizes[0];
    var fruits = (d.fruits || []).map(function (k) {
      var f = M.fruits.filter(function (x) { return x.key === k; })[0];
      return f ? f.name : k;
    });
    var base = M.bases.filter(function (b) { return b.key === d.base; })[0];
    var sig = d.signature ? " It's the signature — I'm proud of that one. 🏆" : "";
    return {
      html: "<b>" + esc(d.name) + "</b> is " + esc(d.desc) + sig +
        (fruits.length ? " Fruits: <b>" + esc(fruits.join(" and ")) + "</b>. Base: " + esc(base ? base.name : d.base) + "." : "") +
        " A Regular is <b>HK$" + size.price + "</b> with a CUHK student ID. " +
        '<a href="' + LINKS.menu + "#" + (SEC_ID[d.section] || "") + '">See the menu</a>.'
    };
  }

  var QUICK = ["My smoothie is too smoothie", "Where is my order?", "I want a refund", "Talk to a human"];

  var RULES = [
    { k: ["cart", "where are you", "where is the cart", "location", "find you", "find us", "pickup point", "pick up", "stall", "stand", "where is it"],
      a: function () {
        return { html: "The cart stands on the <b>ground floor of the YIA Building, CUHK</b> — next to the stairwell, you can't miss the monkey. " +
          '<a href="' + LINKS.find + '">Find us on the map</a>. 📍' };
      } },
    { k: ["hours", "open", "when are you", "what time", "close", "today", "weekend", "saturday", "sunday"],
      a: { html: "<b>Weekdays 10:00 to 18:00</b> at the YIA Building, ground floor. Monkey hours — no overtime. ⏰" } },
    { k: ["price", "cost", "how much", "expensive", "cheap", "fee", "student price"],
      a: function () {
        var M = menuNow(); if (!M) return null;
        var s = M.sizes;
        return { html: "The cup sets the price, not the drink. With a <b>CUHK student ID</b>: Regular " + s[0].oz + " oz <b>HK$" + s[0].price +
          "</b>, Large " + s[1].oz + " oz <b>HK$" + s[1].price + "</b>, XL " + s[2].oz + " oz <b>HK$" + s[2].price + "</b>. " +
          "The first extra is free; more are HK$5 each." };
      }, chips: ["How big are the cups?", "What extras are there?"] },
    { k: ["size", "cup", "large", "xl", "regular", "small", "oz", "how big"],
      a: function () {
        var M = menuNow(); if (!M) return null;
        return { html: "Three cups: <b>Regular " + M.sizes[0].oz + " oz HK$" + M.sizes[0].price + "</b>, <b>Large " + M.sizes[1].oz +
          " oz HK$" + M.sizes[1].price + "</b> and <b>XL " + M.sizes[2].oz + " oz HK$" + M.sizes[2].price + "</b> (student ID). " +
          "75% of our 55 survey respondents wanted a choice of cup size — so we made three. 🥤" };
      } },
    { k: ["extra", "add on", "addon", "boost", "protein", "vitamin", "wake up", "oats", "chia", "topping", "protein powder"],
      a: function () {
        var M = menuNow(); if (!M) return null;
        return { html: "One extra comes free with every drink. A second is HK$5, max two. The lineup: " +
          M.addons.map(function (a) { return "<b>" + esc(a.name) + "</b> (" + esc(a.what) + ")"; }).join(", ") + "." };
      } },
    { k: ["bag", "carry", "takeaway", "to go", "to-go", "need a bag"],
      a: function () {
        var M = menuNow(); var p = (M && M.bag.price) || 2;
        return { html: "Yes! A kraft-paper <b>takeaway bag is HK$" + p + "</b>. Tick “bag” at checkout in the app — it's a flat price per order, not per drink. 🛍️" };
      } },
    { k: ["pre-order", "preorder", "pre order", "order ahead", "how do i order", "place an order", "how to order", "skip the queue", "queue", "waiting", "how do i pre-order"],
      a: { html: "Pre-ordering is the whole point — skip the queue, grab and go. Open the <a href=\"" + LINKS.order + "\">order app</a> and: " +
        "1) pick a named blend or mix your own, 2) pick the cup size and up to two extras, 3) place the order and collect with your pickup number. " +
        "In the survey 65% said they'd use it. 📱" } },
    { k: ["pay", "payment", "cash", "octopus", "card", "wallet"],
      a: { html: "You <b>pay at pickup</b> at the counter. The app takes your order, the monkey takes your payment (politely). 💰" } },
    { k: ["healthy", "health", "sugar", "calorie", "nutrition", "good for me"],
      a: { html: "It's real fruit, a base (yogurt, fruit juice, fresh milk or coconut milk) and extras like oats and chia — every ingredient is printed. " +
        "In the survey <b>55% of 55</b> respondents called smoothies healthier than typical campus drinks, and 53% worried about sugar, so we keep the labels honest. " +
        '<a href="' + LINKS.qa + '">The Q&amp;A page has the receipts</a>. 🌿' } },
    { k: ["menu", "what drinks", "what can i get", "what do you have", "flavor", "flavour", "what's on", "whats on", "collections"],
      a: function () {
        var M = menuNow(); if (!M) return null;
        return { html: "Ten named blends in three collections — " +
          M.sections.map(function (s) { return "<b>" + esc(s.title) + "</b>"; }).join(", ") +
          " — plus mix-your-own (1–2 fruits, 1 base). Ask me about any drink by name, like <i>Mango Sunrise</i>. " +
          '<a href="' + LINKS.menu + '">Full menu</a>. 🧋' };
      }, chips: ["What is in Mango Sunrise?", "What is in Berry Dusk?", "What is in Peach Cloud?"] },
    { k: ["mix", "my own", "custom", "create", "combine", "two fruits"],
      a: function () {
        var M = menuNow(); if (!M) return null;
        return { html: "Mix your own: pick <b>1–" + M.maxFruits + " fruits</b>, one base (" +
          M.bases.map(function (b) { return b.name.toLowerCase(); }).join(", ") +
          "), up to two extras. The price follows the cup size. <a href=\"" + LINKS.order + '">Mix it in the app</a>. 🧪' };
      } },
    { k: ["human", "real person", "a person", "someone", "teammate", "agent", "contact", "email", "complain", "feedback", "speak", "talk to a human"],
      a: { html: "Of course. I'm a monkey with a blender, not a genius. 😅 A short form is coming up — <b>demo only, nothing is sent</b>." },
      act: "human" },
    { k: ["thank", "thanks", "cheers", "nice", "great", "awesome", "cool"],
      a: { html: "Monkey's honour, it's a pleasure. 🐒 Anything else — menu, prices, where the cart is?" } },
    { k: ["hi", "hello", "hey", "yo", "sup", "good morning", "good afternoon", "good evening"],
      a: { html: "Hey! 🐒 Smoothie questions are my favourite kind. Try a chip below, or just type." } },
    { k: ["who are you", "what are you", "cuethie", "monkey", "mascot"],
      a: { html: "I'm <b>Cuethie</b> — the CUE cart's monkey: bowler hat, straw-red neckerchief, peach gloves. " +
        "I blend (demo) answers as fast as I blend mangoes. 🥭" } },
    { k: ["demo", "are you real", "ai", "robot", "bot"],
      a: { html: "Demo mode! Everything I say is canned and fully offline — nothing leaves your browser, ever. One monkey, zero servers. 🐒" } },
    // Named drinks: exact names first, then single fruits (lower score via later rules).
    { k: ["mango sunrise", "signature"], drink: "Mango Sunrise" },
    { k: ["berry dusk"], drink: "Berry Dusk" },
    { k: ["peach cloud"], drink: "Peach Cloud" },
    { k: ["berry blush"], drink: "Berry Blush" },
    { k: ["banana boost"], drink: "Banana Boost" },
    { k: ["peach breeze"], drink: "Peach Breeze" },
    { k: ["blue moon"], drink: "Blue Moon" },
    { k: ["matcha banana"], drink: "Matcha Banana" },
    { k: ["coffee oat"], drink: "Coffee Oat" },
    { k: ["berry oat"], drink: "Berry Oat" },
    { k: ["mango"], drink: "Mango Sunrise" },
    { k: ["strawberry"], drink: "Berry Blush" },
    { k: ["peach"], drink: "Peach Breeze" },
    { k: ["blueberry"], drink: "Blue Moon" },
    { k: ["banana"], drink: "Banana Boost" },
    { k: ["matcha"], drink: "Matcha Banana" }
  ];

  // ---------- transcript (memory + sessionStorage, always in try/catch) ----------
  function saveTranscript() {
    try { sessionStorage.setItem(KEY, JSON.stringify(transcript.slice(-TRANS_MAX))); } catch (e) {}
  }
  function loadTranscript() {
    try { return JSON.parse(sessionStorage.getItem(KEY) || "[]") || []; } catch (e) { return []; }
  }

  // ---------- markup ----------
  function cupIcon(size) {
    return '<svg class="cc-cup" width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-hidden="true">' +
      // tiny Cuethie cup: two monkey ears peeking over the lid, ink lines, straw-red straw
      '<circle cx="15" cy="12" r="3.4"/><circle cx="33" cy="12" r="3.4"/>' +
      '<path d="M13 17h22l-2.6 21.2a3 3 0 0 1-3 2.8H18.6a3 3 0 0 1-3-2.8Z"/>' +
      '<path d="M12 17h24"/>' +
      '<path d="M25 17 30 4"/>' +
      '<path d="M27.6 10 30 4" stroke="#B83A32" opacity=".9"/>' +
      '<path d="M18 25h12M18 30h9"/></svg>';
  }

  function buildDOM(appCtx) {
    rootEl = document.createElement("div");
    rootEl.className = "cue-chat" + (appCtx ? " cue-chat-app" : "");

    fab = document.createElement("button");
    fab.type = "button";
    fab.className = "cc-fab";
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-controls", "cc-panel");
    fab.innerHTML = cupIcon(30) + '<span class="vh">Open support chat</span>';

    panel = document.createElement("section");
    panel.className = "cc-panel";
    panel.id = "cc-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "CUE Support");
    panel.hidden = true;
    panel.innerHTML =
      '<header class="cc-head">' +
      '<span class="cc-avatar" aria-hidden="true">' + cupIcon(26) + "</span>" +
      '<span class="cc-head-txt"><span class="cc-title">CUE Support</span>' +
      '<span class="cc-status"><i class="cc-dot" aria-hidden="true"></i>Sippy is online (not helping)</span></span>' +
      '<button type="button" class="cc-close" aria-label="Close chat">✕</button>' +
      "</header>" +
      '<div class="cc-msgs" id="cc-msgs" role="log" aria-live="polite" aria-label="Messages"></div>' +
      '<div class="cc-chips" id="cc-chips"></div>' +
      '<form class="cc-form" id="cc-form">' +
      '<label class="vh" for="cc-input">Message support</label>' +
      '<input id="cc-input" class="cc-input" type="text" autocomplete="off" placeholder="Describe your problem (it will not help)">' +
      '<button type="submit" class="cc-send" aria-label="Send message">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.5 21 4l-7.5 16.5-2.6-6.4Z"/><path d="M21 4 10.9 14.1"/></svg></button>' +
      "</form>";

    rootEl.appendChild(fab);
    rootEl.appendChild(panel);
    // In app mode the support widget lives INSIDE the phone frame (order/index.html):
    // .phone is position:relative and overflow:hidden, so the absolute anchors in
    // cue-chat.css track the frame instead of the browser viewport. Site pages keep body.
    var host = appCtx ? (document.querySelector(".phone") || document.body) : document.body;
    host.appendChild(rootEl);

    msgsEl = byId("cc-msgs");
    chipsEl = byId("cc-chips");
    formEl = byId("cc-form");
    inputEl = byId("cc-input");

    fab.addEventListener("click", function () { isOpen ? closeChat() : openChat(); });
    panel.querySelector(".cc-close").addEventListener("click", closeChat);
    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = inputEl.value.replace(/\s+/g, " ").trim();
      if (!t) { inputEl.focus(); return; }
      inputEl.value = "";
      userSay(t);
    });
    // chips + human-fallback link: one delegated click handler
    rootEl.addEventListener("click", function (e) {
      var chip = e.target.closest(".cc-chip");
      if (chip) userSay(chip.textContent);
      else if (e.target.closest("#cc-human-fallback")) startHuman();
    });
    // the simulated contact form lives inside a message bubble
    rootEl.addEventListener("submit", function (e) {
      if (e.target && e.target.id === "cc-human-form") { e.preventDefault(); sendHuman(e.target); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) closeChat();
    });
  }

  // ---------- messages ----------
  function bubble(who, html, cls) {
    var b = document.createElement("div");
    b.className = "cc-msg cc-" + who + (cls ? " " + cls : "");
    b.innerHTML = (who === "bot" ? '<span class="cc-bub-avatar" aria-hidden="true">' + cupIcon(22) + "</span>" : "") +
      '<span class="cc-bubble">' + html + "</span>";
    msgsEl.appendChild(b);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return b;
  }

  // who 'user' gets plain TEXT (escaped here); who 'bot' gets HTML we authored.
  function push(who, htmlOrText, cls) {
    var html = who === "user" ? esc(htmlOrText) : htmlOrText;
    bubble(who, html, cls);
    transcript.push({ who: who, html: html, cls: cls || "" });
    saveTranscript();
  }
  function replant() {
    msgsEl.innerHTML = "";
    transcript.slice(-TRANS_MAX).forEach(function (m) { bubble(m.who, m.html, m.cls); });
  }

  function showChips(list) {
    chipsEl.hidden = false;
    chipsEl.innerHTML = (list || QUICK).map(function (c) {
      return '<button type="button" class="cc-chip">' + esc(c) + "</button>";
    }).join("");
  }

  function typing(on) {
    var t = msgsEl.querySelector(".cc-typing-msg");
    if (on && !t) {
      var d = document.createElement("div");
      d.className = "cc-msg cc-bot cc-typing-msg";
      d.innerHTML = '<span class="cc-bub-avatar" aria-hidden="true">' + cupIcon(22) + "</span>" +
        '<span class="cc-bubble cc-typing" role="status" aria-label="Support is typing"><i></i><i></i><i></i></span>';
      msgsEl.appendChild(d);
      msgsEl.scrollTop = msgsEl.scrollHeight;
    } else if (!on && t) t.remove();
  }

  function botSay(reply) {
    typing(true);
    window.setTimeout(function () {
      typing(false);
      push("bot", reply && reply.html ? reply.html : "Please hold. Your call is important to us.");
      if (reply && reply.act === "human") { startHuman(); return; }
      showChips(reply && reply.chips);
      if (isOpen) inputEl.focus();
    }, rnd(600, 1100));
  }

  // ---------- the silly support brain: confidently unhelpful ----------
  var asked = 0;
  var JOKES = [
    { k: ["human", "person", "agent", "real"], r: "Great news: a human has been located! Bad news: they are on lunch. It has been lunch since 2019. Want to fill in the form anyway? <span class=\"cc-human-link\" id=\"cc-human-fallback\">Sure, open the form</span>" },
    { k: ["refund", "money back", "charge"], r: "Refunds are processed in 5 to 7 blender cycles. Please hold your smoothie to your ear and listen for confirmation." },
    { k: ["order", "where is", "late", "wait", "queue"], r: "Your order is currently number 1 in a queue of 1,204. Estimated wait: a smoothie's worth of patience." },
    { k: ["price", "cost", "how much", "hk"], r: "Our prices are a closely guarded secret. (They are on the menu. We just like saying that.)" },
    { k: ["menu", "drink", "mango", "berry", "peach", "banana", "matcha"], r: "I only know fruit by its first name, and I have forgotten all of them. Have you tried turning your drink off and on again?" },
    { k: ["help", "support", "problem", "broken", "not working", "bug"], r: "I understand you are experiencing a problem. I have written it down on a napkin and lost the napkin." },
    { k: ["thanks", "thank", "ok", "great", "cool"], r: "You are very welcome! This conversation has been rated 0 out of 5 by me." },
    { k: ["hello", "hi", "hey", "yo"], r: "Hello! Your call is important to us. Please continue to hold, you are already on hold." }
  ];
  var FALLBACKS = [
    "Thank you for contacting support. Have you tried asking again but quieter?",
    "I have escalated your issue to a senior monkey. They have also escalated it. It is now very high up.",
    "Interesting. I will need to consult my manager, who is also me.",
    "Error 418: I am a teapot. (We only sell smoothies, but the error was free.)",
    "Please rate your experience so far! Options: 'banana' or 'also banana'.",
    "I think the real problem is the friends we blended along the way.",
    "Ticket #000000 has been created and thrown directly into the blender.",
    "Have you checked behind the cart? Many problems are behind the cart."
  ];
  function userSay(text) {
    push("user", text);
    asked++;
    var norm = " " + text.toLowerCase().replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim() + " ";
    var hit = null;
    JOKES.forEach(function (j) { if (!hit && j.k.some(function (kw) { return norm.indexOf(" " + kw + " ") > -1 || (kw.length > 4 && norm.indexOf(kw) > -1); })) hit = j; });
    var html = hit ? hit.r : FALLBACKS[(asked - 1) % FALLBACKS.length];
    botSay({ html: html, chips: QUICK });
  }

  function firstRule(fn) {
    for (var i = 0; i < RULES.length; i++) if (fn(RULES[i])) return RULES[i];
    return null;
  }

  // ---------- "talk to a human": simulated contact form ----------
  function startHuman() {
    chipsEl.hidden = true;
    typing(true);
    window.setTimeout(function () {
      typing(false);
      chipsEl.hidden = true;
      push("bot",
        'Please fill in this form so we can lose it properly.' +
        '<form id="cc-human-form" class="cc-human">' +
        '<label>Your name<input name="who" type="text" autocomplete="off" placeholder="e.g. Ada"></label>' +
        '<label>Email<input name="email" type="text" autocomplete="off" placeholder="you@cuhk.edu.hk"></label>' +
        '<label>What went wrong?<textarea name="msg" rows="3" placeholder="Describe the smoothie incident"></textarea></label>' +
        '<p class="cc-demo-note"></p>' +
        '<button type="submit" class="cc-human-send">Submit ticket</button>' +
        "</form>", "cc-form-bubble");
      var f = msgsEl.querySelector('#cc-human-form:not([data-sent])');
      if (f) f.querySelector('[name="who"]').focus();
    }, rnd(600, 1000));
  }

  // The form never works. Every attempt fails in a new way.
  var FAILS = [
    "Error 500: the form was eaten by the blender. Please try again.",
    "Submission failed: our server is on a smoothie break (back in 5 to 7 years).",
    "Error 404: your message was not found. It was here a second ago.",
    "Sent! ...to nowhere. Please try again.",
    "Please enter a valid name. (Yours was valid, we just did not like it.)",
    "Your ticket has been created and immediately resolved by being ignored."
  ];
  var attempts = 0;
  function sendHuman(form) {
    var note = form.querySelector(".cc-demo-note");
    var btn = form.querySelector(".cc-human-send");
    btn.disabled = true; btn.textContent = "Submitting...";
    note.textContent = "";
    window.setTimeout(function () {
      note.textContent = FAILS[attempts++ % FAILS.length];
      btn.disabled = false; btn.textContent = "Try again";
    }, rnd(900, 1600));
  }

  // ---------- open / close ----------
  function greet() {
    if (transcript.length) return;
    push("bot", "Hello and welcome to CUE Support! I am <b>Sippy</b>, your virtual assistant. I cannot help with anything, but I do it very politely.");
    showChips(QUICK);
  }

  function openChat() {
    if (isOpen || !mounted) return;
    isOpen = true;
    panel.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    rootEl.classList.add("cc-open");
    replant();
    greet();
    window.setTimeout(function () { inputEl.focus(); }, 60);
  }

  function closeChat() {
    if (!isOpen) return;
    isOpen = false;
    typing(false);
    panel.hidden = true;
    fab.setAttribute("aria-expanded", "false");
    rootEl.classList.remove("cc-open");
    fab.focus();
  }

  // ---------- mount ----------
  function mount(opts) {
    if (mounted) return;
    mounted = true;
    opts = opts || {};
    var appCtx = opts.app === true || !!document.querySelector(".app, .tabs");
    if (appCtx) { // the order app is one folder apart from the site pages
      LINKS.menu = "../site/menu.html"; LINKS.find = "../site/find.html";
      LINKS.qa = "../site/qa.html"; LINKS.order = "index.html";
    }
    transcript = loadTranscript();
    buildDOM(appCtx);
    withMenu(function () {}); // warm the menu up if the page didn't include it
  }

  window.CueChat = {
    mount: mount,
    open: openChat,
    close: closeChat,
    isOpen: function () { return isOpen; }
  };
})();
