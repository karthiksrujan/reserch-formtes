import React, { useState } from "react";
import { Download, FileCode, Printer, Copy, Check, FileText, X } from "lucide-react";
import { ResearchPaper } from "../types";
import { ACADEMIC_TEMPLATES } from "../data/templates";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  paper: ResearchPaper;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, paper }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const templateConfig = ACADEMIC_TEMPLATES[paper.metadata.template] || ACADEMIC_TEMPLATES.IEEE;

  const generateLatexSource = () => {
    const preamble = templateConfig.latexPreamble;
    const authorsLatex = paper.metadata.authors
      .map(
        (a) =>
          `\\author{\\IEEEauthorblockN{${a.name}}\n\\IEEEauthorblockA{\\textit{${a.affiliation}} \\\\ ${a.email}}}`
      )
      .join("\n\\and\n");

    const sectionsLatex = paper.sections
      .map((s) => `\\section{${s.title}}\n${s.content}`)
      .join("\n\n");

    return `${preamble}

\\begin{document}

\\title{${paper.metadata.title}}

${authorsLatex}

\\maketitle

\\begin{abstract}
${paper.metadata.abstract}
\\end{abstract}

\\begin{IEEEkeywords}
${paper.metadata.keywords.join(", ")}
\\end{IEEEkeywords}

${sectionsLatex}

\\begin{thebibliography}{00}
${paper.citations
  .map(
    (c, idx) =>
      `\\bibitem{${c.citeKey}} ${c.authors}, "${c.title}," \\textit{${c.journalOrBook}}, ${c.year}.`
  )
  .join("\n")}
\\end{thebibliography}

\\end{document}`;
  };

  const handleDownloadTex = () => {
    const code = generateLatexSource();
    const blob = new Blob([code], { type: "text/x-tex;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${paper.metadata.title.toLowerCase().replace(/\s+/g, "_")}.tex`;
    a.click();
  };

  const handleDownloadBib = () => {
    const bibContent = paper.citations.map((c) => c.bibtex).join("\n\n");
    const blob = new Blob([bibContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "references.bib";
    a.click();
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-xl w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Export Research Paper
              </h2>
              <p className="text-xs text-stone-500">
                Download publication-ready LaTeX source (.tex), PDF print, or BibTeX references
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

        <div className="space-y-3">
          {/* Download LaTeX .tex */}
          <button
            onClick={handleDownloadTex}
            className="w-full p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between transition-all text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-600 text-white font-mono font-bold text-xs">
                .TEX
              </div>
              <div>
                <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  LaTeX Source Document (.tex)
                </p>
                <p className="text-[11px] text-stone-500">
                  Includes {paper.metadata.template} preamble, section formatting, and inline citations
                </p>
              </div>
            </div>
            <Download className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </button>

          {/* Export PDF Print */}
          <button
            onClick={handlePrintPDF}
            className="w-full p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 hover:bg-stone-100 border border-stone-200 dark:border-stone-700 flex items-center justify-between transition-all text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bold text-xs">
                PDF
              </div>
              <div>
                <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  Formatted Academic PDF Print
                </p>
                <p className="text-[11px] text-stone-500">
                  Rendered in {templateConfig.columns}-column {paper.metadata.template} layout
                </p>
              </div>
            </div>
            <Printer className="w-4 h-4 text-stone-700 dark:text-stone-300" />
          </button>

          {/* Export BibTeX .bib */}
          <button
            onClick={handleDownloadBib}
            className="w-full p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 hover:bg-stone-100 border border-stone-200 dark:border-stone-700 flex items-center justify-between transition-all text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500 text-white font-mono font-bold text-xs">
                .BIB
              </div>
              <div>
                <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  BibTeX Reference Library (.bib)
                </p>
                <p className="text-[11px] text-stone-500">
                  {paper.citations.length} references ready for Overleaf, TeXmaker, or Zotero
                </p>
              </div>
            </div>
            <Download className="w-4 h-4 text-amber-500" />
          </button>
        </div>
      </div>
    </div>
  );
};
