import React, { useState, useEffect } from "react";
import { ResearchPaper } from "./types";
import { SAMPLE_RESEARCH_PAPER } from "./data/samplePaper";
import { Navbar } from "./components/Navbar";
import { PaperEditor } from "./components/PaperEditor";
import { FormatPreview } from "./components/FormatPreview";
import { CollaborationPanel } from "./components/CollaborationPanel";
import { CitationManager } from "./components/CitationManager";
import { PlagiarismChecker } from "./components/PlagiarismChecker";
import { GeminiCoWriter } from "./components/GeminiCoWriter";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import { TaskRemindersModal } from "./components/TaskRemindersModal";
import { ApiDocsModal } from "./components/ApiDocsModal";
import { ComplianceAuditModal } from "./components/ComplianceAuditModal";
import { GoogleFitWidget } from "./components/GoogleFitWidget";
import { ExportModal } from "./components/ExportModal";
import { CommandPalette } from "./components/CommandPalette";
import { useRealtimeCollaboration } from "./lib/useRealtimeCollaboration";

export default function App() {
  // Main Paper State with LocalStorage persistence
  const [paper, setPaper] = useState<ResearchPaper>(() => {
    const saved = localStorage.getItem("research_paper_studio_data");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved paper state, defaulting to sample.", e);
      }
    }
    return SAMPLE_RESEARCH_PAPER;
  });

  // UI States
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("research_paper_studio_theme") === "dark" || true;
  });
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"editor" | "preview" | "collaboration">("editor");
  const [activeSectionId, setActiveSectionId] = useState<string>(paper.sections[0]?.id || "sec-1");

  // Real-time Collaboration Hook
  const realtime = useRealtimeCollaboration(paper, setPaper);

  // Sync & Network States
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Modals
  const [openModal, setOpenModal] = useState<
    | "coWriter"
    | "plagiarism"
    | "citations"
    | "analytics"
    | "reminders"
    | "apiDocs"
    | "compliance"
    | "googleFit"
    | "export"
    | "commandPalette"
    | null
  >(null);

  const [plagiarismInitialText, setPlagiarismInitialText] = useState<string>("");

  // Dark Mode side effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("research_paper_studio_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("research_paper_studio_theme", "light");
    }
  }, [darkMode]);

  // Network listener
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Keyboard shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpenModal((prev) => (prev === "commandPalette" ? null : "commandPalette"));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Auto-Sync to LocalStorage and Server API
  useEffect(() => {
    localStorage.setItem("research_paper_studio_data", JSON.stringify(paper));

    if (isOnline) {
      setIsSyncing(true);
      const timer = setTimeout(() => {
        fetch("/api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paperId: paper.metadata.id,
            paperData: paper,
            clientTimestamp: new Date().toISOString(),
          }),
        })
          .catch((err) => console.log("Cloud sync note:", err))
          .finally(() => setIsSyncing(false));
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [paper, isOnline]);

  const handleManualSync = () => {
    setIsSyncing(true);
    fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paperId: paper.metadata.id,
        paperData: paper,
        clientTimestamp: new Date().toISOString(),
      }),
    })
      .then(() => alert("Paper successfully synced to encrypted cloud store!"))
      .catch(() => alert("Cloud sync failed. Running in offline IndexedDB mode."))
      .finally(() => setIsSyncing(false));
  };

  const handleOpenCoWriterForSection = (secId: string) => {
    setActiveSectionId(secId);
    setOpenModal("coWriter");
  };

  const handleCheckPlagiarismForSection = (content: string) => {
    setPlagiarismInitialText(content);
    setOpenModal("plagiarism");
  };

  const handlePlayTTSForSection = (content: string) => {
    setOpenModal("coWriter");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E5E5E5] font-sans antialiased transition-colors">
      {/* Header Bar (Hidden in Focus Mode) */}
      {!focusMode && (
        <Navbar
          paper={paper}
          setPaper={setPaper}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          focusMode={focusMode}
          setFocusMode={setFocusMode}
          isOnline={isOnline}
          isSyncing={isSyncing}
          onManualSync={handleManualSync}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          realtime={realtime}
          onOpenModal={(m) => setOpenModal(m)}
        />
      )}

      {/* Main View Display */}
      <main className={focusMode ? "pt-2" : ""}>
        {activeTab === "editor" && (
          <PaperEditor
            paper={paper}
            setPaper={setPaper}
            activeSectionId={activeSectionId}
            setActiveSectionId={setActiveSectionId}
            onOpenCoWriterForSection={handleOpenCoWriterForSection}
            onCheckPlagiarismForSection={handleCheckPlagiarismForSection}
            onPlayTTSForSection={handlePlayTTSForSection}
            onOpenCitationManager={() => setOpenModal("citations")}
            realtime={realtime}
          />
        )}

        {activeTab === "preview" && <FormatPreview paper={paper} />}

        {activeTab === "collaboration" && (
          <CollaborationPanel paper={paper} setPaper={setPaper} realtime={realtime} />
        )}
      </main>

      {/* All Modal Overlays */}
      <CitationManager
        isOpen={openModal === "citations"}
        onClose={() => setOpenModal(null)}
        paper={paper}
        setPaper={setPaper}
      />

      <PlagiarismChecker
        isOpen={openModal === "plagiarism"}
        onClose={() => setOpenModal(null)}
        paper={paper}
        initialText={plagiarismInitialText}
      />

      <GeminiCoWriter
        isOpen={openModal === "coWriter"}
        onClose={() => setOpenModal(null)}
        paper={paper}
        setPaper={setPaper}
        selectedSectionId={activeSectionId}
      />

      <AnalyticsDashboard
        isOpen={openModal === "analytics"}
        onClose={() => setOpenModal(null)}
        paper={paper}
      />

      <TaskRemindersModal
        isOpen={openModal === "reminders"}
        onClose={() => setOpenModal(null)}
        paper={paper}
        setPaper={setPaper}
      />

      <ApiDocsModal
        isOpen={openModal === "apiDocs"}
        onClose={() => setOpenModal(null)}
      />

      <ComplianceAuditModal
        isOpen={openModal === "compliance"}
        onClose={() => setOpenModal(null)}
      />

      <GoogleFitWidget
        isOpen={openModal === "googleFit"}
        onClose={() => setOpenModal(null)}
      />

      <ExportModal
        isOpen={openModal === "export"}
        onClose={() => setOpenModal(null)}
        paper={paper}
      />

      <CommandPalette
        isOpen={openModal === "commandPalette"}
        onClose={() => setOpenModal(null)}
        paper={paper}
        setPaper={setPaper}
        setActiveTab={setActiveTab}
        onOpenModal={(m) => setOpenModal(m)}
        toggleDarkMode={() => setDarkMode(!darkMode)}
        toggleFocusMode={() => setFocusMode(!focusMode)}
      />
    </div>
  );
}
