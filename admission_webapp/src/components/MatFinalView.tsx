import React, { useState, useEffect, useMemo } from 'react';
import {
  Stethoscope,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  BookOpen,
  Zap,
  AlertTriangle,
  Eye,
  EyeOff,
  RotateCcw,
  Award,
  Check,
  ClipboardCheck,
  Sparkles,
  Search,
  Flame,
} from 'lucide-react';
import { MathText } from './MathText';
import { useSEO } from '../lib/seo';
import rawData from '../data/mat_final_master_2026.json';
import rawMatrix from '../data/mat_tricky_matrix_358.json';

interface MatFinalMCQ {
  id: string;
  num: number;
  subject: string;
  question: string;
  options: string[];
  ans: number;
  ansLetter: string;
  ref: string;
  optionAnalysis: string[];
  trap: string;
}

interface MatFinalBooster {
  id: string;
  num: number;
  category: string;
  title: string;
  detail: string;
  subpoints: string[];
}

interface MatFinalSegment {
  id: string;
  subject: string;
  title: string;
  title_bn: string;
  icon: string;
  color: 'emerald' | 'violet' | 'sky' | 'indigo' | 'amber' | 'rose' | string;
  is_principles: boolean;
  booster_label: string;
  mcq_count: number;
  booster_count: number;
  mcqs: MatFinalMCQ[];
  boosters: MatFinalBooster[];
}

interface MatFinalData {
  version: string;
  source: string;
  total_mcqs: number;
  total_boosters: number;
  total_principles: number;
  segments: MatFinalSegment[];
}

interface TrickyFact {
  id: string;
  num: number;
  section: string;
  title: string;
  detail: string;
  subpoints: string[];
}

interface TrickySubject {
  id: string;
  title: string;
  icon: string;
  color: string;
  count: number;
  cov24: string;
  cov25: string;
  facts: TrickyFact[];
}

interface TrickyMatrixData {
  version: string;
  total_facts: number;
  backtest_coverage: { mat_24_25: string; mat_25_26: string };
  subjects: TrickySubject[];
}

const DATA = rawData as MatFinalData;
const MATRIX = rawMatrix as TrickyMatrixData;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

const READ_STORAGE_KEY = 'mat_final_2026_read_boosters_v1';
const ANSWERS_STORAGE_KEY = 'mat_final_2026_answers_v1';
const MATRIX_STORAGE_KEY = 'mat_final_2026_tricky_matrix_v1';

const COLOR_STYLES: Record<
  string,
  {
    cardActive: string;
    cardIdle: string;
    badge: string;
    pillActive: string;
    accentText: string;
  }
> = {
  emerald: {
    cardActive:
      'bg-gradient-to-br from-emerald-600 to-teal-600 text-white border-emerald-400 shadow-lg shadow-emerald-600/25 ring-2 ring-emerald-300/60',
    cardIdle:
      'bg-white dark:bg-slate-900 border-emerald-200/80 dark:border-emerald-900/60 hover:border-emerald-400 text-slate-900 dark:text-white',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    pillActive: 'bg-emerald-600 text-white',
    accentText: 'text-emerald-600 dark:text-emerald-400',
  },
  violet: {
    cardActive:
      'bg-gradient-to-br from-violet-600 to-purple-600 text-white border-violet-400 shadow-lg shadow-violet-600/25 ring-2 ring-violet-300/60',
    cardIdle:
      'bg-white dark:bg-slate-900 border-violet-200/80 dark:border-violet-900/60 hover:border-violet-400 text-slate-900 dark:text-white',
    badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    pillActive: 'bg-violet-600 text-white',
    accentText: 'text-violet-600 dark:text-violet-400',
  },
  sky: {
    cardActive:
      'bg-gradient-to-br from-sky-600 to-cyan-600 text-white border-sky-400 shadow-lg shadow-sky-600/25 ring-2 ring-sky-300/60',
    cardIdle:
      'bg-white dark:bg-slate-900 border-sky-200/80 dark:border-sky-900/60 hover:border-sky-400 text-slate-900 dark:text-white',
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    pillActive: 'bg-sky-600 text-white',
    accentText: 'text-sky-600 dark:text-sky-400',
  },
  indigo: {
    cardActive:
      'bg-gradient-to-br from-indigo-600 to-blue-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/25 ring-2 ring-indigo-300/60',
    cardIdle:
      'bg-white dark:bg-slate-900 border-indigo-200/80 dark:border-indigo-900/60 hover:border-indigo-400 text-slate-900 dark:text-white',
    badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    pillActive: 'bg-indigo-600 text-white',
    accentText: 'text-indigo-600 dark:text-indigo-400',
  },
  amber: {
    cardActive:
      'bg-gradient-to-br from-amber-500 to-orange-600 text-white border-amber-300 shadow-lg shadow-amber-600/25 ring-2 ring-amber-300/60',
    cardIdle:
      'bg-white dark:bg-slate-900 border-amber-200/80 dark:border-amber-900/60 hover:border-amber-400 text-slate-900 dark:text-white',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    pillActive: 'bg-amber-600 text-white',
    accentText: 'text-amber-600 dark:text-amber-400',
  },
  rose: {
    cardActive:
      'bg-gradient-to-br from-rose-600 to-pink-600 text-white border-rose-400 shadow-lg shadow-rose-600/25 ring-2 ring-rose-300/60',
    cardIdle:
      'bg-white dark:bg-slate-900 border-rose-200/80 dark:border-rose-900/60 hover:border-rose-400 text-slate-900 dark:text-white',
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    pillActive: 'bg-rose-600 text-white',
    accentText: 'text-rose-600 dark:text-rose-400',
  },
};

/** Renders inline **bold** markdown fragments together with MathText */
const RichMathText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-extrabold text-slate-900 dark:text-white">
              <MathText text={part.slice(2, -2)} />
            </strong>
          );
        }
        return <MathText key={idx} text={part} />;
      })}
    </span>
  );
};

export const MatFinalView: React.FC = () => {
  useSEO({
    title: '🩺 MAT 2026-27 FINAL MASTER PACK | 120 MCQ + 170 Boosters',
    description:
      'Double-blind backtested MAT 2026-27 Final Master Pack: Biology 30, Chemistry 25, Physics 20, English 15, GK 2026 Updated 10, মানবিক দক্ষতা 20 — every question with 4-Option Sibling Analysis + 170 Rapid-Fire Boosters.',
    path: '/mat-final',
  });

  const [activeSegId, setActiveSegId] = useState<string>(DATA.segments[0]?.id || 'biology');
  const [subTab, setSubTab] = useState<'mcqs' | 'boosters' | 'matrix'>('mcqs');
  const [matrixSubjId, setMatrixSubjId] = useState<string>(MATRIX.subjects[0]?.id || 'biology');
  const [matrixQuery, setMatrixQuery] = useState<string>('');
  const [matrixPracticeMode, setMatrixPracticeMode] = useState<boolean>(false);
  const [matrixUnmemorizedOnly, setMatrixUnmemorizedOnly] = useState<boolean>(false);
  const [revealedMatrixIds, setRevealedMatrixIds] = useState<Record<string, boolean>>({});
  const [studyMode, setStudyMode] = useState<'practice' | 'exam'>('practice');
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const [examSubmitted, setExamSubmitted] = useState<Record<string, boolean>>({});
  const [peeked, setPeeked] = useState<Record<string, boolean>>({});
  const [boosterQuery, setBoosterQuery] = useState<string>('');

  const [memorizedFacts, setMemorizedFacts] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(MATRIX_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(ANSWERS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [readBoosters, setReadBoosters] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(READ_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // ignore
    }
  }, [answers]);

  useEffect(() => {
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(readBoosters));
    } catch {
      // ignore
    }
  }, [readBoosters]);

  useEffect(() => {
    try {
      localStorage.setItem(MATRIX_STORAGE_KEY, JSON.stringify(memorizedFacts));
    } catch {
      // ignore
    }
  }, [memorizedFacts]);

  const activeMatrixSubj = useMemo(
    () => MATRIX.subjects.find((s) => s.id === matrixSubjId) || MATRIX.subjects[0],
    [matrixSubjId]
  );

  const totalMemorizedAll = useMemo(
    () =>
      MATRIX.subjects.reduce(
        (acc, s) => acc + s.facts.filter((f) => memorizedFacts[f.id]).length,
        0
      ),
    [memorizedFacts]
  );

  const memorizedInMatrixSubj = useMemo(
    () => activeMatrixSubj.facts.filter((f) => memorizedFacts[f.id]).length,
    [activeMatrixSubj, memorizedFacts]
  );

  const filteredMatrixFacts = useMemo(() => {
    const q = matrixQuery.trim().toLowerCase();
    return activeMatrixSubj.facts.filter((f) => {
      if (matrixUnmemorizedOnly && memorizedFacts[f.id]) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.detail.toLowerCase().includes(q) ||
        f.section.toLowerCase().includes(q) ||
        f.subpoints.some((sp) => sp.toLowerCase().includes(q))
      );
    });
  }, [activeMatrixSubj, matrixQuery, matrixUnmemorizedOnly, memorizedFacts]);

  const toggleMatrixFact = (id: string) => {
    setMemorizedFacts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResetMatrixSubj = () => {
    setMemorizedFacts((prev) => {
      const next = { ...prev };
      for (const f of activeMatrixSubj.facts) delete next[f.id];
      return next;
    });
  };

  const activeSeg = useMemo(
    () => DATA.segments.find((s) => s.id === activeSegId) || DATA.segments[0],
    [activeSegId]
  );

  const isSegSubmitted = Boolean(examSubmitted[activeSeg.id]);

  // Score calculation for active segment (+1 correct, -0.25 wrong)
  const segStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of activeSeg.mcqs) {
      const picked = answers[q.id];
      if (picked !== undefined) {
        attempted++;
        if (picked === q.ans) correct++;
        else wrong++;
      }
    }
    const score = Number((correct - wrong * 0.25).toFixed(2));
    const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
    return { attempted, correct, wrong, skipped: activeSeg.mcqs.length - attempted, score, accuracy };
  }, [activeSeg, answers]);

  const readCountInSeg = useMemo(
    () => activeSeg.boosters.filter((b) => readBoosters[b.id]).length,
    [activeSeg, readBoosters]
  );

  const filteredBoosters = useMemo(() => {
    const q = boosterQuery.trim().toLowerCase();
    if (!q) return activeSeg.boosters;
    return activeSeg.boosters.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.detail.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.subpoints.some((sp) => sp.toLowerCase().includes(q))
    );
  }, [activeSeg, boosterQuery]);

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (studyMode === 'exam' && isSegSubmitted) return;
    if (studyMode === 'practice' && answers[qId] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleRetakeSegment = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      for (const q of activeSeg.mcqs) delete next[q.id];
      return next;
    });
    setPeeked((prev) => {
      const next = { ...prev };
      for (const q of activeSeg.mcqs) delete next[q.id];
      return next;
    });
    setExamSubmitted((prev) => ({ ...prev, [activeSeg.id]: false }));
    setShowAllAnswers(false);
  };

  const toggleBoosterRead = (id: string) => {
    setReadBoosters((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResetReadSeg = () => {
    setReadBoosters((prev) => {
      const next = { ...prev };
      for (const b of activeSeg.boosters) delete next[b.id];
      return next;
    });
  };

  const segColor = COLOR_STYLES[activeSeg.color] || COLOR_STYLES.emerald;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-5">
      {/* 1. VIP HERO HEADER */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-400/70 bg-gradient-to-br from-slate-950 via-emerald-950/90 to-teal-950 text-white p-5 sm:p-7 shadow-2xl shadow-emerald-950/30">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />
        <div className="relative space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 text-[11px] font-black">
              <Stethoscope className="w-3.5 h-3.5" />
              #1 FLAGSHIP VIP · MAT 2026-27
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-emerald-200 border border-emerald-400/30 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Double-Blind Backtested (15-23 → 24-25 &amp; 25-26)
            </span>
          </div>

          <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white">
            🩺 MAT 2026-27 FINAL MASTER PACK
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-3xl leading-relaxed">
            ১০০% রিয়েল Unmesh Medical Master QB (১,৯৯০টি বিগত MAT/DAT প্রশ্ন) থেকে এক্সট্র্যাক্ট ও ডাবল-ব্লাইন্ড ব্যাকটেস্টেড —{' '}
            <strong className="text-white">১২০টি প্যাটার্ন-ওয়াইজ MCQ</strong> (প্রতিটিতে ৪-অপশন সিবলিং বিশ্লেষণ ও ট্র্যাপ) +{' '}
            <strong className="text-white">১৭০টি র‍্যাপিড-ফায়ার বোল্ড-ফ্যাক্ট বুস্টার</strong> +{' '}
            <strong className="text-white">২০২৬ হালনাগাদ GK ও মানবিক দক্ষতা</strong>।
          </p>
        </div>
      </div>

      {/* 2. 6 LARGE COLOR-CODED SUBJECT SEGMENT CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3.5">
        {DATA.segments.map((seg) => {
          const st = COLOR_STYLES[seg.color] || COLOR_STYLES.emerald;
          const isActive = seg.id === activeSeg.id;
          const segAnswered = seg.mcqs.filter((q) => answers[q.id] !== undefined).length;
          const segRead = seg.boosters.filter((b) => readBoosters[b.id]).length;

          return (
            <button
              key={seg.id}
              onClick={() => {
                setActiveSegId(seg.id);
                setBoosterQuery('');
              }}
              className={`text-left rounded-2xl border p-3.5 sm:p-4 transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                isActive ? st.cardActive : st.cardIdle
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-2xl sm:text-3xl leading-none">{seg.icon}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    isActive ? 'bg-white/20 text-white' : st.badge
                  }`}
                >
                  {seg.mcq_count} MCQ
                </span>
              </div>
              <div className="mt-2.5">
                <div className="text-sm sm:text-base font-black leading-tight">{seg.title}</div>
                <div
                  className={`text-[11px] font-semibold mt-0.5 ${
                    isActive ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {seg.mcq_count} MCQ + {seg.booster_count}{' '}
                  {seg.is_principles ? 'Principles' : 'Boosters'}
                </div>
              </div>
              <div
                className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] font-bold ${
                  isActive
                    ? 'border-white/20 text-white/90'
                    : 'border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                <span>
                  Solved: {segAnswered}/{seg.mcq_count}
                </span>
                <span>
                  Read: {segRead}/{seg.booster_count}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. SUB-TABS (MCQs vs Rapid-Fire Boosters vs Top-85% Tricky Matrix 358) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSubTab('mcqs')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'mcqs'
                ? segColor.pillActive + ' shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>MCQs ({activeSeg.mcq_count})</span>
          </button>

          <button
            onClick={() => setSubTab('boosters')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'boosters'
                ? segColor.pillActive + ' shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>
              {activeSeg.is_principles
                ? `Core Principles (${activeSeg.booster_count})`
                : `⚡ Boosters (${activeSeg.booster_count})`}
            </span>
          </button>

          <button
            onClick={() => {
              setSubTab('matrix');
              if (MATRIX.subjects.some((s) => s.id === activeSeg.id)) {
                setMatrixSubjId(activeSeg.id);
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'matrix'
                ? 'bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-sm'
                : 'bg-orange-500/10 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-400/40 hover:bg-orange-500/20'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>🔥 Top-85% Tricky Matrix ({MATRIX.total_facts})</span>
          </button>
        </div>

        {/* Right Controls */}
        {subTab === 'mcqs' ? (
          <div className="flex flex-wrap items-center gap-2">
            {/* Practice vs Exam Mode */}
            <div className="inline-flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setStudyMode('practice')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                  studyMode === 'practice'
                    ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Practice
              </button>
              <button
                onClick={() => setStudyMode('exam')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                  studyMode === 'exam'
                    ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Exam (+1 / -0.25)
              </button>
            </div>

            {/* Show All Answers Toggle */}
            <button
              onClick={() => setShowAllAnswers((p) => !p)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                showAllAnswers
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/60'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {showAllAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showAllAnswers ? 'Hide Answers' : 'Show All Answers'}</span>
            </button>

            {/* Retake */}
            <button
              onClick={handleRetakeSegment}
              className="px-3 py-1.5 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake</span>
            </button>
          </div>
        ) : subTab === 'boosters' ? (
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              ✅ Read: {readCountInSeg}/{activeSeg.booster_count}
            </span>
            {readCountInSeg > 0 && (
              <button
                onClick={handleResetReadSeg}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="px-2.5 py-1 rounded-lg bg-orange-500/15 text-orange-700 dark:text-orange-300">
              🔥 Memorized: {totalMemorizedAll}/{MATRIX.total_facts}
            </span>
            {memorizedInMatrixSubj > 0 && (
              <button
                onClick={handleResetMatrixSubj}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
              >
                Reset {activeMatrixSubj.title}
              </button>
            )}
          </div>
        )}
      </div>

      {/* 4. MCQs TAB CONTENT */}
      {subTab === 'mcqs' && (
        <div className="space-y-4">
          {/* Live Scoreboard Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-900 dark:to-slate-950 text-white px-4 py-3 border border-slate-700/80">
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs sm:text-sm font-black">
                  {activeSeg.icon} {activeSeg.title} — {studyMode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
                </div>
                <div className="text-[11px] text-slate-300">
                  {studyMode === 'exam' && !isSegSubmitted
                    ? `Marked ${segStats.attempted}/${activeSeg.mcq_count} · Submit করলে +1 / −0.25 স্কোর ও ৪-অপশন বিশ্লেষণ দেখাবে`
                    : `Score: ${segStats.score} / ${activeSeg.mcq_count} · Correct: ${segStats.correct} · Wrong: ${segStats.wrong} · Accuracy: ${segStats.accuracy}%`}
                </div>
              </div>
            </div>

            {studyMode === 'exam' && !isSegSubmitted && (
              <button
                onClick={() => setExamSubmitted((prev) => ({ ...prev, [activeSeg.id]: true }))}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black shadow-md hover:brightness-110 cursor-pointer"
              >
                Submit Exam ({segStats.attempted}/{activeSeg.mcq_count})
              </button>
            )}
          </div>

          {/* Question Cards */}
          {activeSeg.mcqs.map((q) => {
            const picked = answers[q.id];
            const isPicked = picked !== undefined;
            const isRevealed =
              showAllAnswers ||
              Boolean(peeked[q.id]) ||
              (studyMode === 'practice' && isPicked) ||
              (studyMode === 'exam' && isSegSubmitted);

            return (
              <div
                key={q.id}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-6 shadow-xs space-y-4"
              >
                {/* Question Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black ${segColor.badge}`}
                    >
                      Q{q.num}
                    </span>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-relaxed">
                      <RichMathText text={q.question} />
                    </div>
                  </div>

                  {!isRevealed && (
                    <button
                      onClick={() => setPeeked((prev) => ({ ...prev, [q.id]: true }))}
                      className="shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                      title="এই প্রশ্নের উত্তর ও ৪-অপশন বিশ্লেষণ দেখুন"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Peek</span>
                    </button>
                  )}
                </div>

                {/* 4 Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, idx) => {
                    const isCorrectOpt = idx === q.ans;
                    const isUserPick = picked === idx;

                    let optStyle =
                      'bg-slate-50/90 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-400';

                    if (isRevealed) {
                      if (isCorrectOpt) {
                        optStyle =
                          'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-400/50';
                      } else if (isUserPick && !isCorrectOpt) {
                        optStyle =
                          'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200 ring-1 ring-rose-400/50';
                      } else {
                        optStyle =
                          'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 text-slate-500 dark:text-slate-400';
                      }
                    } else if (isUserPick) {
                      optStyle =
                        'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-900 dark:text-indigo-200 ring-1 ring-indigo-400/50';
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(q.id, idx)}
                        className={`text-left p-3 rounded-2xl border transition-all flex items-start gap-2.5 cursor-pointer active:scale-[0.99] ${optStyle}`}
                      >
                        <span
                          className={`shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black ${
                            isRevealed && isCorrectOpt
                              ? 'bg-emerald-600 text-white'
                              : isRevealed && isUserPick && !isCorrectOpt
                                ? 'bg-rose-600 text-white'
                                : isUserPick
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {LETTERS[idx]}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold leading-snug flex-1">
                          <RichMathText text={opt} />
                        </span>
                        {isRevealed && isCorrectOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {isRevealed && isUserPick && !isCorrectOpt && (
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Revealed Deep Analysis Section */}
                {isRevealed && (
                  <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                    {/* Correct Answer Banner + Ref Badge */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-400/40 px-3.5 py-2.5">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          সঠিক উত্তর: ({q.ansLetter}) <RichMathText text={q.options[q.ans]} />
                        </span>
                      </div>
                    </div>

                    {/* Ref Badge */}
                    <div className="flex items-start gap-2 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 px-3 py-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
                      <BookOpen className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-black text-indigo-700 dark:text-indigo-300">📚 Ref: </span>
                        <RichMathText text={q.ref} />
                      </div>
                    </div>

                    {/* 4-Option Sibling Analysis Cards */}
                    <div className="space-y-2">
                      <div className="text-[11px] sm:text-xs font-black uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                        <span>🔍 4-Option Sibling Analysis (১ প্রশ্নে ৪টি পাঠ্যবই ফ্যাক্ট)</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.optionAnalysis.map((analysisText, aIdx) => {
                          const isAnsCard = aIdx === q.ans;
                          return (
                            <div
                              key={aIdx}
                              className={`rounded-2xl p-3 border text-xs leading-relaxed ${
                                isAnsCard
                                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-800/80 text-slate-800 dark:text-slate-200'
                                  : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/70 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <span
                                  className={`shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                                    isAnsCard
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {LETTERS[aIdx]}
                                </span>
                                <div className="min-w-0">
                                  <RichMathText text={analysisText} />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Must-Know Bold Line / Trap */}
                    <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700/60 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-black text-amber-700 dark:text-amber-300">
                          ⚡ Must-Know Bold Line / Trap:{' '}
                        </span>
                        <RichMathText text={q.trap} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 5. RAPID-FIRE BOOSTERS / PRINCIPLES TAB CONTENT */}
      {subTab === 'boosters' && (
        <div className="space-y-4">
          {/* Header + Progress Bar + Search */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  {activeSeg.icon} {activeSeg.booster_label}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  পড়া শেষ হলে প্রতিটি কার্ডে টিক (Mark Read) দিন — রিভিশন প্রগ্রেস স্বয়ংক্রিয়ভাবে সেভ থাকবে।
                </p>
              </div>
              <div className="relative sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={boosterQuery}
                  onChange={(e) => setBoosterQuery(e.target.value)}
                  placeholder="বুস্টার খুঁজুন..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
                style={{
                  width: `${
                    activeSeg.booster_count
                      ? Math.round((readCountInSeg / activeSeg.booster_count) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Booster Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredBoosters.map((b) => {
              const isRead = Boolean(readBoosters[b.id]);
              return (
                <div
                  key={b.id}
                  onClick={() => toggleBoosterRead(b.id)}
                  className={`rounded-2xl border p-4 transition-all cursor-pointer select-none ${
                    isRead
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400/70 dark:border-emerald-700/70'
                      : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${
                          isRead ? 'bg-emerald-600 text-white' : segColor.badge
                        }`}
                      >
                        {b.num}
                      </span>
                      <div className="min-w-0 space-y-1">
                        {b.category && (
                          <div className="text-[10px] font-black uppercase tracking-wide text-slate-400">
                            {b.category}
                          </div>
                        )}
                        <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
                          <MathText text={b.title} />
                        </div>
                        {b.detail && (
                          <div className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                            <RichMathText text={b.detail} />
                          </div>
                        )}
                        {b.subpoints && b.subpoints.length > 0 && (
                          <ul className="mt-2 space-y-1.5 pl-1">
                            {b.subpoints.map((sp, spIdx) => (
                              <li
                                key={spIdx}
                                className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-1.5"
                              >
                                <span className="text-emerald-500 font-black">•</span>
                                <RichMathText text={sp} />
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBoosterRead(b.id);
                      }}
                      className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                        isRead
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 hover:border-emerald-500'
                      }`}
                      title={isRead ? 'পড়া হয়েছে (আনমার্ক করুন)' : 'Mark Read'}
                      aria-label="Toggle Read"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. TOP-85% TRICKY MATRIX (358 FACTS) TAB CONTENT */}
      {subTab === 'matrix' && (
        <div className="space-y-4">
          {/* Subject Filter Pills + Backtest Coverage Badge + Search */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-orange-200/80 dark:border-orange-900/50 p-4 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span>Top-85% Tricky Fact Matrix ({MATRIX.total_facts} Facts · 0 Trivial)</span>
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Backtested real coverage: <strong className="text-emerald-600 dark:text-emerald-400">MAT 24-25 = {MATRIX.backtest_coverage.mat_24_25}</strong> ·{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">MAT 25-26 = {MATRIX.backtest_coverage.mat_25_26}</strong> (3-Day Memorization Drill)
                </p>
              </div>
              <div className="relative sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={matrixQuery}
                  onChange={(e) => setMatrixQuery(e.target.value)}
                  placeholder="টপিক, সংখ্যা বা সূত্র খুঁজুন..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* 4 Subject Switcher Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MATRIX.subjects.map((ms) => {
                const isAct = ms.id === activeMatrixSubj.id;
                const st = COLOR_STYLES[ms.color] || COLOR_STYLES.emerald;
                const memCnt = ms.facts.filter((f) => memorizedFacts[f.id]).length;
                return (
                  <button
                    key={ms.id}
                    onClick={() => {
                      setMatrixSubjId(ms.id);
                      setMatrixQuery('');
                    }}
                    className={`text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer active:scale-[0.98] ${
                      isAct ? st.cardActive : st.cardIdle
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-black">
                        {ms.icon} {ms.title}
                      </span>
                      <span
                        className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                          isAct ? 'bg-white/20 text-white' : st.badge
                        }`}
                      >
                        {ms.count}
                      </span>
                    </div>
                    <div
                      className={`text-[10px] font-semibold mt-1 flex items-center justify-between ${
                        isAct ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <span>
                        Done: {memCnt}/{ms.count}
                      </span>
                      <span>24-25: {ms.cov24}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Subject Memorization Progress Bar + Active-Recall Controls */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMatrixPracticeMode((v) => !v);
                    setRevealedMatrixIds({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer active:scale-95 ${
                    matrixPracticeMode
                      ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white border-orange-500 shadow-sm'
                      : 'bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-800 hover:bg-orange-100'
                  }`}
                >
                  {matrixPracticeMode ? '🧠 Self-Test চালু আছে (উত্তর লুকানো)' : '🧠 Self-Test প্র্যাকটিস চালু করো'}
                </button>
                <button
                  type="button"
                  onClick={() => setMatrixUnmemorizedOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                    matrixUnmemorizedOnly
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-orange-400'
                  }`}
                >
                  🔁 শুধু না-পারাগুলো ({activeMatrixSubj.count - memorizedInMatrixSubj})
                </button>
              </div>
              <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span>
                  {activeMatrixSubj.icon} {activeMatrixSubj.title} Memorized: {memorizedInMatrixSubj}/{activeMatrixSubj.count}
                </span>
                <span>
                  {activeMatrixSubj.count
                    ? Math.round((memorizedInMatrixSubj / activeMatrixSubj.count) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-rose-500 transition-all duration-300"
                  style={{
                    width: `${
                      activeMatrixSubj.count
                        ? Math.round((memorizedInMatrixSubj / activeMatrixSubj.count) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Tricky Fact Cards — Grouped by Chapter with Clean Bullet Formatting */}
          {(() => {
            const groups: { section: string; items: TrickyFact[] }[] = [];
            for (const f of filteredMatrixFacts) {
              const sec = f.section?.trim() || `${activeMatrixSubj.title} Core List`;
              const last = groups[groups.length - 1];
              if (last && last.section === sec) {
                last.items.push(f);
              } else {
                groups.push({ section: sec, items: [f] });
              }
            }
            const splitDetailLines = (txt: string): string[] => {
              if (!txt || !txt.includes(';')) return [txt];
              const parts: string[] = [];
              let cur = '';
              let inMath = false;
              for (let i = 0; i < txt.length; i++) {
                const ch = txt[i];
                if (ch === '$') inMath = !inMath;
                if (ch === ';' && !inMath) {
                  if (cur.trim()) parts.push(cur.trim());
                  cur = '';
                } else {
                  cur += ch;
                }
              }
              if (cur.trim()) parts.push(cur.trim());
              return parts.length > 1 ? parts : [txt];
            };

            return (
              <div className="space-y-5">
                {groups.map((grp) => (
                  <div key={grp.section} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-500/15 via-amber-500/10 to-transparent border-l-4 border-orange-500">
                      <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-amber-200">
                        📂 {grp.section}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                        {grp.items.length} টি
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {grp.items.map((f) => {
                        const isMem = Boolean(memorizedFacts[f.id]);
                        const isRevealed = !matrixPracticeMode || Boolean(revealedMatrixIds[f.id]);
                        const mStyle = COLOR_STYLES[activeMatrixSubj.color] || COLOR_STYLES.emerald;
                        const detailLines = f.detail ? splitDetailLines(f.detail) : [];
                        return (
                          <div
                            key={f.id}
                            onClick={() => {
                              if (matrixPracticeMode) {
                                setRevealedMatrixIds((prev) => ({ ...prev, [f.id]: !prev[f.id] }));
                              } else {
                                toggleMatrixFact(f.id);
                              }
                            }}
                            className={`rounded-2xl border p-4 transition-all cursor-pointer select-none shadow-xs ${
                              isMem
                                ? 'bg-emerald-50/75 dark:bg-emerald-950/30 border-emerald-400/75 dark:border-emerald-700/70'
                                : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-700'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                <span
                                  className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black mt-0.5 ${
                                    isMem ? 'bg-emerald-600 text-white' : mStyle.badge
                                  }`}
                                >
                                  {f.num}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="text-[15px] sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                                    <RichMathText text={f.title} />
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleMatrixFact(f.id);
                                }}
                                className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                                  isMem
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 hover:border-emerald-500'
                                }`}
                                title={isMem ? 'মুখস্থ হয়েছে (আনমার্ক করুন)' : 'Mark Memorized'}
                                aria-label="Mark Memorized"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {!isRevealed ? (
                              <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-orange-50/80 dark:bg-orange-950/25 border border-dashed border-orange-300 dark:border-orange-800 text-xs font-bold text-orange-700 dark:text-orange-300">
                                🧠 আগে মনে মনে উত্তর/সূত্র ভাবো — তারপর ট্যাপ করে মিলিয়ে নাও
                              </div>
                            ) : (
                              (detailLines.length > 0 || (f.subpoints && f.subpoints.length > 0)) && (
                                <div className="mt-3 rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 p-3 space-y-2">
                                  {detailLines.length === 1 ? (
                                    <div className="text-[13.5px] sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                                      <RichMathText text={detailLines[0]} />
                                    </div>
                                  ) : detailLines.length > 1 ? (
                                    <ul className="space-y-1.5">
                                      {detailLines.map((line, lIdx) => (
                                        <li
                                          key={lIdx}
                                          className="text-[13.5px] sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-2"
                                        >
                                          <span className="text-orange-500 font-black mt-0.5 shrink-0">▸</span>
                                          <span className="min-w-0">
                                            <RichMathText text={line} />
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  ) : null}

                                  {f.subpoints && f.subpoints.length > 0 && (
                                    <ul className="space-y-1.5 pt-1">
                                      {f.subpoints.map((sp, spIdx) => (
                                        <li
                                          key={spIdx}
                                          className="text-[13.5px] sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-2"
                                        >
                                          <span className="text-emerald-500 font-black mt-0.5 shrink-0">•</span>
                                          <span className="min-w-0">
                                            <RichMathText text={sp} />
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
