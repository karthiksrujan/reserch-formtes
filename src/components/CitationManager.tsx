import React, { useState } from "react";
import { BookOpen, Search, Plus, Trash2, Copy, Check, Download, Sparkles, X, Code } from "lucide-react";
import { Citation, ResearchPaper } from "../types";

interface CitationManagerProps {
  isOpen: boolean;
  onClose: () => void;
  paper: ResearchPaper;
  setPaper: React.Dispatch<React.SetStateAction<ResearchPaper>>;
}

export const CitationManager: React.FC<CitationManagerProps> = ({
  isOpen,
  onClose,
  paper,
  setPaper,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [aiSearchInput, setAiSearchInput] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [manualBibtex, setManualBibtex] = useState("");
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredCitations = paper.citations.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.citeKey.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Gemini AI Citation Lookup
  const handleAiCitationLookup = async () => {
    if (!aiSearchInput.trim()) return;
    setLoadingAi(true);

    try {
      const res = await fetch("/api/ai/citation-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: aiSearchInput }),
      });
      const data = await res.json();

      if (data.citeKey && data.title) {
        const newCit: Citation = {
          id: `cit-${Date.now()}`,
          citeKey: data.citeKey,
          title: data.title,
          authors: data.authors || "Unknown Authors",
          journalOrBook: data.journalOrBook || "Academic Press",
          year: data.year || "2026",
          doi: data.doi,
          bibtex: data.bibtex || `@article{${data.citeKey}, title={${data.title}}, author={${data.authors}}, year={${data.year}}}`,
        };

        setPaper((prev) => ({
          ...prev,
          citations: [...prev.citations, newCit],
        }));
        setAiSearchInput("");
      } else {
        alert("Could not extract citation structure. Please try a different DOI or title.");
      }
    } catch (err: any) {
      console.error(err);
      alert("AI Citation lookup failed. Please check your network.");
    } finally {
      setLoadingAi(false);
    }
  };

  const handleManualAddBibtex = () => {
    if (!manualBibtex.trim()) return;

    const raw = manualBibtex.trim();
    const keyMatch = raw.match(/^[a-zA-Z]+\s*\{\s*([^,]+)/);
    const titleMatch = raw.match(/title\s*=\s*[\"{]([^\"}]+)[\"}]/i);
    const authorMatch = raw.match(/author\s*=\s*[\"{]([^\"}]+)[\"}]/i);

    const newCit: Citation = {
      id: `cit-${Date.now()}`,
      citeKey: keyMatch ? keyMatch[1].trim() : `cite_${Date.now()}`,
      title: titleMatch ? titleMatch[1] : "Manual Reference",
      authors: authorMatch ? authorMatch[1] : "Author Name",
      journalOrBook: "Manual Entry",
      year: "2026",
      bibtex: raw.startsWith("@") ? raw : `@article{cite_${Date.now()},\n  title={${raw}}\n}`,
    };

    setPaper((prev) => ({
      ...prev,
      citations: [...prev.citations, newCit],
    }));
    setManualBibtex("");
    setShowManualAdd(false);
  };

  const handleDeleteCitation = (id: string) => {
    setPaper((prev) => ({
      ...prev,
      citations: prev.citations.filter((c) => c.id !== id),
    }));
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(`\\cite{${key}}`);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handleExportBibFile = () => {
    const bibContent = paper.citations.map((c) => c.bibtex).join("\n\n");
    const blob = new Blob([bibContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "references.bib";
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                BibTeX Citation & DOI Manager
              </h2>
              <p className="text-xs text-stone-500">
                Manage references, lookup DOIs with Gemini AI, and export .bib files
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

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Smart Gemini AI Citation Search */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/40 dark:to-violet-950/40 border border-indigo-100 dark:border-indigo-900/40 space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                Smart DOI & Paper Search (Gemini AI)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={aiSearchInput}
                onChange={(e) => setAiSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAiCitationLookup()}
                placeholder="Enter DOI (e.g., 10.1109/TQE.2026.3389102) or paper title..."
                className="flex-1 text-xs p-2.5 rounded-xl bg-white dark:bg-stone-800 border border-indigo-200 dark:border-indigo-800 text-stone-900 dark:text-stone-100 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={handleAiCitationLookup}
                disabled={loadingAi}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shrink-0 transition-colors"
              >
                {loadingAi ? "Searching..." : "Lookup & Format"}
              </button>
            </div>
          </div>

          {/* Search Filter & Add/Export Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter citations by key, title, author..."
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowManualAdd(!showManualAdd)}
                className="px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Manual BibTeX
              </button>

              <button
                onClick={handleExportBibFile}
                className="px-3 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 text-white dark:text-stone-900 text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Export references.bib
              </button>
            </div>
          </div>

          {/* Manual Add Box */}
          {showManualAdd && (
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-2">
              <label className="text-xs font-bold text-stone-800 dark:text-stone-200 block">
                Paste Raw BibTeX Entry
              </label>
              <textarea
                value={manualBibtex}
                onChange={(e) => setManualBibtex(e.target.value)}
                rows={4}
                className="w-full font-mono text-xs p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                placeholder={`@article{smith2026,\n  author={Smith, John},\n  title={Quantum AI Frameworks},\n  journal={IEEE Trans},\n  year={2026}\n}`}
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowManualAdd(false)}
                  className="px-3 py-1.5 rounded-lg text-stone-500 text-xs hover:bg-stone-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleManualAddBibtex}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                >
                  Save Citation
                </button>
              </div>
            </div>
          )}

          {/* Citations List */}
          <div className="space-y-3">
            {filteredCitations.map((cit) => (
              <div
                key={cit.id}
                className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800 space-y-2 hover:border-indigo-300 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-md">
                        {cit.citeKey}
                      </span>
                      {cit.doi && (
                        <span className="text-[10px] text-stone-400 font-mono">
                          DOI: {cit.doi}
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                      {cit.title}
                    </h4>
                    <p className="text-xs text-stone-600 dark:text-stone-400">
                      {cit.authors} • <em>{cit.journalOrBook}</em> ({cit.year})
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopyKey(cit.citeKey)}
                      className="p-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 flex items-center gap-1"
                      title="Copy LaTeX inline citation command"
                    >
                      {copiedKey === cit.citeKey ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> \cite
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleDeleteCitation(cit.id)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-500 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors"
                      title="Delete reference"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Raw BibTeX preview toggle */}
                <details className="text-[11px] font-mono text-stone-500">
                  <summary className="cursor-pointer hover:text-indigo-600 font-sans">
                    View BibTeX snippet
                  </summary>
                  <pre className="mt-1.5 p-2.5 rounded-xl bg-stone-900 text-indigo-300 text-[11px] overflow-x-auto">
                    {cit.bibtex}
                  </pre>
                </details>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
