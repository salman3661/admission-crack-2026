import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Landmark,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  BookOpen,
  Layers,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Sparkles,
  Award,
  Radio,
  ShieldCheck,
  FlipHorizontal2,
  ListChecks,
} from 'lucide-react';
import rawData from '../data/jnu_final_master_2026.json';
import { MathText } from './MathText';
import { ExamQuestionNavigator } from './ExamQuestionNavigator';
import { shuffleArray, shuffleOptionsAndRemap, formatDuration } from '../lib/examShuffle';

type JnuSubject = 'Physics' | 'Chemistry' | 'Higher Math' | 'Biology';
type PackTab = 'pack_b' | 'pack_a' | 'pack_c';
type ExamTrack = 'math' | 'bio';

interface PackAItem {
  id: string;
  subject: JnuSubject;
  chapter: string;
  year_tag: string;
  full_syllabus_only: boolean;
  question: string;
  options: string[];
  correct_index: number;
  micro_concept: string;
  repeat_strength: string;
}

interface PackBItem {
  id: string;
  set_no: number;
  subject: JnuSubject;
  chapter: string;
  cid?: string;
  full_syllabus_only: boolean;
  difficulty: string;
  question: string;
  options: string[];
  correct_index: number;
  why_2026_27?: string;
  shortcut_trick?: string;
  analysis_4opt: string;
  textbook_ref: string;
  trap: string;
  rhombus_stars?: number;
  double_verified?: boolean;
}

interface MatrixCard {
  id: string;
  keyword: string;
  fact: string;
  trap: string;
  double_verified?: boolean;
}

interface MatrixChapter {
  chapter: string;
  full_syllabus_only: boolean;
  rhombus_stars?: number;
  double_verified?: boolean;
  cards: MatrixCard[];
}

interface EchoItem {
  id: string;
  subject: JnuSubject;
  source_exam: string;
  question_2026: string;
  exact_answer: string;
  jnu_history_hits: number;
  jnu_echo_angle: string;
}

interface JnuMasterData {
  meta: {
    title: string;
    subtitle: string;
    marks_distribution: {
      total_marks: number;
      total_questions_answered: number;
      marks_per_q: number;
      negative_per_wrong: number;
      duration_minutes: number;
      written_abolished: boolean;
    };
    backtest_summary: {
      total_real_jnu_extracted: number;
      years_covered: string;
      rounds: { round: number; holdout: string; n: number; exact_pct: number; topic_pct: number; combined_pct: number }[];
      pack_c_coverage: Record<string, { covered: number; total: number; pct: number; pass: boolean }>;
      anti_leak_audit: {
        pack_a: Record<string, { count: number; len_ratio: number; paren_leaks: number; pass: boolean }>;
        pack_b: Record<string, { count: number; len_ratio: number; paren_leaks: number; pass: boolean }>;
        passed: boolean;
      };
    };
  };
  pack_a_vault: PackAItem[];
  pack_b_model: PackBItem[];
  pack_c_matrix: Record<JnuSubject, MatrixChapter[]>;
  echo_watchlist_2026: EchoItem[];
}

const DATA = rawData as unknown as JnuMasterData;
const SUBJECTS: JnuSubject[] = ['Physics', 'Chemistry', 'Higher Math', 'Biology'];
const SUBJ_BN: Record<JnuSubject, string> = {
  Physics: 'পদার্থবিজ্ঞান',
  Chemistry: 'রসায়ন',
  'Higher Math': 'উচ্চতর গণিত',
  Biology: 'জীববিজ্ঞান',
};
const OPT_LABELS = ['A', 'B', 'C', 'D'];

const STORAGE_PACK_B = 'jnu_final_2026_pack_b_3sets_v2';
const STORAGE_PACK_A = 'jnu_final_2026_pack_a_ans_v1';
const STORAGE_PACK_C_KNOWN = 'jnu_final_2026_pack_c_known_v1';

function loadMap(key: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadBoolMap(key: string): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const JnUFinalView: React.FC = () => {
  const [activePack, setActivePack] = useState<PackTab>('pack_b');
  const [showAudit, setShowAudit] = useState(false);

  // Pack B state (5 Fresh Sets · Real-JnU Style #1 default · PCB Exam Mode default)
  const [bSetNo, setBSetNo] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [bSubject, setBSubject] = useState<JnuSubject>('Physics');
  const [only5StarB, setOnly5StarB] = useState<boolean>(false);
  const [bPracticeAns, setBPracticeAns] = useState<Record<string, number>>(() => loadMap(STORAGE_PACK_B));
  const [isExamMode, setIsExamMode] = useState(false);
  const [examTrack, setExamTrack] = useState<ExamTrack>('bio');
  const [examStarted, setExamStarted] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examAns, setExamAns] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [shuffledExamQs, setShuffledExamQs] = useState<PackBItem[]>([]);
  const [examTimeBySubj, setExamTimeBySubj] = useState<Record<string, number>>({});
  const [examSubjFilter, setExamSubjFilter] = useState<JnuSubject | 'All'>('All');
  const [examResultFilter, setExamResultFilter] = useState<'all' | 'correct' | 'wrong' | 'skipped'>('all');
  const activeExamSubjRef = useRef<JnuSubject>('Physics');

  // Pack A state
  const [aSubject, setASubject] = useState<JnuSubject>('Physics');
  const [aAns, setAAns] = useState<Record<string, number>>(() => loadMap(STORAGE_PACK_A));

  // Pack C state (Cheat-Sheet default + All Chapters option + Flip Flashcard toggle)
  const [cSubject, setCSubject] = useState<JnuSubject>('Physics');
  const [cChapterIdx, setCChapterIdx] = useState(-1);
  const [cMode, setCMode] = useState<'flashcard' | 'cheatsheet'>('cheatsheet');
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [knownCards, setKnownCards] = useState<Record<string, boolean>>(() => loadBoolMap(STORAGE_PACK_C_KNOWN));

  // Echo Watchlist (collapsed by default!)
  const [echoOpen, setEchoOpen] = useState(false);
  const [echoSubj, setEchoSubj] = useState<JnuSubject | 'All'>('All');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PACK_B, JSON.stringify(bPracticeAns));
    } catch {
      // ignore
    }
  }, [bPracticeAns]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PACK_A, JSON.stringify(aAns));
    } catch {
      // ignore
    }
  }, [aAns]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PACK_C_KNOWN, JSON.stringify(knownCards));
    } catch {
      // ignore
    }
  }, [knownCards]);

  // 60-min Exam Mode countdown + Per-Subject Time Tracker
  useEffect(() => {
    if (!isExamMode || !examStarted || examSubmitted) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setExamSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
      const subj = activeExamSubjRef.current || 'Physics';
      setExamTimeBySubj((prev) => ({ ...prev, [subj]: (prev[subj] || 0) + 1 }));
    }, 1000);
    return () => clearInterval(t);
  }, [isExamMode, examStarted, examSubmitted]);

  const packBFiltered = useMemo(
    () =>
      DATA.pack_b_model.filter(
        (q) => (q.set_no || 1) === bSetNo && q.subject === bSubject && (!only5StarB || q.double_verified)
      ),
    [bSetNo, bSubject, only5StarB]
  );

  const examAllowedSubjects = useMemo<JnuSubject[]>(
    () =>
      examTrack === 'math'
        ? ['Physics', 'Chemistry', 'Higher Math']
        : ['Physics', 'Chemistry', 'Biology'],
    [examTrack]
  );

  const baseExamQuestions = useMemo(
    () => DATA.pack_b_model.filter((q) => (q.set_no || 1) === bSetNo && examAllowedSubjects.includes(q.subject)),
    [bSetNo, examAllowedSubjects]
  );

  const examQuestions = shuffledExamQs.length > 0 ? shuffledExamQs : baseExamQuestions;

  const visibleExamQuestions = useMemo(() => {
    let list = examSubjFilter === 'All' ? examQuestions : examQuestions.filter((q) => q.subject === examSubjFilter);
    if (examSubmitted && examResultFilter !== 'all') {
      list = list.filter((q) => {
        const sel = examAns[q.id];
        if (examResultFilter === 'correct') return sel !== undefined && sel === q.correct_index;
        if (examResultFilter === 'wrong') return sel !== undefined && sel !== q.correct_index;
        return sel === undefined;
      });
    }
    return list;
  }, [examQuestions, examSubjFilter, examSubmitted, examResultFilter, examAns]);

  const examScore = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const q of examQuestions) {
      const sel = examAns[q.id];
      if (sel === undefined) continue;
      if (sel === q.correct_index) correct++;
      else wrong++;
    }
    const attempted = correct + wrong;
    const skipped = examQuestions.length - attempted;
    const neg = Number((wrong * 0.25).toFixed(2));
    const marks = Number((correct * 0.75 - neg).toFixed(2));
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { correct, wrong, attempted, skipped, neg, marks, accuracy };
  }, [examQuestions, examAns]);

  const examBreakdown = useMemo(() => {
    return examAllowedSubjects.map((sub) => {
      const qs = examQuestions.filter((q) => q.subject === sub);
      let correct = 0;
      let wrong = 0;
      for (const q of qs) {
        const sel = examAns[q.id];
        if (sel === undefined) continue;
        if (sel === q.correct_index) correct++;
        else wrong++;
      }
      const attempted = correct + wrong;
      const skipped = qs.length - attempted;
      const neg = Number((wrong * 0.25).toFixed(2));
      const marks = Number((correct * 0.75 - neg).toFixed(2));
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      const seconds = examTimeBySubj[sub] || 0;
      return { subject: sub, total: qs.length, correct, wrong, skipped, attempted, neg, marks, accuracy, seconds };
    });
  }, [examAllowedSubjects, examQuestions, examAns, examTimeBySubj]);

  const totalExamElapsed = 60 * 60 - secondsLeft;

  const packAFiltered = useMemo(
    () => DATA.pack_a_vault.filter((q) => q.subject === aSubject),
    [aSubject]
  );

  const cChapters = DATA.pack_c_matrix[cSubject] || [];
  const isAllChapters = cChapterIdx === -1;
  const safeChapterIdx = isAllChapters ? 0 : Math.min(cChapterIdx, Math.max(0, cChapters.length - 1));
  const activeChapter = cChapters[safeChapterIdx];
  const activeCards = useMemo(
    () => (isAllChapters ? cChapters.flatMap((ch) => ch.cards) : activeChapter?.cards || []),
    [isAllChapters, cChapters, activeChapter]
  );
  const safeCardIdx = Math.min(cardIdx, Math.max(0, activeCards.length - 1));
  const currentCard = activeCards[safeCardIdx];

  const filteredEchoes = useMemo(
    () =>
      echoSubj === 'All'
        ? DATA.echo_watchlist_2026
        : DATA.echo_watchlist_2026.filter((e) => e.subject === echoSubj),
    [echoSubj]
  );

  const fmtTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleSelectCSubject = (s: JnuSubject) => {
    setCSubject(s);
    setCChapterIdx(-1);
    setCardIdx(0);
    setCardFlipped(false);
  };

  const handleSelectCChapter = (idx: number) => {
    setCChapterIdx(idx);
    setCardIdx(0);
    setCardFlipped(false);
  };

  const handleCardStatus = (known: boolean) => {
    if (!currentCard) return;
    setKnownCards((prev) => ({ ...prev, [currentCard.id]: known }));
    setCardFlipped(false);
    if (safeCardIdx < activeCards.length - 1) {
      setCardIdx(safeCardIdx + 1);
    }
  };

  const startExam = () => {
    const grouped: PackBItem[] = [];
    for (const sub of examAllowedSubjects) {
      grouped.push(...shuffleArray(baseExamQuestions.filter((q) => q.subject === sub)));
    }
    const shuffled = grouped.map((q) => {
      const res = shuffleOptionsAndRemap(q.options, q.correct_index);
      return {
        ...q,
        options: res.options,
        correct_index: res.correctIdx,
      };
    });
    setShuffledExamQs(shuffled);
    setExamAns({});
    setExamTimeBySubj({});
    setExamSubjFilter('All');
    setExamResultFilter('all');
    activeExamSubjRef.current = shuffled[0]?.subject || 'Physics';
    setSecondsLeft(60 * 60);
    setExamSubmitted(false);
    setExamStarted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bPracticeSolved = Object.keys(bPracticeAns).length;
  const bPracticeCorrect = DATA.pack_b_model.filter(
    (q) => bPracticeAns[q.id] !== undefined && bPracticeAns[q.id] === q.correct_index
  ).length;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-2.5 pb-24 space-y-3.5">
      {/* COMPACT CALM HEADER */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-800 via-violet-800 to-indigo-700 text-white px-4 py-3.5 shadow-md border border-indigo-400/30">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-black tracking-tight flex items-center gap-1.5">
              <Landmark className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 shrink-0" />
              <span className="truncate">জবি ‘ক’ ইউনিট ২০২৬–২৭ ফাইনাল প্যাক</span>
            </h1>
            <p className="text-[11px] sm:text-xs text-indigo-100 mt-0.5">
              ১০০% MCQ · ৯৬×০.৭৫ = ৭২ নম্বর · ১ ঘণ্টা · −০.২৫
            </p>
          </div>
          <button
            onClick={() => setShowAudit((v) => !v)}
            className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-bold shrink-0 cursor-pointer flex items-center gap-1"
          >
            <Award className="w-3.5 h-3.5 text-amber-300" />
            <span>{showAudit ? 'লুকাও' : 'মানবণ্টন'}</span>
            {showAudit ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {/* COLLAPSIBLE MANBONTON & BACKTEST DETAILS */}
        {showAudit && (
          <div className="mt-3 pt-3 border-t border-white/20 space-y-2.5 text-xs">
            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded-lg bg-black/20">Phy 32 + Chem 32 + Math/Bio 32</span>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> 0% Option-Leak Audited
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DATA.meta.backtest_summary.rounds.map((r) => (
                <div key={r.round} className="rounded-xl bg-white/10 p-2.5 border border-white/10">
                  <div className="font-black text-white">Round {r.round} · {r.holdout}</div>
                  <div className="text-indigo-200 mt-0.5">
                    N={r.n} · Exact {r.exact_pct}% + Topic {r.topic_pct}% ={' '}
                    <span className="font-black text-emerald-300">{r.combined_pct}%</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-[11px] text-indigo-100 leading-relaxed">
              পড়ার ক্রম: <b>১) নোট (Pack C: ১৫৮ কার্ড) → ২) মডেল 5★ (Pack B: Set 4 থেকে শুরু) → ৩) রিপিট (Pack A: ৮০ প্রশ্ন)</b>।
            </div>
          </div>
        )}
      </div>

      {/* CLEAN 1-ROW 3-TAB SWITCHER */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        <button
          onClick={() => setActivePack('pack_b')}
          className={`py-2.5 px-2 sm:px-3 rounded-2xl text-center border transition-all cursor-pointer active:scale-[0.98] ${
            activePack === 'pack_b'
              ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="text-xs sm:text-sm font-black flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>মডেল (৬৪০)</span>
          </div>
          <div className={`text-[10px] mt-0.5 font-semibold ${activePack === 'pack_b' ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
            ৫ সেট · {bPracticeSolved} solved
          </div>
        </button>

        <button
          onClick={() => setActivePack('pack_c')}
          className={`py-2.5 px-2 sm:px-3 rounded-2xl text-center border transition-all cursor-pointer active:scale-[0.98] ${
            activePack === 'pack_c'
              ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="text-xs sm:text-sm font-black flex items-center justify-center gap-1">
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>নোট (১৫৮)</span>
          </div>
          <div className={`text-[10px] mt-0.5 font-semibold ${activePack === 'pack_c' ? 'text-amber-100' : 'text-slate-500 dark:text-slate-400'}`}>
            Cheat-Sheet + ইকো
          </div>
        </button>

        <button
          onClick={() => setActivePack('pack_a')}
          className={`py-2.5 px-2 sm:px-3 rounded-2xl text-center border transition-all cursor-pointer active:scale-[0.98] ${
            activePack === 'pack_a'
              ? 'bg-teal-600 text-white border-teal-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="text-xs sm:text-sm font-black flex items-center justify-center gap-1">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>রিপিট (৮০)</span>
          </div>
          <div className={`text-[10px] mt-0.5 font-semibold ${activePack === 'pack_a' ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'}`}>
            আসল জবি ভল্ট
          </div>
        </button>
      </div>

      {/* ============================================================
          PACK B: 512 ANTI-LEAK MODEL MCQs (PRACTICE + 60-MIN EXAM MODE)
      ============================================================ */}
      {activePack === 'pack_b' && (
        <div className="space-y-3.5">
          {/* Mode Switcher Bar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsExamMode(false)}
                className={`px-3 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                  !isExamMode
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                📖 প্র্যাকটিস
              </button>
              <button
                onClick={() => setIsExamMode(true)}
                className={`px-3 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1 ${
                  isExamMode
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>⏱️ ৬০ মি. এক্সাম (৯৬)</span>
              </button>
            </div>
            {!isExamMode && (
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-300">
                  ✓ <b className="text-emerald-600 dark:text-emerald-400">{bPracticeCorrect}</b>/{bPracticeSolved}
                </span>
                {bPracticeSolved > 0 && (
                  <button
                    onClick={() => setBPracticeAns({})}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>
            )}
          </div>

          {/* COMPACT 5-SET SELECTOR */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {([
              { no: 5 as const, label: '🔥 Real-JnU Final', sub: 'জবি ভাষা · ৬-অধ্যায় Chem (১২৮)' },
              { no: 4 as const, label: '⭐ Set 4 · Core', sub: '১-লাইন ও সিবলিং (১২৮)' },
              { no: 1 as const, label: 'Set 1 · Twists', sub: '২৪–২৬ Next-Step (১২৮)' },
              { no: 2 as const, label: 'Set 2 · Traps', sub: 'Full-Syl রোটেশন (১২৮)' },
              { no: 3 as const, label: 'Set 3 · Echo', sub: 'DU/MAT ২৬–২৭ (১২৮)' },
            ]).map((st) => (
              <button
                key={st.no}
                disabled={isExamMode && examStarted && !examSubmitted}
                onClick={() => setBSetNo(st.no)}
                className={`text-left px-3 py-2.5 rounded-2xl border transition cursor-pointer disabled:opacity-50 ${
                  bSetNo === st.no
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 ring-1 ring-indigo-400/50'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                }`}
              >
                <div className="text-xs font-black text-indigo-700 dark:text-indigo-300">{st.label}</div>
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{st.sub}</div>
              </button>
            ))}
          </div>

          {!isExamMode ? (
            <>
              {/* Subject Tabs (Phy 32 / Chem 32 / Math 32 / Bio 32) + 5★ Quick Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setOnly5StarB((v) => !v)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition border cursor-pointer ${
                    only5StarB
                      ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                      : 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-700/60'
                  }`}
                >
                  🔥 শুধু 5★ Must-Do
                </button>
                {SUBJECTS.map((s) => {
                  const cnt = DATA.pack_b_model.filter((q) => (q.set_no || 1) === bSetNo && q.subject === s).length;
                  const done = DATA.pack_b_model.filter((q) => (q.set_no || 1) === bSetNo && q.subject === s && bPracticeAns[q.id] !== undefined).length;
                  return (
                    <button
                      key={s}
                      onClick={() => setBSubject(s)}
                      className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition border cursor-pointer ${
                        bSubject === s
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                      }`}
                    >
                      {SUBJ_BN[s]} ({done}/{cnt})
                    </button>
                  );
                })}
              </div>

              {/* Practice Question Cards */}
              <div className="space-y-4">
                {packBFiltered.map((q, idx) => {
                  const chosen = bPracticeAns[q.id];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-black">
                            Q{idx + 1}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 font-semibold">{q.chapter}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {q.double_verified && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/40 font-black text-[11px]">
                              🔥 {q.rhombus_stars || 5}★ Double-Verified
                            </span>
                          )}
                          {q.full_syllabus_only && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-black text-[11px]">
                              Full-Syl 26–27
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-[11px]">
                            {q.difficulty}
                          </span>
                        </div>
                      </div>

                      <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                        <MathText text={q.question} />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, oi) => {
                          let cls =
                            'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-indigo-400';
                          if (answered) {
                            if (oi === q.correct_index) {
                              cls =
                                'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-500/40';
                            } else if (oi === chosen) {
                              cls =
                                'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
                            } else {
                              cls = 'bg-slate-50/50 dark:bg-slate-900 border-slate-200/60 dark:border-slate-800 text-slate-400';
                            }
                          }
                          return (
                            <button
                              key={oi}
                              disabled={answered}
                              onClick={() => setBPracticeAns((prev) => ({ ...prev, [q.id]: oi }))}
                              className={`text-left px-3.5 py-3 rounded-xl border text-sm sm:text-base font-semibold transition flex items-center gap-2.5 ${
                                answered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                              } ${cls}`}
                            >
                              <span className="w-6 h-6 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-current/20 flex items-center justify-center text-xs font-black shrink-0">
                                {OPT_LABELS[oi]}
                              </span>
                              <span className="flex-1"><MathText text={opt} /></span>
                              {answered && oi === q.correct_index && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                              {answered && oi === chosen && oi !== q.correct_index && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Hidden 4-Option Solution Block (Only revealed AFTER answering!) */}
                      {answered && (
                        <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/60 p-3.5 space-y-2.5 text-sm">
                          {q.why_2026_27 && (
                            <div className="rounded-lg bg-violet-100/80 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800/60 px-3 py-2 text-xs sm:text-sm font-bold text-violet-950 dark:text-violet-200">
                              🎯 কেন ২০২৬–২৭ এ আসবে ও পার্থক্য: <span className="font-medium"><MathText text={q.why_2026_27} /></span>
                            </div>
                          )}
                          {q.shortcut_trick && (
                            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3 py-2 text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-200">
                              ⚡ শর্টকাট ট্রিক: <span className="font-semibold"><MathText text={q.shortcut_trick} /></span>
                            </div>
                          )}
                          <div className="font-bold text-indigo-900 dark:text-indigo-200">
                            💡 ৪-অপশন বিশ্লেষণ: <span className="font-medium text-slate-800 dark:text-slate-200"><MathText text={q.analysis_4opt} /></span>
                          </div>
                          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                            📚 রেফারেন্স: {q.textbook_ref}
                          </div>
                          <div className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 px-3 py-2 text-xs sm:text-sm font-bold text-rose-800 dark:text-rose-200 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                            <span>পরীক্ষার ফাঁদ: <MathText text={q.trap} /></span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* 60-MIN EXAM MODE (96 MCQs, 0.75 marks each = 72 marks, -0.25 negative) */
            <div className="space-y-4">
              {!examStarted ? (
                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-black">
                    <Clock className="w-4 h-4" /> JnU ২০২৫–২৬ আসল মানবণ্টন সিমুলেটর
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    তোমার ঐচ্ছিক ট্র্যাক নির্বাচন করো (৯৬ MCQ · ৬০ মিনিট · ৭২ নম্বর)
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
                    প্রতিটি সঠিক উত্তরে <b>+০.৭৫ নম্বর</b> এবং প্রতিটি ভুল উত্তরে <b>−০.২৫ নম্বর</b> কাটা যাবে। সাবমিট করার পর সম্পূর্ণ ৪-অপশন বিশ্লেষণ দেখতে পাবে।
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                    <button
                      onClick={() => setExamTrack('math')}
                      className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                        examTrack === 'math'
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="font-black text-base text-slate-900 dark:text-white">📐 ম্যাথ ট্র্যাক (৯৬ MCQ)</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        Physics (32) + Chemistry (32) + Higher Math (32)
                      </div>
                    </button>
                    <button
                      onClick={() => setExamTrack('bio')}
                      className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                        examTrack === 'bio'
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="font-black text-base text-slate-900 dark:text-white">🧬 বায়োলজি ট্র্যাক (৯৬ MCQ)</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        Physics (32) + Chemistry (32) + Biology (32)
                      </div>
                    </button>
                  </div>
                  <button
                    onClick={startExam}
                    className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-indigo-600 text-white font-black text-base shadow-lg hover:opacity-95 transition cursor-pointer"
                  >
                    🚀 ৬০ মিনিটের পরীক্ষা শুরু করো
                  </button>
                </div>
              ) : (
                <>
                  {/* Sticky Exam Timer, Subject Jump & Submit Bar */}
                  <div className="sticky top-12 sm:top-14 z-20 rounded-2xl bg-slate-900 text-white px-3.5 py-2.5 shadow-lg space-y-2 border border-slate-700">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-600 font-black text-xs sm:text-sm">
                          <Clock className="w-3.5 h-3.5" /> {fmtTime(secondsLeft)}
                        </span>
                        <span className="text-xs font-bold text-slate-200">
                          দাগানো: <b className="text-amber-300">{Object.keys(examAns).length}/{examQuestions.length}</b>
                        </span>
                      </div>
                      {!examSubmitted ? (
                        <button
                          onClick={() => setExamSubmitted(true)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                        >
                          ✅ সাবমিট করো
                        </button>
                      ) : (
                        <button
                          onClick={startExam}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-xs cursor-pointer"
                        >
                          🔀 নতুন সিরিয়ালে আবার দাও
                        </button>
                      )}
                    </div>

                    {/* Subject Jump Pills inside Exam Mode */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      <button
                        onClick={() => setExamSubjFilter('All')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                          examSubjFilter === 'All' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        সব ({examQuestions.length})
                      </button>
                      {examAllowedSubjects.map((sub) => (
                        <button
                          key={sub}
                          onClick={() => {
                            setExamSubjFilter(sub);
                            activeExamSubjRef.current = sub;
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                            examSubjFilter === sub ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {SUBJ_BN[sub]} ({examQuestions.filter((q) => q.subject === sub).length})
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Full Subject-wise Exam Analytics & Time Scorecard */}
                  {examSubmitted && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-500/60 shadow-lg overflow-hidden">
                      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-bold text-emerald-100">
                              🏛️ জবি ‘ক’ ইউনিট এক্সাম বিশ্লেষণ (Set {bSetNo} · 🔀 শাফেল্ড)
                            </div>
                            <div className="text-2xl font-black mt-0.5">
                              নেট নম্বর: {examScore.marks} / 72
                            </div>
                          </div>
                          <button
                            onClick={startExam}
                            className="px-3.5 py-2 rounded-xl bg-white text-emerald-700 text-xs font-black cursor-pointer active:scale-95 shadow-sm"
                          >
                            🔀 নতুন সিরিয়ালে আবার দাও
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                          <div className="rounded-xl bg-black/20 px-2.5 py-2">
                            <div className="text-[10px] text-emerald-100">⏱️ মোট সময় লেগেছে</div>
                            <div className="text-sm font-black text-amber-300">{formatDuration(totalExamElapsed)}</div>
                            <div className="text-[10px] text-emerald-100/80">
                              গড় {examScore.attempted > 0 ? Math.round(totalExamElapsed / examScore.attempted) : 0} সে/প্রশ্ন
                            </div>
                          </div>
                          <div className="rounded-xl bg-black/20 px-2.5 py-2">
                            <div className="text-[10px] text-emerald-100">🎯 Accuracy</div>
                            <div className="text-sm font-black text-white">{examScore.accuracy}%</div>
                            <div className="text-[10px] text-emerald-100/80">
                              সঠিক {examScore.correct} / দাগানো {examScore.attempted}
                            </div>
                          </div>
                          <div className="rounded-xl bg-black/20 px-2.5 py-2">
                            <div className="text-[10px] text-emerald-100">❌ ভুল ও নেগেটিভ</div>
                            <div className="text-sm font-black text-rose-200">
                              {examScore.wrong} (−{examScore.neg})
                            </div>
                            <div className="text-[10px] text-emerald-100/80">সঠিক +০.৭৫ · ভুল −০.২৫</div>
                          </div>
                          <div className="rounded-xl bg-black/20 px-2.5 py-2">
                            <div className="text-[10px] text-emerald-100">⏭️ ছেড়ে দেওয়া</div>
                            <div className="text-sm font-black text-white">{examScore.skipped}</div>
                            <div className="text-[10px] text-emerald-100/80">মোট {examQuestions.length} প্রশ্ন</div>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 sm:p-4 space-y-2">
                        <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                          📊 বিষয়ভিত্তিক পারফরম্যান্স ও সময়
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {examBreakdown.map((row) => (
                            <div
                              key={row.subject}
                              className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-2.5 space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-black text-slate-900 dark:text-white">
                                  {SUBJ_BN[row.subject]} ({row.total})
                                </span>
                                <span className="px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
                                  ⏱️ {formatDuration(row.seconds)}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold">
                                <span className="text-emerald-600 dark:text-emerald-400">✓ {row.correct}</span>
                                <span className="text-rose-600 dark:text-rose-400">✗ {row.wrong} (−{row.neg})</span>
                                <span className="text-slate-500 dark:text-slate-400">বাকি {row.skipped}</span>
                                <span className="text-amber-700 dark:text-amber-300">Acc: {row.accuracy}%</span>
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-800 dark:text-emerald-300">
                                  নেট: {row.marks}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Correct / Wrong / Skipped Review Filter */}
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-black text-slate-500 dark:text-slate-400 mr-1">ফিল্টার:</span>
                          {([
                            { key: 'all' as const, label: `সব (${examQuestions.length})`, active: 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white' },
                            { key: 'correct' as const, label: `✓ সঠিক (${examScore.correct})`, active: 'bg-emerald-600 text-white border-emerald-600' },
                            { key: 'wrong' as const, label: `✗ ভুল (${examScore.wrong})`, active: 'bg-rose-600 text-white border-rose-600' },
                            { key: 'skipped' as const, label: `⏭️ বাদ (${examScore.skipped})`, active: 'bg-amber-600 text-white border-amber-600' },
                          ]).map((f) => (
                            <button
                              key={f.key}
                              onClick={() => setExamResultFilter(f.key)}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-black border transition cursor-pointer active:scale-95 ${
                                examResultFilter === f.key
                                  ? f.active
                                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Shuffled Exam Questions */}
                  <div className="space-y-3.5">
                    {visibleExamQuestions.map((q, idx) => {
                      const sel = examAns[q.id];
                      return (
                        <div
                          key={q.id}
                          id={`jnu-q-${q.id}`}
                          className="scroll-mt-36 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-black text-indigo-700 dark:text-indigo-300">
                              #{idx + 1} · {SUBJ_BN[q.subject]}
                            </span>
                            <span className="text-slate-500">{q.chapter}</span>
                          </div>
                          <div className="text-base font-bold text-slate-900 dark:text-white"><MathText text={q.question} /></div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, oi) => {
                              let cls =
                                sel === oi
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100';
                              if (examSubmitted) {
                                if (oi === q.correct_index) {
                                  cls = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                                } else if (sel === oi) {
                                  cls = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200';
                                } else {
                                  cls = 'bg-slate-50/40 dark:bg-slate-900 border-slate-200/50 dark:border-slate-800 text-slate-400';
                                }
                              }
                              return (
                                <button
                                  key={oi}
                                  disabled={examSubmitted}
                                  onClick={() => {
                                    activeExamSubjRef.current = q.subject;
                                    setExamAns((prev) => ({ ...prev, [q.id]: oi }));
                                  }}
                                  className={`text-left px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition flex items-center gap-2 ${
                                    examSubmitted ? 'cursor-default' : 'cursor-pointer'
                                  } ${cls}`}
                                >
                                  <span className="font-black text-xs">{OPT_LABELS[oi]}.</span>
                                  <span><MathText text={opt} /></span>
                                </button>
                              );
                            })}
                          </div>
                          {examSubmitted && (
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs sm:text-sm space-y-1.5">
                              {q.why_2026_27 && (
                                <div className="font-semibold text-violet-900 dark:text-violet-200">🎯 কেন ২৬–২৭ এ আসবে: <MathText text={q.why_2026_27} /></div>
                              )}
                              {q.shortcut_trick && (
                                <div className="font-semibold text-amber-900 dark:text-amber-200">⚡ শর্টকাট: <MathText text={q.shortcut_trick} /></div>
                              )}
                              <div className="font-semibold text-slate-800 dark:text-slate-200">💡 <MathText text={q.analysis_4opt} /></div>
                              <div className="text-rose-700 dark:text-rose-300 font-bold">⚠️ ফাঁদ: <MathText text={q.trap} /></div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {!examSubmitted && (
                    <div className="pt-2">
                      <button
                        onClick={() => {
                          setExamSubmitted(true);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>✅ পরীক্ষা সাবমিট করো ({Object.keys(examAns).length}/{examQuestions.length})</span>
                      </button>
                    </div>
                  )}

                  <ExamQuestionNavigator
                    items={examQuestions.map((q, idx) => {
                      const sel = examAns[q.id];
                      return {
                        id: q.id,
                        label: idx + 1,
                        answered: sel !== undefined,
                        isCorrect: sel === q.correct_index,
                      };
                    })}
                    secondsLeft={secondsLeft}
                    submitted={examSubmitted}
                    onJumpTo={(id) => {
                      if (examSubjFilter !== 'All') {
                        setExamSubjFilter('All');
                        window.setTimeout(() => {
                          document.getElementById(`jnu-q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 60);
                      } else {
                        document.getElementById(`jnu-q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }}
                    onSubmit={() => setExamSubmitted(true)}
                    onRetake={startExam}
                  />
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          PACK A: VERBATIM REAL JnU REPEAT VAULT (80 PAST MCQs)
      ============================================================ */}
      {activePack === 'pack_a' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((s) => {
                const cnt = DATA.pack_a_vault.filter((q) => q.subject === s).length;
                const done = DATA.pack_a_vault.filter((q) => q.subject === s && aAns[q.id] !== undefined).length;
                return (
                  <button
                    key={s}
                    onClick={() => setASubject(s)}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition border cursor-pointer ${
                      aSubject === s
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                    }`}
                  >
                    {SUBJ_BN[s]} ({done}/{cnt})
                  </button>
                );
              })}
            </div>
            {Object.keys(aAns).length > 0 && (
              <button
                onClick={() => setAAns({})}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> রিসেট
              </button>
            )}
          </div>

          <div className="space-y-4">
            {packAFiltered.map((q, idx) => {
              const chosen = aAns[q.id];
              const answered = chosen !== undefined;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-black">
                        #{idx + 1} · {q.year_tag}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
                        🔁 {q.repeat_strength}
                      </span>
                    </div>
                    <span className="text-slate-500 dark:text-slate-400 font-medium">{q.chapter}</span>
                  </div>

                  <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                    <MathText text={q.question} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oi) => {
                      let cls =
                        'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-indigo-400';
                      if (answered) {
                        if (oi === q.correct_index) {
                          cls =
                            'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-500/40';
                        } else if (oi === chosen) {
                          cls = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
                        } else {
                          cls = 'bg-slate-50/50 dark:bg-slate-900 border-slate-200/60 dark:border-slate-800 text-slate-400';
                        }
                      }
                      return (
                        <button
                          key={oi}
                          disabled={answered}
                          onClick={() => setAAns((prev) => ({ ...prev, [q.id]: oi }))}
                          className={`text-left px-3.5 py-3 rounded-xl border text-sm sm:text-base font-semibold transition flex items-center gap-2.5 ${
                            answered ? 'cursor-default' : 'cursor-pointer'
                          } ${cls}`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-current/20 flex items-center justify-center text-xs font-black shrink-0">
                            {OPT_LABELS[oi]}
                          </span>
                          <span className="flex-1"><MathText text={opt} /></span>
                          {answered && oi === q.correct_index && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {answered && oi === chosen && oi !== q.correct_index && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================
          PACK C: 1-CHAPTER-AT-A-TIME FLIP FLASHCARDS + BIG-FONT CHEAT-SHEET + COLLAPSED ECHO WATCHLIST
      ============================================================ */}
      {activePack === 'pack_c' && (
        <div className="space-y-5">
          {/* Subject Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {SUBJECTS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSelectCSubject(s)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition border cursor-pointer ${
                    cSubject === s
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  {SUBJ_BN[s]}
                </button>
              ))}
            </div>

            {/* Flashcard vs Cheat-Sheet Toggle */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setCMode('flashcard')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
                  cMode === 'flashcard'
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <FlipHorizontal2 className="w-4 h-4" />
                <span>📇 ফ্লিপ ফ্ল্যাশকার্ড</span>
              </button>
              <button
                onClick={() => setCMode('cheatsheet')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
                  cMode === 'cheatsheet'
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <ListChecks className="w-4 h-4" />
                <span>📋 অধ্যায় চিট-শিট</span>
              </button>
            </div>
          </div>

          {/* Chapter Selector Pills (+ All Chapters One-Page Option) */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              অধ্যায় নির্বাচন করো (অথবা সব অধ্যায় একসাথে চিট-শিট দেখো):
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleSelectCChapter(-1)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black transition border cursor-pointer ${
                  isAllChapters
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:border-emerald-400'
                }`}
              >
                📚 সব অধ্যায় একসাথে ({cChapters.reduce((acc, ch) => acc + ch.cards.length, 0)})
              </button>
              {cChapters.map((ch, idx) => {
                const knownInCh = ch.cards.filter((c) => knownCards[c.id]).length;
                return (
                  <button
                    key={ch.chapter}
                    onClick={() => handleSelectCChapter(idx)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition border cursor-pointer flex items-center gap-1.5 ${
                      !isAllChapters && safeChapterIdx === idx
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    <span>{ch.chapter}</span>
                    <span className="opacity-75 text-[11px]">({knownInCh}/{ch.cards.length})</span>
                    {ch.full_syllabus_only && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-400/25 text-[10px] font-black">FS</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* (a) ONE-BY-ONE FLIP FLASHCARD MODE */}
          {cMode === 'flashcard' && currentCard && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400">
                <span>
                  কার্ড <b className="text-indigo-600 dark:text-indigo-400">{safeCardIdx + 1}</b> / {activeCards.length}
                </span>
                <span>
                  {knownCards[currentCard.id] === true
                    ? '✅ পারি হিসেবে মার্ক করা'
                    : knownCards[currentCard.id] === false
                    ? '🔁 পরে দেখব'
                    : 'ট্যাপ করে উত্তর দেখো'}
                </span>
              </div>

              <div
                onClick={() => setCardFlipped((f) => !f)}
                className="min-h-[280px] sm:min-h-[320px] rounded-3xl bg-white dark:bg-slate-900 border-2 border-indigo-200 dark:border-indigo-800 p-6 sm:p-8 shadow-md flex flex-col justify-between cursor-pointer select-none transition hover:border-indigo-400 active:scale-[0.995]"
              >
                <div className="flex items-center justify-between text-xs font-black text-indigo-600 dark:text-indigo-400">
                  <span>{activeChapter.chapter}</span>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950">
                    {cardFlipped ? 'উত্তর (ফ্লিপ করা)' : 'ট্যাপ করে উত্তর দেখো 👆'}
                  </span>
                </div>

                {!cardFlipped ? (
                  <div className="my-auto py-8 text-center space-y-3">
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                      <MathText text={currentCard.keyword} />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      মনে মনে সূত্র/তথ্যটি বলো, তারপর কার্ডে ট্যাপ করো
                    </p>
                  </div>
                ) : (
                  <div className="my-auto py-4 space-y-4">
                    <div className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                      <MathText text={currentCard.keyword} />
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-relaxed">
                      <MathText text={currentCard.fact} />
                    </div>
                    <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 px-4 py-3 text-sm font-bold text-rose-800 dark:text-rose-200">
                      ⚠️ ফাঁদ: <MathText text={currentCard.trap} />
                    </div>
                  </div>
                )}

                <div className="text-center text-[11px] text-slate-400 font-semibold">
                  {cardFlipped ? 'আবার ট্যাপ করলে প্রশ্নে ফিরে যাবে' : 'Tap anywhere on card to reveal'}
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <button
                  disabled={safeCardIdx === 0}
                  onClick={() => {
                    setCardIdx((i) => Math.max(0, i - 1));
                    setCardFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-bold disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> আগেরটি
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCardStatus(false)}
                    className="px-4 py-2.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-sm font-black cursor-pointer hover:opacity-90"
                  >
                    🔁 পরে দেখব
                  </button>
                  <button
                    onClick={() => handleCardStatus(true)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-black cursor-pointer hover:bg-emerald-500 shadow-sm"
                  >
                    ✅ পারি
                  </button>
                </div>

                <button
                  disabled={safeCardIdx >= activeCards.length - 1}
                  onClick={() => {
                    setCardIdx((i) => Math.min(activeCards.length - 1, i + 1));
                    setCardFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-bold disabled:opacity-40 cursor-pointer"
                >
                  পরেরটি <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* (b) CLEAN BIG-FONT CHAPTER CHEAT-SHEET (1 CHAPTER OR ALL CHAPTERS) */}
          {cMode === 'cheatsheet' && (activeChapter || isAllChapters) && (
            <div className="space-y-3">
              {activeCards.map((c, idx) => (
                <div
                  key={c.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-lg sm:text-xl font-black text-indigo-700 dark:text-indigo-300">
                      {idx + 1}. <MathText text={c.keyword} />
                    </div>
                    {knownCards[c.id] && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-black shrink-0">
                        ✅ পারি
                      </span>
                    )}
                  </div>
                  <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                    → <MathText text={c.fact} />
                  </div>
                  <div className="text-sm font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 rounded-xl px-3.5 py-2 border border-rose-200/70 dark:border-rose-900/50">
                    ⚠️ ফাঁদ: <MathText text={c.trap} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2026-27 CROSS-EXAM ECHO WATCHLIST (COLLAPSED BY DEFAULT, BIG READABLE FONT WHEN OPENED) */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 overflow-hidden shadow-xs">
            <button
              onClick={() => setEchoOpen((v) => !v)}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-indigo-50 to-amber-50 dark:from-indigo-950/50 dark:to-amber-950/30 hover:opacity-95 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    📡 ২০২৬–২৭ ক্রস-এক্সাম ইকো ওয়াচলিস্ট (DU ‘Ka’ + MAT 2026–27)
                  </div>
                  <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {DATA.echo_watchlist_2026.length}টি আসল ২০২৬–২৭ প্রশ্ন যেগুলো জবিতে রিপিট/টুইস্ট হওয়ার উচ্চ ঝুঁকিতে আছে
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-indigo-700 dark:text-indigo-300 shrink-0">
                {echoOpen ? 'বন্ধ করো' : 'খুলুন'}
                {echoOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {echoOpen && (
              <div className="p-5 space-y-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap gap-2">
                  {(['All', ...SUBJECTS] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setEchoSubj(s)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black transition border cursor-pointer ${
                        echoSubj === s
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {s === 'All' ? `সব (${DATA.echo_watchlist_2026.length})` : SUBJ_BN[s]}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {filteredEchoes.map((e) => (
                    <div
                      key={e.id}
                      className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          {e.source_exam}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                          {SUBJ_BN[e.subject]}
                        </span>
                      </div>
                      <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                        <MathText text={e.question_2026} />
                      </div>
                      <div className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-300">
                        ✅ সঠিক উত্তর: <MathText text={e.exact_answer} />
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
                        🎯 <MathText text={e.jnu_echo_angle} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
