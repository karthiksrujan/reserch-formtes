import React from "react";
import { BarChart3, Clock, BookOpen, Award, CheckCircle, X } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { ResearchPaper } from "../types";

interface AnalyticsDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  paper: ResearchPaper;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  isOpen,
  onClose,
  paper,
}) => {
  if (!isOpen) return null;

  const totalWords = paper.sections.reduce((acc, s) => acc + s.wordCount, 0);
  const readingTimeMinutes = Math.ceil(totalWords / 200);
  const citationDensity = ((paper.citations.length / Math.max(totalWords, 1)) * 1000).toFixed(1);

  // Data for Recharts Section Breakdown
  const sectionData = paper.sections.map((sec, i) => ({
    name: sec.title.length > 15 ? `${sec.title.substring(0, 15)}...` : sec.title,
    words: sec.wordCount,
  }));

  const COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#3b82f6"];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Research Analytics & Metrics
              </h2>
              <p className="text-xs text-stone-500">
                Word counts, section balance, citation density, and academic readability scores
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

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <p className="text-[11px] font-bold uppercase text-stone-400 tracking-wider">
                Total Words
              </p>
              <p className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-1">
                {totalWords}
              </p>
              <p className="text-[10px] text-stone-500 mt-0.5">Across {paper.sections.length} sections</p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <p className="text-[11px] font-bold uppercase text-stone-400 tracking-wider">
                Est. Read Time
              </p>
              <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                ~{readingTimeMinutes} mins
              </p>
              <p className="text-[10px] text-stone-500 mt-0.5">200 wpm peer pace</p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <p className="text-[11px] font-bold uppercase text-stone-400 tracking-wider">
                Citation Density
              </p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {citationDensity}
              </p>
              <p className="text-[10px] text-stone-500 mt-0.5">Refs per 1k words</p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
              <p className="text-[11px] font-bold uppercase text-stone-400 tracking-wider">
                Readability
              </p>
              <p className="text-2xl font-extrabold text-amber-500 mt-1">
                Academic 16+
              </p>
              <p className="text-[10px] text-stone-500 mt-0.5">Postgraduate level</p>
            </div>
          </div>

          {/* Recharts Bar Chart */}
          <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
              Word Count Breakdown by Section
            </h3>

            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectionData}>
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
                  <YAxis stroke="#9ca3af" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1c1917",
                      borderColor: "#292524",
                      borderRadius: "0.75rem",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="words" radius={[8, 8, 0, 0]}>
                    {sectionData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
