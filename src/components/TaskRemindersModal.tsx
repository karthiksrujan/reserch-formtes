import React, { useState } from "react";
import { Bell, Plus, CheckCircle2, Circle, Trash2, Calendar, AlertCircle, X } from "lucide-react";
import { ResearchPaper, TaskReminder } from "../types";

interface TaskRemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  paper: ResearchPaper;
  setPaper: React.Dispatch<React.SetStateAction<ResearchPaper>>;
}

export const TaskRemindersModal: React.FC<TaskRemindersModalProps> = ({
  isOpen,
  onClose,
  paper,
  setPaper,
}) => {
  const [newTitle, setNewTitle] = useState("");
  const [newDueDate, setNewDueDate] = useState("2026-08-10");
  const [newPriority, setNewPriority] = useState<"high" | "medium" | "low">("medium");
  const [newCategory, setNewCategory] = useState<"Citation" | "Proofread" | "Peer Review" | "Submission">("Submission");

  if (!isOpen) return null;

  const handleAddTask = () => {
    if (!newTitle.trim()) return;
    const newTask: TaskReminder = {
      id: `rem-${Date.now()}`,
      title: newTitle.trim(),
      dueDate: newDueDate,
      priority: newPriority,
      completed: false,
      category: newCategory,
    };

    setPaper((prev) => ({
      ...prev,
      reminders: [newTask, ...prev.reminders],
    }));
    setNewTitle("");
  };

  const handleToggleTask = (id: string) => {
    setPaper((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r)),
    }));
  };

  const handleDeleteTask = (id: string) => {
    setPaper((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Task Reminders & Deadline Tracker
              </h2>
              <p className="text-xs text-stone-500">
                Set milestones for peer review, BibTeX citation updates, and IEEE paper submissions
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
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Add Task Box */}
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
              Create New Deadline Reminder
            </h3>

            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Finalize IEEE journal submission formatting..."
              className="w-full text-xs p-2.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
            />

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="text-[10px] text-stone-400 block mb-0.5">Due Date</label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-stone-400 block mb-0.5">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                >
                  <option value="Submission">Submission</option>
                  <option value="Peer Review">Peer Review</option>
                  <option value="Citation">Citation</option>
                  <option value="Proofread">Proofread</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-stone-400 block mb-0.5">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full p-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 outline-none"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleAddTask}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm"
            >
              Add Reminder Task
            </button>
          </div>

          {/* Tasks List */}
          <div className="space-y-2">
            {paper.reminders.map((task) => (
              <div
                key={task.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  task.completed
                    ? "bg-stone-100 dark:bg-stone-900/40 border-stone-200 dark:border-stone-800 opacity-60"
                    : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 shadow-sm"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => handleToggleTask(task.id)}
                    className="text-stone-400 hover:text-indigo-600"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold text-stone-900 dark:text-stone-100 truncate ${
                        task.completed ? "line-through text-stone-400" : ""
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-stone-400 font-mono">
                      <span>Category: {task.category}</span>
                      <span>•</span>
                      <span>Due: {task.dueDate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                      task.priority === "high"
                        ? "bg-rose-100 text-rose-700"
                        : task.priority === "medium"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {task.priority}
                  </span>

                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-1 text-stone-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
