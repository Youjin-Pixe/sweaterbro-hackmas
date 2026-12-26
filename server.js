// SweaterBro static server — zero dependencies, runs anywhere Node does.
// On a Fly.io Sprite: `node server.js` (PORT env is respected, default 8080).
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

// ---------------------------------------------------------------------
// Sprites connector: GitHub (OAuth). The connector gateway holds the
// OAuth token — it never enters this Sprite or this code. We only call
// the gateway over the Sprite-internal network and re-publish PUBLIC
// profile data. Private repositories are filtered out server-side and
// never leave this process; no email or other non-public field is
// forwarded.
// ---------------------------------------------------------------------
const GITHUB_GATEWAY = process.env.GITHUB_GATEWAY || ""; // set from `fly sprites connectors list` gateway_base_url

function gatewayGet(pathname) {
  return new Promise((resolve, reject) => {
    const req = http.get(GITHUB_GATEWAY + pathname, {
      headers: { "Accept": "application/json", "User-Agent": "SweaterBro-Hackmas" },
      timeout: 8000
    }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => { body += chunk; if (body.length > 1024 * 1024) req.destroy(new Error("too big")); });
      res.on("end", () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error("gateway HTTP " + res.statusCode));
          return;
        }
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    });
    req.on("timeout", () => req.destroy(new Error("gateway timeout")));
    req.on("error", reject);
  });
}

let githubCache = null; // {at, payload} — 60s, grandma doesn't spam GitHub
async function githubPayload() {
  if (githubCache && Date.now() - githubCache.at < 60000) return githubCache.payload;
  const [user, repos] = await Promise.all([
    gatewayGet("/user"),
    gatewayGet("/user/repos?sort=updated&per_page=10")
  ]);
  const payload = {
    user: {
      login: user.login,
      avatar_url: user.avatar_url,
      html_url: user.html_url,
      public_repos: user.public_repos,
      followers: user.followers
    },
    // PRIVACY: public repos only — private ones are dropped entirely,
    // not even their names are returned.
    repos: (Array.isArray(repos) ? repos : [])
      .filter((r) => r && r.private === false)
      .slice(0, 5)
      .map((r) => ({
        name: r.name,
        html_url: r.html_url,
        stargazers_count: r.stargazers_count,
        language: r.language,
        updated_at: r.updated_at
      }))
  };
  githubCache = { at: Date.now(), payload };
  return payload;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  // GitHub card data, via the Sprites connector gateway (see above).
  if (url.pathname === "/api/github") {
    githubPayload()
      .then((payload) => {
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        res.end(JSON.stringify(payload));
      })
      .catch(() => {
        // Local dev / gateway unreachable: frontend shows grandma error.
        res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "github connector unreachable" }));
      });
    return;
  }

  if (url.pathname === "/server.js") { // grandma's recipe stays in the kitchen
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 — lost in the sweater drawer 🧦"); return;
  }
  let file = url.pathname === "/" ? "/index.html" : url.pathname;
  file = path.normalize(path.join(ROOT, file));
  if (!file.startsWith(ROOT)) { // no path traversal, grandma is watching
    res.writeHead(403); res.end("Forbidden 🧶"); return;
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); res.end("404 — lost in the sweater drawer 🧦"); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => console.log("🧶 SweaterBro knitting on http://localhost:" + PORT));
