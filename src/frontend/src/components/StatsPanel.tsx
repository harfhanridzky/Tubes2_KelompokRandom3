"use client";

interface StatsPanelProps {
  timeMs: number;
  visitedCount: number;
  resultCount: number;
  algorithm: string;
  selector: string;
  maxDepth: number;
}

export default function StatsPanel({
  timeMs,
  visitedCount,
  resultCount,
  algorithm,
  selector,
  maxDepth,
}: StatsPanelProps) {
  const stats = [
    { label: "Algoritma", value: algorithm, accent: "text-emerald-400" },
    { label: "CSS Selector", value: selector, accent: "text-blue-400", mono: true },
    { label: "Waktu Pencarian", value: `${timeMs} ms`, accent: "text-yellow-400" },
    { label: "Node Dikunjungi", value: visitedCount.toLocaleString(), accent: "text-purple-400" },
    { label: "Hasil Ditemukan", value: resultCount.toLocaleString(), accent: "text-green-400" },
    { label: "Kedalaman Maks", value: maxDepth.toString(), accent: "text-orange-400" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {stats.map(({ label, value, accent, mono }) => (
        <div
          key={label}
          className="bg-slate-800 border border-slate-700 rounded p-2.5 flex flex-col gap-0.5"
        >
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</span>
          <span className={`text-sm font-semibold ${accent} ${mono ? "font-mono" : ""} truncate`}>
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}
