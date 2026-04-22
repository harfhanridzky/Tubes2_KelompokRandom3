export interface DOMNode {
  id: string;
  tag: string;
  attributes: Record<string, string>;
  children: DOMNode[];
  depth: number;
  textContent?: string;
  parentId?: string;
}

export interface ParseResult {
  tree: DOMNode;
  maxDepth: number;
  nodeMap: Map<string, DOMNode>;
}

export type TraversalAction = "visit" | "match" | "enqueue";

export interface TraversalStep {
  nodeId: string;
  action: TraversalAction;
  nodeTag: string;
  nodeAttributes: Record<string, string>;
  depth: number;
}

export interface TraversalResult {
  results: DOMNode[];
  traversalLog: TraversalStep[];
  visitedCount: number;
  timeMs: number;
}

export interface ScrapeRequest {
  url?: string;
  html?: string;
}

export interface TraverseRequest {
  html: string;
  algorithm: "BFS" | "DFS";
  selector: string;
  limit: number | "all";
}

export interface TraverseResponse {
  domTree: DOMNode;
  maxDepth: number;
  results: DOMNode[];
  traversalLog: TraversalStep[];
  timeMs: number;
  visitedCount: number;
}
