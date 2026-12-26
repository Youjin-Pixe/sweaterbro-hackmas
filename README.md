# 🧶 SweaterBro 毛衣小助手

**The world's tackiest personal assistant — knitted by grandma, running on a Fly.io Sprite, blinking at you in Comic Sans.**

Built for Fly.io **Hack-mas 2026**, aiming squarely at the **Ugliest Sweater Award** ($1,000): maximum tackiness in interface, design, and concept — but every feature actually works.

## Features (all real, no static props)

- ✅ **To-Do Sock** — add / check off / delete tasks, persisted in `localStorage`, with a progress tally and a jingle when you finish one.
- ⏰ **Reminder Reindeer** — pick a label + date/time, get a live per-second countdown (persisted across reloads), bells ring when time's up.
- 🔮 **Tacky Fortune 黄历抽签** — shake a fortune stick: luck level, do's & don'ts （宜/忌）, and a prophecy of questionable value.
- 🐙 **GitHub Sweater Rack** — live GitHub profile card (avatar, public repo / follower counts, latest public repos with stars) via the GitHub Sprites connector. Public data only.
- 💌 **Tacky Blessing Machine** — generate copy-paste-ready blessings (classic grandma / boss / crush modes).
- 📝 **Fridge Note** — a sticky note that survives reloads.
- 🔔 **Synthesized jingle bells** (WebAudio, zero audio files), 🎉 Party Mode hue-rotation, CSS snow, blinking light strings, and a marquee. Obviously.

## Run it

No dependencies. Node only:

```bash
node server.js          # listens on $PORT, default 8080
# open http://localhost:8080
```

Or just open `index.html` in a browser — everything except the GitHub card works from a single file (the card needs `server.js` on the Sprite to reach the connector gateway).

## Sprites connector (live: GitHub)

Hack-mas requires the agent to run on a Fly.io **Sprite** and use at least one **Sprites connector**. Ours is **GitHub**, connected via OAuth: the connector gateway holds the token — **it never enters the Sprite** or this codebase.

How it flows:

- **Backend:** `GET /api/github` in `server.js` calls the connector gateway (`/user` + `/user/repos?sort=updated&per_page=10`) over the Sprite-internal network, then returns only public fields: username, avatar, public repo count, follower count, and up to 5 recently updated **public** repos (name / URL / stars / language / updated date). Private repositories are filtered out server-side — not even their names are returned — and no email or other non-public field is forwarded. If the gateway is unreachable (e.g. local dev), it returns `502` and the card shows a grandma error message instead of crashing.
- **Frontend:** the GitHub Sweater Rack card fetches `/api/github` on load (and on "Re-knit") and renders it in full red/green tacky glory.

## Files

| File | What |
|---|---|
| `index.html` | The whole app: markup, tacky CSS, and vanilla JS |
| `server.js` | Zero-dependency Node static server (+ `/api/github` connector proxy) |
| `README.md` | You are here |

## Design crimes committed (intentionally)

Comic Sans everywhere · red/green clash · dashed + dotted double borders · rotating starburst badges · blinking bulbs · scrolling marquee · wavy strikethrough · cards tilted ±0.6° · emoji as iconography · `!!1!` in the title.

*If it ain't tacky, it ain't done.* 🎄
