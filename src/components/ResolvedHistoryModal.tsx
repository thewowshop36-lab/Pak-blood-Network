import React from 'react';
import { ResolvedHistoryRecord } from '../lib/userRequests';
import { toEnglishLabel } from '../lib/supabase';

interface ResolvedHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: ResolvedHistoryRecord[];
  theme: 'light' | 'dark';
}

export const ResolvedHistoryModal: React.FC<ResolvedHistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  theme,
}) => {
  if (!isOpen) return null;
  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div
        className={`relative w-full max-w-lg rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto border ${
          isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center text-xl font-bold">
              ✅
            </div>
            <div>
              <h3 className="text-lg font-black">Resolved Appeals History</h3>
              <p className="text-xs text-slate-400">
                Requests that successfully received blood
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="mt-5 space-y-3">
          {history.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-4xl block mb-2">🎉</span>
              <p className="text-sm font-bold text-slate-400">
                No resolved requests archived yet.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                When a blood request is marked as received, it will appear here.
              </p>
            </div>
          ) : (
            history.map((item, idx) => {
              const dateStr = item.resolved_at
                ? new Date(item.resolved_at).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : '';
              const displayCity = toEnglishLabel(item.city);

              return (
                <div
                  key={item.id ?? idx}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                    isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-emerald-50/40 border-emerald-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                        <span>✓</span>
                        <span>Resolved</span>
                      </span>
                      {dateStr && <span className="text-[10px] text-slate-400">{dateStr}</span>}
                    </div>

                    <h4 className="font-extrabold text-sm truncate">{item.patient_name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {item.hospital}{displayCity ? ` (${displayCity})` : ''}
                    </p>
                  </div>

                  <span className="text-lg font-black text-rose-600 bg-rose-50 dark:bg-rose-950/70 px-2.5 py-1 rounded-xl border border-rose-200 dark:border-rose-900 shrink-0">
                    {item.blood_group}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
          <button
            onClick={onClose}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-xl font-bold text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
