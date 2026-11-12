const http = require("http");
const fs = require("fs");
const path = require("path");
const { RAGCore } = require("./rag-core");

const PORT = process.env.PORT || 3002;
const rag = new RAGCore();

const PUBLIC_DIR = path.join(__dirname, "..", "public");

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk.toString()));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  // API Routes
  if (pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, {
      status: "ok",
      service: "is373-rag-service",
      version: "1.0.0",
      uptime_seconds: Math.floor(process.uptime()),
      documents_indexed: rag.documents.length,
      chunks_indexed: rag.chunks.length,
    });
  }

  if (pathname === "/api/corpus" && req.method === "GET") {
    return sendJson(res, 200, {
      manifest: rag.manifest,
      chunks_count: rag.chunks.length,
      documents: rag.documents.map((d) => ({
        id: d.id,
        title: d.title,
        version: d.version,
        date: d.date,
        author: d.author,
        url: d.url,
        summary: d.summary,
        chunks_count: rag.chunks.filter((c) => c.docId === d.id).length,
      })),
    });
  }

  if (pathname === "/api/query" && req.method === "POST") {
    try {
      const body = await parseBody(req);
      if (!body.query || typeof body.query !== "string") {
        return sendJson(res, 400, { error: "Missing or invalid 'query' field" });
      }
      const answer = rag.query(body.query);
      return sendJson(res, 200, answer);
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON payload" });
    }
  }

  if (pathname === "/api/eval" && req.method === "GET") {
    const report = rag.runBenchmark();
    return sendJson(res, 200, report);
  }

  if (pathname === "/api/import" && req.method === "POST") {
    const verifyResult = rag.verifyRepeatImport();
    return sendJson(res, 200, {
      message: "Corpus re-imported and verified successfully",
      ...verifyResult,
    });
  }

  // Static files & Web UI
  let filePath = path.join(PUBLIC_DIR, pathname === "/" ? "index.html" : pathname);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(PUBLIC_DIR, "index.html");
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const contentType =
      ext === ".html"
        ? "text/html"
        : ext === ".css"
        ? "text/css"
        : ext === ".js"
        ? "text/javascript"
        : ext === ".json"
        ? "application/json"
        : "text/plain";

    res.writeHead(200, { "Content-Type": contentType });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not Found");
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`[RAG Service] Listening on http://localhost:${PORT}`);
  });
}

module.exports = { server, rag };

