"use client";

import { useState } from "react";
import { scrapeUrl, traverseDOM } from "@/lib/api";
import type { TraverseResponse } from "@/types";

interface InputFormProps {
  onResult: (result: TraverseResponse, selector: string, algorithm: string) => void;
  isLoading: boolean;
  setIsLoading: (v: boolean) => void;
}

export default function InputForm({ onResult, isLoading, setIsLoading }: InputFormProps) {
  const [inputMode, setInputMode] = useState<"url" | "html">("url");
  const [urlValue, setUrlValue] = useState("");
  const [htmlValue, setHtmlValue] = useState("");
  const [algorithm, setAlgorithm] = useState<"BFS" | "DFS">("BFS");
  const [selector, setSelector] = useState("p");
  const [limitMode, setLimitMode] = useState<"all" | "top">("all");
  const [topN, setTopN] = useState(10);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      let html = "";

      if (inputMode === "url") {
        if (!urlValue.trim()) {
          setError("URL tidak boleh kosong.");
          return;
        }
        const scraped = await scrapeUrl(urlValue.trim());
        html = scraped.html;
      } else {
        if (!htmlValue.trim()) {
          setError("HTML tidak boleh kosong.");
          return;
        }
        html = htmlValue.trim();
      }

      if (!selector.trim()) {
        setError("CSS selector tidak boleh kosong.");
        return;
      }

      const limit: number | "all" = limitMode === "all" ? "all" : topN;
      const result = await traverseDOM({ html, algorithm, selector: selector.trim(), limit });
      onResult(result, selector.trim(), algorithm);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Input mode tabs */}
      <div className="flex rounded-lg overflow-hidden border border-slate-600">
        <button
          type="button"
          onClick={() => setInputMode("url")}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            inputMode === "url"
              ? "bg-blue-600 text-white"
              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
          }`}
        >
          URL Website
        </button>
        <button
          type="button"
          onClick={() => setInputMode("html")}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            inputMode === "html"
              ? "bg-blue-600 text-white"
              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
          }`}
        >
          HTML Langsung
        </button>
      </div>

      {/* URL / HTML Input */}
      {inputMode === "url" ? (
        <div>
          <label className="block text-sm text-slate-400 mb-1">URL Website</label>
          <input
            type="url"
            value={urlValue}
            onChange={(e) => setUrlValue(e.target.value)}
            placeholder="https://example.com"
            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">
            Catatan: Beberapa situs memblokir scraping atau memerlukan JavaScript.
          </p>
        </div>
      ) : (
        <div>
          <label className="block text-sm text-slate-400 mb-1">HTML</label>
          <textarea
            value={htmlValue}
            onChange={(e) => setHtmlValue(e.target.value)}
            rows={6}
            placeholder="<html><body><p class='text'>Hello</p></body></html>"
            className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono resize-y"
          />
        </div>
      )}

      {/* Algorithm */}
      <div>
        <label className="block text-sm text-slate-400 mb-1">Algoritma Traversal</label>
        <div className="flex gap-2">
          {(["BFS", "DFS"] as const).map((algo) => (
            <button
              key={algo}
              type="button"
              onClick={() => setAlgorithm(algo)}
              className={`flex-1 py-2 rounded text-sm font-medium transition-colors border ${
                algorithm === algo
                  ? "bg-emerald-600 border-emerald-500 text-white"
                  : "bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {algo}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {algorithm === "BFS"
            ? "BFS: Menelusuri level per level (queue)"
            : "DFS: Menelusuri kedalaman terlebih dahulu (stack)"}
        </p>
      </div>

      {/* CSS Selector */}
      <div>
        <label className="block text-sm text-slate-400 mb-1">CSS Selector</label>
        <input
          type="text"
          value={selector}
          onChange={(e) => setSelector(e.target.value)}
          placeholder="p, div.box, #header, div > p, ..."
          className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
        />
        <p className="text-xs text-slate-500 mt-1">
          Didukung: tag, .class, #id, *, combinator (&gt; &nbsp; + ~)
        </p>
      </div>

      {/* Jumlah hasil */}
      <div>
        <label className="block text-sm text-slate-400 mb-1">Jumlah Hasil</label>
        <div className="flex gap-3 items-center">
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="radio"
              checked={limitMode === "all"}
              onChange={() => setLimitMode("all")}
              className="accent-blue-500"
            />
            Semua
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="radio"
              checked={limitMode === "top"}
              onChange={() => setLimitMode("top")}
              className="accent-blue-500"
            />
            Top N
          </label>
          {limitMode === "top" && (
            <input
              type="number"
              min={1}
              max={1000}
              value={topN}
              onChange={(e) => setTopN(parseInt(e.target.value) || 1)}
              className="w-20 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-900/40 border border-red-700 rounded px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-2.5 rounded bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold transition-colors text-sm"
      >
        {isLoading ? "Memproses..." : "Mulai Pencarian"}
      </button>
    </form>
  );
}
