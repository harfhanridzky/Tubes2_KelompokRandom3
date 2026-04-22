// Breadth First Search (BFS) untuk DOM Tree traversal
// Menggunakan queue (FIFO) untuk menelusuri level per level

import type { DOMNode, TraversalResult, TraversalStep } from "../types/index.js";
import { matchesSelector } from "../selector/matcher.js";

export function bfs(
  root: DOMNode,
  selector: string,
  limit: number | "all",
  nodeMap: Map<string, DOMNode>
): TraversalResult {
  const startTime = performance.now();

  const results: DOMNode[] = [];
  const traversalLog: TraversalStep[] = [];
  let visitedCount = 0;

  // Queue BFS — setiap elemen adalah node yang akan dikunjungi
  const queue: DOMNode[] = [root];

  while (queue.length > 0) {
    // Cek apakah sudah mencapai limit
    if (limit !== "all" && results.length >= limit) break;

    // Dequeue — ambil dari depan
    const node = queue.shift()!;
    visitedCount++;

    // Log: kunjungi node ini
    traversalLog.push({
      nodeId: node.id,
      action: "visit",
      nodeTag: node.tag,
      nodeAttributes: node.attributes,
      depth: node.depth,
    });

    // Cek apakah node cocok dengan selector
    if (matchesSelector(node, selector, nodeMap)) {
      results.push(node);

      traversalLog.push({
        nodeId: node.id,
        action: "match",
        nodeTag: node.tag,
        nodeAttributes: node.attributes,
        depth: node.depth,
      });

      // Jika sudah mencapai limit, stop
      if (limit !== "all" && results.length >= limit) break;
    }

    // Enqueue semua children (kiri ke kanan)
    for (const child of node.children) {
      traversalLog.push({
        nodeId: child.id,
        action: "enqueue",
        nodeTag: child.tag,
        nodeAttributes: child.attributes,
        depth: child.depth,
      });
      queue.push(child);
    }
  }

  const endTime = performance.now();

  return {
    results,
    traversalLog,
    visitedCount,
    timeMs: parseFloat((endTime - startTime).toFixed(3)),
  };
}
