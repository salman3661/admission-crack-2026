import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Flame,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Zap,
  ShieldAlert,
  Sparkles,
  Trophy,
  BookOpen,
  Clock,
  Loader2,
} from 'lucide-react';
import { MathText } from './MathText';
import manifestRaw from '../data/do_or_die_manifest.json';

interface DoOrDieQuestion {
  id: string;
  subject: string;
  chapter: string;
  q: string;
  opts: string[];
  ans: number;
  exp: string;
  trick: string;
  trap: string;
  origin_badge: string;
  is_engineering_twist: boolean;
}

interface DoOrDieSet {
  set_id: string;
  set_number: number;
  subject: string;
  title: string;
  subtitle: string;
  total_mcqs: number;
  engineering_count: number;
  questions: DoOrDieQuestion[];
}

interface DoOrDieDayData {
  day: number;
  date: string;
  label_en: string;
  label_bn: string;
  total_mcqs: number;
  total_sets: number;
  sets: DoOrDieSet[];
}

interface SetMeta {
  set_id: string;
  set_number: number;
  subject: string;
  title: string;
  subtitle: string;
  total_mcqs: number;
  engineering_count: number;
}

interface DayManifest {
  day: number;
  date: string;
  label_en: string;
  label_bn: string;
  total_mcqs: number;
  total_sets: number;
  file: string;
  sets_meta: SetMeta[];
}

interface DoOrDieManifest {
  title: string;
  start_date: string;
  end_date: string;
  total_days: number;
  mcqs_per_day: number;
  sets_per_day: number;
  total_unique_mcqs: number;
  engineering_twist_ratio: number;
  days: DayManifest[];
}

interface SetProgress {
  completed: boolean;
  bestScore: number;
  lastScore: number;
  total: number;
  attempts: number;
  updatedAt: string;
}

type ProgressMap = Record<string, SetProgress>;

const STORAGE_KEY = 'admission_do_or_die_progress_v1';
const manifest = manifestRaw as DoOrDieManifest;

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getInitialDayNumber(todayISO: string): number {
  const exact = manifest.days.find((d) => d.date === todayISO);
  if (exact) return exact.day;
  if (todayISO < manifest.start_date) return 1;
  if (todayISO > manifest.end_date) return manifest.total_days;
  return 1;
}

const SUBJECT_FILTERS = [
  { id: 'All', label: '🌐 সব সেট (21)' },
  { id: 'Physics', label: '⚛️ Physics (5)' },
  { id: 'Chemistry', label: '🧪 Chemistry (5)' },
  { id: 'Higher Math', label: '📐 Higher Math (5)' },
  { id: 'Biology', label: '🧬 Biology (5)' },
  { id: 'Bangla + English + GK', label: '🌐 Bangla+Eng+GK (1)' },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const DoOrDieView: React.FC = () => {
  const todayISO = useMemo(() => getTodayISO(), []);
  const [selectedDayNum, setSelectedDayNum] = useState<number>(() => getInitialDayNumber(todayISO));
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [dayCache, setDayCache] = useState<Record<number, DoOrDieDayData>>({});
  const [loadingDay, setLoadingDay] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Persisted progress across all 16 days (keyed by set_id)
  const [progress, setProgress] = useState<ProgressMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as ProgressMap;
    } catch {
      // ignore storage read error
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota error
    }
  }, [progress]);

  // Active quiz runner state
  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [instantMode, setInstantMode] = useState<boolean>(true);

  const selectedDayMeta = useMemo(
    () => manifest.days.find((d) => d.day === selectedDayNum) || manifest.days[0],
    [selectedDayNum]
  );

  // Lazy-fetch selected day's 415 MCQs from /do_or_die/day_XX.json
  useEffect(() => {
    if (dayCache[selectedDayNum]) return;
    let cancelled = false;
    setLoadingDay(true);
    setLoadError(null);
    fetch(selectedDayMeta.file)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: DoOrDieDayData) => {
        if (!cancelled) {
          setDayCache((prev) => ({ ...prev, [selectedDayNum]: data }));
          setLoadingDay(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(`ডেটা লোড করতে সমস্যা হয়েছে (${err.message})। পেজটি রিলোড করুন।`);
          setLoadingDay(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDayNum, selectedDayMeta.file, dayCache]);

  const currentDayData = dayCache[selectedDayNum] || null;

  const activeSet = useMemo(() => {
    if (!activeSetId || !currentDayData) return null;
    return currentDayData.sets.find((s) => s.set_id === activeSetId) || null;
  }, [activeSetId, currentDayData]);

  // Compute day-level stats
  const getDayStats = useCallback(
    (dayMeta: DayManifest) => {
      let completedSets = 0;
      let completedMcqs = 0;
      for (const sm of dayMeta.sets_meta) {
        const p = progress[sm.set_id];
        if (p?.completed) {
          completedSets += 1;
          completedMcqs += sm.total_mcqs;
        }
      }
      const isPast = dayMeta.date < todayISO;
      const isToday = dayMeta.date === todayISO;
      const hasBacklog = isPast && completedSets < dayMeta.total_sets;
      return { completedSets, completedMcqs, isPast, isToday, hasBacklog };
    },
    [progress, todayISO]
  );

  const selectedDayStats = useMemo(
    () => getDayStats(selectedDayMeta),
    [getDayStats, selectedDayMeta]
  );

  const total16DayCompletedMcqs = useMemo(() => {
    let sum = 0;
    for (const d of manifest.days) {
      for (const sm of d.sets_meta) {
        if (progress[sm.set_id]?.completed) sum += sm.total_mcqs;
      }
    }
    return sum;
  }, [progress]);

  const openSet = (setId: string) => {
    setActiveSetId(setId);
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (submitted) return;
    if (instantMode && answers[qId] !== undefined) return;
    setAnswers((prev) => {
      const next = { ...prev, [qId]: optIdx };
      // Auto-complete in instant mode when all questions are answered
      if (instantMode && activeSet && Object.keys(next).length === activeSet.questions.length) {
        finalizeSet(activeSet, next);
      }
      return next;
    });
  };

  const finalizeSet = (setObj: DoOrDieSet, finalAnswers: Record<string, number>) => {
    let correct = 0;
    for (const q of setObj.questions) {
      if (finalAnswers[q.id] === q.ans) correct += 1;
    }
    setSubmitted(true);
    setProgress((prev) => {
      const old = prev[setObj.set_id];
      return {
        ...prev,
        [setObj.set_id]: {
          completed: true,
          bestScore: Math.max(old?.bestScore ?? 0, correct),
          lastScore: correct,
          total: setObj.questions.length,
          attempts: (old?.attempts ?? 0) + 1,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredSetsMeta = useMemo(() => {
    if (subjectFilter === 'All') return selectedDayMeta.sets_meta;
    return selectedDayMeta.sets_meta.filter((s) => s.subject === subjectFilter);
  }, [selectedDayMeta, subjectFilter]);

  // ==================== ACTIVE SET RUNNER VIEW ====================
  if (activeSet) {
    const answeredCount = Object.keys(answers).length;
    const score = activeSet.questions.reduce(
      (acc, q) => (answers[q.id] === q.ans ? acc + 1 : acc),
      0
    );
    const setProg = progress[activeSet.set_id];
    const nextSetMeta = selectedDayMeta.sets_meta.find(
      (s) => s.set_number === activeSet.set_number + 1
    );

    return (
      <div className="space-y-3 sm:space-y-4 pb-10">
        {/* Sticky Set Runner Header */}
        <div className="sticky top-0 sm:top-14 z-30 backdrop-blur-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() => setActiveSetId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>সব সেটে ফিরুন</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl text-[11px] font-extrabold bg-orange-500/10 text-orange-700 dark:text-orange-400 border border-orange-500/20">
                {selectedDayMeta.label_en} • Set {activeSet.set_number}/21
              </span>
              <button
                onClick={() => setInstantMode((v) => !v)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition-all ${
                  instantMode
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30'
                }`}
                title="Instant Check বনাম Exam Mode"
              >
                {instantMode ? '⚡ Instant Check ON' : '📝 Exam Mode'}
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {activeSet.subject} — {activeSet.title}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {activeSet.subtitle} • Answered: {answeredCount}/{activeSet.total_mcqs}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {!submitted && !instantMode && (
                <button
                  onClick={() => finalizeSet(activeSet, answers)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-sm cursor-pointer active:scale-95"
                >
                  সাবমিট করুন ({answeredCount}/{activeSet.total_mcqs})
                </button>
              )}
              <button
                onClick={handleRetake}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>আবার পরীক্ষা দিন</span>
              </button>
            </div>
          </div>
        </div>

        {/* Result Summary Banner when submitted */}
        {submitted && (
          <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-amber-200" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                    সেট সম্পন্ন হয়েছে!
                  </div>
                  <div className="text-xl sm:text-2xl font-black">
                    স্কোর: {score} / {activeSet.total_mcqs} ({Math.round((score / activeSet.total_mcqs) * 100)}%)
                  </div>
                  {setProg && (
                    <div className="text-xs text-emerald-100 mt-0.5">
                      সেরা স্কোর: {setProg.bestScore}/{setProg.total} • মোট প্রচেষ্টা: {setProg.attempts} বার
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-white text-emerald-800 hover:bg-emerald-50 shadow-sm cursor-pointer active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>🔄 আবার পরীক্ষা দিন (Retake Set)</span>
                </button>
                {nextSetMeta && (
                  <button
                    onClick={() => openSet(nextSetMeta.set_id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-900/30 hover:bg-slate-900/40 text-white border border-white/25 cursor-pointer active:scale-95"
                  >
                    <span>পরবর্তী সেট ({nextSetMeta.set_number}/21)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-4">
          {activeSet.questions.map((q, idx) => {
            const chosen = answers[q.id];
            const isRevealed = submitted || (instantMode && chosen !== undefined);
            const isCorrect = chosen === q.ans;

            return (
              <div
                key={q.id}
                className={`rounded-2xl p-4 sm:p-5 bg-white dark:bg-slate-900 border transition-all shadow-xs ${
                  q.is_engineering_twist
                    ? 'border-amber-400/70 dark:border-amber-500/40 ring-1 ring-amber-400/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Badges Row */}
                <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-black bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900">
                    Q{idx + 1}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                    {q.origin_badge}
                  </span>
                  {q.is_engineering_twist && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-extrabold bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40">
                      <Zap className="w-3 h-3 fill-current" />
                      <span>⚡ Engineering Special</span>
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {q.chapter}
                  </span>
                </div>

                {/* Question Stem */}
                <div className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-relaxed mb-3">
                  <MathText text={q.q} />
                </div>

                {/* 4 Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.opts.map((opt, oi) => {
                    const isSelected = chosen === oi;
                    const isRightOpt = oi === q.ans;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 hover:border-orange-400 dark:hover:border-orange-500 text-slate-800 dark:text-slate-200';
                    if (isRevealed) {
                      if (isRightOpt) {
                        cls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-500/40 font-bold';
                      } else if (isSelected && !isRightOpt) {
                        cls =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 ring-1 ring-rose-500/40';
                      } else {
                        cls =
                          'border-slate-200/70 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-slate-500 dark:text-slate-500';
                      }
                    } else if (isSelected) {
                      cls =
                        'border-orange-500 bg-orange-50 dark:bg-orange-950/40 text-orange-900 dark:text-orange-200 ring-1 ring-orange-500/40 font-bold';
                    }

                    return (
                      <button
                        key={oi}
                        onClick={() => handleSelectOption(q.id, oi)}
                        className={`text-left px-3 py-2.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-2 cursor-pointer ${cls}`}
                      >
                        <span className="shrink-0 w-5 h-5 rounded-md bg-white/80 dark:bg-slate-900/80 border border-current/20 flex items-center justify-center text-[11px] font-black mt-0.5">
                          {OPTION_LETTERS[oi]}
                        </span>
                        <span className="leading-snug">
                          <MathText text={opt} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Revealed Pedagogical Panel: 5-Sec Elimination Trick + Easy Solution + Trap Alert */}
                {isRevealed && (
                  <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-xs sm:text-[13px]">
                    <div className="flex items-center gap-1.5 font-extrabold">
                      {isCorrect ? (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          ✅ সঠিক উত্তর! ({OPTION_LETTERS[q.ans]})
                        </span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400">
                          ❌ ভুল হয়েছে — সঠিক উত্তর: {OPTION_LETTERS[q.ans]}
                        </span>
                      )}
                    </div>

                    {/* Option-Elimination / 5-Second Shortcut Trick */}
                    <div className="rounded-xl p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-300/60 dark:border-amber-800/50 text-amber-950 dark:text-amber-200">
                      <div className="font-extrabold text-amber-800 dark:text-amber-300 mb-0.5 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" />
                        <span>⚡ অপশন দেখে দাগানোর ট্রিক (5-Second Shortcut):</span>
                      </div>
                      <div className="leading-relaxed">
                        <MathText text={q.trick} />
                      </div>
                    </div>

                    {/* Easy Step-by-Step Solution */}
                    <div className="rounded-xl p-2.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300/60 dark:border-emerald-800/50 text-emerald-950 dark:text-emerald-200">
                      <div className="font-extrabold text-emerald-800 dark:text-emerald-300 mb-0.5 flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>✔ সহজ সমাধান:</span>
                      </div>
                      <div className="leading-relaxed">
                        <MathText text={q.exp} />
                      </div>
                    </div>

                    {/* Trap Alert */}
                    <div className="rounded-xl p-2.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-300/60 dark:border-rose-800/50 text-rose-950 dark:text-rose-200">
                      <div className="font-extrabold text-rose-800 dark:text-rose-300 mb-0.5 flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>⚠️ Trap Alert:</span>
                      </div>
                      <div className="leading-relaxed">
                        <MathText text={q.trap} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Submit / Retake Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            onClick={() => setActiveSetId(null)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            ← সব সেটে ফিরুন
          </button>
          <div className="flex items-center gap-2">
            {!submitted && (
              <button
                onClick={() => finalizeSet(activeSet, answers)}
                className="px-5 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-md cursor-pointer"
              >
                সেট সম্পন্ন ও সাবমিট করুন ({answeredCount}/{activeSet.total_mcqs})
              </button>
            )}
            {submitted && (
              <button
                onClick={handleRetake}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-extrabold bg-amber-500 text-white shadow-md cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>🔄 আবার পরীক্ষা দিন (Retake Set)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== MAIN 16-DAY DO OR DIE DASHBOARD ====================
  const dayPct = Math.round((selectedDayStats.completedMcqs / selectedDayMeta.total_mcqs) * 100);

  return (
    <div className="space-y-4 sm:space-y-5 pb-10">
      {/* 1. HERO PROGRESS HEADER */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 bg-gradient-to-br from-slate-900 via-rose-950 to-orange-950 text-white shadow-xl border border-orange-500/30">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black bg-orange-500/20 text-orange-300 border border-orange-400/30">
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>16-DAY FINAL SPRINT • 23 NOV – 08 DEC 2026 • ZERO REPEATS</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              🔥 DO OR DIE — {selectedDayMeta.label_bn} ({selectedDayMeta.label_en})
            </h1>
            <p className="text-xs sm:text-sm font-bold text-orange-100">
              আজকের DO OR DIE অগ্রগতি:{' '}
              <span className="text-amber-300 font-black">
                {selectedDayStats.completedMcqs} / {selectedDayMeta.total_mcqs} MCQ
              </span>{' '}
              •{' '}
              <span className="text-emerald-300 font-black">
                {selectedDayStats.completedSets} / {selectedDayMeta.total_sets} সেট সম্পন্ন
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <div className="px-3 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <div className="text-[10px] text-orange-200 font-semibold">মোট ১৬ দিনের প্রগ্রেস</div>
              <div className="text-sm font-black text-white">
                {total16DayCompletedMcqs.toLocaleString()} / {manifest.total_unique_mcqs.toLocaleString()} MCQ
              </div>
            </div>
            <div className="px-3 py-2 rounded-2xl bg-amber-500/20 backdrop-blur-md border border-amber-400/30">
              <div className="text-[10px] text-amber-200 font-semibold">Engineering Twist</div>
              <div className="text-sm font-black text-amber-300">
                ⚡ {manifest.engineering_twist_ratio}% BUET/CKRUET
              </div>
            </div>
          </div>
        </div>

        {/* Daily Progress Bar */}
        <div className="mt-4">
          <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${dayPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. 16-DAY DATE-WISE STRIP WITH TODAY & BACKLOG BADGES */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-orange-500" />
            <span>১৬ দিনের তারিখভিত্তিক শিডিউল (২৩ নভে – ০৮ ডিসে)</span>
          </span>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            প্রতিদিন ৪১৫ MCQ (২১ সেট)
          </span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {manifest.days.map((d) => {
            const st = getDayStats(d);
            const isSelected = d.day === selectedDayNum;
            const isComplete = st.completedSets === d.total_sets;

            return (
              <button
                key={d.day}
                onClick={() => {
                  setSelectedDayNum(d.day);
                  setActiveSetId(null);
                }}
                className={`shrink-0 min-w-[122px] p-2.5 rounded-2xl border text-left transition-all cursor-pointer active:scale-95 ${
                  isSelected
                    ? 'bg-gradient-to-br from-orange-600 to-rose-600 text-white border-orange-500 shadow-md shadow-orange-600/25'
                    : isComplete
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : st.hasBacklog
                    ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-orange-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-black">{d.label_en}</span>
                  {isComplete && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                </div>
                <div
                  className={`text-[10px] font-bold mt-1 ${
                    isSelected ? 'text-orange-100' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {st.completedSets}/{d.total_sets} সেট • {st.completedMcqs} MCQ
                </div>

                {st.isToday && (
                  <span
                    className={`inline-block mt-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-black ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-orange-500/15 text-orange-700 dark:text-orange-300'
                    }`}
                  >
                    🔥 আজকের মিশন
                  </span>
                )}
                {!st.isToday && st.hasBacklog && (
                  <span
                    className={`inline-flex items-center gap-0.5 mt-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-black ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    <AlertTriangle className="w-2.5 h-2.5" />
                    <span>⚠️ জমে থাকা বাকি</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. SUBJECT FILTER PILLS */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {SUBJECT_FILTERS.map((sf) => (
          <button
            key={sf.id}
            onClick={() => setSubjectFilter(sf.id)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border cursor-pointer ${
              subjectFilter === sf.id
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-orange-400'
            }`}
          >
            {sf.label}
          </button>
        ))}
      </div>

      {/* 4. LOADING / ERROR STATE */}
      {loadingDay && !currentDayData && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm font-bold text-slate-500 dark:text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
          <span>{selectedDayMeta.label_bn}-এর ৪১৫টি প্রশ্ন লোড হচ্ছে...</span>
        </div>
      )}

      {loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold">
          {loadError}
        </div>
      )}

      {/* 5. 21 MICRO-SETS GRID */}
      {currentDayData && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredSetsMeta.map((sm) => {
            const p = progress[sm.set_id];
            const isDone = Boolean(p?.completed);
            const isMix = sm.set_number === 21;

            return (
              <div
                key={sm.set_id}
                className={`rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3 shadow-xs hover:shadow-md ${
                  isDone
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/80 dark:border-emerald-800/60'
                    : isMix
                    ? 'bg-gradient-to-br from-indigo-50/80 to-purple-50/80 dark:from-indigo-950/30 dark:to-purple-950/30 border-indigo-300/80 dark:border-indigo-800/60'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-black bg-slate-900/10 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                      Set {String(sm.set_number).padStart(2, '0')} • {sm.subject}
                    </span>
                    <span className="text-[11px] font-extrabold text-orange-600 dark:text-orange-400">
                      {sm.total_mcqs} MCQ
                    </span>
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                    {sm.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {sm.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {sm.engineering_count > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                        <Zap className="w-3 h-3" />
                        <span>{sm.engineering_count} Engineering Twist</span>
                      </span>
                    )}
                    {isDone && p && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>
                          Best: {p.bestScore}/{p.total} ({p.attempts}x)
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => openSet(sm.set_id)}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                    isDone
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-700 hover:to-rose-700 text-white shadow-sm'
                  }`}
                >
                  {isDone ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>🔄 আবার পরীক্ষা দিন (Retake Set)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>পরীক্ষা শুরু করুন ({sm.total_mcqs} MCQ)</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
