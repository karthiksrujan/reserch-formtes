import React, { useState, useEffect } from "react";
import { CheckCircle2, Shield, Lock, FileText, Download, X } from "lucide-react";

interface ComplianceAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ComplianceAuditModal: React.FC<ComplianceAuditModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetch("/api/hipaa/audit-logs")
        ? fetch("/api/hipaa/audit-logs")
            .then((r) => r.json())
            .then((data) => setLogs(data.auditLogs || []))
            .catch(console.error)
        : null;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                HIPAA & Data Compliance Audit Logs
              </h2>
              <p className="text-xs text-stone-500">
                Encrypted storage verification, access tracking, and zero-knowledge data audit trails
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
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Security Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 space-y-1">
              <p className="font-bold text-sky-900 dark:text-sky-200 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-sky-600" /> Compliance Standard
              </p>
              <p className="text-stone-600 dark:text-stone-400">HIPAA Security Rule / ISO 27001</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-1">
              <p className="font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-indigo-600" /> Encryption Level
              </p>
              <p className="text-stone-600 dark:text-stone-400">AES-GCM-256 Zero-Knowledge</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <p className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Audit Integrity
              </p>
              <p className="text-stone-600 dark:text-stone-400">Immutable Log Chain</p>
            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
              Data Access Audit Trail ({logs.length} events)
            </h3>

            <div className="space-y-2">
              {logs.map((log, idx) => (
                <div
                  key={log.id || idx}
                  className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                        [{log.action}]
                      </span>
                      <span className="font-semibold text-stone-900 dark:text-stone-100">
                        {log.user}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500">{log.details}</p>
                  </div>

                  <div className="text-right font-mono text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                      {log.status}
                    </span>
                    <p className="text-stone-400 mt-0.5">{new Date(log.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
