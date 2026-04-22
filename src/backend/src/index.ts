import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import scrapeRoute from "./routes/scrape.js";
import traverseRoute from "./routes/traverse.js";

const app = new Hono();

// CORS — izinkan frontend Next.js (port 3000) mengakses backend
app.use(
  "*",
  cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type"],
  })
);

// Health check
app.get("/", (c) => c.json({ status: "ok", message: "DOM Traversal API" }));

// Routes
app.route("/api/scrape", scrapeRoute);
app.route("/api/traverse", traverseRoute);

// 404 handler
app.notFound((c) => c.json({ error: "Endpoint tidak ditemukan" }, 404));

const PORT = parseInt(process.env.PORT ?? "8080", 10);

console.log(`🚀 Backend berjalan di http://localhost:${PORT}`);

serve({ fetch: app.fetch, port: PORT });

export default app;
