import React, { useState } from "react";
import { Download, Copy, Check, Printer, FileCode, Eye, BookOpen } from "lucide-react";
import { ResearchPaper } from "../types";
import { ACADEMIC_TEMPLATES } from "../data/templates";

interface FormatPreviewProps {
  paper: ResearchPaper;
}

export const FormatPreview: React.FC<FormatPreviewProps> = ({ paper }) => {
  const [viewMode, setViewMode] = useState<"rendered" | "latex">("rendered");
  const [copiedLatex, setCopiedLatex] = useState(false);

  const templateConfig = ACADEMIC_TEMPLATES[paper.metadata.template] || ACADEMIC_TEMPLATES.IEEE;

  // Generate complete LaTeX source code
  const generateLatexCode = () => {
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

    const bibLatex = paper.citations.map((c) => c.bibtex).join("\n\n");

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

  const latexCode = generateLatexCode();

  const handleCopyLatex = () => {
    navigator.clipboard.writeText(latexCode);
    setCopiedLatex(true);
    setTimeout(() => setCopiedLatex(false), 2000);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121316] p-3 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Top Preview Controls Bar */}
        <div className="neu-flat rounded-2xl p-3 shadow-lg flex flex-wrap items-center justify-between gap-3 print:hidden border border-white/5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Format:
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-xl neu-inset text-[#D4AF37]">
              {templateConfig.name} ({templateConfig.columns}-Column)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center neu-inset rounded-xl p-1">
              <button
                onClick={() => setViewMode("rendered")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === "rendered"
                    ? "neu-gold text-[#121316] font-bold"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Rendered Paper
              </button>
              <button
                onClick={() => setViewMode("latex")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === "latex"
                    ? "neu-gold text-[#121316] font-bold"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                LaTeX Source
              </button>
            </div>

            {viewMode === "latex" ? (
              <button
                onClick={handleCopyLatex}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl neu-gold text-[#121316] text-xs font-bold shadow-sm transition-colors"
              >
                {copiedLatex ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#121316]" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy LaTeX
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handlePrintPDF}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl neu-button text-[#D4AF37] text-xs font-semibold shadow-sm transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save PDF
              </button>
            )}
          </div>
        </div>

        {/* Content View Area */}
        {viewMode === "latex" ? (
          <div className="bg-stone-900 text-emerald-400 rounded-2xl p-6 font-mono text-xs overflow-x-auto shadow-xl border border-stone-800 leading-relaxed max-h-[800px] overflow-y-auto">
            <pre>{latexCode}</pre>
          </div>
        ) : (
          /* Rendered Academic Sheet Paper Page */
          <div className="bg-white text-stone-900 shadow-2xl rounded-sm p-8 sm:p-14 border border-stone-300 dark:border-stone-800 transition-all font-serif">
            {/* Academic Paper Header */}
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-snug">
                {paper.metadata.title}
              </h1>

              {paper.metadata.subtitle && (
                <p className="text-sm italic text-stone-600">{paper.metadata.subtitle}</p>
              )}

              {/* Authors Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs border-t border-b border-stone-200 py-3 my-4">
                {paper.metadata.authors.map((author, i) => (
                  <div key={i} className="text-center">
                    <p className="font-bold text-stone-900">{author.name}</p>
                    <p className="text-[11px] text-stone-600">{author.affiliation}</p>
                    <p className="text-[10px] font-mono text-stone-500">{author.email}</p>
                    {author.memberStatus && (
                      <p className="text-[10px] text-indigo-700 italic font-sans">{author.memberStatus}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Abstract Box */}
              <div className="text-left text-xs bg-stone-50 p-4 rounded-lg border border-stone-200 space-y-2">
                <p className="font-sans font-bold uppercase tracking-wider text-[11px] text-stone-700">
                  Abstract—
                </p>
                <p className="italic text-stone-800 leading-relaxed text-justify">
                  {paper.metadata.abstract}
                </p>
                <p className="text-[11px] font-sans pt-1">
                  <strong className="font-bold text-stone-900">Index Terms—</strong>
                  {paper.metadata.keywords.join(", ")}
                </p>
              </div>
            </div>

            {/* Main Sections - Two Column for IEEE / ACM or Single Column */}
            <div
              className={
                templateConfig.columns === 2
                  ? "grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-stone-900 leading-relaxed text-justify"
                  : "max-w-3xl mx-auto space-y-6 text-xs text-stone-900 leading-relaxed text-justify"
              }
            >
              {paper.sections.map((sec, idx) => {
                const romanNumerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
                const prefix =
                  templateConfig.sectionPrefix === "roman"
                    ? `${romanNumerals[idx] || idx + 1}. `
                    : templateConfig.sectionPrefix === "arabic"
                    ? `${idx + 1}. `
                    : "";

                return (
                  <div key={sec.id} className="space-y-2">
                    <h2 className="font-sans font-bold text-sm uppercase text-stone-900 tracking-wide border-b border-stone-300 pb-1 mt-4">
                      {prefix}
                      {sec.title}
                    </h2>
                    <div className="whitespace-pre-line text-stone-800 leading-relaxed">
                      {sec.content}
                    </div>
                  </div>
                );
              })}

              {/* References Section */}
              <div className="col-span-full border-t border-stone-300 pt-6 mt-8 space-y-3">
                <h2 className="font-sans font-bold text-sm uppercase text-stone-900 tracking-wide text-center">
                  References
                </h2>
                <div className="space-y-2 text-[11px] font-serif text-stone-800">
                  {paper.citations.map((cit, idx) => (
                    <div key={cit.id} className="flex items-start gap-2">
                      <span className="font-bold font-mono text-stone-600">[{idx + 1}]</span>
                      <p>
                        {cit.authors}, &ldquo;{cit.title},&rdquo; <em>{cit.journalOrBook}</em>,{" "}
                        {cit.volumeIssue ? `${cit.volumeIssue}, ` : ""}
                        {cit.year}. {cit.doi ? `DOI: ${cit.doi}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
