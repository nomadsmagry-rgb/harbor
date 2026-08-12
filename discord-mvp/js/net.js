/* Harbor realtime client — WebSocket with long-poll fallback. Same-origin only. */
(() => {
  const listeners = new Map();

  const Net = {
    mode: "offline",
    connected: false,
    seq: 0,
    user: null,
    _timer: null,
    _esAbort: null,
    _ws: null,
  };

  const PATHS = {
    message: "/api/message",
    edit: "/api/message/edit",
    delete: "/api/message/delete",
    react: "/api/react",
    server: "/api/server",
    serverUpdate: "/api/server/update",
    channel: "/api/channel",
    channelDelete: "/api/channel/delete",
    presence: "/api/presence",
    typing: "/api/typing",
    join: "/api/join",
    leave: "/api/leave",
    hello: "/api/hello",
    friend: "/api/friend/request",
    friendRespond: "/api/friend/respond",
    friendRemove: "/api/friend/remove",
  };

  function emit(type, payload) {
    (listeners.get(type) || []).forEach((fn) => {
      try { fn(payload); } catch (err) { console.error(err); }
    });
  }

  Net.on = (type, fn) => {
    if (!listeners.has(type)) listeners.set(type, []);
    listeners.get(type).push(fn);
    return () => {
      listeners.set(type, (listeners.get(type) || []).filter((x) => x !== fn));
    };
  };

  async function post(url, body) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {}),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || "request failed");
    }
    return res.json();
  }

  function wsUrl() {
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    return proto + "//" + location.host + "/ws";
  }

  function attachWs(identity) {
    return new Promise((resolve) => {
      let settled = false;
      let ws;
      try { ws = new WebSocket(wsUrl()); }
      catch { resolve(false); return; }

      const fail = () => {
        if (settled) return;
        settled = true;
        try { ws.close(); } catch { /* */ }
        resolve(false);
      };

      const timer = setTimeout(fail, 2500);
      ws.addEventListener("open", () => {
        clearTimeout(timer);
        ws.send(JSON.stringify({ type: "hello", ...identity }));
      });
      ws.addEventListener("message", (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        if (!settled && msg.type === "snapshot") {
          settled = true;
          Net._ws = ws;
          Net.mode = "ws";
          Net.connected = true;
          Net.seq = msg.seq || 0;
          Net.user = msg.user;
          resolve(true);
          emit("snapshot", msg);
          return;
        }
        if (msg.seq) Net.seq = msg.seq;
        emit("event", msg);
      });
      ws.addEventListener("close", () => {
        if (!settled) return fail();
        Net._ws = null;
        Net.connected = false;
        emit("status", { connected: false });
        setTimeout(() => Net.connect(identity).catch(() => {}), 1200);
      });
      ws.addEventListener("error", fail);
    });
  }

  async function pollLoop(identity) {
    while (Net.mode === "poll") {
      try {
        const res = await fetch("/api/events?since=" + encodeURIComponent(Net.seq) + "&user=" + encodeURIComponent(identity.id), {
          signal: (Net._esAbort = new AbortController()).signal,
        });
        if (!res.ok) throw new Error("poll " + res.status);
        const data = await res.json();
        if (Array.isArray(data.events)) {
          data.events.forEach((ev) => {
            if (ev.seq) Net.seq = ev.seq;
            emit("event", ev);
          });
        }
        if (data.seq) Net.seq = Math.max(Net.seq, data.seq);
      } catch (err) {
        if (err.name === "AbortError") return;
        Net.connected = false;
        emit("status", { connected: false });
        await new Promise((r) => setTimeout(r, 1500));
        try {
          const snap = await post("/api/hello", identity);
          Net.connected = true;
          Net.seq = snap.seq || 0;
          emit("snapshot", snap);
          emit("status", { connected: true, mode: "poll" });
        } catch { /* retry */ }
      }
    }
  }

  Net.connect = async (identity) => {
    Net.user = identity;
    if (Net._ws) {
      try { Net._ws.close(); } catch { /* */ }
      Net._ws = null;
    }
    if (Net._esAbort) try { Net._esAbort.abort(); } catch { /* */ }

    const wsOk = await attachWs(identity);
    if (wsOk) {
      emit("status", { connected: true, mode: "ws" });
      startHeartbeat(identity);
      return true;
    }

    const snap = await post("/api/hello", identity);
    Net.mode = "poll";
    Net.connected = true;
    Net.seq = snap.seq || 0;
    Net.user = snap.user || identity;
    emit("snapshot", snap);
    emit("status", { connected: true, mode: "poll" });
    startHeartbeat(identity);
    pollLoop(identity);
    return true;
  };

  function startHeartbeat(identity) {
    clearInterval(Net._timer);
    Net._timer = setInterval(() => {
      const u = Net.user || identity;
      Net.send("presence", {
        id: u.id,
        status: u.status,
        customStatus: u.customStatus,
        serverId: u.serverId,
        channelId: u.channelId,
        view: u.view,
        name: u.name,
      });
    }, 8000);
  }

  Net.setPresence = (partial) => {
    if (Net.user) Object.assign(Net.user, partial);
  };

  Net.send = (type, payload) => {
    if (Net._ws && Net._ws.readyState === 1) {
      Net._ws.send(JSON.stringify({ type, ...payload }));
      return Promise.resolve({ ok: true });
    }
    const path = PATHS[type];
    if (!path) return Promise.resolve({ ok: false });
    return post(path, payload).catch((err) => {
      emit("error", err.message);
      throw err;
    });
  };

  window.HarborNet = Net;
})();
