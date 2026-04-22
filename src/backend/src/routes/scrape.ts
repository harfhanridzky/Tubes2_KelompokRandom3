import { Hono } from "hono";
import type { ScrapeRequest } from "../types/index.js";

const scrapeRoute = new Hono();

scrapeRoute.post("/", async (c) => {
  let body: ScrapeRequest;
  try {
    body = await c.req.json<ScrapeRequest>();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  // Jika user input HTML langsung
  if (body.html !== undefined) {
    return c.json({ html: body.html });
  }

  // Jika user input URL
  if (!body.url) {
    return c.json({ error: "Harus menyertakan 'url' atau 'html'" }, 400);
  }

  let url: string;
  try {
    const u = new URL(body.url);
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return c.json({ error: "URL harus menggunakan protokol http atau https" }, 400);
    }
    url = u.toString();
  } catch {
    return c.json({ error: "URL tidak valid" }, 400);
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; DOMTraversal/1.0; +https://github.com/tubes2)",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
      },
      signal: AbortSignal.timeout(15000), // timeout 15 detik
    });

    if (!response.ok) {
      return c.json(
        { error: `Gagal fetch URL: HTTP ${response.status} ${response.statusText}` },
        502
      );
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("html")) {
      return c.json(
        { error: "Respons bukan HTML. Pastikan URL mengarah ke halaman web." },
        422
      );
    }

    const html = await response.text();
    return c.json({ html });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes("timeout") || message.includes("abort")) {
      return c.json({ error: "Request timeout: URL tidak merespons dalam 15 detik" }, 504);
    }
    return c.json({ error: `Gagal scraping: ${message}` }, 500);
  }
});

export default scrapeRoute;
