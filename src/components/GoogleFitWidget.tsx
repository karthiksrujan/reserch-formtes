import React, { useEffect, useState } from "react";
import { Heart, Activity, Clock, Check, X } from "lucide-react";

interface GoogleFitWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleFitWidget: React.FC<GoogleFitWidgetProps> = ({ isOpen, onClose }) => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      fetch("/api/google-fit/metrics")
        .then((r) => r.json())
        .then((res) => setData(res))
        .catch(console.error);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-xl w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
              <Heart className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Google Fit Research Health Sessions
              </h2>
              <p className="text-xs text-stone-500">
                Monitors focus writing duration, posture breaks, and physiological stamina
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

        {data ? (
          <div className="space-y-4 text-xs">
            {/* Status */}
            <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 flex items-center justify-between">
              <div>
                <p className="font-bold text-stone-900 dark:text-stone-100">Google Fit Sync Status</p>
                <p className="text-stone-500">{data.userAccount}</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                Connected
              </span>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                <p className="text-[10px] uppercase font-bold text-indigo-400">Today Focus</p>
                <p className="text-xl font-extrabold text-indigo-600 dark:text-indigo-300 mt-1">
                  {data.todayFocusMinutes}m
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                <p className="text-[10px] uppercase font-bold text-amber-400">Posture Breaks</p>
                <p className="text-xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                  {data.activeBreaksTaken}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
                <p className="text-[10px] uppercase font-bold text-rose-400">Avg Heart Rate</p>
                <p className="text-xl font-extrabold text-rose-600 dark:text-rose-300 mt-1">
                  {data.heartRateAvg} bpm
                </p>
              </div>
            </div>

            {/* Focus Sessions list */}
            <div className="space-y-2">
              <p className="font-bold text-stone-800 dark:text-stone-200">Writing Focus Log</p>
              <div className="space-y-1.5">
                {data.focusSessions?.map((s: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800 flex items-center justify-between"
                  >
                    <span className="font-mono text-stone-500">{s.time}</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">
                      {s.paperSection}
                    </span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                      {s.durationMinutes} min focus
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-center text-xs text-stone-400 py-6">Connecting to Google Fit...</p>
        )}
      </div>
    </div>
  );
};
