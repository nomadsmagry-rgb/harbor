/* Harbor — live chat client */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const svg = (path, size = 24) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${path}</svg>`;

  const ICO = {
    hash: svg('<path d="M5.5 10.5h13m-14 3h13M10 4 8 20M16 4l-2 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    volume: svg('<path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    chev: svg('<path d="M7.5 9.5 12 14l4.5-4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', 18),
    plus: svg('<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
    search: svg('<path d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm10 2-4.3-4.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', 18),
    pin: svg('<path d="M16 3 9 12l-2 7 7-2 9-7-7-7Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    bell: svg('<path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Zm4 12h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    users: svg('<path d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1m16 0v-1a4 4 0 0 0-3-3.87M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    inbox: svg('<path d="M4 6h16v12H4V6Zm0 7h4a4 4 0 0 0 8 0h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    help: svg('<path d="M12 18h.01M9.1 9a3 3 0 1 1 4.3 2.7c-.8.4-1.4 1.1-1.4 2M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    emoji: svg('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 14s1.5 2.5 4 2.5 4-2.5 4-2.5M9 10h.01M15 10h.01" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    mic: svg('<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Zm7 8a7 7 0 0 1-14 0M12 18v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    headset: svg('<path d="M4 13v4a2 2 0 0 0 2 2h1v-7H6a2 2 0 0 0-2 2Zm13-1v7h1a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-1ZM4 13a8 8 0 0 1 16 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    gear: svg('<path d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7Z" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    reply: svg('<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    more: svg('<circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>'),
    leave: svg('<path d="M10 7V5a1 1 0 0 1 1-1h8v16h-8a1 1 0 0 1-1-1v-2M4 12h10M8 8l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    at: svg('<path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm0 0v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    friends: svg('<path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M15 7a4 4 0 1 0-8 0 4 4 0 0 0 8 0Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'),
    crown: svg('<path d="M4 16h16l-1.5-8L14 11 12 6l-2 5L5.5 8 4 16Zm0 0v2h16v-2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>', 14),
    copy: svg('<rect x="8" y="8" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 15V5h10" fill="none" stroke="currentColor" stroke-width="1.8"/>', 18),
    trash: svg('<path d="M5 7h14M9 7V5h6v2m-8 0 1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    edit: svg('<path d="M4 16.5V20h3.5L19 8.5 15.5 5 4 16.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    link: svg('<path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L11 5m3 6a5 5 0 0 0-7.07 0L4.8 13.12a5 5 0 0 0 7.07 7.07L13 19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'),
  };

  const EMOJIS = ["😀","😂","🥰","😍","😎","🤔","😭","👍","👎","👏","🔥","✨","❤️","💜","🎉","✅","👀","💀","⚡","🚀","💻","🎮","☕","🌙"];
  const COLORS = ["#5865f2","#57f287","#fee75c","#eb459e","#ed4245","#00a8fc","#f26522","#9b59b6","#1abc9c"];
  const PREF_KEY = "harbor-prefs-v2";
  const ID_KEY = "harbor-identity-v2";

  const me = {
    id: null, name: "", tag: "", color: COLORS[0],
    status: "online", customStatus: "", bio: "",
  };

  const state = {
    view: "home",
    serverId: null,
    channelId: null,
    dmId: null,
    friendsTab: "online",
    membersOpen: true,
    collapsed: {},
    muted: false,
    deafened: false,
    reply: null,
    editing: null,
    live: false,
    servers: [],
    discover: [],
    messages: {},
    dmMessages: {},
    profiles: {},
    friends: [],
    requests: { incoming: [], outgoing: [] },
    unread: {},
    typing: {},
    invitePreview: null,
  };

  try {
    Object.assign(state, JSON.parse(localStorage.getItem(PREF_KEY) || "{}"));
  } catch { /* */ }

  function savePrefs() {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({
        view: state.view, serverId: state.serverId, channelId: state.channelId,
        dmId: state.dmId, friendsTab: state.friendsTab, membersOpen: state.membersOpen,
        collapsed: state.collapsed, muted: state.muted, deafened: state.deafened,
      }));
    } catch { /* */ }
  }

  function uid(p = "id") { return p + "_" + Math.random().toString(36).slice(2, 9); }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function initials(name) {
    return String(name || "?").split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  }
  function pairKey(a, b) { return "dm:" + [a, b].sort().join(":"); }
  function loadIdentity() {
    try { return JSON.parse(localStorage.getItem(ID_KEY) || "null"); } catch { return null; }
  }
  function saveIdentity(id) {
    try { localStorage.setItem(ID_KEY, JSON.stringify(id)); } catch { /* */ }
  }

  function getUser(id) {
    if (!id) return null;
    if (id === "system") return { id: "system", name: "Harbor", tag: "harbor", color: "#5865f2", status: "online", bio: "" };
    if (id === me.id || id === "you") return { ...me, id: me.id || "you" };
    return state.profiles[id] || { id, name: "Unknown", tag: "user", color: "#80848e", status: "offline", bio: "" };
  }

  function isMe(id) { return id === me.id || id === "you"; }

  function allChannels(server) {
    return (server?.categories || []).flatMap((c) => c.channels);
  }
  function serverById(id) {
    return state.servers.find((s) => s.id === id);
  }
  function findChannel(server, id) {
    return allChannels(server).find((c) => c.id === id);
  }

  function msgKey() {
    if (state.view === "dm") {
      const dmUser = state.dmId;
      return dmUser && me.id ? pairKey(me.id, dmUser) : null;
    }
    if (!state.serverId || !state.channelId) return null;
    return state.serverId + ":" + state.channelId;
  }

  function currentMessages() {
    const key = msgKey();
    if (!key) return [];
    if (state.view === "dm") return state.dmMessages[key] || [];
    return state.messages[key] || [];
  }

  function formatTime(ts) {
    const d = new Date(ts);
    const same = new Date().toDateString() === d.toDateString();
    const y = new Date(); y.setDate(y.getDate() - 1);
    const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (same) return "Today at " + time;
    if (y.toDateString() === d.toDateString()) return "Yesterday at " + time;
    return d.toLocaleDateString([], { month: "short", day: "numeric" }) + " " + time;
  }
  function clock(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  function avatar(user, size = "md", withStatus = true) {
    if (!user) return "";
    const st = isMe(user.id) ? me.status : (user.status || "offline");
    return `<div class="av ${size}" style="background:${user.color}" title="${esc(user.name)}">${initials(user.name)}${withStatus ? `<i class="status ${st}"></i>` : ""}</div>`;
  }

  function statusLabel(s) {
    return { online: "Online", idle: "Idle", dnd: "Do Not Disturb", offline: "Offline" }[s] || s;
  }

  function parseMarkdown(raw) {
    let s = esc(raw);
    s = s.replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${code}</code></pre>`);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    s = s.replace(/@([a-zA-Z0-9._]+)/g, (full, tag) => {
      const u = [me, ...Object.values(state.profiles)].find((x) => x && (x.tag === tag || (x.name || "").split(" ")[0].toLowerCase() === tag.toLowerCase()));
      return `<span class="mention">@${u ? esc(u.name.split(" ")[0]) : esc(tag)}</span>`;
    });
    s = s.replace(/#([a-z0-9-]+)/g, `<span class="ch-link">#$1</span>`);
    s = s.replace(/(https?:\/\/[^\s<]+)/g, `<a href="$1" target="_blank" rel="noopener">$1</a>`);
    return s;
  }

  function inviteUrl(code) {
    return location.origin + "/?invite=" + encodeURIComponent(code);
  }

  function pendingInvite() {
    const q = new URLSearchParams(location.search);
    if (q.get("invite")) return q.get("invite");
    const m = location.pathname.match(/^\/invite\/([a-z0-9]+)/i);
    return m ? m[1] : null;
  }

  /* ---------------- render ---------------- */

  function render() {
    renderRail();
    renderSidebar();
    renderVoiceBar();
    renderUserPanel();
    renderStage();
    renderMembers();
    $("#app").classList.toggle("no-members", !showMembers());
    savePrefs();
    syncPresence();
  }

  function showMembers() {
    return state.membersOpen && (state.view === "server" || state.view === "dm");
  }

  function renderRail() {
    $("#home-btn").classList.toggle("active", state.view === "home" || state.view === "dm");
    $("#explore-btn").classList.toggle("active", state.view === "explore");
    $("#server-list").innerHTML = state.servers.map((s) => {
      const active = state.view === "server" && state.serverId === s.id;
      const unread = Object.keys(state.unread).some((k) => k.startsWith(s.id + ":") && state.unread[k]);
      const count = Object.entries(state.unread).filter(([k]) => k.startsWith(s.id + ":")).reduce((a, [, n]) => a + n, 0);
      return `<button class="server-btn ${active ? "active" : ""} ${unread && !active ? "unread" : ""}" data-server="${s.id}" data-tooltip="${esc(s.name)}" aria-label="${esc(s.name)}">
        <span class="pill"></span>
        <span class="server-icon" style="background:${s.color}">${esc(s.letter || s.name[0])}</span>
        ${count && !active ? `<span class="server-badge">${count > 99 ? "99+" : count}</span>` : ""}
      </button>`;
    }).join("");
  }

  function renderSidebar() {
    const head = $("#sidebar-head");
    const scroll = $("#sidebar-scroll");

    if (state.view === "home" || state.view === "dm" || state.view === "explore") {
      head.innerHTML = `<h1>Harbor</h1><span class="live-pill ${state.live ? "on" : "off"}">${state.live ? "LIVE" : "OFF"}</span>`;
      head.onclick = () => {};
      const dms = uniqueDmPartners();
      scroll.innerHTML = `
        <button class="friends-row ${state.view === "home" ? "active" : ""}" id="nav-friends">${ICO.friends}<span>Friends</span>
          ${state.requests.incoming.length ? `<span class="server-badge" style="position:static;border:0">${state.requests.incoming.length}</span>` : ""}
        </button>
        <div class="dm-section"><span>Direct Messages</span><button class="cat-plus" id="new-dm" title="New DM">${ICO.plus}</button></div>
        ${dms.length ? dms.map((id) => {
          const u = getUser(id);
          const active = state.view === "dm" && state.dmId === id;
          const unread = state.unread[pairKey(me.id, id)];
          return `<button class="channel ${active ? "active" : ""}" data-dm="${id}">
            ${avatar(u, "sm")}<span class="ch-name">${esc(u.name)}</span>
            ${unread ? `<span class="server-badge" style="position:static;border:0">${unread}</span>` : ""}
          </button>`;
        }).join("") : `<p class="empty-side">Message a friend to start a DM.</p>`}
      `;
      $("#nav-friends").onclick = () => { state.view = "home"; state.dmId = null; render(); };
      $("#new-dm").onclick = (e) => { e.stopPropagation(); openNewDm(); };
      $$("[data-dm]", scroll).forEach((el) => el.onclick = () => openDm(el.dataset.dm));
      return;
    }

    const server = serverById(state.serverId);
    if (!server) { state.view = "home"; render(); return; }
    head.innerHTML = `<h1>${esc(server.name)}</h1><span class="live-pill ${state.live ? "on" : "off"}">${state.live ? "LIVE" : "OFF"}</span><span class="chev">${ICO.chev}</span>`;
    head.onclick = (e) => openServerMenu(e.currentTarget);

    scroll.innerHTML = (server.categories || []).map((cat) => {
      const collapsed = !!state.collapsed[server.id + ":" + cat.id];
      const channels = collapsed ? "" : cat.channels.map((ch) => {
        const key = server.id + ":" + ch.id;
        const unread = state.unread[key];
        const active = state.channelId === ch.id;
        return `<button class="channel ${active ? "active" : ""} ${unread ? "unread" : ""}" data-ch="${ch.id}" data-type="${ch.type}">
          ${unread && !active ? `<span class="dot"></span>` : ""}
          <span class="ch-ico">${ch.type === "voice" ? ICO.volume : ICO.hash}</span>
          <span class="ch-name">${esc(ch.name)}</span>
        </button>`;
      }).join("");
      return `<button class="cat ${collapsed ? "collapsed" : ""}" data-cat="${cat.id}"><span class="chev">${ICO.chev}</span>${esc(cat.name)}${server.ownerId === me.id ? `<span class="cat-plus" data-add-ch="${cat.id}" title="Create Channel">${ICO.plus}</span>` : ""}</button>${channels}`;
    }).join("");

    $$(".cat", scroll).forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest("[data-add-ch]")) { e.stopPropagation(); openCreateChannel(el.dataset.cat); return; }
        state.collapsed[server.id + ":" + el.dataset.cat] = !state.collapsed[server.id + ":" + el.dataset.cat];
        render();
      };
    });
    $$(".channel[data-ch]", scroll).forEach((el) => {
      el.onclick = () => selectChannel(el.dataset.ch, el.dataset.type);
    });
  }

  function uniqueDmPartners() {
    const ids = new Set(state.friends);
    Object.keys(state.dmMessages).forEach((k) => {
      k.split(":").slice(1).forEach((id) => { if (id !== me.id) ids.add(id); });
    });
    if (state.dmId) ids.add(state.dmId);
    return [...ids];
  }

  function renderVoiceBar() {
    const bar = $("#voice-bar");
    bar.hidden = true;
    bar.innerHTML = "";
  }

  function renderUserPanel() {
    $("#user-panel").innerHTML = `
      <div class="who" id="self-pop">
        ${avatar(me, "md")}
        <div class="meta">
          <div class="name">${esc(me.name || "You")}</div>
          <div class="sub">${esc(me.customStatus || ("@" + (me.tag || "user")))}</div>
        </div>
      </div>
      <button class="icon-btn ${state.muted ? "on" : ""}" id="mute-btn" data-tooltip="${state.muted ? "Unmute" : "Mute"}">${ICO.mic}</button>
      <button class="icon-btn ${state.deafened ? "on" : ""}" id="deafen-btn" data-tooltip="${state.deafened ? "Undeafen" : "Deafen"}">${ICO.headset}</button>
      <button class="icon-btn" id="settings-btn" data-tooltip="User Settings">${ICO.gear}</button>
    `;
    $("#self-pop").onclick = (e) => openUserPopover(me, e.currentTarget);
    $("#mute-btn").onclick = () => { state.muted = !state.muted; if (!state.muted) state.deafened = false; render(); };
    $("#deafen-btn").onclick = () => { state.deafened = !state.deafened; if (state.deafened) state.muted = true; render(); };
    $("#settings-btn").onclick = () => openSettings();
  }

  function renderStage() {
    const head = $("#chat-head");
    const body = $("#stage-body");

    if (state.view === "home") {
      head.innerHTML = `<button class="icon-btn burger" id="burger">${ICO.hash}</button><span class="hash">${ICO.friends}</span><h2>Friends</h2>`;
      bindBurger();
      body.innerHTML = renderFriends();
      bindFriends(body);
      return;
    }

    if (state.view === "explore") {
      head.innerHTML = `<button class="icon-btn burger" id="burger">${ICO.hash}</button><span class="hash">${ICO.search}</span><h2>Explore</h2><div class="topic">Public servers people have chosen to list.</div>`;
      bindBurger();
      body.innerHTML = renderExplore();
      bindExplore(body);
      return;
    }

    if (state.view === "dm") {
      const u = getUser(state.dmId);
      head.innerHTML = `<button class="icon-btn burger" id="burger">${ICO.hash}</button><span class="hash">${ICO.at}</span><h2>${esc(u.name)}</h2><div class="topic">@${esc(u.tag)} · ${statusLabel(u.status)}</div>
        <div class="tools"><button class="icon-btn" id="toggle-members" data-tooltip="Profile">${ICO.users}</button>
        <div class="search-wrap">${ICO.search}<input id="msg-search" placeholder="Search" /></div></div>`;
      bindBurger();
      $("#toggle-members").onclick = () => { state.membersOpen = !state.membersOpen; render(); };
      renderConversation(body, {
        title: u.name,
        subtitle: `This is the start of your conversation with ${u.name}.`,
        placeholder: `Message @${u.tag}`,
        color: u.color,
      });
      return;
    }

    const server = serverById(state.serverId);
    const channel = findChannel(server, state.channelId);
    if (!channel) {
      const first = allChannels(server).find((c) => c.type === "text");
      if (first) { state.channelId = first.id; return render(); }
      body.innerHTML = emptyState("No channels yet", "Create a text channel to start talking.");
      return;
    }

    if (channel.type === "voice") {
      head.innerHTML = `<button class="icon-btn burger" id="burger">${ICO.hash}</button><span class="hash">${ICO.volume}</span><h2>${esc(channel.name)}</h2>`;
      bindBurger();
      body.innerHTML = `<div class="onboard">
        <div class="av xl" style="background:${server.color};margin:0 auto 12px">${ICO.volume}</div>
        <h2>${esc(channel.name)}</h2>
        <p>Live voice is on the roadmap. Text is fully online — hop into #general in the meantime.</p>
      </div>`;
      return;
    }

    head.innerHTML = `<button class="icon-btn burger" id="burger">${ICO.hash}</button><span class="hash">${ICO.hash}</span><h2>${esc(channel.name)}</h2>
      <div class="topic">${esc(channel.topic || "")}</div>
      <div class="tools">
        <button class="icon-btn" id="invite-btn" data-tooltip="Invite People">${ICO.link}</button>
        <button class="icon-btn" id="toggle-members" data-tooltip="Member List">${ICO.users}</button>
        <div class="search-wrap">${ICO.search}<input id="msg-search" placeholder="Search" /></div>
      </div>`;
    bindBurger();
    $("#toggle-members").onclick = () => { state.membersOpen = !state.membersOpen; render(); };
    $("#invite-btn").onclick = () => openInvite(server);
    renderConversation(body, {
      title: channel.name,
      subtitle: channel.topic || `This is the start of #${channel.name}.`,
      placeholder: `Message #${channel.name}`,
      color: server.color,
      hash: true,
    });
  }

  function bindBurger() {
    const b = $("#burger");
    if (b) b.onclick = () => { $("#sidebar").classList.add("open"); $("#mobile-scrim").hidden = false; };
  }

  function emptyState(title, sub, actions = "") {
    return `<div class="onboard">
      <div class="empty-art" aria-hidden="true"></div>
      <h2>${esc(title)}</h2>
      <p>${esc(sub)}</p>
      ${actions}
    </div>`;
  }

  function renderFriends() {
    const tab = state.friendsTab;
    const friendUsers = state.friends.map(getUser).filter(Boolean);
    const incoming = state.requests.incoming || [];
    const filtered = friendUsers.filter((u) => {
      if (tab === "online") return u.status !== "offline";
      if (tab === "all") return true;
      return false;
    });

    if (!state.servers.length && !friendUsers.length && !incoming.length && tab !== "add" && tab !== "pending") {
      return `<div class="onboard">
        <div class="empty-art" aria-hidden="true"></div>
        <h2>It's quiet in here</h2>
        <p>Create a server for your people, or join one with an invite. That's the whole product.</p>
        <div class="onboard-actions">
          <button class="btn primary" id="ob-create">Create a server</button>
          <button class="btn ghost" id="ob-join">I have an invite</button>
        </div>
      </div>`;
    }

    return `<div class="friends-page">
      <div class="friends-tabs">
        <button class="tab ${tab === "online" ? "active" : ""}" data-ftab="online">Online${friendUsers.filter((u) => u.status !== "offline").length ? " — " + friendUsers.filter((u) => u.status !== "offline").length : ""}</button>
        <button class="tab ${tab === "all" ? "active" : ""}" data-ftab="all">All</button>
        <button class="tab ${tab === "pending" ? "active" : ""}" data-ftab="pending">Pending${incoming.length ? " — " + incoming.length : ""}</button>
        <button class="tab add ${tab === "add" ? "active" : ""}" data-ftab="add">Add Friend</button>
      </div>
      ${tab === "add" ? `
        <div class="field" style="max-width:560px">
          <label>Add via username</label>
          <div style="display:flex;gap:8px">
            <input id="add-friend-input" type="text" placeholder="username" style="flex:1;height:48px;border:0;border-radius:8px;background:#1e1f22;padding:0 12px" />
            <button class="btn primary" id="add-friend-go">Send Request</button>
          </div>
          <p class="hint-inline">Your username is <strong>@${esc(me.tag)}</strong>. Friends can add you with that.</p>
        </div>` : ""}
      ${tab === "pending" ? `
        <div class="section-label">Incoming — ${incoming.length}</div>
        ${incoming.length ? incoming.map((r) => {
          const u = getUser(r.from);
          return `<div class="friend-card">
            ${avatar(u, "lg")}
            <div class="who"><div class="fn">${esc(u.name)}</div><div class="fs">@${esc(u.tag)}</div></div>
            <button class="btn primary" data-accept="${r.id}">Accept</button>
            <button class="btn ghost" data-ignore="${r.id}">Ignore</button>
          </div>`;
        }).join("") : `<p class="muted-pad">No pending requests.</p>`}
        <div class="section-label">Outgoing — ${(state.requests.outgoing || []).length}</div>
        ${(state.requests.outgoing || []).map((r) => {
          const u = getUser(r.to);
          return `<div class="friend-card">${avatar(u, "lg")}<div class="who"><div class="fn">${esc(u.name)}</div><div class="fs">Outgoing request</div></div></div>`;
        }).join("")}
      ` : ""}
      ${tab === "online" || tab === "all" ? `
        <div class="section-label">${filtered.length} friend${filtered.length === 1 ? "" : "s"}</div>
        ${filtered.length ? filtered.map((u) => `
          <div class="friend-card">
            ${avatar(u, "lg")}
            <div class="who"><div class="fn">${esc(u.name)}</div><div class="fs">${statusLabel(u.status)}${u.customStatus ? " — " + esc(u.customStatus) : ""}</div></div>
            <button class="round-btn" data-msg-user="${u.id}" title="Message">${ICO.hash}</button>
          </div>`).join("") : `<p class="muted-pad">${tab === "online" ? "No one is online." : "No friends yet. Add someone by username."}</p>`}
      ` : ""}
    </div>`;
  }

  function bindFriends(root) {
    $$("[data-ftab]", root).forEach((el) => el.onclick = () => { state.friendsTab = el.dataset.ftab; render(); });
    $$("[data-msg-user]", root).forEach((el) => el.onclick = () => openDm(el.dataset.msgUser));
    $$("[data-accept]", root).forEach((el) => el.onclick = () => sendNet("friendRespond", { userId: me.id, requestId: el.dataset.accept, accept: true }));
    $$("[data-ignore]", root).forEach((el) => el.onclick = () => sendNet("friendRespond", { userId: me.id, requestId: el.dataset.ignore, accept: false }));
    $("#ob-create")?.addEventListener("click", () => openCreateServer());
    $("#ob-join")?.addEventListener("click", () => openJoinInvite());
    $("#add-friend-go")?.addEventListener("click", () => {
      const tag = $("#add-friend-input").value.trim();
      if (!tag) return;
      sendNet("friend", { userId: me.id, tag }).then(() => toast("Friend request sent.")).catch((e) => toast(e.message));
    });
  }

  function renderExplore() {
    const cards = state.discover || [];
    return `<div class="explore-page">
      <h2 style="font-size:28px;color:#fff;margin-bottom:4px">Find a public server</h2>
      <p style="color:var(--text-muted);margin-bottom:20px">Only servers marked public in settings appear here. Private ones need an invite.</p>
      ${cards.length ? `<div class="explore-grid">${cards.map((s) => `
        <article class="explore-card">
          <div class="explore-banner" style="background:${s.color}"></div>
          <div class="explore-body">
            <div class="av md" style="background:${s.color};margin-top:-28px;border:4px solid var(--bg-secondary)">${esc(s.letter || s.name[0])}</div>
            <h3>${esc(s.name)}</h3>
            <p>${esc(s.blurb || "A Harbor server.")}</p>
            <div class="explore-meta"><span>● ${s.online || 0} Online</span><span>○ ${s.members || 0} Members</span></div>
            <button class="join-btn" data-join="${s.id}">Join Server</button>
          </div>
        </article>`).join("")}</div>` : emptyState("Nothing listed yet", "Create a server and turn on Discoverable in Server Settings.")}
    </div>`;
  }

  function bindExplore(root) {
    $$("[data-join]", root).forEach((el) => {
      el.onclick = () => sendNet("join", { userId: me.id, serverId: el.dataset.join })
        .then((res) => { if (res.server) enterServer(res.server.id, res.channelId); })
        .catch((e) => toast(e.message));
    });
  }

  function renderConversation(body, meta) {
    const msgs = currentMessages().slice().sort((a, b) => a.ts - b.ts);
    const query = (window.__search || "").trim().toLowerCase();
    const shown = query ? msgs.filter((x) => (x.content || "").toLowerCase().includes(query) || (getUser(x.authorId)?.name || "").toLowerCase().includes(query)) : msgs;

    let html = `<div class="msg-scroll" id="msg-scroll"><div class="msg-spacer"></div>`;
    html += `<div class="welcome">
      <div class="av" style="background:${meta.color || "#5865f2"}">${meta.hash ? ICO.hash : initials(meta.title)}</div>
      <h3>${meta.hash ? "Welcome to #" : ""}${esc(meta.title)}</h3>
      <p>${esc(meta.subtitle)}</p>
    </div>`;

    let lastDay = "";
    let lastAuthor = "";
    let lastTs = 0;
    shown.forEach((msg) => {
      const day = new Date(msg.ts).toDateString();
      if (day !== lastDay) {
        html += `<div class="divider">${esc(new Date(msg.ts).toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" }))}</div>`;
        lastDay = day; lastAuthor = "";
      }
      const group = msg.authorId !== lastAuthor || msg.ts - lastTs > 7 * 60 * 1000 || msg.replyTo || msg.system;
      html += renderMessage(msg, group);
      lastAuthor = msg.authorId; lastTs = msg.ts;
    });
    html += `</div>`;

    const typing = Object.values(state.typing[msgKey()] || {}).filter((t) => t.userId !== me.id && Date.now() - t.ts < 4000);
    html += `<div class="composer-wrap">
      ${state.reply ? `<div class="reply-banner">Replying to <strong>${esc(getUser(state.reply.authorId)?.name || "")}</strong><button class="icon-btn" id="cancel-reply">${ICO.close}</button></div>` : ""}
      ${state.editing ? `<div class="reply-banner">Editing message<button class="icon-btn" id="cancel-edit">${ICO.close}</button></div>` : ""}
      <div class="typing-line">${typing.length ? esc(typing.map((t) => t.name).join(", ")) + (typing.length === 1 ? " is typing…" : " are typing…") : ""}</div>
      <form class="composer ${state.reply || state.editing ? "attached" : ""}" id="composer">
        <button type="button" class="plus" id="attach" title="Upload">${ICO.plus}</button>
        <textarea id="composer-input" rows="1" placeholder="${esc(meta.placeholder)}"></textarea>
        <div class="composer-tools">
          <button type="button" class="icon-btn" id="emoji-btn" title="Emoji">${ICO.emoji}</button>
        </div>
      </form>
      <div class="hint"><kbd>Enter</kbd> to send · <kbd>Shift</kbd>+<kbd>Enter</kbd> for a new line${state.editing ? " · <kbd>Esc</kbd> cancel edit" : ""}</div>
    <div class="emoji-pop" id="emoji-pop" hidden></div>`;

    body.innerHTML = html;
    const scroll = $("#msg-scroll");
    if (scroll) scroll.scrollTop = scroll.scrollHeight;

    const input = $("#composer-input");
    if (state.editing) {
      const msg = currentMessages().find((m) => m.id === state.editing);
      if (msg) input.value = msg.content;
    }
    input?.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 200) + "px";
      sendTyping();
    });
    input?.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.editing) { state.editing = null; render(); return; }
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitComposer(input.value); }
    });
    $("#composer")?.addEventListener("submit", (e) => { e.preventDefault(); submitComposer(input.value); });
    $("#cancel-reply") && ($("#cancel-reply").onclick = () => { state.reply = null; render(); });
    $("#cancel-edit") && ($("#cancel-edit").onclick = () => { state.editing = null; render(); });
    $("#attach") && ($("#attach").onclick = () => toast("File uploads are next. Paste a link for now."));
    $("#emoji-btn") && ($("#emoji-btn").onclick = toggleEmojiPicker);

    $$(".msg .uname, .msg .av").forEach((el) => {
      const id = el.closest(".msg")?.dataset.author;
      if (id) el.onclick = (e) => openUserPopover(getUser(id), e.currentTarget);
    });
    $$("[data-react]").forEach((el) => el.onclick = () => react(el.dataset.react, el.dataset.emoji || "👍"));
    $$("[data-reply]").forEach((el) => el.onclick = () => {
      const msg = currentMessages().find((x) => x.id === el.dataset.reply);
      if (!msg) return;
      state.editing = null;
      state.reply = { id: msg.id, authorId: msg.authorId };
      render();
      $("#composer-input")?.focus();
    });
    $$("[data-edit]").forEach((el) => el.onclick = () => {
      state.reply = null;
      state.editing = el.dataset.edit;
      render();
      $("#composer-input")?.focus();
    });
    $$("[data-del]").forEach((el) => el.onclick = () => {
      sendNet("delete", { userId: me.id, key: msgKey(), messageId: el.dataset.del }).catch((e) => toast(e.message));
    });
    $$(".rxn").forEach((el) => el.onclick = () => react(el.dataset.mid, el.dataset.emoji));

    const search = $("#msg-search");
    if (search) {
      search.value = window.__search || "";
      search.oninput = () => {
        window.__search = search.value;
        const top = scroll?.scrollTop || 0;
        render();
        const s = $("#msg-scroll");
        if (s) s.scrollTop = top;
        const again = $("#msg-search");
        if (again) { again.focus(); again.selectionStart = again.value.length; }
      };
    }
  }

  function renderMessage(msg, group) {
    if (msg.deleted) {
      return `<article class="msg cozy deleted"><div class="body" style="grid-column:2;color:var(--text-muted);font-style:italic">Message deleted</div></article>`;
    }
    if (msg.system) {
      return `<article class="msg system-msg"><div class="body" style="grid-column:1/-1;padding:4px 16px 4px 72px;color:var(--text-muted)">${parseMarkdown(msg.content)}</div></article>`;
    }
    const user = getUser(msg.authorId);
    const mentioned = me.tag && new RegExp("@" + me.tag + "\\b|@everyone", "i").test(msg.content);
    const reply = msg.replyTo ? currentMessages().find((x) => x.id === msg.replyTo) : null;
    const replyUser = reply ? getUser(reply.authorId) : null;
    const mine = isMe(msg.authorId);
    const rx = (msg.reactions || []).map((r) => {
      const on = r.users.includes(me.id);
      return `<button class="rxn ${on ? "mine" : ""}" data-mid="${msg.id}" data-emoji="${r.emoji}">${r.emoji} ${r.users.length}</button>`;
    }).join("");

    return `<article class="msg ${group ? "group" : "cozy"} ${mentioned ? "mentioned" : ""}" data-id="${msg.id}" data-author="${user.id}">
      ${group ? avatar(user, "lg", false) : `<span class="gutter-time">${esc(clock(msg.ts))}</span>`}
      ${reply ? `<div class="reply-line"><span class="bar"></span>${avatar(replyUser, "sm", false)}<span>${esc(replyUser?.name || "")} — ${esc((reply.content || "").slice(0, 70))}</span></div>` : ""}
      ${group ? `<div class="byline"><span class="uname" style="color:${user.color}">${esc(user.name)}</span><time class="time">${esc(formatTime(msg.ts))}${msg.edited ? " (edited)" : ""}</time></div>` : ""}
      <div class="body">${parseMarkdown(msg.content)}${!group && msg.edited ? `<span class="time"> (edited)</span>` : ""}</div>
      ${rx ? `<div class="reactions">${rx}</div>` : ""}
      <div class="msg-actions">
        <button data-react="${msg.id}" data-emoji="👍" title="Add reaction">👍</button>
        <button data-reply="${msg.id}" title="Reply">${ICO.reply}</button>
        ${mine ? `<button data-edit="${msg.id}" title="Edit">${ICO.edit}</button>` : ""}
        ${mine ? `<button data-del="${msg.id}" title="Delete">${ICO.trash}</button>` : ""}
      </div>
    </article>`;
  }

  function renderMembers() {
    const panel = $("#members");
    if (!showMembers()) { panel.innerHTML = ""; return; }

    if (state.view === "dm") {
      const u = getUser(state.dmId);
      panel.innerHTML = `<div class="members-scroll"><div style="padding:16px">
        <div class="banner" style="height:72px;background:${u.color};border-radius:8px 8px 0 0"></div>
        <div style="background:#232428;border-radius:0 0 8px 8px;padding:16px">
          <div class="av xl" style="background:${u.color};margin-top:-40px;border:6px solid #232428">${initials(u.name)}</div>
          <h3 style="color:#fff;margin-top:8px">${esc(u.name)}</h3>
          <div style="color:var(--text-muted)">@${esc(u.tag)} · ${statusLabel(u.status)}</div>
          <p style="margin-top:12px;line-height:1.45">${esc(u.bio || "No bio yet.")}</p>
        </div>
      </div></div>`;
      return;
    }

    const server = serverById(state.serverId);
    if (!server) { panel.innerHTML = ""; return; }
    const ids = server.memberIds || [];
    const people = ids.map(getUser);
    const online = people.filter((u) => (isMe(u.id) ? me.status : u.status) !== "offline");
    const offline = people.filter((u) => (isMe(u.id) ? me.status : u.status) === "offline");
    const block = (title, list) => list.length ? `<h4>${title} — ${list.length}</h4>${list.map((u) => {
      const st = isMe(u.id) ? me.status : u.status;
      const owner = server.ownerId === u.id;
      return `<button class="member ${st === "offline" ? "offline" : ""}" data-uid="${u.id}">
        ${avatar(u, "md")}<span class="mn" style="color:${u.color}">${esc(u.name)}</span>
        ${owner ? `<span title="Owner" style="margin-left:auto;color:#fee75c">${ICO.crown}</span>` : ""}
      </button>`;
    }).join("")}` : "";
    panel.innerHTML = `<div class="members-scroll">${block("Online", online)}${block("Offline", offline)}${!people.length ? `<p class="muted-pad">No members yet.</p>` : ""}</div>`;
    $$(".member", panel).forEach((el) => el.onclick = (e) => openUserPopover(getUser(el.dataset.uid), e.currentTarget));
  }

  /* ---------------- actions ---------------- */

  function enterServer(id, channelId) {
    const server = serverById(id);
    state.view = "server";
    state.serverId = id;
    state.channelId = channelId || findChannel(server, state.channelId)?.id || allChannels(server).find((c) => c.type === "text")?.id;
    closeMobile();
    render();
  }

  function selectServer(id) { enterServer(id); }

  function selectChannel(id, type) {
    state.view = "server";
    state.channelId = id;
    delete state.unread[state.serverId + ":" + id];
    window.__search = "";
    state.reply = null;
    state.editing = null;
    closeMobile();
    render();
    if (type !== "voice") $("#composer-input")?.focus();
  }

  function openDm(userId) {
    state.view = "dm";
    state.dmId = userId;
    delete state.unread[pairKey(me.id, userId)];
    window.__search = "";
    state.reply = null;
    state.editing = null;
    closeMobile();
    render();
    $("#composer-input")?.focus();
  }

  function submitComposer(raw) {
    const text = (raw || "").trim();
    if (!text) return;
    if (state.editing) {
      sendNet("edit", { userId: me.id, key: msgKey(), messageId: state.editing, content: text })
        .catch((e) => toast(e.message));
      state.editing = null;
      render();
      return;
    }
    sendMessage(text);
  }

  function sendMessage(text) {
    const key = msgKey();
    if (!key) return;
    const nonce = uid("n");
    const optimistic = {
      id: nonce, nonce, authorId: me.id, content: text, ts: Date.now(),
      reactions: [], replyTo: state.reply?.id || null,
    };
    pushLocal(key, optimistic);
    state.reply = null;
    window.__search = "";
    render();
    $("#composer-input")?.focus();
    sendNet("message", {
      userId: me.id, key, content: text, replyTo: optimistic.replyTo, nonce,
    }).catch((e) => toast(e.message));
  }

  function pushLocal(key, message) {
    const bucket = key.startsWith("dm:") ? state.dmMessages : state.messages;
    bucket[key] = bucket[key] || [];
    if (!bucket[key].some((m) => m.id === message.id || (message.nonce && m.nonce === message.nonce))) {
      bucket[key].push(message);
    }
  }

  function react(id, emoji) {
    sendNet("react", { userId: me.id, key: msgKey(), messageId: id, emoji }).catch((e) => toast(e.message));
  }

  let lastTyped = 0;
  function sendTyping() {
    if (Date.now() - lastTyped < 1800) return;
    lastTyped = Date.now();
    const key = msgKey();
    if (key && window.HarborNet?.connected) sendNet("typing", { userId: me.id, key });
  }

  function sendNet(type, payload) {
    if (!window.HarborNet) return Promise.reject(new Error("Offline"));
    return HarborNet.send(type, payload);
  }

  function toggleEmojiPicker() {
    const pop = $("#emoji-pop");
    if (!pop) return;
    if (!pop.hidden) { pop.hidden = true; return; }
    pop.hidden = false;
    pop.innerHTML = EMOJIS.map((e) => `<button type="button" data-em="${e}">${e}</button>`).join("");
    $$("button", pop).forEach((b) => {
      b.onclick = () => {
        const input = $("#composer-input");
        if (!input) return;
        const start = input.selectionStart || input.value.length;
        input.value = input.value.slice(0, start) + b.dataset.em + input.value.slice(input.selectionEnd || start);
        input.focus();
        pop.hidden = true;
      };
    });
  }

  /* ---------------- modals ---------------- */

  function openModal(html) {
    const root = $("#modal-root");
    root.hidden = false;
    root.classList.add("is-open");
    root.innerHTML = html;
    root.onclick = (e) => { if (e.target === root) closeModal(); };
    $(".modal-x", root)?.addEventListener("click", closeModal);
  }
  function closeModal() {
    const root = $("#modal-root");
    root.hidden = true;
    root.classList.remove("is-open");
    root.innerHTML = "";
  }

  function openCreateServer() {
    let color = COLORS[Math.floor(Math.random() * COLORS.length)];
    let tmpl = "social";
    openModal(`<div class="modal" role="dialog">
      <div class="modal-head"><button class="modal-x">${ICO.close}</button>
        <h2>Create a server</h2>
        <p>A server is a home for your community. Yours starts empty — invite people when you're ready.</p>
      </div>
      <div class="modal-body">
        <div class="field"><label>Template</label>
          <div class="templates">
            <button class="tmpl" data-tmpl="social" style="border-color:#fff"><span class="t-ico" style="background:#5865f2">💬</span><div><strong>Friends</strong><div class="t-sub">general + voice lobby</div></div></button>
            <button class="tmpl" data-tmpl="gaming"><span class="t-ico" style="background:#9b59b6">🎮</span><div><strong>Gaming</strong><div class="t-sub">general, lfg, party</div></div></button>
            <button class="tmpl" data-tmpl="study"><span class="t-ico" style="background:#1abc9c">📚</span><div><strong>Club</strong><div class="t-sub">welcome, resources, study</div></div></button>
          </div>
        </div>
        <div class="field"><label>Server name</label>
          <input type="text" id="server-name" maxlength="40" placeholder="${esc(me.name ? me.name + "'s server" : "My server")}" />
        </div>
        <div class="field"><label>Accent</label>
          <div class="swatches">${COLORS.map((c) => `<button class="swatch ${c === color ? "on" : ""}" data-c="${c}" style="background:${c}"></button>`).join("")}</div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn ghost" id="cs-cancel">Back</button>
        <button class="btn primary" id="cs-go">Create</button>
      </div>
    </div>`);
    const name = $("#server-name");
    name.value = me.name ? me.name + "'s server" : "";
    name.focus();
    $("#cs-cancel").onclick = closeModal;
    $$(".swatch").forEach((el) => el.onclick = () => {
      color = el.dataset.c;
      $$(".swatch").forEach((s) => s.classList.toggle("on", s === el));
    });
    $$(".tmpl").forEach((el) => el.onclick = () => {
      tmpl = el.dataset.tmpl;
      $$(".tmpl").forEach((t) => t.style.borderColor = t === el ? "#fff" : "#3f4147");
    });
    $("#cs-go").onclick = () => {
      const n = name.value.trim();
      if (n.length < 2) return toast("Give it a name.");
      sendNet("server", { userId: me.id, name: n, color, template: tmpl })
        .then((res) => {
          if (res.server) {
            upsertServer(res.server);
            if (res.messages && res.channelId) state.messages[res.server.id + ":" + res.channelId] = res.messages;
            enterServer(res.server.id, res.channelId);
          }
          closeModal();
        })
        .catch((e) => toast(e.message));
    };
  }

  function openCreateChannel(catId) {
    openModal(`<div class="modal" role="dialog">
      <div class="modal-head"><button class="modal-x">${ICO.close}</button>
        <h2>Create Channel</h2>
        <p>Text for talking. Voice is listed but not live yet.</p>
      </div>
      <div class="modal-body">
        <div class="field"><label>Type</label>
          <div class="templates">
            <button class="tmpl" data-type="text" style="border-color:#fff"><span class="t-ico" style="background:#5865f2">${ICO.hash}</span><div><strong>Text</strong></div></button>
            <button class="tmpl" data-type="voice"><span class="t-ico" style="background:#23a55a">${ICO.volume}</span><div><strong>Voice</strong></div></button>
          </div>
        </div>
        <div class="field"><label>Channel name</label>
          <input type="text" id="ch-name" maxlength="32" placeholder="new-channel" />
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn ghost" id="ch-cancel">Cancel</button>
        <button class="btn primary" id="ch-go" disabled>Create Channel</button>
      </div>
    </div>`);
    let type = "text";
    $$(".tmpl").forEach((el) => el.onclick = () => {
      type = el.dataset.type;
      $$(".tmpl").forEach((t) => t.style.borderColor = t === el ? "#fff" : "#3f4147");
    });
    const input = $("#ch-name");
    const go = $("#ch-go");
    input.oninput = () => {
      input.value = input.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
      go.disabled = input.value.length < 1;
    };
    input.focus();
    $("#ch-cancel").onclick = closeModal;
    go.onclick = () => {
      sendNet("channel", { userId: me.id, serverId: state.serverId, catId, name: input.value, type })
        .then((res) => { if (res.channel?.type === "text") state.channelId = res.channel.id; closeModal(); render(); })
        .catch((e) => toast(e.message));
    };
  }

  function openInvite(server) {
    const url = inviteUrl(server.inviteCode || "");
    openModal(`<div class="modal" role="dialog">
      <div class="modal-head"><button class="modal-x">${ICO.close}</button>
        <h2>Invite people to ${esc(server.name)}</h2>
        <p>Anyone with this link can join. Only share it with people you want inside.</p>
      </div>
      <div class="modal-body">
        <div class="field"><label>Invite link</label>
          <div style="display:flex;gap:8px">
            <input type="text" id="invite-url" readonly value="${esc(url)}" />
            <button class="btn primary" id="copy-inv">Copy</button>
          </div>
        </div>
        ${server.ownerId === me.id ? `<button class="btn ghost" id="regen">Generate a new link</button>` : ""}
      </div>
    </div>`);
    $("#copy-inv").onclick = async () => {
      try { await navigator.clipboard.writeText(url); toast("Invite link copied."); }
      catch { $("#invite-url").select(); toast("Copy the link from the field."); }
    };
    $("#regen")?.addEventListener("click", () => {
      sendNet("serverUpdate", { userId: me.id, serverId: server.id, regenInvite: true })
        .then(() => { closeModal(); const s = serverById(server.id); if (s) openInvite(s); })
        .catch((e) => toast(e.message));
    });
  }

  function openJoinInvite() {
    openModal(`<div class="modal" role="dialog">
      <div class="modal-head"><button class="modal-x">${ICO.close}</button>
        <h2>Join a server</h2>
        <p>Paste an invite link or code.</p>
      </div>
      <div class="modal-body">
        <div class="field"><label>Invite</label>
          <input type="text" id="join-code" placeholder="https://…/?invite=ab12cd34" />
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn ghost" id="jn-cancel">Cancel</button>
        <button class="btn primary" id="jn-go">Join Server</button>
      </div>
    </div>`);
    $("#jn-cancel").onclick = closeModal;
    $("#join-code").focus();
    $("#jn-go").onclick = () => {
      const raw = $("#join-code").value.trim();
      const code = (raw.match(/invite=([a-z0-9]+)/i) || raw.match(/invite\/([a-z0-9]+)/i) || [null, raw.replace(/[^a-z0-9]/gi, "")])[1];
      if (!code) return toast("That doesn't look like an invite.");
      sendNet("join", { userId: me.id, invite: code })
        .then((res) => { if (res.server) { upsertServer(res.server); enterServer(res.server.id, res.channelId); } closeModal(); })
        .catch((e) => toast(e.message));
    };
  }

  function openServerMenu(anchor) {
    const server = serverById(state.serverId);
    if (!server) return;
    const rect = anchor.getBoundingClientRect();
    const menu = $("#ctx-menu");
    menu.hidden = false;
    menu.style.left = rect.left + 8 + "px";
    menu.style.top = rect.bottom + 4 + "px";
    menu.innerHTML = `
      <button class="menu-item" id="sm-invite">Invite People</button>
      ${server.ownerId === me.id ? `<button class="menu-item" id="sm-channel">Create Channel</button>` : ""}
      <div class="menu-sep"></div>
      ${server.ownerId === me.id ? `<button class="menu-item" id="sm-settings">Server Settings</button>` : ""}
      <button class="menu-item danger" id="sm-leave">${server.ownerId === me.id ? "Delete Server" : "Leave Server"}</button>
    `;
    $("#sm-invite").onclick = () => { hideMenus(); openInvite(server); };
    $("#sm-channel")?.addEventListener("click", () => { hideMenus(); openCreateChannel(server.categories[0]?.id); });
    $("#sm-settings")?.addEventListener("click", () => { hideMenus(); openServerSettings(server); });
    $("#sm-leave").onclick = () => { hideMenus(); confirmLeave(server); };
  }

  function openServerSettings(server) {
    openModal(`<div class="modal" role="dialog">
      <div class="modal-head"><button class="modal-x">${ICO.close}</button>
        <h2>Server Settings</h2><p>${esc(server.name)}</p>
      </div>
      <div class="modal-body">
        <div class="field"><label>Server name</label>
          <input type="text" id="ss-name" value="${esc(server.name)}" maxlength="40" />
        </div>
        <div class="field"><label>Description</label>
          <input type="text" id="ss-blurb" value="${esc(server.blurb || "")}" maxlength="140" placeholder="Shown on Explore if public" />
        </div>
        <div class="field"><label>Accent</label>
          <div class="swatches">${COLORS.map((c) => `<button class="swatch ${c === server.color ? "on" : ""}" data-c="${c}" style="background:${c}"></button>`).join("")}</div>
        </div>
        <label class="check-row"><input type="checkbox" id="ss-public" ${server.discoverable ? "checked" : ""}/> List this server on Explore</label>
      </div>
      <div class="modal-foot">
        <button class="btn ghost" id="ss-cancel">Cancel</button>
        <button class="btn primary" id="ss-go">Save Changes</button>
      </div>
    </div>`);
    let color = server.color;
    $$(".swatch").forEach((el) => el.onclick = () => {
      color = el.dataset.c;
      $$(".swatch").forEach((s) => s.classList.toggle("on", s === el));
    });
    $("#ss-cancel").onclick = closeModal;
    $("#ss-go").onclick = () => {
      sendNet("serverUpdate", {
        userId: me.id, serverId: server.id,
        name: $("#ss-name").value.trim(),
        blurb: $("#ss-blurb").value.trim(),
        color, discoverable: $("#ss-public").checked,
      }).then(() => { closeModal(); render(); }).catch((e) => toast(e.message));
    };
  }

  function confirmLeave(server) {
    const owner = server.ownerId === me.id;
    openModal(`<div class="modal" role="dialog">
      <div class="modal-head"><button class="modal-x">${ICO.close}</button>
        <h2>${owner ? "Delete" : "Leave"} '${esc(server.name)}'</h2>
        <p>${owner ? "This cannot be undone. Everyone loses the server." : "You can rejoin later with an invite."}</p>
      </div>
      <div class="modal-foot">
        <button class="btn ghost" id="lv-cancel">Cancel</button>
        <button class="btn red" id="lv-go">${owner ? "Delete Server" : "Leave Server"}</button>
      </div>
    </div>`);
    $("#lv-cancel").onclick = closeModal;
    $("#lv-go").onclick = () => {
      sendNet("leave", { userId: me.id, serverId: server.id }).catch((e) => toast(e.message));
      closeModal();
    };
  }

  function openNewDm() {
    const people = [...new Set([
      ...state.friends,
      ...state.servers.flatMap((s) => s.memberIds || []),
    ])].filter((id) => id !== me.id).map(getUser);
    openModal(`<div class="modal" role="dialog">
      <div class="modal-head"><button class="modal-x">${ICO.close}</button>
        <h2>New Message</h2>
        <p>Friends and people you share a server with.</p>
      </div>
      <div class="modal-body">
        ${people.length ? people.map((u) => `<button class="member" data-uid="${u.id}" style="width:100%">${avatar(u)}<span class="mn">${esc(u.name)}</span></button>`).join("") : `<p class="muted-pad">Add a friend or join a server first.</p>`}
      </div>
    </div>`);
    $$("#modal-root [data-uid]").forEach((el) => el.onclick = () => { closeModal(); openDm(el.dataset.uid); });
  }

  function openSettings() {
    openModal(`<div class="modal wide" role="dialog">
      <div class="settings-layout">
        <nav class="settings-nav">
          <button class="active" data-pane="my">My Account</button>
          <button data-pane="status">Status</button>
          <button data-pane="adv">Advanced</button>
        </nav>
        <div class="settings-pane" id="settings-pane"></div>
      </div>
      <button class="modal-x" style="position:absolute;top:12px;right:12px">${ICO.close}</button>
    </div>`);
    const pane = $("#settings-pane");
    const show = (id) => {
      $$(".settings-nav button").forEach((b) => b.classList.toggle("active", b.dataset.pane === id));
      if (id === "my") {
        pane.innerHTML = `
          <h3>My Account</h3>
          <div style="display:flex;gap:16px;align-items:center;margin-bottom:16px">
            ${avatar(me, "xl")}
            <div>
              <div style="color:#fff;font-size:20px;font-weight:700">${esc(me.name)}</div>
              <div style="color:var(--text-muted)">@${esc(me.tag)}</div>
            </div>
          </div>
          <div class="field"><label>Display name</label><input type="text" id="set-name" value="${esc(me.name)}" maxlength="32" /></div>
          <div class="field"><label>Custom status</label><input type="text" id="set-status" value="${esc(me.customStatus)}" maxlength="80" /></div>
          <div class="field"><label>Bio</label><textarea id="set-bio" maxlength="190">${esc(me.bio)}</textarea></div>
          <button class="btn primary" id="save-me">Save</button>`;
        $("#save-me").onclick = () => {
          me.name = $("#set-name").value.trim() || me.name;
          me.customStatus = $("#set-status").value.trim();
          me.bio = $("#set-bio").value.trim();
          const ident = loadIdentity() || {};
          ident.name = me.name;
          saveIdentity({ ...ident, id: me.id, tag: me.tag, color: me.color, name: me.name });
          lastPresence = "";
          sendNet("presence", { id: me.id, name: me.name, customStatus: me.customStatus, bio: me.bio });
          closeModal();
          render();
        };
      } else if (id === "status") {
        pane.innerHTML = `<h3>Status</h3><div class="status-picks">
          ${[["online","Online","var(--online)"],["idle","Idle","var(--idle)"],["dnd","Do Not Disturb","var(--dnd)"],["offline","Invisible","var(--offline)"]].map(([k,l,c]) =>
            `<button class="status-pick ${me.status === k ? "on" : ""}" data-st="${k}"><i class="dot-lg" style="background:${c}"></i>${l}</button>`
          ).join("")}
        </div>`;
        $$("[data-st]").forEach((el) => el.onclick = () => {
          me.status = el.dataset.st;
          lastPresence = "";
          render();
          openSettings();
        });
      } else {
        pane.innerHTML = `<h3>Advanced</h3>
          <p style="color:var(--text-muted);margin-bottom:16px">Signed in as <strong>@${esc(me.tag)}</strong>. Switching account only clears this browser.</p>
          <button class="btn red" id="sign-out">Sign out on this device</button>`;
        $("#sign-out").onclick = () => {
          localStorage.removeItem(ID_KEY);
          localStorage.removeItem(PREF_KEY);
          location.reload();
        };
      }
    };
    $$(".settings-nav button").forEach((b) => b.onclick = () => show(b.dataset.pane));
    $(".modal-x").onclick = closeModal;
    show("my");
  }

  function openUserPopover(user, anchor) {
    if (!user) return;
    hideMenus();
    const pop = $("#popover");
    const rect = anchor.getBoundingClientRect();
    pop.hidden = false;
    pop.className = "popover user-pop";
    const st = isMe(user.id) ? me.status : user.status;
    const self = isMe(user.id);
    pop.innerHTML = `
      <div class="banner" style="background:${user.color}"></div>
      <div class="body">
        <div class="av xl" style="background:${user.color}">${initials(user.name)}<i class="status ${st}"></i></div>
        <h3>${esc(user.name)}</h3>
        <div class="tag">@${esc(user.tag)} · ${statusLabel(st)}</div>
        <p class="bio">${esc(user.bio || user.customStatus || "")}</p>
        ${self ? `<button class="btn ghost" style="width:100%;margin-top:14px" id="pop-set">Edit Profile</button>` :
          `<button class="btn primary" style="width:100%;margin-top:14px" id="pop-msg">Message</button>
           ${state.friends.includes(user.id) ? `<button class="btn ghost" style="width:100%;margin-top:8px" id="pop-unf">Remove Friend</button>` :
             `<button class="btn ghost" style="width:100%;margin-top:8px" id="pop-add">Add Friend</button>`}`}
      </div>`;
    pop.style.left = Math.max(8, Math.min(rect.right + 8, window.innerWidth - 320)) + "px";
    pop.style.top = Math.max(8, Math.min(rect.top, window.innerHeight - 380)) + "px";
    $("#pop-msg")?.addEventListener("click", () => { hideMenus(); openDm(user.id); });
    $("#pop-set")?.addEventListener("click", () => { hideMenus(); openSettings(); });
    $("#pop-add")?.addEventListener("click", () => {
      hideMenus();
      sendNet("friend", { userId: me.id, tag: user.tag }).then(() => toast("Friend request sent.")).catch((e) => toast(e.message));
    });
    $("#pop-unf")?.addEventListener("click", () => {
      hideMenus();
      sendNet("friendRemove", { userId: me.id, otherId: user.id });
    });
  }

  function hideMenus() {
    $("#popover").hidden = true;
    $("#popover").innerHTML = "";
    $("#ctx-menu").hidden = true;
    $("#ctx-menu").innerHTML = "";
    const em = $("#emoji-pop");
    if (em) em.hidden = true;
  }

  function closeMobile() {
    $("#sidebar").classList.remove("open");
    $("#members").classList.remove("open");
    $("#mobile-scrim").hidden = true;
  }

  let toastTimer;
  function toast(text) {
    const tip = $("#tooltip");
    tip.hidden = false;
    tip.textContent = text;
    tip.style.left = "50%";
    tip.style.top = "24px";
    tip.style.transform = "translateX(-50%)";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { tip.hidden = true; tip.style.transform = ""; }, 2600);
  }

  /* ---------------- net apply ---------------- */

  function upsertServer(server) {
    const i = state.servers.findIndex((s) => s.id === server.id);
    if (i >= 0) state.servers[i] = server;
    else state.servers.push(server);
    state.discover = (state.discover || []).filter((s) => s.id !== server.id);
  }

  function applySnapshot(snap) {
    if (snap.user) {
      Object.assign(me, {
        id: snap.user.id,
        name: snap.user.name,
        tag: snap.user.tag,
        color: snap.user.color,
        status: snap.user.status || me.status,
        customStatus: snap.user.customStatus || me.customStatus,
        bio: snap.user.bio || me.bio,
      });
    }
    if (snap.servers) state.servers = snap.servers;
    if (snap.discover) state.discover = snap.discover;
    if (snap.messages) state.messages = snap.messages;
    if (snap.dmMessages) state.dmMessages = snap.dmMessages;
    if (snap.profiles) state.profiles = { ...state.profiles, ...snap.profiles };
    if (snap.friends) state.friends = snap.friends;
    if (snap.requests) state.requests = snap.requests;
    state.live = true;
    if (state.view === "server" && !serverById(state.serverId)) {
      state.view = state.servers[0] ? "server" : "home";
      if (state.servers[0]) {
        state.serverId = state.servers[0].id;
        state.channelId = allChannels(state.servers[0]).find((c) => c.type === "text")?.id;
      }
    }
    render();
    maybeConsumeInvite();
  }

  function onNetEvent(ev) {
    const t = ev.type;
    const p = ev.payload || ev;
    if (t === "snapshot") return applySnapshot(ev);
    if (t === "ack" && ev.server) {
      upsertServer(ev.server);
      if (ev.channelId) enterServer(ev.server.id, ev.channelId);
      return;
    }
    if (t === "message") {
      const { key, message } = p;
      if (!key || !message) return;
      const bucket = key.startsWith("dm:") ? state.dmMessages : state.messages;
      bucket[key] = bucket[key] || [];
      const dup = bucket[key].find((m) => m.id === message.id || (message.nonce && m.nonce === message.nonce));
      if (dup) Object.assign(dup, message);
      else bucket[key].push(message);
      if (key !== msgKey() && message.authorId !== me.id && !message.system) {
        state.unread[key] = (state.unread[key] || 0) + 1;
      }
      render();
      return;
    }
    if (t === "message-update") {
      const bucket = (p.key || "").startsWith("dm:") ? state.dmMessages : state.messages;
      const list = bucket[p.key] || [];
      const msg = list.find((m) => m.id === p.message?.id);
      if (msg) Object.assign(msg, p.message);
      render();
      return;
    }
    if (t === "presence") {
      (p.users || []).forEach((u) => { if (u?.id && u.id !== me.id) state.profiles[u.id] = { ...state.profiles[u.id], ...u }; });
      render();
      return;
    }
    if (t === "react") {
      const bucket = (p.key || "").startsWith("dm:") ? state.dmMessages : state.messages;
      const msg = (bucket[p.key] || []).find((m) => m.id === p.messageId);
      if (msg) msg.reactions = p.reactions || [];
      render();
      return;
    }
    if (t === "server") {
      if (p.server) upsertServer(p.server);
      if (p.server && p.channelId && p.messages) state.messages[p.server.id + ":" + p.channelId] = p.messages;
      if (p.server && p.server.ownerId === me.id) enterServer(p.server.id, p.channelId);
      else render();
      return;
    }
    if (t === "server-update") {
      if (p.server) upsertServer(p.server);
      render();
      return;
    }
    if (t === "channel") {
      const server = serverById(p.serverId);
      const cat = server?.categories.find((c) => c.id === p.catId) || server?.categories[0];
      if (cat && p.channel && !cat.channels.some((c) => c.id === p.channel.id)) cat.channels.push(p.channel);
      render();
      return;
    }
    if (t === "channel-gone") {
      const server = serverById(p.serverId);
      server?.categories.forEach((c) => { c.channels = c.channels.filter((ch) => ch.id !== p.channelId); });
      if (state.channelId === p.channelId) state.channelId = allChannels(server).find((c) => c.type === "text")?.id;
      render();
      return;
    }
    if (t === "server-gone") {
      state.servers = state.servers.filter((s) => s.id !== p.serverId);
      if (state.serverId === p.serverId) {
        state.view = "home";
        state.serverId = null;
      }
      render();
      return;
    }
    if (t === "friends") {
      if (p.friends) state.friends = p.friends;
      if (p.requests) state.requests = p.requests;
      if (p.profiles) state.profiles = { ...state.profiles, ...p.profiles };
      render();
      return;
    }
    if (t === "typing") {
      if (!p.key) return;
      state.typing[p.key] = state.typing[p.key] || {};
      state.typing[p.key][p.userId] = { userId: p.userId, name: p.name, ts: Date.now() };
      if (p.key === msgKey()) render();
      setTimeout(() => {
        const slot = state.typing[p.key];
        if (slot && slot[p.userId] && Date.now() - slot[p.userId].ts >= 3500) {
          delete slot[p.userId];
          if (p.key === msgKey()) render();
        }
      }, 3800);
      return;
    }
    if (t === "error") toast(p.error || "Something went wrong");
  }

  let lastPresence = "";
  function syncPresence() {
    if (!window.HarborNet?.connected || !me.id) return;
    const sig = [state.view, state.serverId, state.channelId, me.status, me.customStatus, me.name].join("|");
    if (sig === lastPresence) return;
    lastPresence = sig;
    HarborNet.setPresence({
      serverId: state.serverId, channelId: state.channelId, view: state.view,
      status: me.status, customStatus: me.customStatus, name: me.name,
    });
    HarborNet.send("presence", {
      id: me.id, name: me.name, status: me.status, customStatus: me.customStatus,
      serverId: state.serverId, channelId: state.channelId, view: state.view, bio: me.bio,
    });
  }

  let inviteConsumed = false;
  function maybeConsumeInvite() {
    const code = pendingInvite();
    if (!code || inviteConsumed || !me.id) return;
    inviteConsumed = true;
    sendNet("join", { userId: me.id, invite: code })
      .then((res) => {
        if (res.server) {
          upsertServer(res.server);
          enterServer(res.server.id, res.channelId);
          history.replaceState({}, "", "/");
          toast("You joined " + res.server.name + ".");
        }
      })
      .catch((e) => toast(e.message));
  }

  /* ---------------- chrome / boot ---------------- */

  function bindChrome() {
    $("#home-btn").onclick = () => { state.view = "home"; state.dmId = null; closeMobile(); render(); };
    $("#add-server-btn").onclick = () => openCreateServer();
    $("#explore-btn").onclick = () => { state.view = "explore"; closeMobile(); render(); };
    $("#server-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-server]");
      if (btn) selectServer(btn.dataset.server);
    });
    $("#server-list").addEventListener("contextmenu", (e) => {
      const btn = e.target.closest("[data-server]");
      if (!btn) return;
      e.preventDefault();
      selectServer(btn.dataset.server);
      openServerMenu(btn);
    });
    $("#mobile-scrim").onclick = closeMobile;
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".popover") && !e.target.closest(".ctx-menu") && !e.target.closest("#sidebar-head") && !e.target.closest("#emoji-btn") && !e.target.closest(".emoji-pop")) {
        hideMenus();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { closeModal(); hideMenus(); closeMobile(); }
    });

    const tip = $("#tooltip");
    let tipTimer;
    document.addEventListener("pointerover", (e) => {
      const el = e.target.closest("[data-tooltip]");
      if (!el) return;
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => {
        const r = el.getBoundingClientRect();
        tip.hidden = false;
        tip.textContent = el.dataset.tooltip;
        tip.style.transform = "";
        const tw = tip.offsetWidth;
        let left = r.left + r.width / 2 - tw / 2;
        left = Math.max(8, Math.min(left, window.innerWidth - tw - 8));
        let top = r.top - 40;
        if (el.closest(".server-rail")) { left = r.right + 12; top = r.top + r.height / 2 - 16; }
        tip.style.left = left + "px";
        tip.style.top = top + "px";
      }, 160);
    });
    document.addEventListener("pointerout", (e) => {
      if (e.target.closest("[data-tooltip]")) {
        clearTimeout(tipTimer);
        if (tip.style.top === "24px") return;
        tip.hidden = true;
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) $("#sidebar").classList.remove("open");
      if (window.innerWidth > 1100) $("#members").classList.remove("open");
    });
    document.addEventListener("click", (e) => {
      if (e.target.closest("#toggle-members") && window.innerWidth <= 1100) {
        $("#members").classList.add("open");
        $("#mobile-scrim").hidden = false;
      }
    });
  }

  function dismissSplash() {
    const splash = $("#splash");
    $("#app").hidden = false;
    if (!splash) return;
    splash.classList.add("hide");
    splash.style.pointerEvents = "none";
    setTimeout(() => { splash.hidden = true; }, 350);
  }

  function slug(raw) {
    return String(raw || "").toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9._]/g, "").slice(0, 20);
  }

  function ensureIdentity() {
    const saved = loadIdentity();
    if (saved && saved.id && saved.name && saved.tag) return Promise.resolve(saved);
    return new Promise((resolve) => {
      $("#splash").hidden = true;
      $("#app").hidden = true;
      const gate = $("#gate");
      gate.hidden = false;
      const invited = pendingInvite();
      if (invited) {
        const p = $("#gate-note") || $(".gate-note");
        if (p) p.textContent = "You've been invited to a server. Create your account to join.";
      }
      $("#gate-form").onsubmit = (e) => {
        e.preventDefault();
        const name = $("#gate-name").value.trim();
        const tag = slug($("#gate-tag")?.value || name);
        if (name.length < 2) return;
        if (tag.length < 2) return toast("Username needs 2+ letters or numbers.");
        const identity = {
          id: uid("u"),
          name,
          tag,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        };
        saveIdentity(identity);
        gate.hidden = true;
        resolve(identity);
      };
      $("#gate-name")?.focus();
    });
  }

  async function boot() {
    bindChrome();
    if (window.HarborNet) {
      HarborNet.on("snapshot", applySnapshot);
      HarborNet.on("event", onNetEvent);
      HarborNet.on("status", ({ connected }) => { state.live = !!connected; render(); });
      HarborNet.on("error", (msg) => toast(String(msg)));
    }
    try {
      const identity = await ensureIdentity();
      Object.assign(me, identity);
      const sub = $("#splash-sub");
      if (sub) sub.textContent = "Connecting…";
      $("#splash").hidden = false;
      $("#splash").classList.remove("hide");
      render();
      if (window.HarborNet) {
        await HarborNet.connect({
          id: identity.id, name: identity.name, tag: identity.tag, color: identity.color,
          status: me.status, customStatus: me.customStatus,
          serverId: state.serverId, channelId: state.channelId, view: state.view,
        });
        state.live = true;
      }
    } catch (err) {
      console.warn(err);
      state.live = false;
      toast(err.message || "Couldn't reach Harbor. Check the username isn't taken, then retry.");
      if (String(err.message || "").includes("taken")) {
        localStorage.removeItem(ID_KEY);
        location.reload();
        return;
      }
      render();
    }
    dismissSplash();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
