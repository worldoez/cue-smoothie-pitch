// Orders travel live over CueRelay (shared/relay.js): no GitHub token, no page reload.
//
//   Deck:  CueOrders.room()  → a 5-letter room code; the slide's order QR carries it (?room=CODE).
//          CueOrders.listen(cb) → cb(order) the moment a phone places an order; the deck acks it.
//   Phone: CueOrders.submit(order) → sends to the room from the URL, waits for the deck's ack.
//
// OPEN LINK: the plain order-app link (no ?room=) now submits to the fixed public room
// DEFAULT_ROOM, and the deck listens to that room too — so ANYONE who has the link can
// place an order and it shows on the slides. The slides always show the most recent
// order (newest placed order wins, a stale retained replay cannot take it back).
// The order is also kept in this browser (local), so ordering on the same laptop works offline.
// Only drink choices and the typed name are sent (public relay, so nothing private).
(function () {
  const LOCAL_KEY = "cue_orders_local";
  const LIVE_KEY = "cue_order_live";
  const MANUAL_KEY = "cue_order_manual";
  const DECK_ROOM_KEY = "cue_order_room";
  const JOIN_ROOM_KEY = "cue_order_join";
  const DEFAULT_ROOM = "CUEOR";                  // the fixed public room for open-link orders

  const get = (k, store = localStorage) => { try { return store.getItem(k); } catch { return null; } };
  const set = (k, v, store = localStorage) => { try { v == null ? store.removeItem(k) : store.setItem(k, v); } catch {} };
  const readJSON = (k, d) => { try { return JSON.parse(get(k) || "null") ?? d; } catch { return d; } };
  const readLocal = () => readJSON(LOCAL_KEY, []);

  // The room the phone should send to: ?room= in the URL (remembered while open), else the
  // fixed public room — so a plain link to the order app still feeds the slides.
  function joinRoom() {
    const q = new URLSearchParams(location.search).get("room");
    if (q && /^[A-Z0-9]{5}$/i.test(q)) { set(JOIN_ROOM_KEY, q.toUpperCase(), sessionStorage); return q.toUpperCase(); }
    return get(JOIN_ROOM_KEY, sessionStorage) || DEFAULT_ROOM;
  }
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  window.CueOrders = {
    /** Deck side: this deck's order room (kept across reloads so the QR on screen stays valid). */
    room() {
      let r = get(DECK_ROOM_KEY);
      if (!r && window.CueRelay) { r = CueRelay.code(); set(DECK_ROOM_KEY, r); }
      return r || "";
    },
    /** Phone side: the room this order app submits to (?room=, else the public room). */
    joinRoom,
    linked: () => !!joinRoom(),

    /** Deck side: receive orders live — from its own QR room AND from the public room
     *  (anyone with the plain order link). Two relays, newest placed order wins. */
    listen(cb) {
      if (!window.CueRelay || this._relay) return;
      const S = this;
      const handle = (room) => (type, data) => {
        if (type !== "order" || !data || !data.id) return;
        const r = room === DEFAULT_ROOM ? S._pubRelay : S._relay;
        if (r) r.send("ack", { id: data.id });
        const prev = readJSON(LIVE_KEY, null);
        if (prev && prev.id === data.id) return;          // retained copy of an order we already have
        // stale-replay guard: an old retained order (from an earlier session on the public
        // room) must not replace a newer one on screen
        const prevAt = prev ? (Date.parse(prev.at || "") || 0) : -1;
        const thisAt = Date.parse(data.at || "") || 0;
        if (prev && thisAt && thisAt < prevAt) return;
        set(LIVE_KEY, JSON.stringify(data));
        window.CueOrders.notify("making", data.id, room); // tiny deck hook: the phone's tracker starts
        cb && cb(data);
      };
      this._relay = CueRelay.open(this.room(), handle(this.room()));
      if (DEFAULT_ROOM !== this.room()) {
        this._pubRelay = CueRelay.open(DEFAULT_ROOM, handle(DEFAULT_ROOM));
      }
    },

    /** Deck side: tell the phone where its order is ("making" | "ready").
     *  Retained on the "status" channel of the room the order came from, so a phone that
     *  joins late still reads the latest. */
    notify(status, orderId, fromRoom) {
      if (!orderId || orderId === "example" || !window.CueRelay) return;
      const data = { id: orderId, status: status === "ready" ? "ready" : "making" };
      const send = (r) => r && r.send("status", data, { retain: true, channel: "status" });
      // Retain on every relay the deck has open (its QR room and the public room).
      // Callers may not know which room an order came from (e.g. the slide's
      // ready-tap), and a deck reload wipes that memory — a status only reaches
      // the phone that watches this order id, so both rooms is always safe.
      let any = false;
      if (this._pubRelay) { send(this._pubRelay); any = true; }
      if (this._relay) { send(this._relay); any = true; }
      if (any) return;
      const room = fromRoom || this.room();
      if (!room) return;
      const r = CueRelay.open(room, () => {});
      // wait briefly for a broker so the retained copy actually lands
      (async () => { for (let i = 0; i < 15 && !r.online; i++) await wait(200); send(r); setTimeout(() => r.close(), 1500); })();
    },

    /** Phone side: follow one order's status. cb("making" | "ready") on every change (de-duplicated).
     *  Returns a handle (close() to stop) or null when this app is not linked to a deck room. */
    watch(orderId, cb) {
      if (this._watch) { try { this._watch.close(); } catch {} this._watch = null; }
      if (!orderId) return null;
      const room = joinRoom();
      if (!room || !window.CueRelay) return null;
      let last = null;
      // CueRelay subscribes on open, so the retained status (if any) arrives here too.
      const r = CueRelay.open(room, (type, data) => {
        if (type !== "status" || !data || data.id !== orderId) return;
        const s = data.status === "ready" ? "ready" : data.status === "making" ? "making" : null;
        if (!s || s === last) return;
        last = s;
        try { cb && cb(s); } catch (e) { console.warn("[orders]", e); }
      });
      this._watch = r;
      return r;
    },

    /** Phone side: send an order. Returns {ok, where: "stage"|"sent"|"local", order}. */
    async submit(order) {
      order = { id: "o" + Date.now().toString(36), at: new Date().toISOString(), ...order };
      set(LOCAL_KEY, JSON.stringify([...readLocal(), order]));
      const room = joinRoom();
      if (!room || !window.CueRelay) return { ok: true, where: "local", order };
      let acked = false;
      const r = CueRelay.open(room, (type, data) => { if (type === "ack" && data && data.id === order.id) acked = true; });
      for (let i = 0; i < 25 && !r.online; i++) await wait(200);   // up to 5 s to reach a relay
      const sent = r.online > 0;
      r.send("order", order, { retain: true });                    // retained: a deck that reloads still gets it
      for (let i = 0; i < 20 && !acked; i++) { await wait(200); if (i === 9 && !acked) r.send("order", order, { retain: true }); }
      setTimeout(() => r.close(), 1500);
      return { ok: true, where: acked ? "stage" : sent ? "sent" : "local", order };
    },

    /** Latest order: typed by hand > live from a phone > this browser > example. Never throws. */
    async latest() {
      const m = readJSON(MANUAL_KEY, null); if (m) return { ...m, source: "manual" };
      const local = readLocal();
      const lastLocal = local.length ? local[local.length - 1] : null;
      const live = readJSON(LIVE_KEY, null);
      if (live && lastLocal) {
        // A relay copy may be from an earlier rehearsal. Prefer the newer placed order.
        const liveAt = Date.parse(live.at || "") || 0;
        const localAt = Date.parse(lastLocal.at || "") || 0;
        return liveAt >= localAt ? { ...live, source: "live" } : { ...lastLocal, source: "local" };
      }
      if (live) return { ...live, source: "live" };
      if (lastLocal) return { ...lastLocal, source: "local" };
      return { ...window.CONTENT.menu.exampleOrder, source: "example" };
    },
    setManual(order) { set(MANUAL_KEY, order ? JSON.stringify(order) : null); },
    /** Start fresh before the real talk: forget every order on this computer and use a new room
     *  (so a rehearsal order retained on the relay can't come back). The slide QR changes too. */
    reset() {
      [LIVE_KEY, MANUAL_KEY, LOCAL_KEY, DECK_ROOM_KEY].forEach(k => set(k, null));
      if (this._relay) { this._relay.close(); this._relay = null; }
    }
  };
})();
