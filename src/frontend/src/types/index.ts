export interface DOMNode {
  id: string;
  tag: string;
  attributes: Record<string, string>;
  children: DOMNode[];
  depth: number;
  textContent?: string;
  parentId?: string;
}

export type TraversalAction = "visit" | "match" | "enqueue";

export interface TraversalStep {
  nodeId: string;
  action: TraversalAction;
  nodeTag: string;
  nodeAttributes: Record<string, string>;
  depth: number;
}

export interface TraverseResponse {
  domTree: DOMNode;
  maxDepth: number;
  results: DOMNode[];
  traversalLog: TraversalStep[];
  timeMs: number;
  visitedCount: number;
}

export type NodeState = "default" | "enqueued" | "visited" | "matched" | "current";

export interface NodeStateMap {
  [nodeId: string]: NodeState;
}
