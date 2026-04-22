import { Hono } from "hono";
import { parseHTML } from "../parser/htmlParser.js";
import { bfs } from "../algorithms/bfs.js";
import { dfs } from "../algorithms/dfs.js";
import type { TraverseRequest, TraverseResponse } from "../types/index.js";

const traverseRoute = new Hono();

traverseRoute.post("/", async (c) => {
  let body: TraverseRequest;
  try {
    body = await c.req.json<TraverseRequest>();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const { html, algorithm, selector, limit } = body;

  if (!html) {
    return c.json({ error: "Field 'html' wajib diisi" }, 400);
  }
  if (algorithm !== "BFS" && algorithm !== "DFS") {
    return c.json({ error: "Field 'algorithm' harus 'BFS' atau 'DFS'" }, 400);
  }
  if (!selector || typeof selector !== "string") {
    return c.json({ error: "Field 'selector' wajib diisi" }, 400);
  }

  const parsedLimit: number | "all" =
    limit === "all" ? "all" : typeof limit === "number" && limit > 0 ? limit : "all";

  try {
    // Parse HTML → DOMNode tree
    const { tree, maxDepth, nodeMap } = parseHTML(html);

    // Jalankan algoritma BFS atau DFS
    const { results, traversalLog, visitedCount, timeMs } =
      algorithm === "BFS"
        ? bfs(tree, selector, parsedLimit, nodeMap)
        : dfs(tree, selector, parsedLimit, nodeMap);

    const response: TraverseResponse = {
      domTree: tree,
      maxDepth,
      results,
      traversalLog,
      timeMs,
      visitedCount,
    };

    return c.json(response);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return c.json({ error: `Traversal error: ${message}` }, 500);
  }
});

export default traverseRoute;
