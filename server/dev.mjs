// Local server: the site plus the AI endpoint. Run with: npm start
import http from "node:http";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleChat } from "./handler.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT) || 8766;
if (existsSync(path.join(root, ".env"))) process.loadEnvFile(path.join(root, ".env"));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
// Only these are served, so .env and the server code never are.
const PUBLIC = /^\/(index\.html|widget\.html|embed\.js|assets\/[\w./-]+)$/;

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === "/api/chat") {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        if ((size += chunk.length) > 10000) return res.writeHead(413).end();
        chunks.push(chunk);
      }
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const answer = await handleChat(new Request(url, { method: req.method, headers: req.headers, body }), process.env);
      return res.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text());
    }
    const file = url.pathname === "/" ? "/index.html" : url.pathname;
    if (!PUBLIC.test(file) || file.includes("..")) return res.writeHead(404).end("Not found");
    const data = await readFile(path.join(root, file));
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-cache" }).end(data);
  } catch (error) {
    if (!res.headersSent) res.writeHead(error.code === "ENOENT" ? 404 : 400);
    res.end();
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`BOSS AI is running at http://localhost:${port}`);
  console.log(process.env.AI_KEY ? "AI answers: on" : "AI answers: off (no AI_KEY in .env). Written answers still work.");
});
