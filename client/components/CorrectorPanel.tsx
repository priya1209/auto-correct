"use client";

import { useEffect, useMemo, useState } from "react";

import { fetchCorrection } from "@/lib/api";

const DEBOUNCE_MS = 300;

export function CorrectorPanel() {
  const [input, setInput] = useState("");
  const [corrected, setCorrected] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wordCount = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [input]);

  const charCount = input.length;

  const handleInputChange = (value: string) => {
    setInput(value);
    if (!value.trim()) {
      setCorrected("");
      setError(null);
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setInput("");
    setCorrected("");
    setError(null);
    setIsLoading(false);
  };

  const handleCopy = async () => {
    if (!corrected) return;
    await navigator.clipboard.writeText(corrected);
  };

  useEffect(() => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await fetchCorrection(
          { text: input },
          { signal: controller.signal }
        );
        setCorrected(result.corrected);
      } catch (err) {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        const message =
          err instanceof Error ? err.message : "Failed to process correction request.";
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [input]);

  return (
    <section className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-xl shadow-indigo-100/40 backdrop-blur-md sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">Editor</h2>
          <p className="text-sm text-slate-500">Live correction while you type</p>
        </div>

        <div className="flex items-center gap-2">
          {isLoading ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
              Correcting
            </span>
          ) : (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Ready
            </span>
          )}
          <button
            type="button"
            onClick={handleClear}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Clear
          </button>
        </div>
      </div>

      {error ? (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Your text</span>
            <span className="text-xs text-slate-400">
              {wordCount} words · {charCount} chars
            </span>
          </div>
          <textarea
            className="min-h-64 w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base leading-relaxed text-slate-900 shadow-inner outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            placeholder="Example: I has went to store yesterday and buyed many thing."
            value={input}
            onChange={(event) => handleInputChange(event.target.value)}
          />
        </label>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Corrected text</span>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!corrected}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Copy
            </button>
          </div>
          <div className="min-h-64 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-white px-4 py-3 text-base leading-relaxed text-slate-900">
            {corrected || (
              <span className="text-slate-400">
                Corrected output appears here after you pause typing.
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
