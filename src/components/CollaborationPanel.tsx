import React, { useState } from "react";
import { Users, MessageSquare, History, Check, Plus, Trash2, Clock, GitCommit, ArrowRight, UserCheck } from "lucide-react";
import { Collaborator, PeerComment, ResearchPaper, VersionSnapshot } from "../types";

interface CollaborationPanelProps {
  paper: ResearchPaper;
  setPaper: React.Dispatch<React.SetStateAction<ResearchPaper>>;
  realtime?: any;
}

export const CollaborationPanel: React.FC<CollaborationPanelProps> = ({ paper, setPaper, realtime }) => {
  const [activeTab, setActiveTab] = useState<"comments" | "history" | "team" | "activity">("comments");
  const [newCommentText, setNewCommentText] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState(paper.sections[0]?.id || "");
  const [snapshotNote, setSnapshotNote] = useState("");

  const [collaborators] = useState<Collaborator[]>([
    {
      id: "col-1",
      name: "Dr. Elena Vance",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      role: "Lead Author",
      color: "#6366f1",
      activeSectionId: paper.sections[0]?.id,
      isOnline: true,
      lastActive: "Active now",
    },
    {
      id: "col-2",
      name: "Prof. Marcus Thorne",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
      role: "Advisor",
      color: "#10b981",
      activeSectionId: paper.sections[3]?.id,
      isOnline: true,
      lastActive: "Active now",
    },
    {
      id: "col-3",
      name: "Chen Wei",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
      role: "Co-Author",
      color: "#f59e0b",
      activeSectionId: paper.sections[1]?.id,
      isOnline: false,
      lastActive: "15m ago",
    },
  ]);

  const [snapshots, setSnapshots] = useState<VersionSnapshot[]>([
    {
      id: "snap-1",
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      versionName: "v1.0 - Initial Draft",
      author: "Dr. Elena Vance",
      summaryNote: "First completed draft with VQE experimental setup.",
      paperState: JSON.parse(JSON.stringify(paper)),
    },
    {
      id: "snap-2",
      timestamp: new Date().toISOString(),
      versionName: "v1.1 - Post Peer Review",
      author: "Prof. Marcus Thorne",
      summaryNote: "Added IEEE LiH energy recovery benchmarking table.",
      paperState: JSON.parse(JSON.stringify(paper)),
    },
  ]);

  const liveParticipants = realtime?.participants || [];
  const activityFeed = realtime?.activityFeed || [];

  const handleAddComment = () => {
    if (!newCommentText.trim()) return;
    const newComm: PeerComment = {
      id: `comm-${Date.now()}`,
      sectionId: selectedSectionId,
      authorName: realtime?.localUser?.name || "Dr. Elena Vance (You)",
      authorAvatar: realtime?.localUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      content: newCommentText.trim(),
      timestamp: "Just now",
      resolved: false,
    };

    setPaper((prev) => ({
      ...prev,
      comments: [newComm, ...prev.comments],
    }));
    realtime?.sendComment(selectedSectionId, newCommentText.trim());
    setNewCommentText("");
  };

  const handleToggleResolveComment = (id: string) => {
    setPaper((prev) => ({
      ...prev,
      comments: prev.comments.map((c) => (c.id === id ? { ...c, resolved: !c.resolved } : c)),
    }));
  };

  const handleCreateSnapshot = () => {
    if (!snapshotNote.trim()) return;
    const newSnap: VersionSnapshot = {
      id: `snap-${Date.now()}`,
      timestamp: new Date().toISOString(),
      versionName: `v1.${snapshots.length}`,
      author: "Dr. Elena Vance",
      summaryNote: snapshotNote.trim(),
      paperState: JSON.parse(JSON.stringify(paper)),
    };
    setSnapshots([newSnap, ...snapshots]);
    setSnapshotNote("");
  };

  const handleRestoreSnapshot = (snap: VersionSnapshot) => {
    if (confirm(`Restore paper to snapshot "${snap.versionName}"? Current unsaved state will be replaced.`)) {
      setPaper(snap.paperState);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-stone-50 dark:bg-stone-950 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("comments")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeTab === "comments"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100"
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Peer Comments ({paper.comments.filter((c) => !c.resolved).length})
            </button>

            <button
              onClick={() => setActiveTab("history")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeTab === "history"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100"
              }`}
            >
              <History className="w-4 h-4" />
              Version Snapshots ({snapshots.length})
            </button>

            <button
              onClick={() => setActiveTab("team")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeTab === "team"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100"
              }`}
            >
              <Users className="w-4 h-4" />
              Realtime Co-Authors ({liveParticipants.length > 0 ? liveParticipants.length : collaborators.length} Active)
            </button>

            <button
              onClick={() => setActiveTab("activity")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeTab === "activity"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100"
              }`}
            >
              <Clock className="w-4 h-4" />
              Live WS Stream ({activityFeed.length})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "comments" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* New Comment Creator */}
            <div className="lg:col-span-5 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                Add Section Comment
              </h3>

              <div>
                <label className="text-xs text-stone-500 block mb-1">Target Section</label>
                <select
                  value={selectedSectionId}
                  onChange={(e) => setSelectedSectionId(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                >
                  {paper.sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-stone-500 block mb-1">Feedback / Comment</label>
                <textarea
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  rows={4}
                  className="w-full text-xs p-3 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                  placeholder="e.g., Should we expand equation 3 with explicit CNOT pulse bounds?"
                />
              </div>

              <button
                onClick={handleAddComment}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
              >
                Post Comment
              </button>
            </div>

            {/* Comments Stream */}
            <div className="lg:col-span-7 space-y-3">
              {paper.comments.map((comm) => {
                const targetSec = paper.sections.find((s) => s.id === comm.sectionId);
                return (
                  <div
                    key={comm.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      comm.resolved
                        ? "bg-stone-100 dark:bg-stone-900/40 border-stone-200 dark:border-stone-800 opacity-60"
                        : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 shadow-sm"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={comm.authorAvatar}
                          alt={comm.authorName}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                            {comm.authorName}
                          </p>
                          <p className="text-[10px] text-stone-400 font-mono">
                            Section: {targetSec?.title || "General"} • {comm.timestamp}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleResolveComment(comm.id)}
                        className={`text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 ${
                          comm.resolved
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 dark:bg-stone-800 text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {comm.resolved ? "Resolved" : "Resolve"}
                      </button>
                    </div>

                    <p className="text-xs text-stone-700 dark:text-stone-300 mt-2 leading-relaxed">
                      {comm.content}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-6">
            {/* Create Snapshot Box */}
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <GitCommit className="w-4 h-4 text-indigo-600" />
                Save Version Snapshot
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={snapshotNote}
                  onChange={(e) => setSnapshotNote(e.target.value)}
                  placeholder="Snapshot summary note (e.g., Prepared for IEEE review submission)..."
                  className="flex-1 text-xs p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                />
                <button
                  onClick={handleCreateSnapshot}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0"
                >
                  Save Snapshot
                </button>
              </div>
            </div>

            {/* Snapshots List */}
            <div className="space-y-3">
              {snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-md">
                        {snap.versionName}
                      </span>
                      <span className="text-[11px] text-stone-400 font-mono">
                        {new Date(snap.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                      {snap.summaryNote}
                    </p>
                    <p className="text-[11px] text-stone-500">By {snap.author}</p>
                  </div>

                  <button
                    onClick={() => handleRestoreSnapshot(snap)}
                    className="px-3.5 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-semibold shrink-0"
                  >
                    Restore Revision
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "team" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#141414] border border-[#D4AF37]/30 text-stone-200">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                <div>
                  <h4 className="text-xs font-bold text-white">WebSocket Co-Authoring Engine Active</h4>
                  <p className="text-[11px] text-stone-400">
                    Room: <code className="text-[#D4AF37] font-mono">{realtime?.roomId || "logos-paper-1"}</code> • Latency: {realtime?.pingMs ?? "12"} ms
                  </p>
                </div>
              </div>
              <button
                onClick={() => realtime?.addSimulatedCoAuthor()}
                className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#b8972e] text-[#0A0A0A] text-xs font-bold transition-colors"
              >
                + Add Simulated Co-Author
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {(liveParticipants.length > 0 ? liveParticipants : collaborators).map((col: any) => (
                <div
                  key={col.id}
                  className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3 shadow-sm relative overflow-hidden"
                >
                  <div
                    className="absolute top-0 left-0 right-0 h-1"
                    style={{ backgroundColor: col.color }}
                  />

                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={col.avatar}
                        alt={col.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-stone-800"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-stone-800 ${
                          col.isOnline !== false ? "bg-emerald-500" : "bg-stone-400"
                        }`}
                      />
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1">
                        {col.name}
                        {col.id === realtime?.localUser?.id && (
                          <span className="text-[10px] text-[#D4AF37] font-mono">(You)</span>
                        )}
                      </h4>
                      <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                        {col.role}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-stone-500 font-mono space-y-0.5">
                    <p>Status: {col.lastActive || "Active now"}</p>
                    {col.activeSectionId && (
                      <p className="truncate text-stone-700 dark:text-stone-300 font-semibold">
                        Section Focus: {paper.sections.find((s) => s.id === col.activeSectionId)?.title || col.activeSectionId}
                      </p>
                    )}
                    {col.cursorOffset !== undefined && (
                      <p className="text-emerald-500 text-[10px]">
                        Caret Position: Char {col.cursorOffset}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "activity" && (
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-600" />
                Server Authoritative WebSocket Activity Stream
              </h3>
              <span className="text-[10px] font-mono bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded">
                Real-Time Logged
              </span>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {activityFeed.length === 0 ? (
                <p className="text-xs text-stone-400 italic py-4 text-center">
                  No realtime events recorded yet. Type in the editor or click "+ Add Simulated Co-Author"!
                </p>
              ) : (
                activityFeed.map((act: any) => (
                  <div
                    key={act.id}
                    className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                      <span className="font-bold text-stone-900 dark:text-stone-100">{act.userName}:</span>
                      <span className="text-stone-600 dark:text-stone-300 truncate">{act.details}</span>
                    </div>
                    <span className="text-[10px] text-stone-400 font-mono shrink-0">
                      {new Date(act.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
