import React, { useState } from 'react';
import { Clock, Grid, X, CheckCircle2 } from 'lucide-react';

export interface NavQuestionItem {
  id: string;
  label: number;
  answered: boolean;
  isCorrect?: boolean;
}

interface ExamQuestionNavigatorProps {
  items: NavQuestionItem[];
  secondsLeft: number;
  submitted: boolean;
  onJumpTo: (id: string) => void;
  onSubmit: () => void;
  onRetake?: () => void;
}

const fmt = (sec: number) => {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const ExamQuestionNavigator: React.FC<ExamQuestionNavigatorProps> = ({
  items,
  secondsLeft,
  submitted,
  onJumpTo,
  onSubmit,
  onRetake,
}) => {
  const [open, setOpen] = useState(false);
  const total = items.length;
  const answeredCount = items.filter((i) => i.answered).length;
  const remainingCount = total - answeredCount;

  return (
    <>
      {/* Compact Floating Trigger Pill above BottomNav */}
      <div className="fixed bottom-16 right-3 sm:bottom-6 sm:right-6 z-40">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-slate-900 dark:bg-emerald-600 text-white shadow-xl shadow-black/25 border border-white/15 text-xs font-black cursor-pointer active:scale-95 transition-transform"
          aria-label="প্রশ্ন সিরিয়াল (OMR)"
        >
          <Grid className="w-4 h-4 text-emerald-400 dark:text-white" />
          <span>OMR</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 dark:bg-black/25 text-emerald-300 dark:text-white text-[11px]">
            {answeredCount}/{total}
          </span>
        </button>
      </div>

      {/* Bottom Sheet / Modal Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[82vh] bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar: Countdown Timer + Progress + Close */}
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-600 font-black text-xs sm:text-sm">
                  <Clock className="w-3.5 h-3.5" /> {fmt(secondsLeft)}
                </span>
                <span className="text-xs font-bold text-emerald-300">
                  দাগানো: {answeredCount}
                </span>
                <span className="text-xs font-bold text-slate-300">
                  বাকি: {remainingCount}
                </span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Legend */}
            <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 text-[11px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
                {submitted ? 'সঠিক' : 'দাগানো হয়েছে'}
              </span>
              {submitted && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-rose-600 inline-block" />
                  ভুল
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 inline-block" />
                বাকি / বাদ
              </span>
            </div>

            {/* 1..N Serial Number Grid */}
            <div className="p-3.5 overflow-y-auto flex-1">
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                {items.map((item) => {
                  let cls =
                    'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300/80 dark:border-slate-700 hover:border-emerald-500';
                  if (submitted) {
                    if (item.answered && item.isCorrect) {
                      cls = 'bg-emerald-600 text-white border-emerald-600 shadow-xs';
                    } else if (item.answered && !item.isCorrect) {
                      cls = 'bg-rose-600 text-white border-rose-600 shadow-xs';
                    }
                  } else if (item.answered) {
                    cls = 'bg-emerald-600 text-white border-emerald-600 shadow-xs';
                  }

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setOpen(false);
                        onJumpTo(item.id);
                      }}
                      className={`h-9 rounded-xl border text-xs font-black transition active:scale-95 cursor-pointer ${cls}`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Action: Submit or Retake */}
            <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
              {!submitted ? (
                <button
                  onClick={() => {
                    setOpen(false);
                    onSubmit();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>পরীক্ষা সাবমিট করো ({answeredCount}/{total})</span>
                </button>
              ) : (
                onRetake && (
                  <button
                    onClick={() => {
                      setOpen(false);
                      onRetake();
                    }}
                    className="w-full py-3 rounded-2xl bg-indigo-600 text-white font-black text-sm shadow-md cursor-pointer active:scale-[0.99]"
                  >
                    🔀 নতুন সিরিয়ালে আবার দাও
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
