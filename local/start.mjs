import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { handle } from "../db/desk.mjs";
import { openStore } from "./sqlite.mjs";
const read = (path) => readFileSync(new URL(path, import.meta.url));
const accounts = JSON.parse(read("../db/accounts.json"));
const assets = {
  "/": ["text/html; charset=utf-8", read("./index.html")],
  "/client.js": ["text/javascript; charset=utf-8", read("./client.js")],
  "/style.css": ["text/css; charset=utf-8", read("../app/globals.css")],
  "/welcome.css": ["text/css; charset=utf-8", read("../app/welcome.css")],
  "/favicon.svg": ["image/svg+xml", read("../public/favicon.svg")],
};
const port = Number(process.env.PORT || 8787);
const base = "http://127.0.0.1:" + port;
const db = openStore(new URL("harbour.sqlite", import.meta.url));
const server = createServer(async (req, res) => {
  try {
    if (
      !["localhost:" + port, "127.0.0.1:" + port].includes(req.headers.host)
    ) {
      res.writeHead(403).end();
      return;
    }
    const url = new URL(req.url, base);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    if (req.method === "GET" && Object.hasOwn(assets, url.pathname)) {
      const [type, content] = assets[url.pathname];
      res
        .writeHead(200, { "content-type": type, "cache-control": "no-cache" })
        .end(content);
      return;
    }
    if (url.pathname !== "/api/desk" || !["POST", "GET"].includes(req.method)) {
      res.writeHead(404).end();
      return;
    }
    let body = "";
    req.setEncoding("utf8");
    for await (const part of req) {
      body += part;
      if (body.length > 25000) {
        res.writeHead(413).end();
        return;
      }
    }
    const request = new Request(url, {
      headers: req.headers,
      method: req.method,
      body: req.method === "POST" ? body : undefined,
    });
    const response = await handle(request, db, accounts);
    res
      .writeHead(response.status, Object.fromEntries(response.headers))
      .end(await response.text());
  } catch {
    res
      .writeHead(500, { "content-type": "application/json" })
      .end(JSON.stringify({ error: "Unable to process request." }));
  }
});
server.on("error", (e) => {
  console.error(
    e.code === "EADDRINUSE"
      ? "Port already in use. Stop the other instance or set PORT."
      : "Cannot open the local server.",
  );
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () => {
  console.log("Harbour is ready at " + base + "  |  Press Ctrl+C to stop.");
  if (process.platform === "win32" && process.argv.includes("--open"))
    spawn("rundll32.exe", ["url.dll,FileProtocolHandler", base], {
      detached: true,
      stdio: "ignore",
    }).unref();
});
