import React, { useState } from "react";
import {
  FileText,
  Sparkles,
  ShieldCheck,
  BookOpen,
  Users,
  BarChart3,
  Download,
  Moon,
  Sun,
  Maximize2,
  Minimize2,
  Lock,
  CloudCheck,
  CloudOff,
  Bell,
  Code2,
  Activity,
  Heart,
  CheckCircle2,
  ChevronDown,
  Radio,
  WifiOff,
  Copy,
  Check,
  UserPlus,
  X,
  Menu,
} from "lucide-react";
import { FormatTemplate, ResearchPaper } from "../types";
import { ACADEMIC_TEMPLATES } from "../data/templates";

interface NavbarProps {
  paper: ResearchPaper;
  setPaper: React.Dispatch<React.SetStateAction<ResearchPaper>>;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  focusMode: boolean;
  setFocusMode: (val: boolean) => void;
  isOnline: boolean;
  isSyncing: boolean;
  onManualSync: () => void;
  activeTab: "editor" | "preview" | "collaboration";
  setActiveTab: (tab: "editor" | "preview" | "collaboration") => void;
  realtime?: any;
  onOpenModal: (
    modal:
      | "coWriter"
      | "plagiarism"
      | "citations"
      | "analytics"
      | "reminders"
      | "apiDocs"
      | "compliance"
      | "googleFit"
      | "export"
  ) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  paper,
  setPaper,
  darkMode,
  setDarkMode,
  focusMode,
  setFocusMode,
  isOnline,
  isSyncing,
  onManualSync,
  activeTab,
  setActiveTab,
  realtime,
  onOpenModal,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(paper.metadata.title);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleTitleSubmit = () => {
    setEditingTitle(false);
    if (titleInput.trim()) {
      setPaper((prev) => ({
        ...prev,
        metadata: { ...prev.metadata, title: titleInput },
      }));
    }
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newTemplate = e.target.value as FormatTemplate;
    setPaper((prev) => ({
      ...prev,
      metadata: { ...prev.metadata, template: newTemplate },
    }));
  };

  const activeRemindersCount = paper.reminders.filter((r) => !r.completed).length;

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${realtime?.roomId || "logos-paper-1"}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const participants = realtime?.participants || [];
  const isWsConnected = realtime?.isConnected ?? false;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0A]/95 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Paper Title */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#141414] border border-[#D4AF37]/30 text-[#D4AF37] shrink-0 font-bold text-lg shadow-sm">
              <FileText className="w-4 h-4" />
            </div>

            <div className="min-w-0 flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-base tracking-wider text-white">LOGOS</span>
                <span className="font-serif italic text-base text-[#D4AF37]">Scholar</span>
                <span className="text-stone-600 hidden sm:inline">|</span>
                {editingTitle ? (
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    onBlur={handleTitleSubmit}
                    onKeyDown={(e) => e.key === "Enter" && handleTitleSubmit()}
                    autoFocus
                    className="text-xs font-medium text-stone-100 bg-[#141414] border border-[#D4AF37]/50 rounded px-2 py-0.5 outline-none"
                  />
                ) : (
                  <button
                    onClick={() => setEditingTitle(true)}
                    title="Click to rename paper"
                    className="text-xs font-medium text-stone-300 hover:text-[#D4AF37] truncate text-left transition-colors max-w-[200px] sm:max-w-[300px]"
                  >
                    {paper.metadata.title}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] text-stone-400">
                <span className="font-mono text-[10px] bg-[#141414] border border-white/10 px-1.5 py-0.5 rounded text-[#D4AF37] uppercase tracking-wider">
                  {paper.metadata.template}
                </span>
                <span>•</span>
                <button
                  onClick={onManualSync}
                  className="flex items-center gap-1 hover:text-stone-200 transition-colors"
                >
                  {isSyncing ? (
                    <span className="flex items-center gap-1 text-amber-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                      Syncing...
                    </span>
                  ) : isOnline ? (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <CloudCheck className="w-3 h-3" />
                      Synced
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-400">
                      <CloudOff className="w-3 h-3" />
                      Offline
                    </span>
                  )}
                </button>
                {paper.metadata.isEncrypted && (
                  <span className="flex items-center gap-0.5 text-[#D4AF37] text-[10px]" title="End-to-End Encrypted">
                    <Lock className="w-3 h-3" />
                    AES-256
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Center Tabs: Editor / IEEE Preview / Collaboration */}
          <div className="hidden md:flex items-center p-1 bg-[#141414] rounded-lg border border-white/10">
            <button
              onClick={() => setActiveTab("editor")}
              className={`px-3 py-1 text-xs font-medium rounded transition-all ${
                activeTab === "editor"
                  ? "bg-[#222222] text-[#D4AF37] border border-[#D4AF37]/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              Document Editor
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`px-3 py-1 text-xs font-medium rounded transition-all flex items-center gap-1.5 ${
                activeTab === "preview"
                  ? "bg-[#222222] text-[#D4AF37] border border-[#D4AF37]/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Formatted Layout
            </button>
            <button
              onClick={() => setActiveTab("collaboration")}
              className={`px-3 py-1 text-xs font-medium rounded transition-all flex items-center gap-1.5 ${
                activeTab === "collaboration"
                  ? "bg-[#222222] text-[#D4AF37] border border-[#D4AF37]/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Co-Authors & Diffs
            </button>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Realtime Live Presence Avatar Stack Button */}
            <button
              onClick={() => setShowRoomModal(true)}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg neu-button text-stone-200 transition-all shadow-sm group shrink-0"
              title="Real-time WebSocket Collaboration Room"
            >
              <div className="flex -space-x-1.5 overflow-hidden">
                {participants.slice(0, 2).map((p: any) => (
                  <img
                    key={p.id}
                    src={p.avatar}
                    alt={p.name}
                    className="inline-block h-5 w-5 rounded-full ring-2 ring-[#121316] object-cover"
                    style={{ borderColor: p.color }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1 text-[11px] font-medium">
                {isWsConnected ? (
                  <span className="flex items-center gap-1 text-emerald-400 font-mono">
                    <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                    <span className="hidden xs:inline">{participants.length} Live</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-amber-400 font-mono">
                    <WifiOff className="w-3 h-3" />
                  </span>
                )}
              </div>
            </button>

            {/* AI Co-Writer Quick Button */}
            <button
              onClick={() => onOpenModal("coWriter")}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg neu-gold text-xs font-bold transition-all shrink-0"
              title="AI Co-Writer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">AI Co-Writer</span>
            </button>

            {/* Desktop-Only Action Icons */}
            <div className="hidden md:flex items-center gap-1.5">
              {/* Format Selector */}
              <div className="relative hidden lg:block">
                <select
                  value={paper.metadata.template}
                  onChange={handleTemplateChange}
                  className="appearance-none text-xs font-medium bg-[#131417] text-stone-200 border border-white/10 rounded-lg pl-2.5 pr-6 py-1.5 focus:outline-none focus:border-[#D4AF37] cursor-pointer neu-inset"
                >
                  {Object.values(ACADEMIC_TEMPLATES).map((tmpl) => (
                    <option key={tmpl.id} value={tmpl.id} className="bg-[#18191d] text-stone-200">
                      {tmpl.id} Template ({tmpl.columns} Col)
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Plagiarism Checker */}
              <button
                onClick={() => onOpenModal("plagiarism")}
                className="p-1.5 rounded-lg neu-button text-emerald-400 relative"
                title="Plagiarism Checker"
              >
                <ShieldCheck className="w-4 h-4" />
              </button>

              {/* Citation Manager */}
              <button
                onClick={() => onOpenModal("citations")}
                className="p-1.5 rounded-lg neu-button text-stone-300 relative"
                title="Citation Manager"
              >
                <BookOpen className="w-4 h-4" />
                {paper.citations.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D4AF37] text-[#0A0A0A] text-[10px] font-bold flex items-center justify-center">
                    {paper.citations.length}
                  </span>
                )}
              </button>

              {/* Analytics */}
              <button
                onClick={() => onOpenModal("analytics")}
                className="p-1.5 rounded-lg neu-button text-stone-300"
                title="Analytics"
              >
                <BarChart3 className="w-4 h-4" />
              </button>

              {/* Reminders */}
              <button
                onClick={() => onOpenModal("reminders")}
                className="p-1.5 rounded-lg neu-button text-stone-300 relative"
                title="Task Reminders"
              >
                <Bell className="w-4 h-4" />
                {activeRemindersCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-[#0A0A0A] text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {activeRemindersCount}
                  </span>
                )}
              </button>

              {/* Export */}
              <button
                onClick={() => onOpenModal("export")}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg neu-button text-stone-200 text-xs font-medium"
                title="Export"
              >
                <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Export</span>
              </button>

              {/* Extras */}
              <button
                onClick={() => onOpenModal("compliance")}
                className="p-1.5 rounded-lg neu-button text-sky-400"
                title="Compliance Logs"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenModal("googleFit")}
                className="p-1.5 rounded-lg neu-button text-rose-400"
                title="Google Fit"
              >
                <Heart className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenModal("apiDocs")}
                className="p-1.5 rounded-lg neu-button text-stone-400"
                title="API Docs"
              >
                <Code2 className="w-4 h-4" />
              </button>

              {/* Focus Mode */}
              <button
                onClick={() => setFocusMode(!focusMode)}
                className={`p-1.5 rounded-lg neu-button ${
                  focusMode ? "neu-button-pressed text-[#D4AF37]" : "text-stone-300"
                }`}
                title="Focus Mode"
              >
                {focusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              {/* Dark Mode */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-1.5 rounded-lg neu-button text-stone-300"
                title="Toggle Theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-[#D4AF37]" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg neu-button text-[#D4AF37] shrink-0"
              title="Open Tools Drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile View Switcher Tab Segment (3 Tabs) */}
      <div className="md:hidden flex items-center justify-between p-1.5 bg-[#141518] border-t border-white/10 px-2 shadow-inner">
        <button
          onClick={() => setActiveTab("editor")}
          className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg text-center transition-all ${
            activeTab === "editor"
              ? "neu-button-pressed text-[#D4AF37]"
              : "text-stone-400 hover:text-stone-200"
          }`}
        >
          📝 Editor
        </button>
        <button
          onClick={() => setActiveTab("preview")}
          className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg text-center transition-all ${
            activeTab === "preview"
              ? "neu-button-pressed text-[#D4AF37]"
              : "text-stone-400 hover:text-stone-200"
          }`}
        >
          📖 Formatted
        </button>
        <button
          onClick={() => setActiveTab("collaboration")}
          className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg text-center transition-all ${
            activeTab === "collaboration"
              ? "neu-button-pressed text-[#D4AF37]"
              : "text-stone-400 hover:text-stone-200"
          }`}
        >
          👥 Co-Authors
        </button>
      </div>

      {/* Mobile Neumorphic Slide-Down Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#18191d] border-b border-[#D4AF37]/30 p-4 space-y-4 text-stone-200 animate-fade-in shadow-2xl neu-convex">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
              Academic Tools & Features
            </span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-1 text-stone-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Format Template */}
          <div>
            <label className="text-[11px] font-semibold text-stone-400 block mb-1">
              Academic Template Format
            </label>
            <select
              value={paper.metadata.template}
              onChange={handleTemplateChange}
              className="w-full text-xs bg-[#131417] text-stone-200 border border-white/10 rounded-lg p-2.5 outline-none neu-inset"
            >
              {Object.values(ACADEMIC_TEMPLATES).map((tmpl) => (
                <option key={tmpl.id} value={tmpl.id} className="bg-[#18191d]">
                  {tmpl.id} Template ({tmpl.columns} Col)
                </option>
              ))}
            </select>
          </div>

          {/* Mobile Tools Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => { onOpenModal("coWriter"); setMobileMenuOpen(false); }}
              className="p-3 rounded-xl neu-button flex items-center gap-2 text-left text-[#D4AF37]"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-bold">AI Co-Writer</div>
                <div className="text-[10px] text-stone-400">Gemini Assistant</div>
              </div>
            </button>

            <button
              onClick={() => { onOpenModal("plagiarism"); setMobileMenuOpen(false); }}
              className="p-3 rounded-xl neu-button flex items-center gap-2 text-left text-emerald-400"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-bold">Plagiarism Audit</div>
                <div className="text-[10px] text-stone-400">Originality Check</div>
              </div>
            </button>

            <button
              onClick={() => { onOpenModal("citations"); setMobileMenuOpen(false); }}
              className="p-3 rounded-xl neu-button flex items-center gap-2 text-left text-sky-400 relative"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-bold">Citations ({paper.citations.length})</div>
                <div className="text-[10px] text-stone-400">BibTeX Library</div>
              </div>
            </button>

            <button
              onClick={() => { onOpenModal("analytics"); setMobileMenuOpen(false); }}
              className="p-3 rounded-xl neu-button flex items-center gap-2 text-left text-indigo-400"
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-bold">Analytics</div>
                <div className="text-[10px] text-stone-400">Words & Metrics</div>
              </div>
            </button>

            <button
              onClick={() => { onOpenModal("reminders"); setMobileMenuOpen(false); }}
              className="p-3 rounded-xl neu-button flex items-center gap-2 text-left text-amber-400"
            >
              <Bell className="w-4 h-4 shrink-0" />
              <div>
                <div className="font-bold">Reminders ({activeRemindersCount})</div>
                <div className="text-[10px] text-stone-400">Deadlines</div>
              </div>
            </button>

            <button
              onClick={() => { onOpenModal("export"); setMobileMenuOpen(false); }}
              className="p-3 rounded-xl neu-button flex items-center gap-2 text-left text-stone-200"
            >
              <Download className="w-4 h-4 shrink-0 text-[#D4AF37]" />
              <div>
                <div className="font-bold">Export Paper</div>
                <div className="text-[10px] text-stone-400">LaTeX / PDF</div>
              </div>
            </button>
          </div>

          {/* Mobile Extras Row */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
            <button
              onClick={() => { setFocusMode(!focusMode); setMobileMenuOpen(false); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg neu-button text-stone-300"
            >
              {focusMode ? <Minimize2 className="w-3.5 h-3.5 text-[#D4AF37]" /> : <Maximize2 className="w-3.5 h-3.5" />}
              Focus Mode
            </button>

            <button
              onClick={() => { setDarkMode(!darkMode); setMobileMenuOpen(false); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg neu-button text-stone-300"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              Neumorphic Theme
            </button>
          </div>
        </div>
      )}
    </header>

      {/* Real-Time Room & Co-Authoring Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] rounded-2xl border border-[#D4AF37]/40 max-w-lg w-full p-6 space-y-5 shadow-2xl relative text-stone-200">
            <button
              onClick={() => setShowRoomModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="p-2.5 rounded-xl bg-[#222222] text-[#D4AF37] border border-[#D4AF37]/30">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-white">
                  Real-time Collaboration Session
                </h3>
                <p className="text-xs text-stone-400">
                  Room Code: <code className="text-[#D4AF37] font-mono">{realtime?.roomId || "logos-paper-1"}</code>
                </p>
              </div>
            </div>

            {/* Connection Status Banner */}
            <div className="p-3 rounded-xl bg-[#0A0A0A] border border-white/10 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-semibold text-emerald-400">WebSocket Engine Connected</span>
              </div>
              {realtime?.pingMs !== null && (
                <span className="font-mono text-stone-400 text-[10px]">
                  Latency: {realtime?.pingMs} ms
                </span>
              )}
            </div>

            {/* 1-Click Copy Share Link */}
            <div>
              <label className="text-xs font-semibold text-stone-300 block mb-1">
                Share Co-Authoring Room URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}${window.location.pathname}?room=${realtime?.roomId || "logos-paper-1"}`}
                  className="flex-1 bg-[#0A0A0A] border border-white/10 rounded-lg p-2.5 text-xs text-stone-300 font-mono outline-none"
                />
                <button
                  onClick={handleCopyShareLink}
                  className="px-3.5 py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#b8972e] text-[#0A0A0A] font-bold text-xs flex items-center gap-1.5 transition-colors shrink-0"
                >
                  {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedLink ? "Copied" : "Copy Link"}
                </button>
              </div>
            </div>

            {/* Active Participants List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Active Participants ({participants.length})
                </h4>
                <button
                  onClick={() => {
                    realtime?.addSimulatedCoAuthor();
                  }}
                  className="text-xs text-[#D4AF37] hover:underline font-semibold flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" /> + Simulate Co-Author
                </button>
              </div>

              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {participants.map((p: any) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-xl bg-[#0A0A0A] border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={p.avatar}
                        alt={p.name}
                        className="w-8 h-8 rounded-full object-cover border-2"
                        style={{ borderColor: p.color }}
                      />
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          {p.name}
                          {p.id === realtime?.localUser?.id && (
                            <span className="text-[10px] text-[#D4AF37] font-mono">(You)</span>
                          )}
                        </p>
                        <p className="text-[10px] text-stone-400 font-mono">
                          {p.role} • {p.lastActive}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className="text-[10px] font-mono px-2 py-0.5 rounded border"
                        style={{ borderColor: `${p.color}60`, color: p.color, backgroundColor: `${p.color}15` }}
                      >
                        {p.activeSectionId ? `Editing Sec` : "Online"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Customize Your Local Presence Profile */}
            <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-2.5">
              <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
                Your Co-Author Profile
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-stone-400 block text-[11px] mb-1">Your Name</label>
                  <input
                    type="text"
                    value={realtime?.localUser?.name || ""}
                    onChange={(e) => realtime?.updateLocalUser({ name: e.target.value })}
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2 text-xs text-white outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="text-stone-400 block text-[11px] mb-1">Academic Role</label>
                  <select
                    value={realtime?.localUser?.role || "Lead Author"}
                    onChange={(e) => realtime?.updateLocalUser({ role: e.target.value as any })}
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2 text-xs text-white outline-none focus:border-[#D4AF37]"
                  >
                    <option value="Lead Author">Lead Author</option>
                    <option value="Co-Author">Co-Author</option>
                    <option value="Peer Reviewer">Peer Reviewer</option>
                    <option value="Advisor">Advisor</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShowRoomModal(false)}
                className="px-4 py-2 rounded-xl bg-[#222222] hover:bg-[#333333] text-stone-200 text-xs font-semibold"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
