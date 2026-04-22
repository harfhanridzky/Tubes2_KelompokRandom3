"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import InputForm from "@/components/InputForm";
import StatsPanel from "@/components/StatsPanel";
import AnimControls from "@/components/AnimControls";
import TraversalLog from "@/components/TraversalLog";
import { useTraversal } from "@/hooks/useTraversal";
import type { TraverseResponse } from "@/types";

// React Flow hanya bisa render di client (butuh window)
const DOMTreeViz = dynamic(() => import("@/components/DOMTreeViz"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full text-slate-500 text-sm">
      Memuat visualisasi pohon...
    </div>
  ),
});

export default function HomePage() {
  const [result, setResult] = useState<TraverseResponse | null>(null);
  const [searchMeta, setSearchMeta] = useState({ selector: "", algorithm: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"tree" | "log">("tree");

  const traversal = useTraversal(result?.traversalLog ?? []);

  function handleResult(res: TraverseResponse, selector: string, algorithm: string) {
    setResult(res);
    setSearchMeta({ selector, algorithm });
    setActiveTab("tree");
  }

  return (
    <div className="h-screen flex flex-col bg-slate-950">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-slate-800 px-4 py-3 flex items-center gap-3">
        <div>
          <h1 className="text-base font-bold text-white leading-tight">
            DOM Tree Traversal
          </h1>
          <p className="text-xs text-slate-500">
            BFS & DFS CSS Selector — IF2211 Strategi Algoritma
          </p>
        </div>
        {result && (
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-slate-400">
              {result.results.length} hasil ditemukan
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded font-mono font-bold ${
                searchMeta.algorithm === "BFS"
                  ? "bg-blue-900 text-blue-300"
                  : "bg-emerald-900 text-emerald-300"
              }`}
            >
              {searchMeta.algorithm}
            </span>
          </div>
        )}
      </header>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar — Input */}
        <aside className="w-80 flex-shrink-0 border-r border-slate-800 overflow-y-auto p-4">
          <InputForm
            onResult={handleResult}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />

          {/* Stats */}
          {result && (
            <div className="mt-4 pt-4 border-t border-slate-800">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Statistik
              </p>
              <StatsPanel
                timeMs={result.timeMs}
                visitedCount={result.visitedCount}
                resultCount={result.results.length}
                algorithm={searchMeta.algorithm}
                selector={searchMeta.selector}
                maxDepth={result.maxDepth}
              />
            </div>
          )}

          {/* Animasi controls */}
          {result && (
            <div className="mt-4 pt-4 border-t border-slate-800">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Animasi Traversal
              </p>
              <AnimControls traversal={traversal} />
            </div>
          )}

          {/* Hasil yang ditemukan */}
          {result && result.results.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-800">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Elemen Ditemukan ({result.results.length})
              </p>
              <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
                {result.results.map((node, i) => {
                  let label = `<${node.tag}>`;
                  if (node.attributes.id) label += ` #${node.attributes.id}`;
                  if (node.attributes.class)
                    label += ` .${node.attributes.class.split(/\s+/).slice(0, 2).join(".")}`;
                  return (
                    <div
                      key={node.id}
                      className="text-xs font-mono bg-green-900/30 border border-green-800/50 rounded px-2 py-1 text-green-300"
                    >
                      {i + 1}. {label}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        {/* Right panel — Tree/Log */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Tabs */}
          {result && (
            <div className="flex-shrink-0 border-b border-slate-800 flex">
              <button
                onClick={() => setActiveTab("tree")}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "tree"
                    ? "border-blue-500 text-blue-400"
                    : "border-transparent text-slate-400 hover:text-slate-300"
                }`}
              >
                Pohon DOM
              </button>
              <button
                onClick={() => setActiveTab("log")}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "log"
                    ? "border-blue-500 text-blue-400"
                    : "border-transparent text-slate-400 hover:text-slate-300"
                }`}
              >
                Traversal Log
              </button>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {!result && !isLoading && (
              <div className="flex flex-col items-center justify-center h-full text-center gap-4">
                <div className="text-6xl">🌳</div>
                <div>
                  <p className="text-slate-400 text-sm">
                    Masukkan URL atau HTML dan pilih CSS selector
                  </p>
                  <p className="text-slate-600 text-xs mt-1">
                    untuk memulai penelusuran pohon DOM
                  </p>
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex flex-col items-center justify-center h-full gap-3">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-slate-400 text-sm">Memproses DOM tree...</p>
              </div>
            )}

            {result && !isLoading && activeTab === "tree" && (
              <DOMTreeViz
                tree={result.domTree}
                maxDepth={result.maxDepth}
                nodeStates={traversal.nodeStates}
              />
            )}

            {result && !isLoading && activeTab === "log" && (
              <div className="h-full p-4">
                <TraversalLog
                  steps={result.traversalLog}
                  currentStep={traversal.currentStep}
                  result={result}
                  selector={searchMeta.selector}
                  algorithm={searchMeta.algorithm}
                />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
