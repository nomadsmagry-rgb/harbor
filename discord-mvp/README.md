# Harbor

A live Discord-style chat you host yourself. No demo communities, no fake members.

## Run

```bash
cd discord-mvp
node server.js
```

Open `http://localhost:8080`. Create a display name + unique username, then **Create a server** or join with an invite.

Share `/?invite=CODE` (copy it from the server menu → Invite People).

## What you get

- Empty start — you build the world
- Unique usernames
- Servers, channels, real member lists
- Invite links
- Friends (add / accept / pending)
- DMs with friends and people you share a server with
- Live messages, replies, reactions, edit, delete, typing
- Public Explore (opt-in per server)
- Presence that reflects who is actually connected

Voice channels are listed; live audio is not wired yet.

## Deploy

Start command: `node server.js` (Node 18+, zero npm dependencies).  
Works on Railway, Render, or Fly. Data is stored in `data/store.json`.
