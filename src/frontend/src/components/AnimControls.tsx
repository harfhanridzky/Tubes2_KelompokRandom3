"use client";

import type { UseTraversalReturn } from "@/hooks/useTraversal";

interface AnimControlsProps {
  traversal: UseTraversalReturn;
}

export default function AnimControls({ traversal }: AnimControlsProps) {
  const {
    currentStep,
    totalSteps,
    isPlaying,
    speed,
    play,
    pause,
    stepForward,
    stepBack,
    reset,
    jumpTo,
    setSpeed,
  } = traversal;

  const progress = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;
  const displayStep = currentStep + 1;

  const speedOptions = [
    { label: "0.5×", ms: 600 },
    { label: "1×", ms: 300 },
    { label: "2×", ms: 150 },
    { label: "5×", ms: 60 },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>Langkah {displayStep} dari {totalSteps}</span>
          <span>{progress.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        {/* Clickable scrubber */}
        <input
          type="range"
          min={-1}
          max={totalSteps - 1}
          value={currentStep}
          onChange={(e) => jumpTo(parseInt(e.target.value))}
          className="w-full mt-1 accent-blue-500"
        />
      </div>

      {/* Control buttons */}
      <div className="flex gap-2 justify-center">
        <button
          onClick={reset}
          title="Reset"
          className="p-2 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm transition-colors"
        >
          ⏮
        </button>
        <button
          onClick={stepBack}
          disabled={currentStep <= -1}
          title="Langkah mundur"
          className="p-2 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-slate-300 text-sm transition-colors"
        >
          ◀
        </button>
        <button
          onClick={isPlaying ? pause : play}
          title={isPlaying ? "Jeda" : "Putar"}
          className={`px-4 py-2 rounded font-semibold text-sm transition-colors ${
            isPlaying
              ? "bg-yellow-600 hover:bg-yellow-500 text-white"
              : "bg-blue-600 hover:bg-blue-500 text-white"
          }`}
        >
          {isPlaying ? "⏸ Jeda" : "▶ Putar"}
        </button>
        <button
          onClick={stepForward}
          disabled={currentStep >= totalSteps - 1}
          title="Langkah maju"
          className="p-2 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-slate-300 text-sm transition-colors"
        >
          ▶
        </button>
        <button
          onClick={() => jumpTo(totalSteps - 1)}
          title="Ke akhir"
          className="p-2 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm transition-colors"
        >
          ⏭
        </button>
      </div>

      {/* Speed control */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400 whitespace-nowrap">Kecepatan:</span>
        <div className="flex gap-1">
          {speedOptions.map((opt) => (
            <button
              key={opt.label}
              onClick={() => setSpeed(opt.ms)}
              className={`px-2 py-1 rounded text-xs transition-colors ${
                speed === opt.ms
                  ? "bg-blue-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
