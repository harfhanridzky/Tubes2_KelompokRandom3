"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { TraversalStep, NodeStateMap } from "@/types";

export interface UseTraversalReturn {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  nodeStates: NodeStateMap;
  play: () => void;
  pause: () => void;
  stepForward: () => void;
  stepBack: () => void;
  reset: () => void;
  jumpTo: (step: number) => void;
  setSpeed: (ms: number) => void;
}

/**
 * Hitung NodeStateMap dari langkah 0 sampai `upTo`
 * State priority: match > current > visited > enqueued > default
 */
function computeNodeStates(steps: TraversalStep[], upTo: number): NodeStateMap {
  const states: NodeStateMap = {};

  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const step = steps[i];
    const prev = states[step.nodeId];

    if (step.action === "match") {
      states[step.nodeId] = "matched";
    } else if (step.action === "visit") {
      // Hanya update jika sebelumnya bukan matched
      if (i === upTo && prev !== "matched") {
        states[step.nodeId] = "current";
      } else if (prev !== "matched") {
        states[step.nodeId] = "visited";
      }
    } else if (step.action === "enqueue") {
      if (prev !== "matched" && prev !== "visited" && prev !== "current") {
        states[step.nodeId] = "enqueued";
      }
    }
  }

  return states;
}

export function useTraversal(steps: TraversalStep[]): UseTraversalReturn {
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeedState] = useState(300); // ms per step
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSteps = steps.length;

  // Hitung nodeStates berdasarkan currentStep
  const nodeStates: NodeStateMap =
    currentStep < 0 ? {} : computeNodeStates(steps, currentStep);

  // Bersihkan interval saat unmount atau steps berubah
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Reset saat steps baru masuk
  useEffect(() => {
    setCurrentStep(-1);
    setIsPlaying(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [steps]);

  const stopInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const play = useCallback(() => {
    if (currentStep >= totalSteps - 1) {
      // Restart dari awal jika sudah selesai
      setCurrentStep(-1);
    }
    setIsPlaying(true);
    stopInterval();

    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        const next = prev + 1;
        if (next >= totalSteps) {
          setIsPlaying(false);
          stopInterval();
          return prev;
        }
        return next;
      });
    }, speed);
  }, [currentStep, totalSteps, speed, stopInterval]);

  const pause = useCallback(() => {
    setIsPlaying(false);
    stopInterval();
  }, [stopInterval]);

  const stepForward = useCallback(() => {
    pause();
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
  }, [pause, totalSteps]);

  const stepBack = useCallback(() => {
    pause();
    setCurrentStep((prev) => Math.max(prev - 1, -1));
  }, [pause]);

  const reset = useCallback(() => {
    pause();
    setCurrentStep(-1);
  }, [pause]);

  const jumpTo = useCallback(
    (step: number) => {
      pause();
      setCurrentStep(Math.max(-1, Math.min(step, totalSteps - 1)));
    },
    [pause, totalSteps]
  );

  const setSpeed = useCallback(
    (ms: number) => {
      setSpeedState(ms);
      if (isPlaying) {
        // Restart dengan speed baru
        stopInterval();
        intervalRef.current = setInterval(() => {
          setCurrentStep((prev) => {
            const next = prev + 1;
            if (next >= totalSteps) {
              setIsPlaying(false);
              stopInterval();
              return prev;
            }
            return next;
          });
        }, ms);
      }
    },
    [isPlaying, totalSteps, stopInterval]
  );

  return {
    currentStep,
    totalSteps,
    isPlaying,
    speed,
    nodeStates,
    play,
    pause,
    stepForward,
    stepBack,
    reset,
    jumpTo,
    setSpeed,
  };
}
