import React, { useState, useEffect, useMemo } from 'react';
import {
  Crown,
  Clock,
  RotateCcw,
  CheckCircle2,
  XCircle,
  BookOpen,
  Zap,
  AlertTriangle,
  PenTool,
  ShieldCheck,
  Award,
  Eye,
  EyeOff,
  Play,
  Flag,
} from 'lucide-react';
import { MathText } from './MathText';
import { useSEO } from '../lib/seo';
import rawData from '../data/du_sure_shot_final.json';

interface SureShotMCQ {
  id: string;
  num: number;
  source_id: string;
  source_bank: string;
  subject: 'Physics' | 'Chemistry' | 'Higher Math' | 'Biology';
  topic: string;
  ref: string;
  q: string;
  opts: string[];
  ans: number;
  trick: string;
  solution: string;
  trap: string;
}

interface SureShotWritten {
  id: string;
  num: number;
  source_bank: string;
  subject: 'Physics' | 'Chemistry' | 'Higher Math' | 'Biology';
  topic: string;
  ref: string;
  marks: number;
  question: string;
  model_answer: string;
  rubric: string;
  trap: string;
}

interface SureShotDataset {
  meta: {
    id: string;
    title: string;
    subtitle: string;
    total_mcqs: number;
    total_written: number;
    mcq_marks: number;
    written_marks: number;
    total_marks: number;
    mcq_duration_minutes: number;
    written_duration_minutes: number;
    negative_marking: number;
    sources: string[];
  };
  mcqs: SureShotMCQ[];
  written: SureShotWritten[];
}

const DATA = rawData as SureShotDataset;
const SUBJECTS = ['All', 'Physics', 'Chemistry', 'Higher Math', 'Biology'] as const;
type SubjectFilter = (typeof SUBJECTS)[number];

const SUBJ_META: Record<string, { bn: string; icon: string; badge: string }> = {
  Physics: {
    bn: 'পদার্থবিজ্ঞান',
    icon: '⚛️',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  Chemistry: {
    bn: 'রসায়ন',
    icon: '🧪',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  'Higher Math': {
    bn: 'উচ্চতর গণিত',
    icon: '📐',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  },
  Biology: {
    bn: 'জীববিজ্ঞান',
    icon: '🧬',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
};

const OPT_LABELS = ['ক', 'খ', 'গ', 'ঘ'];
const BEST_SCORE_KEY = 'ac_du_sure_shot_best_v1';

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const SureShotView: React.FC = () => {
  useSEO({
    title: "👑 DU Final 1 Master Set (60 MCQ + 16 Written) | Admission Crack 2026",
    description:
      "১০০% রিয়েল DU Mastery PDF ও ভেরিফায়েড ব্যাংক থেকে সংকলিত ঢাবি 'ক' ইউনিটের চূড়ান্ত মাস্টার সেট — ৬০ MCQ + ১৬ লিখিত, রেফারেন্স, ৫-সেকেন্ড ট্রিক ও ট্র্যাপসহ।",
    path: '/sure-shot',
  });

  const [activeTab, setActiveTab] = useState<'mcq' | 'written'>('mcq');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('All');
  const [runnerMode, setRunnerMode] = useState<'practice' | 'exam'>('practice');

  // MCQ Runner state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(DATA.meta.mcq_duration_minutes * 60);
  const [attemptCount, setAttemptCount] = useState(1);
  const [bestScore, setBestScore] = useState<number | null>(() => {
    try {
      const v = localStorage.getItem(BEST_SCORE_KEY);
      return v !== null ? Number(v) : null;
    } catch {
      return null;
    }
  });

  // Written section state
  const [revealedWritten, setRevealedWritten] = useState<Record<string, boolean>>({});
  const [writtenDrafts, setWrittenDrafts] = useState<Record<string, string>>({});
  const [writtenChecked, setWrittenChecked] = useState<Record<string, boolean>>({});

  // Countdown timer for Exam Mode
  useEffect(() => {
    if (runnerMode !== 'exam' || !examStarted || submitted) return;
    if (secondsLeft <= 0) {
      setSubmitted(true);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [runnerMode, examStarted, submitted, secondsLeft]);

  const filteredMcqs = useMemo(
    () =>
      subjectFilter === 'All'
        ? DATA.mcqs
        : DATA.mcqs.filter((q) => q.subject === subjectFilter),
    [subjectFilter]
  );

  const filteredWritten = useMemo(
    () =>
      subjectFilter === 'All'
        ? DATA.written
        : DATA.written.filter((w) => w.subject === subjectFilter),
    [subjectFilter]
  );

  // Live MCQ scoring (DU 'Ka' exact: +1 correct, -0.25 wrong)
  const scoreStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    const bySubj: Record<string, { correct: number; wrong: number; total: number }> = {
      Physics: { correct: 0, wrong: 0, total: 15 },
      Chemistry: { correct: 0, wrong: 0, total: 15 },
      'Higher Math': { correct: 0, wrong: 0, total: 15 },
      Biology: { correct: 0, wrong: 0, total: 15 },
    };

    for (const q of DATA.mcqs) {
      const picked = answers[q.id];
      if (picked === undefined) continue;
      if (picked === q.ans) {
        correct++;
        bySubj[q.subject].correct++;
      } else {
        wrong++;
        bySubj[q.subject].wrong++;
      }
    }
    const attempted = correct + wrong;
    const net = Number((correct - wrong * DATA.meta.negative_marking).toFixed(2));
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { correct, wrong, attempted, unanswered: DATA.mcqs.length - attempted, net, accuracy, bySubj };
  }, [answers]);

  // Persist best score when submitted or all 60 answered in practice mode
  useEffect(() => {
    if (submitted || scoreStats.attempted === DATA.mcqs.length) {
      setBestScore((prev) => {
        const next = prev === null ? scoreStats.net : Math.max(prev, scoreStats.net);
        try {
          localStorage.setItem(BEST_SCORE_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
  }, [submitted, scoreStats.attempted, scoreStats.net]);

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (runnerMode === 'practice') {
      if (answers[qId] !== undefined) return;
      setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    } else {
      if (submitted) return;
      if (!examStarted) setExamStarted(true);
      setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setExamStarted(false);
    setSecondsLeft(DATA.meta.mcq_duration_minutes * 60);
    setAttemptCount((c) => c + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchRunnerMode = (nextMode: 'practice' | 'exam') => {
    if (nextMode === runnerMode) return;
    setRunnerMode(nextMode);
    setAnswers({});
    setSubmitted(false);
    setExamStarted(false);
    setSecondsLeft(DATA.meta.mcq_duration_minutes * 60);
  };

  const writtenDoneCount = Object.values(writtenChecked).filter(Boolean).length;
  const writtenEstimatedMarks = Number((writtenDoneCount * 2.5).toFixed(1));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-4 sm:pt-6 space-y-5">
        {/* VIP WAR-ROOM HERO HEADER */}
        <section className="relative overflow-hidden rounded-3xl border border-amber-500/40 bg-gradient-to-br from-slate-900 via-zinc-950 to-amber-950/40 p-5 sm:p-7 shadow-2xl shadow-amber-900/20">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-2.5">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-[11px] font-black tracking-wide shadow-sm">
                  <Crown className="w-3.5 h-3.5 fill-current" />
                  FLAGSHIP VIP WAR-ROOM
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  100% Real PDF + Bank • 0 Fake
                </span>
              </div>

              <h1 className="text-xl sm:text-3xl font-black tracking-tight text-amber-300 leading-tight">
                {DATA.meta.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                {DATA.meta.subtitle}
              </p>
            </div>

            {/* Key Blueprint Stats */}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5 shrink-0">
              <div className="rounded-2xl bg-slate-900/90 border border-amber-500/25 px-3 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-black text-amber-300">60</div>
                <div className="text-[10px] font-bold text-slate-400">MCQ (15×4)</div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-amber-500/25 px-3 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-black text-amber-300">16</div>
                <div className="text-[10px] font-bold text-slate-400">Written (4×4)</div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-amber-500/25 px-3 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-black text-emerald-400">
                  {bestScore !== null ? bestScore : '—'}
                </div>
                <div className="text-[10px] font-bold text-slate-400">Best / 60</div>
              </div>
            </div>
          </div>

          {/* Verified Sources Pill Strip */}
          <div className="relative mt-4 pt-3.5 border-t border-amber-500/20 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <span className="font-bold text-amber-400/90">📚 Verified Sources:</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              Physics Mastery PDF (15-26)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              Chemistry Mastery PDF (15-26)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              Higher Math Mastery PDF (15-26)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              DU Bio Masterbook (2026-27)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              Varsity + Paper Final Banks
            </span>
          </div>
        </section>

        {/* PRIMARY SECTION TABS: 60 MCQ vs 16 WRITTEN */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setActiveTab('mcq')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'mcq'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>🎯 60 MCQs ({scoreStats.attempted}/60)</span>
            </button>
            <button
              onClick={() => setActiveTab('written')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'written'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <PenTool className="w-4 h-4" />
              <span>✍️ DU Written ({writtenDoneCount}/16)</span>
            </button>
          </div>

          {/* Unlimited Retake + Mode Toggle */}
          {activeTab === 'mcq' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold">
                <button
                  onClick={() => handleSwitchRunnerMode('practice')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    runnerMode === 'practice'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Practice (Instant Trick)
                </button>
                <button
                  onClick={() => handleSwitchRunnerMode('exam')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    runnerMode === 'exam'
                      ? 'bg-rose-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Exam (45m Timer)
                </button>
              </div>

              <button
                onClick={handleRetake}
                className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 text-xs font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                title="Unlimited Retake"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake #{attemptCount + 1}</span>
              </button>
            </div>
          )}
        </div>

        {/* SUBJECT FILTER STRIP */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {SUBJECTS.map((subj) => {
            const isActive = subjectFilter === subj;
            const meta = SUBJ_META[subj];
            const count =
              activeTab === 'mcq'
                ? subj === 'All'
                  ? 60
                  : 15
                : subj === 'All'
                  ? 16
                  : 4;
            return (
              <button
                key={subj}
                onClick={() => setSubjectFilter(subj)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-amber-500/40'
                }`}
              >
                <span>{meta ? meta.icon : '👑'}</span>
                <span>{meta ? `${subj} (${meta.bn})` : 'All Subjects'}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                    isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: 60-MCQ WAR-ROOM RUNNER ==================== */}
        {activeTab === 'mcq' && (
          <div className="space-y-4">
            {/* STICKY LIVE SCOREBOARD BAR */}
            <div className="sticky top-14 z-30 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-amber-500/30 p-3 sm:p-4 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs">
                <div>
                  <span className="text-slate-400">Attempted: </span>
                  <span className="font-black text-white">{scoreStats.attempted}/60</span>
                </div>
                {(runnerMode === 'practice' || submitted) && (
                  <>
                    <div className="text-emerald-400 font-black">✓ {scoreStats.correct}</div>
                    <div className="text-rose-400 font-black">✗ {scoreStats.wrong}</div>
                    <div className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black">
                      Net: {scoreStats.net} / 60 ({scoreStats.accuracy}%)
                    </div>
                  </>
                )}
              </div>

              {runnerMode === 'exam' && (
                <div className="flex items-center gap-2.5">
                  <div
                    className={`px-3 py-1.5 rounded-xl font-mono text-xs sm:text-sm font-black flex items-center gap-1.5 border ${
                      secondsLeft < 300
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                        : 'bg-slate-800 text-amber-300 border-slate-700'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {formatTimer(secondsLeft)}
                  </div>

                  {!examStarted && !submitted && (
                    <button
                      onClick={() => setExamStarted(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Start Timer
                    </button>
                  )}

                  {!submitted && (
                    <button
                      onClick={() => setSubmitted(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" /> Submit Exam
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* EXAM RESULT SCORECARD */}
            {submitted && (
              <div className="rounded-3xl bg-gradient-to-br from-emerald-950/70 via-slate-900 to-amber-950/40 border border-amber-500/40 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-amber-300">
                        DU Final Master Set Scorecard (Attempt #{attemptCount})
                      </h2>
                      <p className="text-xs text-slate-300">
                        নেগেটিভ মার্কিং (−০.২৫) বাদে তোমার চূড়ান্ত MCQ স্কোর
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-emerald-400">
                      {scoreStats.net} <span className="text-sm text-slate-400">/ 60</span>
                    </div>
                    <div className="text-xs text-amber-300 font-bold">
                      Accuracy: {scoreStats.accuracy}% • Unanswered: {scoreStats.unanswered}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(['Physics', 'Chemistry', 'Higher Math', 'Biology'] as const).map((s) => {
                    const st = scoreStats.bySubj[s];
                    const sNet = Number((st.correct - st.wrong * 0.25).toFixed(2));
                    return (
                      <div
                        key={s}
                        className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 space-y-1"
                      >
                        <div className="text-xs font-bold text-slate-300">
                          {SUBJ_META[s].icon} {s}
                        </div>
                        <div className="text-lg font-black text-amber-300">{sNet} / 15</div>
                        <div className="text-[11px] text-slate-400">
                          ✓ {st.correct} • ✗ {st.wrong}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MCQ QUESTION CARDS */}
            <div className="space-y-4">
              {filteredMcqs.map((q) => {
                const picked = answers[q.id];
                const isAnswered = picked !== undefined;
                const showFeedback =
                  (runnerMode === 'practice' && isAnswered) ||
                  (runnerMode === 'exam' && submitted);
                const isCorrect = picked === q.ans;
                const sMeta = SUBJ_META[q.subject];

                return (
                  <article
                    key={q.id}
                    className={`rounded-3xl border p-4 sm:p-6 transition-all space-y-4 ${
                      showFeedback
                        ? isCorrect
                          ? 'bg-slate-900/95 border-emerald-500/40'
                          : isAnswered
                            ? 'bg-slate-900/95 border-rose-500/40'
                            : 'bg-slate-900/95 border-amber-500/30'
                        : 'bg-slate-900/90 border-slate-800 hover:border-amber-500/30'
                    }`}
                  >
                    {/* Card Top Metadata + Mandatory Verifiable Ref Badge */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-black">
                            Q{String(q.num).padStart(2, '0')}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${sMeta.badge}`}
                          >
                            {sMeta.icon} {q.subject} • {q.topic}
                          </span>
                        </div>
                        {showFeedback && (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black ${
                              isCorrect
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : isAnswered
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> সঠিক (+1.00)
                              </>
                            ) : isAnswered ? (
                              <>
                                <XCircle className="w-3.5 h-3.5" /> ভুল (−0.25)
                              </>
                            ) : (
                              'অনুত্তরিত (0.00)'
                            )}
                          </span>
                        )}
                      </div>

                      {/* Mandatory Verifiable Reference */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] sm:text-xs font-bold text-amber-300">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>📚 Ref: {q.ref}</span>
                      </div>
                    </div>

                    {/* Question Stem */}
                    <div className="text-sm sm:text-base font-bold text-white leading-relaxed">
                      <MathText text={q.q} />
                    </div>

                    {/* 4 Options */}
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {q.opts.map((opt, idx) => {
                        const isPicked = picked === idx;
                        const isRightOpt = idx === q.ans;
                        let optStyle =
                          'bg-slate-950/70 border-slate-800 text-slate-200 hover:border-amber-400/50 hover:bg-slate-800/70';

                        if (showFeedback) {
                          if (isRightOpt) {
                            optStyle =
                              'bg-emerald-500/20 border-emerald-400 text-emerald-100 ring-1 ring-emerald-400/50';
                          } else if (isPicked && !isRightOpt) {
                            optStyle =
                              'bg-rose-500/20 border-rose-400 text-rose-100 ring-1 ring-rose-400/50';
                          } else {
                            optStyle = 'bg-slate-950/40 border-slate-800/60 text-slate-500';
                          }
                        } else if (isPicked) {
                          optStyle =
                            'bg-amber-500/20 border-amber-400 text-amber-100 ring-1 ring-amber-400/50';
                        }

                        return (
                          <button
                            key={idx}
                            onClick={() => handleSelectOption(q.id, idx)}
                            disabled={
                              (runnerMode === 'practice' && isAnswered) ||
                              (runnerMode === 'exam' && submitted)
                            }
                            className={`text-left p-3 sm:p-3.5 rounded-2xl border transition-all flex items-start gap-2.5 text-xs sm:text-sm font-semibold cursor-pointer disabled:cursor-default ${optStyle}`}
                          >
                            <span className="w-6 h-6 rounded-lg bg-slate-800/90 text-amber-300 flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                              {OPT_LABELS[idx]}
                            </span>
                            <span className="flex-1 leading-snug">
                              <MathText text={opt} />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* 3-PART EXAM BREAKDOWN (Trick + Solution + Trap) */}
                    {showFeedback && (
                      <div className="pt-3 border-t border-slate-800 grid gap-2.5 text-xs sm:text-sm">
                        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5">
                          <div className="font-black text-amber-300 flex items-center gap-1.5 mb-1">
                            <Zap className="w-4 h-4" /> ⚡ 5-Sec Option Trick
                          </div>
                          <div className="text-slate-200 leading-relaxed">
                            <MathText text={q.trick} />
                          </div>
                        </div>

                        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3.5">
                          <div className="font-black text-emerald-300 flex items-center gap-1.5 mb-1">
                            <CheckCircle2 className="w-4 h-4" /> ✔ Step-by-Step Solution (Calculator-Free)
                          </div>
                          <div className="text-slate-200 leading-relaxed">
                            <MathText text={q.solution} />
                          </div>
                        </div>

                        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3.5">
                          <div className="font-black text-rose-300 flex items-center gap-1.5 mb-1">
                            <AlertTriangle className="w-4 h-4" /> ⚠️ Common Trap
                          </div>
                          <div className="text-slate-200 leading-relaxed">
                            <MathText text={q.trap} />
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: 16-QUESTION DU WRITTEN SECTION ==================== */}
        {activeTab === 'written' && (
          <div className="space-y-4">
            {/* Written Header Strip */}
            <div className="rounded-2xl bg-slate-900 border border-amber-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-black text-amber-300">
                  ✍️ DU 'Ka' Unit Written Section — ১৬টি প্রশ্ন × ২.৫ = ৪০ নম্বর (৪৫ মিনিট)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  প্রতিটি বিষয় থেকে ৪টি করে (Physics 4 + Chemistry 4 + Higher Math 4 + Biology 4)। কোনো প্রশ্ন খালি রেখো না!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black">
                  Completed: {writtenDoneCount}/16 (~{writtenEstimatedMarks} / 40 marks)
                </span>
                <button
                  onClick={() => {
                    const allOpen = filteredWritten.every((w) => revealedWritten[w.id]);
                    const next: Record<string, boolean> = { ...revealedWritten };
                    for (const w of filteredWritten) next[w.id] = !allOpen;
                    setRevealedWritten(next);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-black cursor-pointer hover:bg-amber-500/25"
                >
                  {filteredWritten.every((w) => revealedWritten[w.id])
                    ? 'Hide All Answers'
                    : 'Show All Model Answers'}
                </button>
              </div>
            </div>

            {/* Written Cards */}
            <div className="space-y-4">
              {filteredWritten.map((w) => {
                const isOpen = Boolean(revealedWritten[w.id]);
                const isDone = Boolean(writtenChecked[w.id]);
                const sMeta = SUBJ_META[w.subject];

                return (
                  <article
                    key={w.id}
                    className={`rounded-3xl border p-4 sm:p-6 space-y-4 transition-all ${
                      isDone
                        ? 'bg-slate-900/95 border-emerald-500/40'
                        : 'bg-slate-900/90 border-slate-800 hover:border-amber-500/30'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-black">
                            W{String(w.num).padStart(2, '0')} • {w.marks} Marks
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${sMeta.badge}`}
                          >
                            {sMeta.icon} {w.subject} • {w.topic}
                          </span>
                        </div>

                        <button
                          onClick={() =>
                            setWrittenChecked((prev) => ({ ...prev, [w.id]: !prev[w.id] }))
                          }
                          className={`px-3 py-1 rounded-full text-[11px] font-black border cursor-pointer transition-all ${
                            isDone
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-amber-400/50'
                          }`}
                        >
                          {isDone ? '✓ Mastered (+2.5)' : 'Mark Mastered'}
                        </button>
                      </div>

                      {/* Mandatory Verifiable Reference */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] sm:text-xs font-bold text-amber-300">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>📚 Ref: {w.ref}</span>
                      </div>
                    </div>

                    {/* Written Problem */}
                    <div className="text-sm sm:text-base font-bold text-white leading-relaxed">
                      <MathText text={w.question} />
                    </div>

                    {/* Quick Practice Scratchpad */}
                    <textarea
                      value={writtenDrafts[w.id] || ''}
                      onChange={(e) =>
                        setWrittenDrafts((prev) => ({ ...prev, [w.id]: e.target.value }))
                      }
                      rows={3}
                      placeholder="এখানে রাফ/মূল সূত্র ও ধাপগুলো লিখে অনুশীলন করো (ঐচ্ছিক)..."
                      className="w-full rounded-2xl bg-slate-950/80 border border-slate-800 focus:border-amber-500/50 focus:outline-none p-3 text-xs sm:text-sm text-slate-200 placeholder:text-slate-600"
                    />

                    {/* Toggle Full Model Answer */}
                    <button
                      onClick={() =>
                        setRevealedWritten((prev) => ({ ...prev, [w.id]: !prev[w.id] }))
                      }
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 hover:from-amber-500/30 hover:to-yellow-500/30 border border-amber-500/40 text-amber-300 text-xs font-black inline-flex items-center gap-2 cursor-pointer transition-all"
                    >
                      {isOpen ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      <span>
                        {isOpen ? 'মডেল উত্তর লুকাও' : 'পূর্ণাঙ্গ মডেল উত্তর ও মার্কিং রুব্রিক দেখো'}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="pt-3 border-t border-slate-800 space-y-2.5 text-xs sm:text-sm">
                        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-1.5">
                          <div className="font-black text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" /> ✔ Full Model Answer (Calculator-Free)
                          </div>
                          <div className="text-slate-100 leading-relaxed whitespace-pre-line">
                            <MathText text={w.model_answer} />
                          </div>
                        </div>

                        <div className="rounded-2xl bg-sky-500/10 border border-sky-500/30 p-3.5">
                          <div className="font-black text-sky-300 mb-1">
                            🎯 Examiner Marking Rubric (2.5 Marks)
                          </div>
                          <div className="text-slate-200 leading-relaxed">
                            <MathText text={w.rubric} />
                          </div>
                        </div>

                        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3.5">
                          <div className="font-black text-rose-300 flex items-center gap-1.5 mb-1">
                            <AlertTriangle className="w-4 h-4" /> ⚠️ Common Written Trap
                          </div>
                          <div className="text-slate-200 leading-relaxed">
                            <MathText text={w.trap} />
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
