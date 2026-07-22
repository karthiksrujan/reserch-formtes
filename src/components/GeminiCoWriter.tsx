import React, { useState } from "react";
import { Sparkles, Volume2, Play, Pause, RefreshCw, X, Copy, Check, BookOpen, Wand2 } from "lucide-react";
import { ResearchPaper } from "../types";

interface GeminiCoWriterProps {
  isOpen: boolean;
  onClose: () => void;
  paper: ResearchPaper;
  setPaper: React.Dispatch<React.SetStateAction<ResearchPaper>>;
  selectedSectionId?: string;
}

export const GeminiCoWriter: React.FC<GeminiCoWriterProps> = ({
  isOpen,
  onClose,
  paper,
  setPaper,
  selectedSectionId,
}) => {
  const [activeTab, setActiveTab] = useState<"writer" | "tts">("writer");
  const [promptInput, setPromptInput] = useState("");
  const [sectionType, setSectionType] = useState("Methodology");
  const [academicStyle, setAcademicStyle] = useState("IEEE Standard");
  const [loadingAi, setLoadingAi] = useState(false);
  const [generatedOutput, setGeneratedOutput] = useState("");
  const [copiedText, setCopiedText] = useState(false);

  // TTS State
  const [ttsText, setTtsText] = useState(
    selectedSectionId
      ? paper.sections.find((s) => s.id === selectedSectionId)?.content || ""
      : paper.metadata.abstract
  );
  const [voiceName, setVoiceName] = useState("Kore");
  const [loadingTts, setLoadingTts] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  if (!isOpen) return null;

  // AI Generation Handler
  const handleGenerate = async () => {
    if (!promptInput.trim()) return;
    setLoadingAi(true);

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptInput,
          sectionType,
          style: academicStyle,
          contextPaper: {
            title: paper.metadata.title,
            abstract: paper.metadata.abstract,
          },
        }),
      });
      const data = await res.json();
      setGeneratedOutput(data.text || "");
    } catch (err) {
      console.error(err);
      alert("AI Generation failed. Check backend environment.");
    } finally {
      setLoadingAi(false);
    }
  };

  const handleApplyToPaper = () => {
    if (!generatedOutput) return;

    if (selectedSectionId) {
      // Append to selected section
      setPaper((prev) => ({
        ...prev,
        sections: prev.sections.map((sec) =>
          sec.id === selectedSectionId
            ? {
                ...sec,
                content: `${sec.content}\n\n${generatedOutput}`,
                wordCount: (sec.content + "\n\n" + generatedOutput).trim().split(/\s+/).length,
              }
            : sec
        ),
      }));
    } else {
      // Create new section
      const newSec = {
        id: `sec-${Date.now()}`,
        title: sectionType,
        content: generatedOutput,
        order: paper.sections.length + 1,
        wordCount: generatedOutput.trim().split(/\s+/).length,
      };
      setPaper((prev) => ({
        ...prev,
        sections: [...prev.sections, newSec],
      }));
    }
    onClose();
  };

  // TTS Audio Generation Handler
  const handleGenerateTTS = async () => {
    if (!ttsText.trim()) return;
    setLoadingTts(true);

    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: ttsText, voiceName }),
      });
      const data = await res.json();

      if (data.audioBase64) {
        // Convert base64 to blob URL
        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: "audio/wav" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      } else {
        alert("Failed to synthesize speech audio stream.");
      }
    } catch (err) {
      console.error(err);
      alert("Text-to-speech generation failed.");
    } finally {
      setLoadingTts(false);
    }
  };

  const togglePlayAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header with Tabs */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
              <Sparkles className="w-5 h-5" />
            </div>

            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Gemini AI Co-Writer & Voice Proofreader
              </h2>
              <p className="text-xs text-stone-500">
                Draft research sections, polish style, and listen to paper audio read-aloud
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

        {/* Tab Switcher */}
        <div className="flex border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 px-5">
          <button
            onClick={() => setActiveTab("writer")}
            className={`px-4 py-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === "writer"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            <Wand2 className="w-4 h-4" />
            AI Section Writer & Polish
          </button>
          <button
            onClick={() => setActiveTab("tts")}
            className={`px-4 py-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === "tts"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            <Volume2 className="w-4 h-4 text-amber-500" />
            Text-to-Speech Proofreader
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === "writer" ? (
            <div className="space-y-4">
              {/* Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Section Type
                  </label>
                  <select
                    value={sectionType}
                    onChange={(e) => setSectionType(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                  >
                    <option value="Abstract">Abstract & Title</option>
                    <option value="Introduction">Introduction & Motivation</option>
                    <option value="Related Work">Related Work & State of the Art</option>
                    <option value="Methodology">Methodology & Formulas</option>
                    <option value="Experimental Setup">Experimental Setup & Benchmarks</option>
                    <option value="Results & Discussion">Results & Discussion</option>
                    <option value="Conclusion">Conclusion & Future Work</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Academic Style
                  </label>
                  <select
                    value={academicStyle}
                    onChange={(e) => setAcademicStyle(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                  >
                    <option value="IEEE Standard">IEEE Standard (Formal, Technical)</option>
                    <option value="APA 7th Academic">APA Academic (Author-Year, Empirical)</option>
                    <option value="Nature/Science High-Impact">Nature/Science (Broad High-Impact)</option>
                    <option value="ACM Computing">ACM CS Rigorous</option>
                  </select>
                </div>
              </div>

              {/* Prompt Input */}
              <div>
                <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Writing Instructions / Outline / Key Findings
                </label>
                <textarea
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  rows={4}
                  className="w-full text-xs p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                  placeholder="e.g., Explain our zero-noise extrapolation technique for VQE error mitigation on 127-qubit processors with equation derivations..."
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={loadingAi || !promptInput.trim()}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all"
              >
                {loadingAi ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Generating Academic Draft with Gemini 3.6 Flash...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Section Draft
                  </>
                )}
              </button>

              {/* Generated Result */}
              {generatedOutput && (
                <div className="space-y-2 pt-2 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      Generated Academic Text
                    </span>
                    <button
                      onClick={handleApplyToPaper}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                    >
                      + Insert into Paper
                    </button>
                  </div>
                  <div className="p-4 rounded-2xl bg-stone-900 text-stone-100 text-xs font-mono leading-relaxed max-h-[220px] overflow-y-auto whitespace-pre-wrap">
                    {generatedOutput}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Text-to-Speech Proofreader Tab */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                <strong>Gemini TTS Proofreader:</strong> Converts paper sections into natural audio speech (<code className="font-mono">gemini-3.1-flash-tts-preview</code>) so you can listen to proofreads while editing!
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Select Voice Profile
                  </label>
                  <select
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                  >
                    <option value="Kore">Kore (Clear & Professional Female)</option>
                    <option value="Zephyr">Zephyr (Authoritative Academic Male)</option>
                    <option value="Puck">Puck (Warm Expressive Male)</option>
                    <option value="Charon">Charon (Deep Academic Tone)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Text to Read Aloud
                </label>
                <textarea
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  rows={5}
                  className="w-full text-xs p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                  placeholder="Paste text or abstract to read aloud..."
                />
              </div>

              <button
                onClick={handleGenerateTTS}
                disabled={loadingTts || !ttsText.trim()}
                className="w-full py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-amber-600/20 flex items-center justify-center gap-2 transition-all"
              >
                {loadingTts ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Synthesizing Audio via Gemini TTS...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    Generate Audio Read-Aloud
                  </>
                )}
              </button>

              {/* Audio Player Player */}
              {audioUrl && (
                <div className="p-4 rounded-2xl bg-stone-900 text-white flex items-center justify-between gap-4 animate-fade-in">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={togglePlayAudio}
                      className="w-10 h-10 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-900 flex items-center justify-center font-bold shadow-lg transition-colors shrink-0"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>
                    <div>
                      <p className="text-xs font-bold">Research Read-Aloud</p>
                      <p className="text-[10px] text-stone-400 font-mono">
                        Voice: {voiceName} • 24kHz Sample Rate
                      </p>
                    </div>
                  </div>

                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    onEnded={() => setIsPlaying(false)}
                    controls
                    className="h-8 max-w-[200px]"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
