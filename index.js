const http = require("http");
const https = require("https");

const PORT = process.env.PORT || 3000;
const HL_BASE = "https://api.hyperliquid.xyz";

const server = http.createServer((req, res) => {
  if (req.method !== "POST" || (req.url !== "/info" && req.url !== "/exchange")) {
    res.writeHead(404);
    res.end("not found");
    return;
  }

  let body = "";
  req.on("data", chunk => { body += chunk; });
  req.on("end", () => {
    const options = {
      hostname: "api.hyperliquid.xyz",
      path: req.url,
      method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) },
    };

    const proxy = https.request(options, (hlRes) => {
      let data = "";
      hlRes.on("data", chunk => { data += chunk; });
      hlRes.on("end", () => {
        res.writeHead(hlRes.statusCode, { "Content-Type": "application/json" });
        res.end(data);
      });
    });

    proxy.on("error", (e) => {
      res.writeHead(502);
      res.end(JSON.stringify({ error: e.message }));
    });

    proxy.write(body);
    proxy.end();
  });
});

server.listen(PORT, () => console.log(`HL proxy running on port ${PORT}`));
