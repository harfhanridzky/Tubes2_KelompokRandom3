"use client";

import type { TraversalStep } from "@/types";
import type { DOMNode, TraverseResponse } from "@/types";

interface TraversalLogProps {
  steps: TraversalStep[];
  currentStep: number;
  result: TraverseResponse;
  selector: string;
  algorithm: string;
}

const ACTION_STYLES: Record<string, string> = {
  visit: "text-blue-400",
  match: "text-green-400 font-bold",
  enqueue: "text-slate-400",
};

const ACTION_LABELS: Record<string, string> = {
  visit: "KUNJUNGI",
  match: "COCOK ✓",
  enqueue: "ANTREAN",
};

function nodeLabel(step: TraversalStep): string {
  let label = `<${step.nodeTag}>`;
  if (step.nodeAttributes?.id) label += ` #${step.nodeAttributes.id}`;
  if (step.nodeAttributes?.class) {
    const cls = step.nodeAttributes.class.split(/\s+/).slice(0, 2).join(".");
    label += ` .${cls}`;
  }
  return label;
}

function exportLog(
  steps: TraversalStep[],
  result: TraverseResponse,
  selector: string,
  algorithm: string
): void {
  const lines: string[] = [
    "=== Traversal Log ===",
    `Algorithm : ${algorithm}`,
    `Selector  : ${selector}`,
    `Time (ms) : ${result.timeMs}`,
    `Visited   : ${result.visitedCount}`,
    `Results   : ${result.results.length}`,
    `Max Depth : ${result.maxDepth}`,
    "",
  ];

  steps.forEach((step, i) => {
    const label = nodeLabel(step);
    const action = ACTION_LABELS[step.action] ?? step.action;
    const depth = `depth=${step.depth}`;
    lines.push(`Step ${String(i + 1).padStart(4)} | ${action.padEnd(8)} | ${label.padEnd(30)} | ${depth}`);
  });

  lines.push("");
  lines.push("=== Hasil Ditemukan ===");
  result.results.forEach((node: DOMNode, i: number) => {
    let label = `<${node.tag}>`;
    if (node.attributes.id) label += ` #${node.attributes.id}`;
    if (node.attributes.class) label += ` .${node.attributes.class.split(/\s+/).slice(0, 2).join(".")}`;
    lines.push(`${i + 1}. ${label} (depth=${node.depth})`);
  });

  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `traversal_log_${algorithm}_${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function TraversalLog({
  steps,
  currentStep,
  result,
  selector,
  algorithm,
}: TraversalLogProps) {
  const visibleSteps = currentStep >= 0 ? steps.slice(0, currentStep + 1) : [];

  return (
    <div className="flex flex-col h-full gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-300">
          Traversal Log
          <span className="text-slate-500 font-normal ml-2">
            ({visibleSteps.length}/{steps.length} langkah)
          </span>
        </span>
        <button
          onClick={() => exportLog(steps, result, selector, algorithm)}
          className="text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
        >
          ↓ Unduh Log
        </button>
      </div>

      <div className="flex-1 overflow-y-auto rounded border border-slate-700 bg-slate-900">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-800 border-b border-slate-700">
            <tr>
              <th className="text-left px-2 py-1.5 text-slate-400 w-12">Step</th>
              <th className="text-left px-2 py-1.5 text-slate-400 w-20">Aksi</th>
              <th className="text-left px-2 py-1.5 text-slate-400">Node</th>
              <th className="text-left px-2 py-1.5 text-slate-400 w-16">Depth</th>
            </tr>
          </thead>
          <tbody>
            {visibleSteps.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-slate-600 py-6">
                  Tekan Putar untuk memulai traversal
                </td>
              </tr>
            ) : (
              visibleSteps.map((step, i) => (
                <tr
                  key={i}
                  className={`border-b border-slate-800 ${
                    i === visibleSteps.length - 1 ? "bg-slate-800/60" : ""
                  }`}
                >
                  <td className="px-2 py-1 text-slate-600">{i + 1}</td>
                  <td className={`px-2 py-1 ${ACTION_STYLES[step.action] ?? "text-slate-400"}`}>
                    {ACTION_LABELS[step.action] ?? step.action}
                  </td>
                  <td className="px-2 py-1 font-mono text-slate-300 truncate max-w-0">
                    {nodeLabel(step)}
                  </td>
                  <td className="px-2 py-1 text-slate-500">{step.depth}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
