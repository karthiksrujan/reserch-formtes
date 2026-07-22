import React, { useState } from "react";
import { ShieldCheck, AlertTriangle, CheckCircle2, Sparkles, X, ArrowRight, RefreshCw } from "lucide-react";
import { PlagiarismResult, ResearchPaper } from "../types";

interface PlagiarismCheckerProps {
  isOpen: boolean;
  onClose: () => void;
  paper: ResearchPaper;
  initialText?: string;
}

export const PlagiarismChecker: React.FC<PlagiarismCheckerProps> = ({
  isOpen,
  onClose,
  paper,
  initialText = "",
}) => {
  const [scanText, setScanText] = useState(
    initialText || paper.sections.map((s) => s.content).join("\n\n")
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlagiarismResult | null>(null);

  if (!isOpen) return null;

  const handleRunScan = async () => {
    if (!scanText.trim()) return;
    setLoading(true);

    try {
      const res = await fetch("/api/ai/plagiarism-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: scanText }),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      alert("Plagiarism scan failed. Please check backend environment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Built-in Plagiarism & Originality Checker
              </h2>
              <p className="text-xs text-stone-500">
                Scans paper sections using Gemini AI for un-cited claims and structural uniqueness
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Input Text Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-800 dark:text-stone-200">
                Text to Scan for Originality
              </label>
              <button
                onClick={() => setScanText(paper.sections.map((s) => s.content).join("\n\n"))}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Load Entire Paper
              </button>
            </div>
            <textarea
              value={scanText}
              onChange={(e) => setScanText(e.target.value)}
              rows={5}
              className="w-full text-xs p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
              placeholder="Paste research text here..."
            />
            <button
              onClick={handleRunScan}
              disabled={loading || !scanText.trim()}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Analyzing Text against Academic Repositories...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Run Plagiarism & Citation Audit
                </>
              )}
            </button>
          </div>

          {/* Results Box */}
          {result && (
            <div className="space-y-4 animate-fade-in pt-2">
              {/* Score Gauge */}
              <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase font-bold text-stone-400 tracking-wider">
                    Originality Rating
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                      {result.originalityScore}%
                    </span>
                    <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
                      Original Text
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">{result.summary}</p>
                </div>

                <div className="px-4 py-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs space-y-1">
                  <p className="font-bold text-stone-900 dark:text-stone-100">
                    Structural Uniqueness:
                  </p>
                  <p className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    {result.structuralUniqueness || "High Academic Quality"}
                  </p>
                </div>
              </div>

              {/* Missing Citations Alert */}
              {result.missingCitations && result.missingCitations.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Claims Requiring Citations ({result.missingCitations.length})
                  </div>
                  <ul className="space-y-1 text-xs text-amber-900 dark:text-amber-200 list-disc list-inside">
                    {result.missingCitations.map((claim, idx) => (
                      <li key={idx}>{claim}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Potential Matches & Fixes */}
              {result.potentialMatches && result.potentialMatches.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
                    Rephrasing & Citation Recommendations
                  </h4>
                  {result.potentialMatches.map((match, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800 text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-stone-500">
                          Snippet Similarity: {match.similarity}%
                        </span>
                        <span className="text-[11px] font-semibold text-rose-500">
                          {match.reason}
                        </span>
                      </div>
                      <p className="text-stone-700 dark:text-stone-300 italic bg-white dark:bg-stone-900 p-2 rounded-lg border border-stone-200 dark:border-stone-800">
                        &ldquo;{match.snippet}&rdquo;
                      </p>
                      <div className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        <span>Suggested Fix: {match.suggestion}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
