import React, { useState, useEffect } from "react";
import { Search, Sparkles, BookOpen, Download, ShieldCheck, FileText, Moon, Maximize2, X } from "lucide-react";
import { FormatTemplate, ResearchPaper } from "../types";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  paper: ResearchPaper;
  setPaper: React.Dispatch<React.SetStateAction<ResearchPaper>>;
  setActiveTab: (tab: "editor" | "preview" | "collaboration") => void;
  onOpenModal: (modal: any) => void;
  toggleDarkMode: () => void;
  toggleFocusMode: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  paper,
  setPaper,
  setActiveTab,
  onOpenModal,
  toggleDarkMode,
  toggleFocusMode,
}) => {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        isOpen ? onClose() : null;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    {
      id: "ai-writer",
      title: "Open Gemini AI Co-Writer",
      icon: Sparkles,
      category: "AI Tools",
      run: () => {
        onOpenModal("coWriter");
        onClose();
      },
    },
    {
      id: "plagiarism",
      title: "Run Plagiarism & Originality Audit",
      icon: ShieldCheck,
      category: "Audit",
      run: () => {
        onOpenModal("plagiarism");
        onClose();
      },
    },
    {
      id: "citations",
      title: "Open BibTeX Citation Manager",
      icon: BookOpen,
      category: "Citations",
      run: () => {
        onOpenModal("citations");
        onClose();
      },
    },
    {
      id: "export-tex",
      title: "Export Paper to LaTeX (.tex) / PDF",
      icon: Download,
      category: "Export",
      run: () => {
        onOpenModal("export");
        onClose();
      },
    },
    {
      id: "switch-ieee",
      title: "Switch Template to IEEE 2-Column",
      icon: FileText,
      category: "Formatting",
      run: () => {
        setPaper((prev) => ({ ...prev, metadata: { ...prev.metadata, template: "IEEE" } }));
        onClose();
      },
    },
    {
      id: "switch-apa",
      title: "Switch Template to APA 7th Edition",
      icon: FileText,
      category: "Formatting",
      run: () => {
        setPaper((prev) => ({ ...prev, metadata: { ...prev.metadata, template: "APA" } }));
        onClose();
      },
    },
    {
      id: "view-preview",
      title: "Switch to Formatted Paper Layout View",
      icon: BookOpen,
      category: "View",
      run: () => {
        setActiveTab("preview");
        onClose();
      },
    },
    {
      id: "toggle-dark",
      title: "Toggle Dark Mode",
      icon: Moon,
      category: "Preferences",
      run: () => {
        toggleDarkMode();
        onClose();
      },
    },
    {
      id: "toggle-focus",
      title: "Toggle Distraction-Free Focus Mode",
      icon: Maximize2,
      category: "Preferences",
      run: () => {
        toggleFocusMode();
        onClose();
      },
    },
  ];

  const filtered = actions.filter((a) =>
    a.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-xl w-full p-4 shadow-2xl space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            placeholder="Type a command or search section (e.g. 'export', 'IEEE', 'citations')..."
            className="w-full text-xs pl-10 pr-4 py-3 rounded-2xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
          />
        </div>

        <div className="space-y-1 max-h-64 overflow-y-auto">
          {filtered.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={action.run}
                className="w-full p-3 rounded-2xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 flex items-center justify-between text-xs text-stone-800 dark:text-stone-200 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="font-semibold">{action.title}</span>
                </div>
                <span className="text-[10px] font-mono text-stone-400">{action.category}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
