// Mengubah DOMNode tree menjadi React Flow nodes dan edges
// Menggunakan dagre untuk auto-layout hierarkis

import dagre from "dagre";
import type { Node, Edge } from "@xyflow/react";
import type { DOMNode, NodeStateMap } from "@/types";

const NODE_WIDTH = 160;
const NODE_HEIGHT = 50;
const MAX_NODES = 500; // Batasi jumlah node untuk DOM besar

// Warna node berdasarkan state
export const NODE_COLORS: Record<string, string> = {
  default: "#334155",    // abu-abu gelap
  enqueued: "#1e40af",   // biru tua (di queue/stack)
  visited: "#1e3a5f",    // biru muda
  matched: "#14532d",    // hijau
  current: "#78350f",    // kuning-coklat (sedang dikunjungi)
};

export const NODE_BORDER_COLORS: Record<string, string> = {
  default: "#475569",
  enqueued: "#3b82f6",
  visited: "#60a5fa",
  matched: "#4ade80",
  current: "#fbbf24",
};

interface FlowData {
  nodes: Node[];
  edges: Edge[];
}

let flatCount = 0;

function flattenTree(
  node: DOMNode,
  nodes: Node[],
  edges: Edge[],
  parentId: string | null,
  nodeStates: NodeStateMap
): void {
  if (flatCount >= MAX_NODES) return;
  flatCount++;

  const state = nodeStates[node.id] ?? "default";
  const label = buildLabel(node);

  nodes.push({
    id: node.id,
    type: "domNode",
    position: { x: 0, y: 0 }, // dagre akan menentukan posisi
    data: {
      label,
      tag: node.tag,
      state,
      depth: node.depth,
      attributes: node.attributes,
    },
    style: {
      background: NODE_COLORS[state] ?? NODE_COLORS.default,
      border: `2px solid ${NODE_BORDER_COLORS[state] ?? NODE_BORDER_COLORS.default}`,
      borderRadius: "8px",
      color: "#e2e8f0",
      fontSize: "11px",
      width: NODE_WIDTH,
      padding: "6px 8px",
    },
  });

  if (parentId) {
    edges.push({
      id: `e-${parentId}-${node.id}`,
      source: parentId,
      target: node.id,
      style: { stroke: "#475569", strokeWidth: 1.5 },
      animated: false,
    });
  }

  for (const child of node.children) {
    flattenTree(child, nodes, edges, node.id, nodeStates);
  }
}

function buildLabel(node: DOMNode): string {
  let label = `<${node.tag}>`;
  if (node.attributes.id) label += ` #${node.attributes.id}`;
  if (node.attributes.class) {
    const classes = node.attributes.class.split(/\s+/).slice(0, 2).join(".");
    label += ` .${classes}`;
  }
  return label;
}

export function buildFlowData(tree: DOMNode, nodeStates: NodeStateMap): FlowData {
  flatCount = 0;
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  flattenTree(tree, nodes, edges, null, nodeStates);

  // Apply dagre layout
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "TB", ranksep: 60, nodesep: 30 });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });
  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = g.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - NODE_WIDTH / 2,
        y: nodeWithPosition.y - NODE_HEIGHT / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}
