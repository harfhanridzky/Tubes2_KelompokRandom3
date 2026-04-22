"use client";

import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { DOMNode, NodeStateMap } from "@/types";
import { buildFlowData, NODE_COLORS } from "@/lib/treeLayout";

// Custom node component untuk tampilan yang lebih informatif
function DOMNodeComponent({ data }: { data: Record<string, unknown> }) {
  const state = (data.state as string) ?? "default";
  const stateLabel: Record<string, string> = {
    current: "KUNJUNGI",
    matched: "COCOK",
    visited: "DIKUNJUNGI",
    enqueued: "ANTREAN",
    default: "",
  };
  const badge = stateLabel[state];

  return (
    <div className="flex flex-col items-start gap-0.5 w-full">
      <span className="font-mono text-xs font-semibold text-slate-100 truncate w-full">
        {data.label as string}
      </span>
      {badge && (
        <span
          className={`text-[10px] font-bold uppercase tracking-wider ${
            state === "matched"
              ? "text-green-400"
              : state === "current"
              ? "text-yellow-400"
              : state === "visited"
              ? "text-blue-300"
              : "text-slate-400"
          }`}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

const nodeTypes: NodeTypes = {
  domNode: DOMNodeComponent as NodeTypes["domNode"],
};

interface DOMTreeVizProps {
  tree: DOMNode;
  maxDepth: number;
  nodeStates: NodeStateMap;
}

export default function DOMTreeViz({ tree, maxDepth, nodeStates }: DOMTreeVizProps) {
  const { nodes, edges } = useMemo(
    () => buildFlowData(tree, nodeStates),
    [tree, nodeStates]
  );

  return (
    <div className="relative w-full h-full">
      {/* Info bar */}
      <div className="absolute top-2 left-2 z-10 flex gap-2 flex-wrap">
        <span className="bg-slate-900/90 text-slate-300 text-xs px-2 py-1 rounded border border-slate-700">
          Kedalaman Maks: <strong className="text-white">{maxDepth}</strong>
        </span>
        <span className="bg-slate-900/90 text-slate-300 text-xs px-2 py-1 rounded border border-slate-700">
          Node ditampilkan: <strong className="text-white">{nodes.length}</strong>
        </span>
      </div>

      {/* Legend */}
      <div className="absolute top-2 right-2 z-10 bg-slate-900/90 border border-slate-700 rounded p-2 flex flex-col gap-1">
        {[
          { state: "current", label: "Sedang dikunjungi", color: "#fbbf24" },
          { state: "matched", label: "Cocok dengan selector", color: "#4ade80" },
          { state: "visited", label: "Sudah dikunjungi", color: "#60a5fa" },
          { state: "enqueued", label: "Dalam antrean", color: "#3b82f6" },
          { state: "default", label: "Belum dikunjungi", color: "#475569" },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2 text-[11px] text-slate-300">
            <div
              className="w-3 h-3 rounded-sm flex-shrink-0"
              style={{ backgroundColor: color }}
            />
            {label}
          </div>
        ))}
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.1 }}
        minZoom={0.05}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#334155" gap={20} />
        <Controls />
        <MiniMap
          nodeColor={(n) =>
            NODE_COLORS[(n.data as Record<string, string>)?.state ?? "default"] ??
            NODE_COLORS.default
          }
          maskColor="rgba(15,23,42,0.7)"
          style={{ background: "#1e293b" }}
        />
      </ReactFlow>
    </div>
  );
}
