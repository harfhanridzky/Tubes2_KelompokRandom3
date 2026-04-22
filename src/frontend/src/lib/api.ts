import type { TraverseResponse } from "@/types";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";

export async function scrapeUrl(url: string): Promise<{ html: string }> {
  const res = await fetch(`${BACKEND_URL}/api/scrape`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Scraping gagal");
  return data;
}

export async function traverseDOM(params: {
  html: string;
  algorithm: "BFS" | "DFS";
  selector: string;
  limit: number | "all";
}): Promise<TraverseResponse> {
  const res = await fetch(`${BACKEND_URL}/api/traverse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Traversal gagal");
  return data;
}
