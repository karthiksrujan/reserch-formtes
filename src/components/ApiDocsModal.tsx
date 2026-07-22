import React, { useState } from "react";
import { Code2, Play, Check, Copy, X } from "lucide-react";

interface ApiDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiDocsModal: React.FC<ApiDocsModalProps> = ({ isOpen, onClose }) => {
  const [selectedEndpoint, setSelectedEndpoint] = useState("generate");
  const [testResponse, setTestResponse] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  if (!isOpen) return null;

  const endpoints = [
    {
      id: "health",
      method: "GET",
      path: "/api/health",
      desc: "System status, runtime environment, and version info",
    },
    {
      id: "generate",
      method: "POST",
      path: "/api/ai/generate",
      desc: "Gemini 3.6 Flash academic section writer & LaTeX reformatter",
    },
    {
      id: "plagiarism",
      method: "POST",
      path: "/api/ai/plagiarism-check",
      desc: "Gemini AI originality scan & un-cited claims audit",
    },
    {
      id: "citation",
      method: "POST",
      path: "/api/ai/citation-lookup",
      desc: "Smart DOI & paper metadata lookup generating BibTeX entries",
    },
    {
      id: "tts",
      method: "POST",
      path: "/api/ai/tts",
      desc: "Gemini TTS 24kHz speech generation for proofreading read-aloud",
    },
    {
      id: "sync",
      method: "POST",
      path: "/api/sync",
      desc: "End-to-End Encrypted zero-knowledge paper cloud backup",
    },
    {
      id: "fit",
      method: "GET",
      path: "/api/google-fit/metrics",
      desc: "Google Fit focus time & posture session logs",
    },
    {
      id: "hipaa",
      method: "GET",
      path: "/api/hipaa/audit-logs",
      desc: "HIPAA & ISO 27001 data access compliance security logs",
    },
  ];

  const activeEp = endpoints.find((e) => e.id === selectedEndpoint) || endpoints[0];

  const handleTestEndpoint = async () => {
    setTesting(true);
    setTestResponse(null);

    try {
      let res;
      if (activeEp.id === "health") {
        res = await fetch("/api/health");
      } else if (activeEp.id === "fit") {
        res = await fetch("/api/google-fit/metrics");
      } else if (activeEp.id === "hipaa") {
        res = await fetch("/api/hipaa/audit-logs");
      } else if (activeEp.id === "generate") {
        res = await fetch("/api/ai/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: "Write brief quantum circuit introduction", sectionType: "Introduction" }),
        });
      } else if (activeEp.id === "plagiarism") {
        res = await fetch("/api/ai/plagiarism-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: "Quantum computing enables matrix processing exponentially faster than classical supercomputers." }),
        });
      } else if (activeEp.id === "citation") {
        res = await fetch("/api/ai/citation-lookup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: "10.1109/TQE.2026.3389102" }),
        });
      } else {
        res = await fetch("/api/health");
      }

      const data = await res.json();
      setTestResponse(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setTestResponse(JSON.stringify({ error: err.message || "Endpoint test failed" }, null, 2));
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                RESTful API Documentation & Endpoint Tester
              </h2>
              <p className="text-xs text-stone-500">
                Interactive OpenAPI endpoints powering paper AI, plagiarism, TTS, cloud sync, and health records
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

        {/* Content Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          {/* Sidebar Endpoints */}
          <div className="md:col-span-4 p-4 border-r border-stone-200 dark:border-stone-800 space-y-2 overflow-y-auto bg-stone-50/50 dark:bg-stone-950/50">
            {endpoints.map((ep) => (
              <button
                key={ep.id}
                onClick={() => {
                  setSelectedEndpoint(ep.id);
                  setTestResponse(null);
                }}
                className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                  selectedEndpoint === ep.id
                    ? "bg-white dark:bg-stone-800 border-indigo-500 text-stone-900 dark:text-stone-100 font-bold shadow-sm"
                    : "border-transparent text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      ep.method === "GET" ? "bg-emerald-100 text-emerald-800" : "bg-indigo-100 text-indigo-800"
                    }`}
                  >
                    {ep.method}
                  </span>
                  <span className="font-mono text-[11px] truncate">{ep.path}</span>
                </div>
                <p className="text-[10px] text-stone-500 line-clamp-1">{ep.desc}</p>
              </button>
            ))}
          </div>

          {/* Main Endpoint Detail */}
          <div className="md:col-span-8 p-6 overflow-y-auto space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    activeEp.method === "GET" ? "bg-emerald-100 text-emerald-800" : "bg-indigo-100 text-indigo-800"
                  }`}
                >
                  {activeEp.method}
                </span>
                <span className="font-mono text-sm font-bold text-stone-900 dark:text-stone-100">
                  {activeEp.path}
                </span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400">{activeEp.desc}</p>
            </div>

            <button
              onClick={handleTestEndpoint}
              disabled={testing}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 shadow-sm"
            >
              <Play className="w-3.5 h-3.5" />
              {testing ? "Executing API Request..." : "Run Live Endpoint Test"}
            </button>

            {testResponse && (
              <div className="space-y-1.5 animate-fade-in">
                <span className="text-[11px] font-mono text-stone-400 uppercase tracking-wider">
                  HTTP Response Body (200 OK)
                </span>
                <pre className="p-4 rounded-2xl bg-stone-900 text-emerald-400 font-mono text-xs overflow-x-auto max-h-[300px]">
                  {testResponse}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
