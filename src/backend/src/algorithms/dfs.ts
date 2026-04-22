// Depth First Search (DFS) untuk DOM Tree traversal
// Menggunakan stack (LIFO) secara iteratif (hindari rekursi untuk DOM besar)

import type { DOMNode, TraversalResult, TraversalStep } from "../types/index.js";
import { matchesSelector } from "../selector/matcher.js";

export function dfs(
  root: DOMNode,
  selector: string,
  limit: number | "all",
  nodeMap: Map<string, DOMNode>
): TraversalResult {
  const startTime = performance.now();

  const results: DOMNode[] = [];
  const traversalLog: TraversalStep[] = [];
  let visitedCount = 0;

  // Stack DFS — iteratif (tidak rekursif agar tidak stack overflow pada DOM besar)
  const stack: DOMNode[] = [root];

  while (stack.length > 0) {
    // Cek apakah sudah mencapai limit
    if (limit !== "all" && results.length >= limit) break;

    // Pop dari atas stack
    const node = stack.pop()!;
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

    // Push children dalam urutan TERBALIK agar child pertama diproses dulu
    // (DFS preorder: kiri sebelum kanan)
    for (let i = node.children.length - 1; i >= 0; i--) {
      const child = node.children[i];
      traversalLog.push({
        nodeId: child.id,
        action: "enqueue",
        nodeTag: child.tag,
        nodeAttributes: child.attributes,
        depth: child.depth,
      });
      stack.push(child);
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
