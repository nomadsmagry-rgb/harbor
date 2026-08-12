#!/usr/bin/env node
/**
 * Harbor — live Discord-style chat. Zero npm dependencies.
 *   node server.js
 */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { URL } = require("url");

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const STORE = path.join(DATA_DIR, "store.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
};

const now = () => Date.now();
const uid = (p = "id") => p + "_" + crypto.randomBytes(5).toString("hex");
const inviteCode = () => crypto.randomBytes(4).toString("hex");

const COLORS = ["#5865f2", "#57f287", "#fee75c", "#eb459e", "#ed4245", "#00a8fc", "#f26522", "#9b59b6", "#1abc9c"];

function defaultStore() {
  return {
    seq: 0,
    profiles: {},
    servers: [],
    messages: {},
    dmMessages: {},
    friendRequests: [],
    friendships: [],
  };
}

function loadStore() {
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE, "utf8"));
    const base = defaultStore();
    return {
      seq: parsed.seq || 0,
      profiles: parsed.profiles || {},
      servers: Array.isArray(parsed.servers) ? parsed.servers : [],
      messages: parsed.messages || {},
      dmMessages: parsed.dmMessages || {},
      friendRequests: parsed.friendRequests || [],
      friendships: parsed.friendships || [],
    };
  } catch {
    return defaultStore();
  }
}

let store = loadStore();
const sessions = new Map(); // id -> live presence
const sockets = new Set();
const waiters = new Set();
const events = [];
const buckets = new Map();

let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(STORE, JSON.stringify(store));
    } catch (err) {
      console.error("save failed", err.message);
    }
  }, 350);
}

function emit(type, payload, to = null) {
  store.seq += 1;
  const ev = { type, payload, seq: store.seq, ts: now(), to };
  events.push(ev);
  if (events.length > 4000) events.splice(0, events.length - 4000);
  for (const sock of sockets) {
    if (to && !to.includes(sock.userId)) continue;
    try { sock.send(JSON.stringify(ev)); } catch { /* */ }
  }
  for (const w of [...waiters]) {
    if (w.since >= ev.seq) continue;
    if (to && !to.includes(w.userId)) continue;
    flushWaiter(w);
  }
  return ev;
}

function eventsSince(since, userId) {
  return events.filter((e) => e.seq > since && (!e.to || e.to.includes(userId)));
}

function flushWaiter(w) {
  if (!waiters.has(w)) return;
  waiters.delete(w);
  clearTimeout(w.timer);
  json(w.res, { ok: true, seq: store.seq, events: eventsSince(w.since, w.userId) });
}

function rateLimit(id, kind, max, windowMs) {
  const k = id + ":" + kind;
  const t = now();
  const arr = (buckets.get(k) || []).filter((x) => t - x < windowMs);
  if (arr.length >= max) return false;
  arr.push(t);
  buckets.set(k, arr);
  return true;
}

function slugTag(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 20);
}

function pickColor(id) {
  let n = 0;
  for (let i = 0; i < String(id).length; i++) n += id.charCodeAt(i);
  return COLORS[n % COLORS.length];
}

function dmKey(a, b) {
  return "dm:" + [a, b].sort().join(":");
}

function allChannels(server) {
  return (server?.categories || []).flatMap((c) => c.channels);
}

function serverById(id) {
  return store.servers.find((s) => s.id === id);
}

function isMember(server, userId) {
  return !!(server && (server.memberIds || []).includes(userId));
}

function friendsOf(userId) {
  return store.friendships
    .filter((f) => f.a === userId || f.b === userId)
    .map((f) => (f.a === userId ? f.b : f.a));
}

function areFriends(a, b) {
  return store.friendships.some((f) => (f.a === a && f.b === b) || (f.a === b && f.b === a));
}

function sharedServer(a, b) {
  return store.servers.some((s) => isMember(s, a) && isMember(s, b));
}

function canTalk(a, b) {
  return a === b || areFriends(a, b) || sharedServer(a, b);
}

function publicProfile(id) {
  const p = store.profiles[id];
  const live = sessions.get(id);
  if (!p && !live) return null;
  return {
    id,
    name: live?.name || p?.name || "Someone",
    tag: live?.tag || p?.tag || "user",
    color: live?.color || p?.color || "#5865f2",
    bio: p?.bio || "",
    customStatus: live?.customStatus || p?.customStatus || "",
    status: live && now() - live.lastSeen < 25000 ? (live.status || "online") : "offline",
    online: !!(live && now() - live.lastSeen < 25000),
  };
}

function pruneSessions() {
  const cutoff = now() - 25000;
  let changed = false;
  for (const [id, u] of sessions) {
    if (u.lastSeen < cutoff) {
      sessions.delete(id);
      changed = true;
    }
  }
  if (changed) emit("presence", { users: [...sessions.keys()].map(publicProfile).filter(Boolean) });
}
setInterval(pruneSessions, 5000);

function relevantUserIds(userId) {
  const ids = new Set([userId, ...friendsOf(userId)]);
  store.servers.forEach((s) => {
    if (isMember(s, userId)) (s.memberIds || []).forEach((id) => ids.add(id));
  });
  store.friendRequests.forEach((r) => {
    if (r.from === userId) ids.add(r.to);
    if (r.to === userId) ids.add(r.from);
  });
  return [...ids];
}

function snapshotFor(userId) {
  const servers = store.servers.filter((s) => isMember(s, userId));
  const discover = store.servers
    .filter((s) => s.discoverable && !isMember(s, userId))
    .map((s) => ({
      id: s.id, name: s.name, color: s.color, letter: s.letter, icon: s.icon || "",
      blurb: s.blurb || "", members: (s.memberIds || []).length,
      online: (s.memberIds || []).filter((id) => sessions.has(id)).length,
      discoverable: true,
    }));
  const messages = {};
  servers.forEach((s) => {
    allChannels(s).forEach((ch) => {
      const key = s.id + ":" + ch.id;
      if (store.messages[key]) messages[key] = store.messages[key];
    });
  });
  const dmMessages = {};
  for (const [key, list] of Object.entries(store.dmMessages)) {
    if (key.includes(userId)) dmMessages[key] = list;
  }
  const profiles = {};
  relevantUserIds(userId).forEach((id) => {
    const p = publicProfile(id);
    if (p) profiles[id] = p;
  });
  return {
    seq: store.seq,
    servers,
    discover,
    messages,
    dmMessages,
    profiles,
    friends: friendsOf(userId),
    requests: {
      incoming: store.friendRequests.filter((r) => r.to === userId),
      outgoing: store.friendRequests.filter((r) => r.from === userId),
    },
  };
}

function persistProfile(user) {
  store.profiles[user.id] = {
    id: user.id,
    name: user.name,
    tag: user.tag,
    color: user.color,
    bio: user.bio || store.profiles[user.id]?.bio || "",
    customStatus: user.customStatus || "",
    createdAt: store.profiles[user.id]?.createdAt || now(),
  };
  scheduleSave();
}

function upsertUser(body) {
  const name = String(body.name || "").trim().slice(0, 32);
  if (name.length < 2) throw new Error("Display name must be at least 2 characters.");
  let tag = slugTag(body.tag || name);
  if (tag.length < 2) throw new Error("Username must be at least 2 characters (a–z, 0–9, . _).");
  const id = String(body.id || uid("u")).slice(0, 40);

  const taken = Object.values(store.profiles).find((p) => p.tag === tag && p.id !== id);
  if (taken) throw new Error("That username is taken. Try another.");

  const prev = sessions.get(id);
  const saved = store.profiles[id];
  const user = {
    id,
    name,
    tag,
    color: body.color || prev?.color || saved?.color || pickColor(id),
    status: body.status || prev?.status || "online",
    customStatus: body.customStatus != null ? String(body.customStatus).slice(0, 80) : (prev?.customStatus || saved?.customStatus || ""),
    bio: body.bio != null ? String(body.bio).slice(0, 190) : (saved?.bio || ""),
    serverId: body.serverId || prev?.serverId || null,
    channelId: body.channelId || prev?.channelId || null,
    view: body.view || prev?.view || "home",
    lastSeen: now(),
  };
  sessions.set(id, user);
  persistProfile(user);
  emit("presence", { users: relevantUserIds(id).map(publicProfile).filter(Boolean) });
  return user;
}

function systemMessage(key, content) {
  const message = {
    id: uid("m"),
    authorId: "system",
    content,
    ts: now(),
    reactions: [],
    replyTo: null,
    system: true,
  };
  store.messages[key] = store.messages[key] || [];
  store.messages[key].push(message);
  scheduleSave();
  emit("message", { key, message });
  return message;
}

function defaultCategories(template) {
  if (template === "study") {
    return [
      { id: uid("cat"), name: "Info", channels: [
        { id: "welcome", name: "welcome", type: "text", topic: "Start here." },
        { id: "resources", name: "resources", type: "text", topic: "Links and notes worth keeping." },
      ]},
      { id: uid("cat"), name: "Voice", channels: [{ id: "study-room", name: "Study Room", type: "voice" }] },
    ];
  }
  if (template === "gaming") {
    return [
      { id: uid("cat"), name: "Text", channels: [
        { id: "general", name: "general", type: "text", topic: "The campfire." },
        { id: "lfg", name: "looking-for-group", type: "text", topic: "Need one more." },
      ]},
      { id: uid("cat"), name: "Voice", channels: [{ id: "party", name: "Party", type: "voice" }] },
    ];
  }
  return [
    { id: uid("cat"), name: "Text Channels", channels: [
      { id: "general", name: "general", type: "text", topic: "The default hangout." },
    ]},
    { id: uid("cat"), name: "Voice Channels", channels: [
      { id: "lobby", name: "Lobby", type: "voice" },
    ]},
  ];
}

/* ---------------- handlers ---------------- */

function requireUser(body) {
  const user = sessions.get(body.userId);
  if (!user) throw new Error("You're not signed in.");
  return user;
}

function handleMessage(body) {
  const user = requireUser(body);
  if (!rateLimit(user.id, "msg", 24, 10000)) throw new Error("Slow down a little.");
  const content = String(body.content || "").trim().slice(0, 2000);
  if (!content) throw new Error("Empty message.");
  let key = String(body.key || "");
  if (body.dmUserId) key = dmKey(user.id, body.dmUserId);
  if (!key) throw new Error("No channel.");

  const isDm = key.startsWith("dm:");
  if (isDm) {
    const ids = key.split(":").slice(1);
    if (!ids.includes(user.id)) throw new Error("Not your DM.");
    const other = ids.find((id) => id !== user.id);
    if (other && !canTalk(user.id, other)) throw new Error("You can only DM friends or people you share a server with.");
  } else {
    const [sid] = key.split(":");
    const server = serverById(sid);
    if (!isMember(server, user.id)) throw new Error("You're not in that server.");
  }

  const message = {
    id: uid("m"),
    authorId: user.id,
    content,
    ts: now(),
    reactions: [],
    replyTo: body.replyTo || null,
    nonce: body.nonce || null,
  };
  if (isDm) {
    store.dmMessages[key] = store.dmMessages[key] || [];
    store.dmMessages[key].push(message);
    if (store.dmMessages[key].length > 600) store.dmMessages[key].splice(0, store.dmMessages[key].length - 600);
  } else {
    store.messages[key] = store.messages[key] || [];
    store.messages[key].push(message);
    if (store.messages[key].length > 1000) store.messages[key].splice(0, store.messages[key].length - 1000);
  }
  scheduleSave();
  const to = isDm ? key.split(":").slice(1) : (serverById(key.split(":")[0])?.memberIds || null);
  emit("message", { key, message }, to);
  return { ok: true, message, key };
}

function findMessage(key, messageId) {
  const bucket = key.startsWith("dm:") ? store.dmMessages : store.messages;
  const list = bucket[key] || [];
  return { bucket, list, msg: list.find((m) => m.id === messageId) };
}

function handleEdit(body) {
  const user = requireUser(body);
  const key = String(body.key || "");
  const { msg } = findMessage(key, body.messageId);
  if (!msg) throw new Error("Message not found.");
  if (msg.authorId !== user.id) throw new Error("You can only edit your own messages.");
  if (msg.system) throw new Error("Can't edit that.");
  const content = String(body.content || "").trim().slice(0, 2000);
  if (!content) throw new Error("Empty message.");
  msg.content = content;
  msg.edited = true;
  msg.editedAt = now();
  scheduleSave();
  const to = key.startsWith("dm:") ? key.split(":").slice(1) : (serverById(key.split(":")[0])?.memberIds || null);
  emit("message-update", { key, message: msg }, to);
  return { ok: true, message: msg };
}

function handleDelete(body) {
  const user = requireUser(body);
  const key = String(body.key || "");
  const { list, msg } = findMessage(key, body.messageId);
  if (!msg) throw new Error("Message not found.");
  const [sid] = key.split(":");
  const server = !key.startsWith("dm:") ? serverById(sid) : null;
  const isOwner = server && server.ownerId === user.id;
  if (msg.authorId !== user.id && !isOwner) throw new Error("You can only delete your own messages.");
  msg.deleted = true;
  msg.content = "";
  msg.reactions = [];
  scheduleSave();
  const to = key.startsWith("dm:") ? key.split(":").slice(1) : (server?.memberIds || null);
  emit("message-update", { key, message: msg }, to);
  return { ok: true, message: msg };
}

function handleReact(body) {
  const user = requireUser(body);
  const key = String(body.key || "");
  const { msg } = findMessage(key, body.messageId);
  if (!msg || msg.deleted) throw new Error("Message not found.");
  const emoji = String(body.emoji || "👍").slice(0, 8);
  msg.reactions = msg.reactions || [];
  let r = msg.reactions.find((x) => x.emoji === emoji);
  if (!r) {
    msg.reactions.push({ emoji, users: [user.id] });
  } else if (r.users.includes(user.id)) {
    r.users = r.users.filter((id) => id !== user.id);
    if (!r.users.length) msg.reactions = msg.reactions.filter((x) => x !== r);
  } else {
    r.users.push(user.id);
  }
  scheduleSave();
  const to = key.startsWith("dm:") ? key.split(":").slice(1) : (serverById(key.split(":")[0])?.memberIds || null);
  emit("react", { key, messageId: msg.id, reactions: msg.reactions }, to);
  return { ok: true, reactions: msg.reactions };
}

function handleCreateServer(body) {
  const user = requireUser(body);
  const name = String(body.name || "").trim().slice(0, 40);
  if (name.length < 2) throw new Error("Server name is too short.");
  const id = uid("srv");
  const cats = defaultCategories(body.template || "social");
  const server = {
    id,
    name,
    color: body.color || "#5865f2",
    letter: name[0].toUpperCase(),
    icon: "",
    ownerId: user.id,
    inviteCode: inviteCode(),
    discoverable: !!body.discoverable,
    blurb: String(body.blurb || "").slice(0, 140),
    createdAt: now(),
    memberIds: [user.id],
    categories: cats,
  };
  store.servers.push(server);
  const first = allChannels(server).find((c) => c.type === "text");
  const key = id + ":" + first.id;
  store.messages[key] = [{
    id: uid("m"),
    authorId: "system",
    content: `**${user.name}** founded **${name}**. This is the beginning of #${first.name}.`,
    ts: now(),
    reactions: [],
    replyTo: null,
    system: true,
  }];
  scheduleSave();
  emit("server", { server, channelId: first.id, messages: store.messages[key] }, [user.id]);
  return { ok: true, server, channelId: first.id };
}

function handleUpdateServer(body) {
  const user = requireUser(body);
  const server = serverById(body.serverId);
  if (!server || server.ownerId !== user.id) throw new Error("Only the owner can change server settings.");
  if (body.name) {
    server.name = String(body.name).trim().slice(0, 40) || server.name;
    server.letter = server.name[0].toUpperCase();
  }
  if (body.color) server.color = body.color;
  if (body.blurb != null) server.blurb = String(body.blurb).slice(0, 140);
  if (body.discoverable != null) server.discoverable = !!body.discoverable;
  if (body.regenInvite) server.inviteCode = inviteCode();
  scheduleSave();
  emit("server-update", { server }, server.memberIds);
  return { ok: true, server };
}

function handleCreateChannel(body) {
  const user = requireUser(body);
  const server = serverById(body.serverId);
  if (!server || !isMember(server, user.id)) throw new Error("Server not found.");
  if (server.ownerId !== user.id) throw new Error("Only the owner can create channels.");
  const cat = server.categories.find((c) => c.id === body.catId) || server.categories[0];
  const name = String(body.name || "new-channel").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 32);
  if (!name) throw new Error("Bad channel name.");
  const type = body.type === "voice" ? "voice" : "text";
  const channel = { id: uid("ch"), name, type, topic: type === "text" ? (body.topic || "") : undefined };
  cat.channels.push(channel);
  if (type === "text") {
    store.messages[server.id + ":" + channel.id] = [{
      id: uid("m"),
      authorId: "system",
      content: `**${user.name}** created **#${name}**.`,
      ts: now(),
      reactions: [],
      replyTo: null,
      system: true,
    }];
  }
  scheduleSave();
  emit("channel", { serverId: server.id, catId: cat.id, channel }, server.memberIds);
  return { ok: true, channel };
}

function handleDeleteChannel(body) {
  const user = requireUser(body);
  const server = serverById(body.serverId);
  if (!server || server.ownerId !== user.id) throw new Error("Only the owner can delete channels.");
  let removed = null;
  server.categories.forEach((cat) => {
    const i = cat.channels.findIndex((c) => c.id === body.channelId);
    if (i >= 0) removed = cat.channels.splice(i, 1)[0];
  });
  if (!removed) throw new Error("Channel not found.");
  scheduleSave();
  emit("channel-gone", { serverId: server.id, channelId: body.channelId }, server.memberIds);
  return { ok: true };
}

function handleJoin(body) {
  const user = requireUser(body);
  let server = null;
  if (body.invite) server = store.servers.find((s) => s.inviteCode === String(body.invite).toLowerCase());
  if (!server && body.serverId) {
    server = serverById(body.serverId);
    if (server && !server.discoverable && !isMember(server, user.id)) {
      throw new Error("That server is private. You need an invite.");
    }
  }
  if (!server) throw new Error("Invite is invalid or expired.");
  if (!isMember(server, user.id)) {
    server.memberIds = server.memberIds || [];
    server.memberIds.push(user.id);
    const first = allChannels(server).find((c) => c.type === "text");
    if (first) systemMessage(server.id + ":" + first.id, `**${user.name}** joined the server.`);
    scheduleSave();
  }
  const first = allChannels(server).find((c) => c.type === "text");
  emit("server", { server, channelId: first?.id }, [user.id]);
  emit("server-update", { server }, server.memberIds);
  return { ok: true, server, channelId: first?.id };
}

function handleLeave(body) {
  const user = requireUser(body);
  const server = serverById(body.serverId);
  if (!server) return { ok: true };
  if (server.ownerId === user.id) {
    store.servers = store.servers.filter((s) => s.id !== server.id);
    scheduleSave();
    emit("server-gone", { serverId: server.id }, server.memberIds);
    return { ok: true, deleted: true };
  }
  server.memberIds = (server.memberIds || []).filter((id) => id !== user.id);
  scheduleSave();
  emit("server-gone", { serverId: server.id }, [user.id]);
  emit("server-update", { server }, server.memberIds);
  return { ok: true };
}

function handleFriendRequest(body) {
  const user = requireUser(body);
  const tag = slugTag(body.tag);
  const target = Object.values(store.profiles).find((p) => p.tag === tag);
  if (!target) throw new Error("No user with that username.");
  if (target.id === user.id) throw new Error("That's you.");
  if (areFriends(user.id, target.id)) throw new Error("You're already friends.");
  if (store.friendRequests.some((r) => r.from === user.id && r.to === target.id)) {
    throw new Error("Request already sent.");
  }
  const reverse = store.friendRequests.find((r) => r.from === target.id && r.to === user.id);
  if (reverse) {
    store.friendRequests = store.friendRequests.filter((r) => r !== reverse);
    store.friendships.push({ a: user.id, b: target.id, ts: now() });
    scheduleSave();
    emit("friends", snapshotFriends(user.id), [user.id]);
    emit("friends", snapshotFriends(target.id), [target.id]);
    return { ok: true, accepted: true, user: publicProfile(target.id) };
  }
  const req = { id: uid("fr"), from: user.id, to: target.id, ts: now() };
  store.friendRequests.push(req);
  scheduleSave();
  emit("friends", snapshotFriends(user.id), [user.id]);
  emit("friends", snapshotFriends(target.id), [target.id]);
  return { ok: true, request: req };
}

function snapshotFriends(userId) {
  return {
    friends: friendsOf(userId),
    requests: {
      incoming: store.friendRequests.filter((r) => r.to === userId),
      outgoing: store.friendRequests.filter((r) => r.from === userId),
    },
    profiles: Object.fromEntries(
      relevantUserIds(userId).map((id) => [id, publicProfile(id)]).filter(([, p]) => p)
    ),
  };
}

function handleFriendRespond(body) {
  const user = requireUser(body);
  const req = store.friendRequests.find((r) => r.id === body.requestId && r.to === user.id);
  if (!req) throw new Error("Request not found.");
  store.friendRequests = store.friendRequests.filter((r) => r.id !== req.id);
  if (body.accept) store.friendships.push({ a: req.from, b: req.to, ts: now() });
  scheduleSave();
  emit("friends", snapshotFriends(user.id), [user.id]);
  emit("friends", snapshotFriends(req.from), [req.from]);
  return { ok: true };
}

function handleFriendRemove(body) {
  const user = requireUser(body);
  const other = String(body.otherId || "");
  store.friendships = store.friendships.filter((f) => !((f.a === user.id && f.b === other) || (f.a === other && f.b === user.id)));
  store.friendRequests = store.friendRequests.filter((r) => !((r.from === user.id && r.to === other) || (r.from === other && r.to === user.id)));
  scheduleSave();
  emit("friends", snapshotFriends(user.id), [user.id]);
  emit("friends", snapshotFriends(other), [other]);
  return { ok: true };
}

function handlePresence(body) {
  if (!body.id || !sessions.has(body.id)) return { ok: false };
  const u = sessions.get(body.id);
  u.lastSeen = now();
  if (body.status) u.status = body.status;
  if (body.customStatus != null) u.customStatus = String(body.customStatus).slice(0, 80);
  if (body.serverId != null) u.serverId = body.serverId;
  if (body.channelId != null) u.channelId = body.channelId;
  if (body.view) u.view = body.view;
  if (body.name) u.name = String(body.name).trim().slice(0, 32);
  if (body.bio != null) {
    u.bio = String(body.bio).slice(0, 190);
    persistProfile(u);
  }
  if (body.name) persistProfile(u);
  emit("presence", { users: relevantUserIds(u.id).map(publicProfile).filter(Boolean) });
  return { ok: true };
}

function handleTyping(body) {
  const user = requireUser(body);
  const key = String(body.key || "");
  const to = key.startsWith("dm:") ? key.split(":").slice(1) : (serverById(key.split(":")[0])?.memberIds || null);
  emit("typing", { key, userId: user.id, name: user.name }, to);
  return { ok: true };
}

function invitePreview(code) {
  const server = store.servers.find((s) => s.inviteCode === String(code || "").toLowerCase());
  if (!server) return null;
  return {
    name: server.name,
    color: server.color,
    letter: server.letter,
    members: (server.memberIds || []).length,
    online: (server.memberIds || []).filter((id) => sessions.has(id)).length,
  };
}

/* ---------------- http ---------------- */

function json(res, obj, status = 200) {
  if (res.writableEnded) return;
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > 800_000) { reject(new Error("too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); }
      catch { reject(new Error("invalid json")); }
    });
    req.on("error", reject);
  });
}

function safeStatic(urlPath) {
  let rel = decodeURIComponent(urlPath.split("?")[0]);
  if (rel === "/" || rel.startsWith("/invite")) rel = "/index.html";
  const abs = path.normalize(path.join(ROOT, rel));
  if (!abs.startsWith(ROOT)) return null;
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return null;
  return abs;
}

async function handleApi(req, res, url) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    });
    res.end();
    return;
  }

  const p = url.pathname;

  if (req.method === "GET" && p === "/api/health") {
    return json(res, { ok: true, users: sessions.size, servers: store.servers.length, seq: store.seq });
  }
  if (req.method === "GET" && p.startsWith("/api/invite/")) {
    const preview = invitePreview(p.slice("/api/invite/".length));
    return preview ? json(res, { ok: true, invite: preview }) : json(res, { error: "Invalid invite" }, 404);
  }
  if (req.method === "GET" && p === "/api/snapshot") {
    return json(res, { ok: true, ...snapshotFor(url.searchParams.get("user") || "") });
  }
  if (req.method === "GET" && p === "/api/events") {
    const userId = url.searchParams.get("user") || "";
    const since = Number(url.searchParams.get("since") || 0);
    const wait = url.searchParams.get("wait") !== "0";
    const batch = eventsSince(since, userId);
    if (batch.length || !wait) return json(res, { ok: true, seq: store.seq, events: batch });
    const waiter = { res, userId, since, timer: null };
    waiter.timer = setTimeout(() => {
      if (waiters.has(waiter)) {
        waiters.delete(waiter);
        json(res, { ok: true, seq: store.seq, events: [] });
      }
    }, 20000);
    waiters.add(waiter);
    req.on("close", () => { waiters.delete(waiter); clearTimeout(waiter.timer); });
    return;
  }

  if (req.method !== "POST") return json(res, { error: "not found" }, 404);

  let body;
  try { body = await readBody(req); }
  catch (err) { return json(res, { error: err.message }, 400); }

  try {
    if (p === "/api/hello") {
      const user = upsertUser(body);
      return json(res, { ok: true, user, ...snapshotFor(user.id) });
    }
    if (p === "/api/presence") return json(res, handlePresence(body));
    if (p === "/api/message") return json(res, handleMessage(body));
    if (p === "/api/message/edit") return json(res, handleEdit(body));
    if (p === "/api/message/delete") return json(res, handleDelete(body));
    if (p === "/api/react") return json(res, handleReact(body));
    if (p === "/api/server") return json(res, handleCreateServer(body));
    if (p === "/api/server/update") return json(res, handleUpdateServer(body));
    if (p === "/api/channel") return json(res, handleCreateChannel(body));
    if (p === "/api/channel/delete") return json(res, handleDeleteChannel(body));
    if (p === "/api/join") return json(res, handleJoin(body));
    if (p === "/api/leave") return json(res, handleLeave(body));
    if (p === "/api/friend/request") return json(res, handleFriendRequest(body));
    if (p === "/api/friend/respond") return json(res, handleFriendRespond(body));
    if (p === "/api/friend/remove") return json(res, handleFriendRemove(body));
    if (p === "/api/typing") return json(res, handleTyping(body));
    return json(res, { error: "not found" }, 404);
  } catch (err) {
    return json(res, { error: err.message || "failed" }, 400);
  }
}

/* ---------------- websocket ---------------- */

function computeAccept(key) {
  return crypto.createHash("sha1")
    .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
    .digest("base64");
}

function decodeFrame(buf) {
  if (buf.length < 2) return null;
  const opcode = buf[0] & 15;
  const masked = buf[1] & 128;
  let len = buf[1] & 127;
  let off = 2;
  if (len === 126) {
    if (buf.length < 4) return null;
    len = buf.readUInt16BE(2); off = 4;
  } else if (len === 127) {
    if (buf.length < 10) return null;
    if (buf.readUInt32BE(2) !== 0) return { opcode: 8, payload: Buffer.alloc(0), rest: Buffer.alloc(0), overflow: true };
    len = buf.readUInt32BE(6); off = 10;
  }
  const maskLen = masked ? 4 : 0;
  if (buf.length < off + maskLen + len) return null;
  let payload = buf.slice(off + maskLen, off + maskLen + len);
  if (masked) {
    const mask = buf.slice(off, off + 4);
    payload = Buffer.from(payload.map((b, i) => b ^ mask[i % 4]));
  }
  return { opcode, payload, rest: buf.slice(off + maskLen + len) };
}

function encodeFrame(data, opcode = 1) {
  const payload = Buffer.from(data);
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode; header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode; header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode; header[1] = 127;
    header.writeUInt32BE(0, 2); header.writeUInt32BE(len, 6);
  }
  return Buffer.concat([header, payload]);
}

function handleUpgrade(req, socket, head) {
  const key = req.headers["sec-websocket-key"];
  if (!key || req.url.split("?")[0] !== "/ws") {
    socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
    socket.destroy();
    return;
  }
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " +
    computeAccept(key) + "\r\n\r\n"
  );
  let buf = head && head.length ? Buffer.from(head) : Buffer.alloc(0);
  const client = {
    userId: null,
    send(str) { try { socket.write(encodeFrame(str)); } catch { /* */ } },
  };
  sockets.add(client);
  socket.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (true) {
      const frame = decodeFrame(buf);
      if (!frame) break;
      if (frame.overflow) { socket.destroy(); return; }
      buf = frame.rest;
      if (frame.opcode === 8) { socket.end(); return; }
      if (frame.opcode === 9) { socket.write(encodeFrame(frame.payload, 10)); continue; }
      if (frame.opcode !== 1) continue;
      let msg;
      try { msg = JSON.parse(frame.payload.toString("utf8")); } catch { continue; }
      onWsMessage(client, msg);
    }
  });
  socket.on("close", () => sockets.delete(client));
  socket.on("error", () => sockets.delete(client));
}

function onWsMessage(client, msg) {
  try {
    if (msg.type === "hello") {
      const user = upsertUser(msg);
      client.userId = user.id;
      client.send(JSON.stringify({ type: "snapshot", user, seq: store.seq, ...snapshotFor(user.id) }));
      return;
    }
    if (!client.userId) return;
    const body = { ...msg, userId: client.userId, id: msg.id || client.userId };
    const map = {
      presence: handlePresence,
      message: handleMessage,
      edit: handleEdit,
      delete: handleDelete,
      react: handleReact,
      server: handleCreateServer,
      serverUpdate: handleUpdateServer,
      channel: handleCreateChannel,
      channelDelete: handleDeleteChannel,
      join: handleJoin,
      leave: handleLeave,
      friend: handleFriendRequest,
      friendRespond: handleFriendRespond,
      friendRemove: handleFriendRemove,
      typing: handleTyping,
    };
    const fn = map[msg.type];
    if (fn) {
      const result = fn(body);
      if (result && result.server && msg.type === "server") {
        client.send(JSON.stringify({ type: "ack", action: "server", ...result, seq: store.seq }));
      }
    }
  } catch (err) {
    client.send(JSON.stringify({ type: "error", payload: { error: err.message } }));
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
    if (url.pathname.startsWith("/api/")) return handleApi(req, res, url);
    const file = safeStatic(url.pathname);
    if (!file) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(file);
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-store" : "public, max-age=30",
    });
    fs.createReadStream(file).pipe(res);
  } catch (err) {
    console.error(err);
    if (!res.writableEnded) { res.writeHead(500); res.end("error"); }
  }
});

server.on("upgrade", handleUpgrade);
server.listen(PORT, HOST, () => {
  console.log(`Harbor live on http://${HOST}:${PORT}`);
});
