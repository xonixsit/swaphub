// Local dev server for SwapHub — serves request/ and offer/ on distinct ports
// with CORS headers on public agent files (mimics agentify-website serve_site.mjs).
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = "C:\\xonixs_kilo\\swaphub";
const PORTS = { request: 8080, offer: 8082 };
const HOSTS = { request: "127.0.0.1", offer: "localhost" };

const PUBLIC_JSON = new Set([
  "agent-manifest.json",
  "swap_request.network.json",
  "swap_offer.network.json",
  "links.json",
]);

function serve(dir, port, host) {
  const server = createServer((req, res) => {
    let url = new URL(req.url, `http://${host}:${port}`);
    let pathname = url.pathname;
    if (pathname === "/") pathname = "/index.html";
    const filePath = join(ROOT, dir, pathname.slice(1));

    let content;
    try {
      content = readFileSync(filePath);
    } catch (e) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("not found: " + pathname);
      return;
    }

    const ext = pathname.slice(pathname.lastIndexOf("."));
    const ctype =
      ext === ".html" ? "text/html" :
      ext === ".mjs" ? "application/javascript" :
      ext === ".js" ? "application/javascript" :
      ext === ".json" ? "application/json" :
      ext === ".css" ? "text/css" :
      "application/octet-stream";

    const headers = { "Content-Type": ctype + "; charset=utf-8" };
    // CORS on public agent files so other origins' browsers can read them.
    if (PUBLIC_JSON.has(pathname.split("/").pop())) {
      headers["Access-Control-Allow-Origin"] = "*";
    }

    res.writeHead(200, headers);
    res.end(content);
  });

  server.listen(port, host, () => {
    console.log(`SwapHub ${dir} -> http://${host}:${port}/`);
  });
}

serve("request", PORTS.request, HOSTS.request);
serve("offer", PORTS.offer, HOSTS.offer);

console.log("\nOpen: http://127.0.0.1:8080/  (request site)");
console.log("Open: http://localhost:8081/   (offer site)");
console.log("Press Ctrl+C to stop.");
