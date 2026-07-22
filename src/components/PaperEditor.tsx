import React, { useState } from "react";
import {
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Sparkles,
  ShieldCheck,
  Volume2,
  BookOpen,
  FileCode,
  UploadCloud,
  Layers,
  FileText,
  UserPlus,
  X,
  Type,
  Bold,
  Italic,
  Code,
  List,
  Quote,
  Table as TableIcon,
  HelpCircle,
  Smartphone,
  Tag,
} from "lucide-react";
import { PaperSection, ResearchPaper, PaperAuthor, Citation } from "../types";

interface PaperEditorProps {
  paper: ResearchPaper;
  setPaper: React.Dispatch<React.SetStateAction<ResearchPaper>>;
  activeSectionId: string;
  setActiveSectionId: (id: string) => void;
  onOpenCoWriterForSection: (sectionId: string) => void;
  onCheckPlagiarismForSection: (content: string) => void;
  onPlayTTSForSection: (content: string) => void;
  onOpenCitationManager: () => void;
  realtime?: any;
}

export const PaperEditor: React.FC<PaperEditorProps> = ({
  paper,
  setPaper,
  activeSectionId,
  setActiveSectionId,
  onOpenCoWriterForSection,
  onCheckPlagiarismForSection,
  onPlayTTSForSection,
  onOpenCitationManager,
  realtime,
}) => {
  const [dragOver, setDragOver] = useState(false);
  const [showAuthorModal, setShowAuthorModal] = useState(false);
  const [newAuthor, setNewAuthor] = useState<PaperAuthor>({
    name: "",
    affiliation: "",
    email: "",
    memberStatus: "IEEE Member",
  });
  const [keywordInput, setKeywordInput] = useState("");
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [parsingStatus, setParsingStatus] = useState("");
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const activeSection = paper.sections.find((s) => s.id === activeSectionId) || paper.sections[0];

  // Comprehensive Paper File Parser (.pdf, .docx, .doc, .bib, .md, .txt, .tex)
  const processPaperContent = (rawText: string, fileName: string) => {
    // 1. Check if file is purely BibTeX
    if (fileName.toLowerCase().endsWith(".bib") || (rawText.includes("@article") || rawText.includes("@inproceedings") || rawText.includes("@book"))) {
      const entries = rawText.split("@").filter(Boolean);
      const newCitations: Citation[] = entries.map((raw, idx) => {
        const keyMatch = raw.match(/^[a-zA-Z]+\s*\{\s*([^,]+)/);
        const titleMatch = raw.match(/title\s*=\s*[\"{]([^\"}]+)[\"}]/i);
        const authorMatch = raw.match(/author\s*=\s*[\"{]([^\"}]+)[\"}]/i);
        const yearMatch = raw.match(/year\s*=\s*[\"{]?(\d{4})[\"}]?/i);

        const citeKey = keyMatch ? keyMatch[1].trim() : `imported_${Date.now()}_${idx}`;
        return {
          id: `cit-${Date.now()}-${idx}`,
          citeKey,
          title: titleMatch ? titleMatch[1] : "Imported Article",
          authors: authorMatch ? authorMatch[1] : "Unknown Author",
          journalOrBook: "Imported BibTeX",
          year: yearMatch ? yearMatch[1] : "2026",
          bibtex: `@${raw}`,
        };
      }).filter((c) => c.citeKey && c.citeKey.length > 1);

      if (newCitations.length > 0) {
        setPaper((prev) => ({
          ...prev,
          citations: [...prev.citations, ...newCitations],
        }));
        alert(`Successfully imported ${newCitations.length} BibTeX citations from ${fileName}!`);
        return;
      }
    }

    // 2. Full Research Paper parsing
    let extractedTitle = "";
    let extractedAbstract = "";
    let extractedKeywords: string[] = [];
    const extractedCitations: Citation[] = [];

    // Extract Title
    const titleMatch =
      rawText.match(/\\title\s*\{([^}]+)\}/i) ||
      rawText.match(/^#\s+(.+)$/m) ||
      rawText.match(/^Title:\s*(.+)$/im);
    if (titleMatch) {
      extractedTitle = titleMatch[1].trim();
    } else {
      const cleanName = fileName.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      extractedTitle = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
    }

    // Extract Abstract
    const abstractMatch =
      rawText.match(/\\begin\{abstract\}([\s\S]*?)\\end\{abstract\}/i) ||
      rawText.match(/(?:##?\s*Abstract|Abstract[:—\-\n])([\s\S]*?)(?=\n\n#|\n\n\\section|\n\n\d+\.|\n\n[I|V|X]+\.|\n\nKeywords:|$)/i);
    if (abstractMatch) {
      extractedAbstract = abstractMatch[1].trim().replace(/\s+/g, " ");
    }

    // Extract Keywords
    const keywordsMatch =
      rawText.match(/(?:Keywords|Index Terms|Key words)[:—\-\n]\s*(.+)$/im) ||
      rawText.match(/\\keywords\{([^}]+)\}/i);
    if (keywordsMatch) {
      extractedKeywords = keywordsMatch[1].split(/[,;]/).map((k) => k.trim()).filter(Boolean);
    }

    // Extract embedded BibTeX inside paper body if present
    const bibMatches = rawText.match(/@[a-zA-Z]+\s*\{[\s\S]*?\n\}/g);
    if (bibMatches) {
      bibMatches.forEach((rawBib, idx) => {
        const keyMatch = rawBib.match(/@[a-zA-Z]+\s*\{\s*([^,]+)/);
        const titleM = rawBib.match(/title\s*=\s*[\"{]([^\"}]+)[\"}]/i);
        const authorM = rawBib.match(/author\s*=\s*[\"{]([^\"}]+)[\"}]/i);
        const yearM = rawBib.match(/year\s*=\s*[\"{]?(\d{4})[\"}]?/i);
        if (keyMatch) {
          extractedCitations.push({
            id: `cit-paper-${Date.now()}-${idx}`,
            citeKey: keyMatch[1].trim(),
            title: titleM ? titleM[1] : "Extracted Reference",
            authors: authorM ? authorM[1] : "Unknown Author",
            journalOrBook: "Paper Reference",
            year: yearM ? yearM[1] : "2026",
            bibtex: rawBib,
          });
        }
      });
    }

    // Parse Sections:
    const sectionRegex = /(?:^|\n)(?:\\section\{([^}]+)\}|(?:\#\#?\s+(.+))|(?:([I|V|X]+\.\s+[A-Z\s]{3,}))|(?:\d+\.\s+([A-Z][a-zA-Z\s]{2,})))/g;

    const sections: PaperSection[] = [];
    const matches = Array.from(rawText.matchAll(sectionRegex));

    if (matches.length > 0) {
      for (let i = 0; i < matches.length; i++) {
        const currentMatch = matches[i];
        const rawTitle = (currentMatch[1] || currentMatch[2] || currentMatch[3] || currentMatch[4] || `Section ${i + 1}`).trim();
        const startIdx = (currentMatch.index || 0) + currentMatch[0].length;
        const endIdx = matches[i + 1] ? matches[i + 1].index : rawText.length;
        const content = rawText.substring(startIdx, endIdx).trim();

        if (/^abstract$/i.test(rawTitle)) {
          if (!extractedAbstract && content) {
            extractedAbstract = content;
          }
          continue;
        }

        sections.push({
          id: `sec-imported-${Date.now()}-${i}`,
          title: rawTitle,
          content: content || "Section content...",
          order: sections.length + 1,
          wordCount: content ? content.trim().split(/\s+/).filter(Boolean).length : 0,
        });
      }
    }

    // Fallback: If no section markers found, structure text logically into standard IEEE sections
    if (sections.length === 0) {
      const paragraphs = rawText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
      if (paragraphs.length >= 3) {
        const introContent = paragraphs.slice(0, Math.ceil(paragraphs.length / 3)).join("\n\n");
        const bodyContent = paragraphs.slice(Math.ceil(paragraphs.length / 3), Math.ceil((2 * paragraphs.length) / 3)).join("\n\n");
        const concContent = paragraphs.slice(Math.ceil((2 * paragraphs.length) / 3)).join("\n\n");

        sections.push(
          {
            id: `sec-1-${Date.now()}`,
            title: "I. INTRODUCTION",
            content: introContent,
            order: 1,
            wordCount: introContent.split(/\s+/).filter(Boolean).length,
          },
          {
            id: `sec-2-${Date.now()}`,
            title: "II. PROPOSED METHODOLOGY & SYSTEM ARCHITECTURE",
            content: bodyContent,
            order: 2,
            wordCount: bodyContent.split(/\s+/).filter(Boolean).length,
          },
          {
            id: `sec-3-${Date.now()}`,
            title: "III. EXPERIMENTAL RESULTS & CONCLUSION",
            content: concContent,
            order: 3,
            wordCount: concContent.split(/\s+/).filter(Boolean).length,
          }
        );
      } else {
        sections.push({
          id: `sec-1-${Date.now()}`,
          title: "I. INTRODUCTION & OVERVIEW",
          content: rawText.trim(),
          order: 1,
          wordCount: rawText.trim().split(/\s+/).filter(Boolean).length,
        });
      }
    }

    // Auto-populate paper state
    setPaper((prev) => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        title: extractedTitle || prev.metadata.title,
        abstract: extractedAbstract || prev.metadata.abstract,
        keywords: extractedKeywords.length > 0 ? extractedKeywords : prev.metadata.keywords,
      },
      sections: sections.length > 0 ? sections : prev.sections,
      citations: extractedCitations.length > 0 ? [...prev.citations, ...extractedCitations] : prev.citations,
    }));

    if (sections.length > 0) {
      setActiveSectionId(sections[0].id);
    }
  };

  const handleProcessFile = async (file: File) => {
    setIsParsingFile(true);
    setParsingStatus(`Reading ${file.name}...`);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string || "");
        reader.onerror = (e) => reject(e);
        reader.readAsDataURL(file);
      });

      let textContent = "";
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        try {
          textContent = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target?.result as string || "");
            reader.onerror = () => resolve("");
            reader.readAsText(file);
          });
        } catch (e) {
          textContent = "";
        }
      }

      setParsingStatus(`AI analyzing layout, abstract & IEEE sections in ${file.name}...`);

      const response = await fetch("/api/parse-paper-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data: dataUrl,
          textContent,
        }),
      });

      const data = await response.json();

      if (data?.success && data?.paperData) {
        const pd = data.paperData;

        const parsedSections: PaperSection[] = (pd.sections || []).map((sec: any, idx: number) => ({
          id: `sec-ai-${Date.now()}-${idx}`,
          title: sec.title || `Section ${idx + 1}`,
          content: sec.content || "",
          order: sec.order || idx + 1,
          wordCount: (sec.content || "").trim().split(/\s+/).filter(Boolean).length,
        }));

        const parsedCitations: Citation[] = (pd.citations || []).map((cit: any, idx: number) => ({
          id: `cit-ai-${Date.now()}-${idx}`,
          citeKey: cit.citeKey || `ref_${idx + 1}`,
          title: cit.title || "Reference",
          authors: cit.authors || "Authors",
          journalOrBook: cit.journalOrBook || "Journal",
          year: cit.year || "2026",
          bibtex: cit.bibtex || `@article{${cit.citeKey || 'ref'}, title={${cit.title || ''}}, year={2026}}`,
        }));

        setPaper((prev) => ({
          ...prev,
          metadata: {
            ...prev.metadata,
            title: pd.title || prev.metadata.title,
            abstract: pd.abstract || prev.metadata.abstract,
            keywords: (pd.keywords && pd.keywords.length > 0) ? pd.keywords : prev.metadata.keywords,
            authors: (pd.authors && pd.authors.length > 0) ? pd.authors : prev.metadata.authors,
          },
          sections: parsedSections.length > 0 ? parsedSections : prev.sections,
          citations: parsedCitations.length > 0 ? [...prev.citations, ...parsedCitations] : prev.citations,
        }));

        if (parsedSections.length > 0) {
          setActiveSectionId(parsedSections[0].id);
        }

        alert(`Successfully auto-formatted "${file.name}"!\n• Title: ${pd.title || file.name}\n• Sections: ${parsedSections.length}\n• Abstract: ${pd.abstract ? "Extracted" : "Preserved"}\n• Citations: ${parsedCitations.length}`);
      } else {
        // Fallback to client-side text parsing
        processPaperContent(textContent, file.name);
      }
    } catch (error) {
      console.error("File upload error:", error);
      // Fallback
      try {
        const text = await file.text();
        processPaperContent(text, file.name);
      } catch (err) {
        alert("Failed to parse file: " + file.name);
      }
    } finally {
      setIsParsingFile(false);
      setParsingStatus("");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) {
      const files = Array.from(e.dataTransfer.files) as File[];
      files.forEach((file: File) => handleProcessFile(file));
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files) as File[];
      files.forEach((file: File) => handleProcessFile(file));
    }
  };

  // Section operations
  const handleAddSection = () => {
    const newSec: PaperSection = {
      id: `sec-${Date.now()}`,
      title: "New Research Section",
      content: "Write or generate your research section text here...",
      order: paper.sections.length + 1,
      wordCount: 7,
    };
    setPaper((prev) => ({
      ...prev,
      sections: [...prev.sections, newSec],
    }));
    setActiveSectionId(newSec.id);
  };

  const handleUpdateSectionTitle = (id: string, title: string) => {
    setPaper((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, title } : s)),
    }));
    realtime?.sendEditSection(id, title, "title");
  };

  const handleUpdateSectionContent = (id: string, content: string, cursorOffset?: number) => {
    const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
    setPaper((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, content, wordCount } : s)),
    }));
    realtime?.sendEditSection(id, content, "content");
    if (cursorOffset !== undefined) {
      realtime?.sendCursorPosition(id, cursorOffset);
    }
  };

  const handleMoveSection = (index: number, direction: "up" | "down") => {
    if ((direction === "up" && index === 0) || (direction === "down" && index === paper.sections.length - 1)) {
      return;
    }
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    const updated = [...paper.sections];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;

    // re-index order
    const reordered = updated.map((s, idx) => ({ ...s, order: idx + 1 }));
    setPaper((prev) => ({ ...prev, sections: reordered }));
  };

  const handleDeleteSection = (id: string) => {
    if (paper.sections.length <= 1) {
      alert("A paper must have at least one section.");
      return;
    }
    const filtered = paper.sections.filter((s) => s.id !== id);
    setPaper((prev) => ({ ...prev, sections: filtered }));
    if (activeSectionId === id) {
      setActiveSectionId(filtered[0].id);
    }
  };

  // Formatting helpers
  const insertFormatting = (prefix: string, suffix: string = "") => {
    if (!activeSection) return;
    const textarea = document.getElementById("section-textarea") as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = textarea.value.substring(start, end) || "text";

    const replacement = `${prefix}${selected}${suffix}`;
    const newContent = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);

    handleUpdateSectionContent(activeSection.id, newContent);
  };

  const handleInsertCitationTag = (citeKey: string) => {
    insertFormatting(`\\cite{${citeKey}}`, "");
  };

  const handleAddAuthor = () => {
    if (!newAuthor.name.trim()) return;
    setPaper((prev) => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        authors: [...prev.metadata.authors, newAuthor],
      },
    }));
    setNewAuthor({ name: "", affiliation: "", email: "", memberStatus: "IEEE Member" });
    setShowAuthorModal(false);
  };

  const handleRemoveAuthor = (idx: number) => {
    setPaper((prev) => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        authors: prev.metadata.authors.filter((_, i) => i !== idx),
      },
    }));
  };

  const handleAddKeyword = () => {
    if (!keywordInput.trim()) return;
    setPaper((prev) => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        keywords: [...prev.metadata.keywords, keywordInput.trim()],
      },
    }));
    setKeywordInput("");
  };

  const handleRemoveKeyword = (kw: string) => {
    setPaper((prev) => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        keywords: prev.metadata.keywords.filter((k) => k !== kw),
      },
    }));
  };

  const totalWords = paper.sections.reduce((acc, s) => acc + s.wordCount, 0);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className="relative min-h-[calc(100vh-4rem)] bg-[#121316] text-[#e2e8f0] p-3 sm:p-6"
    >
      {/* Drag & Drop Overlay */}
      {dragOver && (
        <div className="absolute inset-0 z-50 bg-[#18191d]/95 backdrop-blur-md flex flex-col items-center justify-center text-[#D4AF37] border-2 border-dashed border-[#D4AF37] m-4 rounded-2xl animate-fade-in neu-gold-glow">
          <UploadCloud className="w-16 h-16 mb-4 animate-bounce text-[#D4AF37]" />
          <h2 className="text-2xl font-bold font-serif text-center px-4">Drop BibTeX (.bib) or Text File (.md/.txt)</h2>
          <p className="text-sm opacity-90 mt-2 text-stone-300 text-center px-4">Automatically parses citations and converts into paper sections</p>
        </div>
      )}

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Left Sidebar: Outline & Drag-Drop Files */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-5">
          {/* Paper Outline Card */}
          <div className="neu-flat rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#D4AF37]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-200">
                  Paper Outline
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[#D4AF37] neu-inset px-2 py-0.5 rounded-full font-bold">
                {totalWords} words
              </span>
            </div>

            <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
              {paper.sections.map((sec, idx) => {
                const isActive = sec.id === activeSectionId;
                const sectionCollaborators =
                  realtime?.participants.filter(
                    (p: any) => p.id !== realtime?.localUser?.id && p.activeSectionId === sec.id
                  ) || [];

                return (
                  <div
                    key={sec.id}
                    onClick={() => {
                      setActiveSectionId(sec.id);
                      realtime?.sendCursorPosition(sec.id, 0);
                    }}
                    className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                      isActive
                        ? "neu-button-pressed text-[#D4AF37] font-bold"
                        : "neu-button text-stone-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-mono opacity-60 w-5 text-stone-400">{idx + 1}.</span>
                      <span className="text-xs truncate max-w-[120px]">{sec.title}</span>

                      {/* Live Collaborators on this section */}
                      {sectionCollaborators.length > 0 && (
                        <div className="flex -space-x-1.5 shrink-0" title={`${sectionCollaborators.map((c: any) => c.name).join(", ")} editing this section`}>
                          {sectionCollaborators.map((c: any) => (
                            <img
                              key={c.id}
                              src={c.avatar}
                              alt={c.name}
                              className="w-4 h-4 rounded-full border border-[#121316] object-cover ring-1 ring-[#D4AF37]"
                              style={{ borderColor: c.color }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-stone-400 font-mono group-hover:hidden">
                        {sec.wordCount}w
                      </span>

                      {/* Controls on hover */}
                      <div className="hidden group-hover:flex items-center gap-0.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveSection(idx, "up");
                          }}
                          disabled={idx === 0}
                          className="p-1 hover:text-[#D4AF37] disabled:opacity-30"
                          title="Move up"
                        >
                          <MoveUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveSection(idx, "down");
                          }}
                          disabled={idx === paper.sections.length - 1}
                          className="p-1 hover:text-[#D4AF37] disabled:opacity-30"
                          title="Move down"
                        >
                          <MoveDown className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSection(sec.id);
                          }}
                          className="p-1 hover:text-rose-400 text-stone-400"
                          title="Delete section"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={handleAddSection}
              className="mt-3 w-full py-2 px-3 rounded-xl neu-button text-[#D4AF37] hover:text-[#D4AF37] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Section
            </button>
          </div>

          {/* Quick Drag & Drop Box */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="neu-inset rounded-2xl p-4 text-center border border-white/5 cursor-pointer hover:border-[#D4AF37]/40 transition-all group"
            title="Click or drop paper file to automatically parse and format"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInputChange}
              accept=".bib,.txt,.md,.tex,.pdf,.doc,.docx"
              multiple
              className="hidden"
            />
            <UploadCloud className="w-6 h-6 text-[#D4AF37] mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-stone-200">
              Upload or Drop Paper File
            </p>
            <p className="text-[11px] text-stone-400 mt-0.5">
              Click or drop <code className="text-[#D4AF37] font-mono">.bib</code>, <code className="text-[#D4AF37] font-mono">.md</code>, <code className="text-[#D4AF37] font-mono">.tex</code>, or <code className="text-[#D4AF37] font-mono">.txt</code> paper drafts
            </p>
          </div>

          {/* Quick Citation Reference List */}
          <div className="neu-flat rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-100 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#D4AF37]" />
                BibTeX Library ({paper.citations.length})
              </span>
              <button
                onClick={onOpenCitationManager}
                className="text-xs text-[#D4AF37] hover:underline font-semibold"
              >
                Manage
              </button>
            </div>
            <div className="space-y-1.5 max-h-[160px] overflow-y-auto">
              {paper.citations.slice(0, 5).map((cit) => (
                <div
                  key={cit.id}
                  onClick={() => handleInsertCitationTag(cit.citeKey)}
                  className="p-2 rounded-xl neu-button cursor-pointer flex items-center justify-between group transition-colors"
                  title="Click to insert citation tag in active section"
                >
                  <span className="text-xs font-mono text-stone-200 truncate max-w-[160px]">
                    \cite&#123;{cit.citeKey}&#125;
                  </span>
                  <span className="text-[10px] text-[#D4AF37] opacity-0 group-hover:opacity-100 font-bold">
                    + Insert
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle Main Column: Paper Header & Active Section Editor */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          {/* Metadata Card: Abstract & Authors */}
          <div className="neu-flat rounded-2xl p-5 shadow-lg space-y-4">
            {/* Title & Subtitle */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1 block">
                Research Paper Title
              </label>
              <input
                type="text"
                value={paper.metadata.title}
                onChange={(e) =>
                  setPaper((prev) => ({
                    ...prev,
                    metadata: { ...prev.metadata, title: e.target.value },
                  }))
                }
                className="w-full text-lg sm:text-xl font-bold text-stone-100 neu-inset rounded-xl px-3.5 py-2.5 focus:outline-none"
              />
            </div>

            {/* Authors Block */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Authors & Affiliations ({paper.metadata.authors.length})
                </label>
                <button
                  onClick={() => setShowAuthorModal(true)}
                  className="text-xs text-[#D4AF37] hover:underline font-semibold flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Add Author
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {paper.metadata.authors.map((author, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl neu-button relative group"
                  >
                    <button
                      onClick={() => handleRemoveAuthor(idx)}
                      className="absolute top-1.5 right-1.5 text-stone-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <p className="text-xs font-bold text-stone-100">{author.name}</p>
                    <p className="text-[11px] text-stone-400 truncate">{author.affiliation}</p>
                    {author.memberStatus && (
                      <p className="text-[10px] text-[#D4AF37] font-mono mt-0.5">
                        {author.memberStatus}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Abstract */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1 block">
                Abstract
              </label>
              <textarea
                value={paper.metadata.abstract}
                onChange={(e) =>
                  setPaper((prev) => ({
                    ...prev,
                    metadata: { ...prev.metadata, abstract: e.target.value },
                  }))
                }
                rows={3}
                className="w-full text-xs leading-relaxed text-stone-200 neu-inset rounded-xl p-3 focus:outline-none"
                placeholder="Write abstract here..."
              />
            </div>

            {/* Keywords */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5 block">
                Index Terms / Keywords
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {paper.metadata.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full neu-button text-[#D4AF37] font-medium"
                  >
                    <Tag className="w-3 h-3" />
                    {kw}
                    <button onClick={() => handleRemoveKeyword(kw)} className="hover:text-rose-500 ml-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddKeyword()}
                    placeholder="Add keyword..."
                    className="text-xs neu-inset text-stone-200 rounded-xl px-3 py-1.5 outline-none"
                  />
                  <button
                    onClick={handleAddKeyword}
                    className="text-xs neu-button text-stone-200 rounded-xl px-2.5 py-1.5 font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Active Section Writing Area */}
          {activeSection && (() => {
            const currentSectionCollaborators =
              realtime?.participants.filter(
                (p: any) => p.id !== realtime?.localUser?.id && p.activeSectionId === activeSection.id
              ) || [];

            return (
              <div className="neu-flat rounded-2xl shadow-lg overflow-hidden border border-white/5">
                {/* Section Header & Title input */}
                <div className="p-4 border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <span className="text-xs font-mono font-bold text-[#D4AF37] neu-inset px-2.5 py-1 rounded-xl">
                      SEC {activeSection.order}
                    </span>
                    <input
                      type="text"
                      value={activeSection.title}
                      onChange={(e) => handleUpdateSectionTitle(activeSection.id, e.target.value)}
                      className="text-base font-bold text-stone-100 bg-transparent border-b border-transparent hover:border-stone-600 focus:border-[#D4AF37] outline-none w-full"
                    />
                  </div>

                  {/* AI & Proofreader Tools */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => onOpenCoWriterForSection(activeSection.id)}
                      className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl neu-gold text-[#121316] shadow-sm transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Gemini AI Co-Writer
                    </button>

                    <button
                      onClick={() => onCheckPlagiarismForSection(activeSection.content)}
                      className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl neu-button text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Plagiarism Check
                    </button>

                    <button
                      onClick={() => onPlayTTSForSection(activeSection.content)}
                      className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl neu-button text-amber-400 hover:text-amber-300 transition-colors"
                      title="Listen to Section using Gemini TTS"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                      Read Aloud
                    </button>
                  </div>
                </div>

                {/* Live Realtime Co-Author Presence Banner */}
                {currentSectionCollaborators.length > 0 && (
                  <div className="mx-4 mt-3 p-2.5 rounded-xl bg-[#141414] border border-[#D4AF37]/40 flex flex-wrap items-center justify-between gap-2 text-xs animate-fade-in shadow-inner">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {currentSectionCollaborators.map((p: any) => (
                          <img
                            key={p.id}
                            src={p.avatar}
                            alt={p.name}
                            className="w-6 h-6 rounded-full border-2 border-[#0A0A0A] object-cover"
                            style={{ borderColor: p.color }}
                          />
                        ))}
                      </div>
                      <span className="text-[#D4AF37] font-semibold">
                        {currentSectionCollaborators.map((p: any) => p.name).join(", ")}{" "}
                        {currentSectionCollaborators.length === 1 ? "is" : "are"} co-editing this section live
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-stone-300 bg-[#0A0A0A] px-2.5 py-1 rounded-lg border border-white/10">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      WebSocket Cursor Sync Active
                    </div>
                  </div>
                )}

                {/* Formatting Toolbar */}
                <div className="px-4 py-2 border-b border-white/5 flex items-center gap-1.5 overflow-x-auto text-stone-300">
                  <button
                    onClick={() => insertFormatting("**", "**")}
                    className="p-1.5 rounded-lg neu-button text-xs font-bold"
                    title="Bold (**text**)"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => insertFormatting("*", "*")}
                    className="p-1.5 rounded-lg neu-button text-xs italic"
                    title="Italic (*text*)"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => insertFormatting("### ")}
                    className="p-1.5 rounded-lg neu-button text-xs font-mono"
                    title="Subsection Header"
                  >
                    <Type className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => insertFormatting("$", "$")}
                    className="p-1.5 rounded-lg neu-button text-xs font-mono text-[#D4AF37] font-bold"
                    title="Inline LaTeX Math ($E=mc^2$)"
                  >
                    $x^2$
                  </button>
                  <button
                    onClick={() => insertFormatting("\n$$\n", "\n$$\n")}
                    className="p-1.5 rounded-lg neu-button text-xs font-mono text-[#D4AF37] font-bold"
                    title="Block LaTeX Math ($$...$$)"
                  >
                    $$\Sigma$$
                  </button>
                  <button
                    onClick={() => insertFormatting("\n| Header 1 | Header 2 |\n| :--- | :--- |\n| Value 1 | Value 2 |\n")}
                    className="p-1.5 rounded-lg neu-button text-xs"
                    title="Insert LaTeX/Markdown Table"
                  >
                    <TableIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => insertFormatting("> ")}
                    className="p-1.5 rounded-lg neu-button text-xs"
                    title="Blockquote"
                  >
                    <Quote className="w-3.5 h-3.5" />
                  </button>
                  <div className="h-4 w-px bg-white/10 mx-1" />
                  <span className="text-[11px] text-stone-400 font-mono ml-auto">
                    {activeSection.wordCount} words
                  </span>
                </div>

                {/* Textarea + Live Cursor Indicators */}
                <div className="p-4 relative">
                  {/* Co-Author Live Cursor Floating Badges */}
                  {currentSectionCollaborators.map((c: any) => (
                    <div
                      key={c.id}
                      className="mb-2 p-2 rounded-xl neu-button border flex items-center gap-2 text-xs animate-pulse"
                      style={{ borderColor: c.color }}
                    >
                      <img src={c.avatar} alt={c.name} className="w-4 h-4 rounded-full" />
                      <span className="font-bold text-white text-[11px]">{c.name}</span>
                      <span className="font-mono text-[10px] text-stone-400 neu-inset px-2 py-0.5 rounded-lg">
                        Caret @ Char {c.cursorOffset || 0}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono">Editing live...</span>
                    </div>
                  ))}

                  <textarea
                    id="section-textarea"
                    value={activeSection.content}
                    onChange={(e) =>
                      handleUpdateSectionContent(activeSection.id, e.target.value, e.target.selectionStart)
                    }
                    onKeyUp={(e: any) =>
                      realtime?.sendCursorPosition(activeSection.id, e.target.selectionStart)
                    }
                    onClick={(e: any) =>
                      realtime?.sendCursorPosition(activeSection.id, e.target.selectionStart)
                    }
                    onSelect={(e: any) =>
                      realtime?.sendCursorPosition(activeSection.id, e.target.selectionStart)
                    }
                    rows={16}
                    className="w-full font-mono text-xs sm:text-sm leading-relaxed text-stone-100 neu-inset rounded-xl p-3 sm:p-4 outline-none resize-y"
                    placeholder="Write research section content with LaTeX ($...$) and IEEE citations (\\cite{citeKey})..."
                  />
                </div>
              </div>
            );
          })()}

          {/* Gesture & Navigation Tips Bar */}
          <div className="p-3.5 neu-flat rounded-2xl flex items-center justify-between text-xs text-stone-300 shadow-lg border border-white/5">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>
                <strong>Custom Shortcut Gestures:</strong> Press <code className="neu-inset px-2 py-0.5 rounded-lg text-[#D4AF37] font-mono">Cmd/Ctrl + K</code> for Command Palette, or <code className="neu-inset px-2 py-0.5 rounded-lg text-[#D4AF37] font-mono">Ctrl + Shift + F</code> for Focus Mode.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* File Upload Parsing Overlay */}
      {isParsingFile && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="p-6 rounded-3xl neu-convex max-w-sm w-full border border-[#D4AF37]/30 flex flex-col items-center space-y-4 shadow-2xl">
            <Sparkles className="w-10 h-10 text-[#D4AF37] animate-spin" />
            <div>
              <h3 className="text-base font-bold text-stone-100 font-serif mb-1">
                AI Auto-Formatting Research Paper
              </h3>
              <p className="text-xs text-stone-300 font-mono">
                {parsingStatus || "Extracting sections, layout & citations..."}
              </p>
            </div>
            <div className="w-full bg-stone-800 h-1.5 rounded-full overflow-hidden neu-inset">
              <div className="bg-[#D4AF37] h-full animate-pulse w-3/4 rounded-full" />
            </div>
          </div>
        </div>
      )}

      {/* Add Author Modal */}
      {showAuthorModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="neu-convex rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-white/10">
            <h3 className="text-base font-bold text-stone-100 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#D4AF37]" />
              Add Paper Co-Author
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1 text-stone-300">Author Name *</label>
                <input
                  type="text"
                  value={newAuthor.name}
                  onChange={(e) => setNewAuthor({ ...newAuthor, name: e.target.value })}
                  placeholder="e.g. Dr. Jane Smith"
                  className="w-full p-2.5 rounded-xl neu-inset text-stone-100 outline-none"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1 text-stone-300">Institution / Affiliation</label>
                <input
                  type="text"
                  value={newAuthor.affiliation}
                  onChange={(e) => setNewAuthor({ ...newAuthor, affiliation: e.target.value })}
                  placeholder="e.g. MIT Quantum Lab"
                  className="w-full p-2.5 rounded-xl neu-inset text-stone-100 outline-none"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1 text-stone-300">Email Address</label>
                <input
                  type="email"
                  value={newAuthor.email}
                  onChange={(e) => setNewAuthor({ ...newAuthor, email: e.target.value })}
                  placeholder="jsmith@mit.edu"
                  className="w-full p-2.5 rounded-xl neu-inset text-stone-100 outline-none"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1 text-stone-300">Member Status / Designation</label>
                <input
                  type="text"
                  value={newAuthor.memberStatus}
                  onChange={(e) => setNewAuthor({ ...newAuthor, memberStatus: e.target.value })}
                  placeholder="e.g. Senior Member, IEEE"
                  className="w-full p-2.5 rounded-xl neu-inset text-stone-100 outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAuthorModal(false)}
                className="px-4 py-2 rounded-xl neu-button text-stone-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleAddAuthor}
                className="px-4 py-2 rounded-xl neu-gold text-[#121316] text-xs font-bold"
              >
                Add Author
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
