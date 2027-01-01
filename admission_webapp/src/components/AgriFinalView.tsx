import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sprout,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  BookOpen,
  AlertTriangle,
  Eye,
  EyeOff,
  RotateCcw,
  Clock,
  Play,
  Square,
  Flame,
  Search,
  Check,
  Sparkles,
  Repeat,
  Target,
} from 'lucide-react';
import { MathText } from './MathText';
import { ExamQuestionNavigator } from './ExamQuestionNavigator';
import { useSEO } from '../lib/seo';
import { shuffleArray, shuffleOptionsAndRemap, formatDuration } from '../lib/examShuffle';
import rawData from '../data/agri_final_master_2026.json';

interface PackAMCQ {
  id: string;
  subject: string;
  chapter: string;
  year_tags: string[];
  question: string;
  options: string[];
  ans: number;
  explanation: string;
}

interface PackBMCQ {
  id: string;
  num: number;
  subject: string;
  sub_part: string;
  tag: string;
  tier?: string;
  agri_years_hit?: number;
  agri_total_qs?: number;
  set?: number;
  set_no?: number;
  rhombus_stars?: number;
  double_verified?: boolean;
  chapter: string;
  question: string;
  options: string[];
  ans: number;
  ref: string;
  why?: string;
  optionAnalysis: string[];
  trap: string;
}

interface MatrixFact {
  id: string;
  num: number;
  chapter: string;
  title: string;
  detail: string;
  is_full_only: boolean;
  double_verified?: boolean;
}

interface MatrixSubject {
  id: string;
  subject: string;
  icon: string;
  color: string;
  count: number;
  facts: MatrixFact[];
}

interface EchoItem {
  id: string;
  source: string;
  subject: string;
  concept: string;
  agri_angle: string;
}

interface AgriMasterData {
  version: string;
  title: string;
  subtitle: string;
  manbonton: {
    total: number;
    duration_min: number;
    negative: number;
    breakdown: { subject: string; label: string; count: number }[];
  };
  backtest_proof: {
    round1_23_24: string;
    round2_24_25: string;
    round3_25_26: string;
    pack_c_coverage: Record<string, string>;
    anti_leak_audit: {
      avg_correct_len: number;
      avg_wrong_len: number;
      ratio: number;
      paren_leaks: number;
    };
  };
  pack_a: PackAMCQ[];
  pack_b_sets?: { set_no: number; short: string; title: string; desc: string }[];
  pack_b: PackBMCQ[];
  pack_c: {
    total_facts: number;
    subjects: MatrixSubject[];
    echo_watchlist: EchoItem[];
  };
}

const DATA = rawData as AgriMasterData;
const LETTERS = ['A', 'B', 'C', 'D'] as const;
const SUBJECTS = ['All', 'Biology', 'Chemistry', 'Physics', 'Higher Math', 'English'] as const;

const SUB_LABELS: Record<string, string> = {
  All: 'সব বিষয়',
  Biology: '🧬 জীববিজ্ঞান',
  Chemistry: '🧪 রসায়ন',
  Physics: '⚛️ পদার্থ',
  'Higher Math': '📐 গণিত',
  English: '🇬🇧 ইংরেজি',
};

const STORAGE_PACK_B = 'agri_final_2026_pack_b_ans_v1';
const STORAGE_PACK_A = 'agri_final_2026_pack_a_ans_v1';
const STORAGE_MEMORIZED = 'agri_final_2026_pack_c_mem_v1';

type TabKey = 'pack_b' | 'pack_a' | 'pack_c';

export const AgriFinalView: React.FC = () => {
  useSEO({
    title: '🌾 AGRI FINAL 2026–27 | কৃষি গুচ্ছ মাস্টার প্যাক (400 MCQs · Anti-Leak Audited)',
    description:
      '১,৮৯০ আসল কৃষি প্রশ্ন (১৫–২৬), ৩-রাউন্ড ব্লাইন্ড ব্যাকটেস্ট, ৪০০ আসল কৃষি-স্টাইল মডেল MCQ (৪ সেট, অ্যান্টি-লিক), ৬০ ভার্ব্যাটিম রিপিট ভল্ট এবং ৪৭৫ ডিসক্রিমিনেটর নোট।',
    path: '/agri-final',
  });

  const [activeTab, setActiveTab] = useState<TabKey>('pack_b');
  const [showAgriReport, setShowAgriReport] = useState<boolean>(false);
  const [showNightPlan, setShowNightPlan] = useState<boolean>(true);
  const [nightStepsDone, setNightStepsDone] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('agri_night_plan_2027_v1') || '{}');
    } catch {
      return {};
    }
  });
  const toggleNightStep = (key: string) => {
    setNightStepsDone((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('agri_night_plan_2027_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // --- PACK B STATE (4 Zero-Overlap 100-MCQ Sets = 400 Real-Agri MCQs + 60-Min Exam Mode) ---
  const [bSetNo, setBSetNo] = useState<1 | 2 | 3 | 4>(1);
  const [only5StarB, setOnly5StarB] = useState<boolean>(false);
  const [subFilterB, setSubFilterB] = useState<string>('All');
  const [pageB, setPageB] = useState<number>(0);
  const PAGE_SIZE_B = 15;
  const [answersB, setAnswersB] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PACK_B) || '{}');
    } catch {
      return {};
    }
  });
  const [showAllB, setShowAllB] = useState(false);
  const [examMode, setExamMode] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [shuffledExamB, setShuffledExamB] = useState<PackBMCQ[]>([]);
  const [examAnswersB, setExamAnswersB] = useState<Record<string, number>>({});
  const [examTimeBySubj, setExamTimeBySubj] = useState<Record<string, number>>({});
  const [examResultFilter, setExamResultFilter] = useState<'all' | 'correct' | 'wrong' | 'skipped'>('all');
  const activeExamSubjRef = useRef<string>('Biology');

  // --- PACK A STATE (60 Verbatim Repeat Vault) ---
  const [subFilterA, setSubFilterA] = useState<string>('All');
  const [answersA, setAnswersA] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PACK_A) || '{}');
    } catch {
      return {};
    }
  });
  const [showAllA, setShowAllA] = useState(false);

  // --- PACK C STATE (1-Chapter-at-a-Time Flashcard & Cheat-Sheet + Echo Watchlist) ---
  const [matrixSub, setMatrixSub] = useState<string>('Biology');
  const [packCMode, setPackCMode] = useState<'flashcard' | 'sheet'>('flashcard');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [cardIdx, setCardIdx] = useState<number>(0);
  const [cardFlipped, setCardFlipped] = useState<boolean>(false);
  const [unmemorizedOnly, setUnmemorizedOnly] = useState(false);
  const [fullOnlyFilter, setFullOnlyFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showEchoList, setShowEchoList] = useState(false);
  const [memorized, setMemorized] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_MEMORIZED) || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PACK_B, JSON.stringify(answersB));
    } catch {}
  }, [answersB]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PACK_A, JSON.stringify(answersA));
    } catch {}
  }, [answersA]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MEMORIZED, JSON.stringify(memorized));
    } catch {}
  }, [memorized]);

  // 60-Minute Exam Timer + Per-Subject Time Tracker
  useEffect(() => {
    if (!examMode || examSubmitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setExamSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
      const subj = activeExamSubjRef.current || 'Biology';
      setExamTimeBySubj((prev) => ({ ...prev, [subj]: (prev[subj] || 0) + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [examMode, examSubmitted]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Pack B active set (Set 1..4, 100 MCQs each), filtered & scoring (+1 / -0.25)
  const activeSetB = useMemo(
    () => DATA.pack_b.filter((q) => (q.set ?? q.set_no ?? 1) === bSetNo),
    [bSetNo]
  );

  const buildShuffledAgriExam = (source: PackBMCQ[]): PackBMCQ[] => {
    const subjectOrder = ['Biology', 'Chemistry', 'Physics', 'Higher Math', 'English'];
    const grouped: PackBMCQ[] = [];
    for (const sub of subjectOrder) {
      grouped.push(...shuffleArray(source.filter((q) => q.subject === sub)));
    }
    return grouped.map((q, idx) => {
      const res = shuffleOptionsAndRemap(q.options, q.ans, q.optionAnalysis);
      return {
        ...q,
        num: idx + 1,
        options: res.options,
        ans: res.correctIdx,
        optionAnalysis: res.optionAnalysis ?? q.optionAnalysis,
      };
    });
  };

  const setAttemptCountsB = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const q of DATA.pack_b) {
      const s = q.set ?? q.set_no ?? 1;
      if (answersB[q.id] !== undefined) {
        counts[s] = (counts[s] || 0) + 1;
      }
    }
    return counts;
  }, [answersB]);

  const workingSetB = examMode ? shuffledExamB : activeSetB;
  const activeAnswersB = examMode ? examAnswersB : answersB;

  const filteredB = useMemo(() => {
    let list = subFilterB === 'All' ? workingSetB : workingSetB.filter((q) => q.subject === subFilterB);
    if (!examMode && only5StarB) list = list.filter((q) => q.double_verified);
    if (examMode && examSubmitted && examResultFilter !== 'all') {
      list = list.filter((q) => {
        const picked = activeAnswersB[q.id];
        if (examResultFilter === 'correct') return picked !== undefined && picked === q.ans;
        if (examResultFilter === 'wrong') return picked !== undefined && picked !== q.ans;
        return picked === undefined;
      });
    }
    return list;
  }, [workingSetB, subFilterB, only5StarB, examMode, examSubmitted, examResultFilter, activeAnswersB]);

  useEffect(() => {
    setPageB(0);
  }, [bSetNo, subFilterB, only5StarB, examMode]);

  const totalPagesB = Math.max(1, Math.ceil(filteredB.length / PAGE_SIZE_B));
  const safePageB = Math.min(pageB, totalPagesB - 1);
  const visibleB = useMemo(
    () => (examMode ? filteredB : filteredB.slice(safePageB * PAGE_SIZE_B, (safePageB + 1) * PAGE_SIZE_B)),
    [examMode, filteredB, safePageB]
  );

  const scoreB = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const q of workingSetB) {
      const picked = activeAnswersB[q.id];
      if (picked !== undefined) {
        if (picked === q.ans) correct += 1;
        else wrong += 1;
      }
    }
    const attempted = correct + wrong;
    const neg = +(wrong * 0.25).toFixed(2);
    const net = +(correct - neg).toFixed(2);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { correct, wrong, attempted, neg, net, accuracy };
  }, [workingSetB, activeAnswersB]);

  const examBreakdownB = useMemo(() => {
    const subjects = ['Biology', 'Chemistry', 'Physics', 'Higher Math', 'English'];
    return subjects.map((sub) => {
      const qs = workingSetB.filter((q) => q.subject === sub);
      let correct = 0;
      let wrong = 0;
      for (const q of qs) {
        const picked = activeAnswersB[q.id];
        if (picked !== undefined) {
          if (picked === q.ans) correct += 1;
          else wrong += 1;
        }
      }
      const attempted = correct + wrong;
      const skipped = qs.length - attempted;
      const neg = +(wrong * 0.25).toFixed(2);
      const net = +(correct - neg).toFixed(2);
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      const seconds = examTimeBySubj[sub] || 0;
      return { subject: sub, total: qs.length, correct, wrong, skipped, attempted, neg, net, accuracy, seconds };
    });
  }, [workingSetB, activeAnswersB, examTimeBySubj]);

  const totalElapsedB = 60 * 60 - secondsLeft;

  // Pack A filtered & scoring
  const filteredA = useMemo(
    () => (subFilterA === 'All' ? DATA.pack_a : DATA.pack_a.filter((q) => q.subject === subFilterA)),
    [subFilterA]
  );

  const scoreA = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const q of DATA.pack_a) {
      const picked = answersA[q.id];
      if (picked !== undefined) {
        if (picked === q.ans) correct += 1;
        else wrong += 1;
      }
    }
    return { correct, wrong, attempted: correct + wrong };
  }, [answersA]);

  // Pack C active subject facts grouped by chapter
  const activeMatrixSubject = useMemo(
    () => DATA.pack_c.subjects.find((s) => s.subject === matrixSub) || DATA.pack_c.subjects[0],
    [matrixSub]
  );

  const groupedMatrixChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const groups: {
      chapter: string;
      facts: MatrixFact[];
      topics: { baseTitle: string; isFullOnly: boolean; facts: MatrixFact[] }[];
    }[] = [];
    const map = new Map<
      string,
      {
        facts: MatrixFact[];
        topics: { baseTitle: string; isFullOnly: boolean; facts: MatrixFact[] }[];
        topicMap: Map<string, { baseTitle: string; isFullOnly: boolean; facts: MatrixFact[] }>;
      }
    >();

    for (const f of activeMatrixSubject.facts) {
      if (unmemorizedOnly && memorized[f.id]) continue;
      if (fullOnlyFilter && !f.is_full_only) continue;
      if (
        q &&
        !f.title.toLowerCase().includes(q) &&
        !f.detail.toLowerCase().includes(q) &&
        !f.chapter.toLowerCase().includes(q)
      ) {
        continue;
      }
      if (!map.has(f.chapter)) {
        const entry = {
          facts: [] as MatrixFact[],
          topics: [] as { baseTitle: string; isFullOnly: boolean; facts: MatrixFact[] }[],
          topicMap: new Map<string, { baseTitle: string; isFullOnly: boolean; facts: MatrixFact[] }>(),
        };
        map.set(f.chapter, entry);
        groups.push({ chapter: f.chapter, facts: entry.facts, topics: entry.topics });
      }
      const chEntry = map.get(f.chapter)!;
      chEntry.facts.push(f);

      const baseTitle = f.title.replace(/\s*\(\d+\/\d+\)\s*$/, '').trim();
      if (!chEntry.topicMap.has(baseTitle)) {
        const tObj = { baseTitle, isFullOnly: f.is_full_only, facts: [] as MatrixFact[] };
        chEntry.topicMap.set(baseTitle, tObj);
        chEntry.topics.push(tObj);
      }
      const topicObj = chEntry.topicMap.get(baseTitle)!;
      if (f.is_full_only) topicObj.isFullOnly = true;
      topicObj.facts.push(f);
    }
    return groups;
  }, [activeMatrixSubject, unmemorizedOnly, fullOnlyFilter, searchQuery, memorized]);

  const totalMemorizedCount = useMemo(
    () => Object.values(memorized).filter(Boolean).length,
    [memorized]
  );

  const clearActiveSetAnswersB = () => {
    setAnswersB((prev) => {
      const next = { ...prev };
      for (const q of activeSetB) {
        delete next[q.id];
      }
      return next;
    });
  };

  const startExamMode = () => {
    const fresh = buildShuffledAgriExam(activeSetB);
    setShuffledExamB(fresh);
    setExamAnswersB({});
    setExamTimeBySubj({});
    setExamResultFilter('all');
    activeExamSubjRef.current = fresh[0]?.subject || 'Biology';
    setShowAllB(false);
    setOnly5StarB(false);
    setExamSubmitted(false);
    setSecondsLeft(60 * 60);
    setSubFilterB('All');
    setExamMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitExamMode = () => {
    setExamMode(false);
    setExamSubmitted(false);
    setExamResultFilter('all');
  };

  const retakeB = () => {
    if (examMode) {
      const fresh = buildShuffledAgriExam(activeSetB);
      setShuffledExamB(fresh);
      setExamAnswersB({});
      setExamTimeBySubj({});
      setExamResultFilter('all');
      activeExamSubjRef.current = fresh[0]?.subject || 'Biology';
      setSecondsLeft(60 * 60);
      setExamSubmitted(false);
      setShowAllB(false);
      setSubFilterB('All');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      clearActiveSetAnswersB();
      setShowAllB(false);
    }
  };

  const retakeA = () => {
    setAnswersA({});
    setShowAllA(false);
  };

  const toggleMemorized = (id: string) => {
    setMemorized((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTopicMemorized = (factIds: string[]) => {
    setMemorized((prev) => {
      const allDone = factIds.every((id) => !!prev[id]);
      const next = { ...prev };
      for (const id of factIds) {
        next[id] = !allDone;
      }
      return next;
    });
  };

  // Split a fact line into a bold visual cue + exact exam answer for Flashcards & Cheat-Sheet
  const splitCueAndBody = (detail: string): { cue: string | null; body: string } => {
    let inMath = false;
    let parenDepth = 0;
    for (let i = 0; i < Math.min(detail.length, 55); i++) {
      const ch = detail[i];
      if (ch === '$') {
        inMath = !inMath;
        continue;
      }
      if (!inMath) {
        if (ch === '(') parenDepth++;
        else if (ch === ')' && parenDepth > 0) parenDepth--;
        if (parenDepth === 0 && (ch === ':' || ch === '=' || ch === '→' || ch === '⇒')) {
          const left = detail.slice(0, i).trim();
          const right = detail.slice(i + 1).trim();
          if (left.length >= 2 && right.length >= 2) {
            return { cue: `${left} ${ch}`, body: right };
          }
        }
      }
    }
    return { cue: null, body: detail };
  };

  // Split a multi-sentence fact string into clean individual bullet lines (respecting $...$ and (...))
  const splitFactLines = (detail: string): { cue: string | null; body: string }[] => {
    const parts: string[] = [];
    let cur = '';
    let inMath = false;
    let parenDepth = 0;

    for (let i = 0; i < detail.length; i++) {
      const ch = detail[i];
      if (ch === '$') inMath = !inMath;
      if (!inMath) {
        if (ch === '(') parenDepth++;
        else if (ch === ')' && parenDepth > 0) parenDepth--;
      }
      cur += ch;
      if (!inMath && parenDepth === 0 && (ch === '।' || ch === ';')) {
        const trimmed = cur.replace(/[।;]+$/, '').trim();
        if (trimmed) parts.push(trimmed);
        cur = '';
      }
    }
    const tail = cur.replace(/[।;]+$/, '').trim();
    if (tail) parts.push(tail);

    const lines = parts.length > 0 ? parts : [detail.trim()];
    return lines.map((line) => splitCueAndBody(line));
  };

  // Active Chapter (1 chapter at a time — no 160-item endless scrolling!)
  const activeChapterGroup = useMemo(() => {
    if (groupedMatrixChapters.length === 0) return null;
    return (
      groupedMatrixChapters.find((g) => g.chapter === selectedChapter) ||
      groupedMatrixChapters[0]
    );
  }, [groupedMatrixChapters, selectedChapter]);

  const activeChapterFacts = useMemo(
    () => activeChapterGroup?.facts || [],
    [activeChapterGroup]
  );

  const safeCardIdx =
    activeChapterFacts.length > 0 ? Math.min(cardIdx, activeChapterFacts.length - 1) : 0;

  useEffect(() => {
    setCardIdx(0);
    setCardFlipped(false);
  }, [matrixSub, selectedChapter, unmemorizedOnly, fullOnlyFilter, searchQuery]);

  const tagStyle = (tag: string) => {
    if (tag === '2026-ECHO')
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-400/40';
    if (tag === 'FULL-SYLLABUS')
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/40';
    if (tag === 'R3-GAP-FIX')
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/40';
    return 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-400/30';
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 pt-2.5 pb-24 space-y-3.5">
      {/* COMPACT CALM HEADER */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-700 text-white px-4 py-3.5 shadow-md border border-emerald-500/30">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-black tracking-tight flex items-center gap-1.5">
              <Sprout className="w-4 h-4 sm:w-5 sm:h-5 text-lime-300 shrink-0" />
              <span className="truncate">কৃষি গুচ্ছ ২০২৬–২৭ ফাইনাল প্যাক</span>
            </h1>
            <p className="text-[11px] sm:text-xs text-emerald-100 mt-0.5">
              ২ জানু ২০২৭ · ১০০ MCQ · ৬০ মি (৩৬ সে/প্রশ্ন) · −০.২৫
            </p>
          </div>
          <button
            onClick={() => setShowAgriReport((v) => !v)}
            className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-bold shrink-0 cursor-pointer flex items-center gap-1"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-lime-300" />
            <span>{showAgriReport ? 'লুকাও' : 'মানবণ্টন'}</span>
          </button>
        </div>

        {showAgriReport && (
          <div className="mt-3 pt-2.5 border-t border-white/20 space-y-2 text-[11px]">
            <div className="flex flex-wrap gap-1.5 font-bold">
              {DATA.manbonton.breakdown.map((b) => (
                <span key={b.subject} className="px-2 py-0.5 rounded-lg bg-black/20 border border-white/15">
                  {SUB_LABELS[b.subject]} {b.count}
                </span>
              ))}
            </div>
            <div className="text-emerald-100/90 leading-relaxed">
              📊 ১১ বছর (১,৮৯০ প্রশ্ন) + Rhombus (৯ PDF) + উদ্ভাস ৩৬-সেকেন্ড শর্টকাট মিলিয়ে তৈরি · 0% কপি · Anti-Leak {DATA.backtest_proof.anti_leak_audit.ratio} ≤ 1.15। পড়ার ক্রম: <b>১) নোট (Pack C) → ২) মডেল 5★ (Pack B) → ৩) রিপিট (Pack A)</b>।
            </div>
          </div>
        )}
      </div>

      {/* CALM 4-STEP LAST-NIGHT REVISION GUIDE (NOTHING REMOVED — COMPRESSED ROADMAP) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/90 dark:border-emerald-800/70 shadow-xs overflow-hidden">
        <button
          onClick={() => setShowNightPlan((v) => !v)}
          className="w-full px-4 py-3 bg-emerald-50/80 dark:bg-emerald-950/30 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
              <span>🌙 আজ রাতের শান্ত রিভিশন গাইড (৪ ধাপ · ~২.৫ ঘণ্টা)</span>
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
              সব পড়তে হবে না — শুধু এই ৪টা ধাপ ধীরে ধীরে শেষ করো ({Object.values(nightStepsDone).filter(Boolean).length}/4 ডান)
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 text-[11px] font-black shrink-0">
            {showNightPlan ? 'ছোট করো' : 'খোলো'}
          </span>
        </button>

        {showNightPlan && (
          <div className="p-3 space-y-2">
            {[
              {
                key: 's1',
                title: '১) আজকের JnU 26-27 লাইভ ইকো (২০টি)',
                sub: '১০ মি · কালকের কৃষির জন্য সবচেয়ে হট ২০ পয়েন্ট',
                action: () => {
                  setActiveTab('pack_c');
                  setShowEchoList(true);
                },
              },
              {
                key: 's2',
                title: '২) রিপিট ভল্ট (Pack A — ৬০ প্রশ্ন)',
                sub: '৩০ মি · বিগত কৃষির সবচেয়ে বেশি রিপিট হওয়া প্রশ্ন',
                action: () => {
                  setActiveTab('pack_a');
                  setSubFilterA('All');
                },
              },
              {
                key: 's3',
                title: '৩) Bio (৩০) + English (১০) Cheat-Sheet',
                sub: '৪৫ মি · ৪০ নম্বরের সরাসরি ফ্যাক্ট শুধু চোখ বুলানো',
                action: () => {
                  setActiveTab('pack_c');
                  setPackCMode('sheet');
                  setMatrixSub('Biology');
                  setShowEchoList(false);
                },
              },
              {
                key: 's4',
                title: '৪) ১টি সেট Exam Mode (ভুল ≤ ১০ টার্গেট!)',
                sub: '১ ঘণ্টা · না পারলে স্কিপ করার আসল প্র্যাকটিস',
                action: () => {
                  setActiveTab('pack_b');
                  setBSetNo(1);
                  startExamMode();
                },
              },
            ].map((step) => {
              const done = !!nightStepsDone[step.key];
              return (
                <div
                  key={step.key}
                  className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 transition ${
                    done
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300/70 dark:border-emerald-800/60'
                      : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/70'
                  }`}
                >
                  <button
                    onClick={() => toggleNightStep(step.key)}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer ${
                      done
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                    }`}
                    aria-label="সম্পন্ন চিহ্ন দিন"
                  >
                    {done && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-black ${
                        done ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {step.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{step.sub}</div>
                  </div>
                  <button
                    onClick={step.action}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black shrink-0 cursor-pointer active:scale-95"
                  >
                    যাও →
                  </button>
                </div>
              );
            })}

            <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 font-semibold leading-relaxed">
              💡 <b>কালকে হলের ৩ নিয়ম:</b> আগে <b>Bio → Eng → Chem</b> · অচেনা দেখলে ১০ সেকেন্ডেই স্কিপ · আন্দাজে না দাগিয়ে ভুল ≤ ৮ রাখলেই চান্স ইনশাআল্লাহ!
            </div>
          </div>
        )}
      </div>

      {/* CLEAN 1-ROW 3-TAB SWITCHER */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        <button
          onClick={() => setActiveTab('pack_b')}
          className={`py-2.5 px-2 sm:px-3 rounded-2xl text-center border transition-all cursor-pointer active:scale-[0.98] ${
            activeTab === 'pack_b'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="text-xs sm:text-sm font-black flex items-center justify-center gap-1">
            <Target className="w-3.5 h-3.5 shrink-0" />
            <span>মডেল ({DATA.pack_b.length})</span>
          </div>
          <div className={`text-[10px] mt-0.5 font-semibold ${activeTab === 'pack_b' ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>
            Set {bSetNo}: {scoreB.attempted}/100
          </div>
        </button>

        <button
          onClick={() => setActiveTab('pack_c')}
          className={`py-2.5 px-2 sm:px-3 rounded-2xl text-center border transition-all cursor-pointer active:scale-[0.98] ${
            activeTab === 'pack_c'
              ? 'bg-amber-600 text-white border-amber-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="text-xs sm:text-sm font-black flex items-center justify-center gap-1">
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span>নোট ({DATA.pack_c.total_facts})</span>
          </div>
          <div className={`text-[10px] mt-0.5 font-semibold ${activeTab === 'pack_c' ? 'text-amber-100' : 'text-slate-500 dark:text-slate-400'}`}>
            মুখস্থ: {totalMemorizedCount}
          </div>
        </button>

        <button
          onClick={() => setActiveTab('pack_a')}
          className={`py-2.5 px-2 sm:px-3 rounded-2xl text-center border transition-all cursor-pointer active:scale-[0.98] ${
            activeTab === 'pack_a'
              ? 'bg-teal-600 text-white border-teal-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="text-xs sm:text-sm font-black flex items-center justify-center gap-1">
            <Repeat className="w-3.5 h-3.5 shrink-0" />
            <span>রিপিট (৬০)</span>
          </div>
          <div className={`text-[10px] mt-0.5 font-semibold ${activeTab === 'pack_a' ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'}`}>
            সমাধান: {scoreA.attempted}/60
          </div>
        </button>
      </div>

      {/* ==================== TAB 1: PACK B (400 REAL-AGRI MCQs: 4 COMPLETE SETS) ==================== */}
      {activeTab === 'pack_b' && (
        <div className="space-y-4">
          {/* 4-Set Purpose-Built Switcher */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                {
                  no: 1 as const,
                  title: '🌾 Set 1: আসল বোর্ড ১-লাইনার',
                  sub: 'HSC বোল্ড লাইন ও ১-সূত্র (100)',
                  activeCls: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-500 shadow-sm',
                  subCls: 'text-emerald-100',
                },
                {
                  no: 2 as const,
                  title: '🔥 Set 2: Rhombus 5★',
                  sub: 'Untapped 5★ Double-Verified (100)',
                  activeCls: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-amber-400 shadow-sm',
                  subCls: 'text-amber-50',
                },
                {
                  no: 3 as const,
                  title: '🎯 Set 3: ১১-বছর রোটেশন',
                  sub: "'কোনটি নয়?' ও ২৬–২৭ ইকো (100)",
                  activeCls: 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-500 shadow-sm',
                  subCls: 'text-indigo-100',
                },
                {
                  no: 4 as const,
                  title: '🚀 Set 4: ফুল-সিলেবাস বুস্টার',
                  sub: '২৫ ফুল-সিলেবাস অধ্যায় ও ফর্মুলা (100)',
                  activeCls: 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border-teal-500 shadow-sm',
                  subCls: 'text-cyan-100',
                },
              ] as const
            ).map((s) => {
              const isAct = bSetNo === s.no;
              return (
                <button
                  key={s.no}
                  onClick={() => {
                    if (examMode && !examSubmitted) return;
                    setBSetNo(s.no);
                    setSubFilterB('All');
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.99] ${
                    isAct
                      ? s.activeCls
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="text-xs sm:text-sm font-black truncate">{s.title}</div>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                        isAct
                          ? 'bg-black/20 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {setAttemptCountsB[s.no] || 0}/100
                    </span>
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 truncate ${
                      isAct ? s.subCls : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {s.sub}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Controls & Live Score Bar */}
          <div className="sticky top-12 sm:top-14 z-30 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-3 shadow-sm space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {!examMode ? (
                  <button
                    onClick={startExamMode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-lime-600 text-white text-xs font-black shadow-sm cursor-pointer active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> ৬০ মি এক্সাম মোড (+১/−০.২৫)
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-black">
                      <Clock className="w-3.5 h-3.5" /> {formatTimer(secondsLeft)}
                    </span>
                    {!examSubmitted ? (
                      <button
                        onClick={() => setExamSubmitted(true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
                      >
                        <Square className="w-3 h-3 fill-current" /> সাবমিট করো ({scoreB.attempted}/100)
                      </button>
                    ) : (
                      <button
                        onClick={exitExamMode}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold cursor-pointer"
                      >
                        প্র্যাকটিস মোডে ফিরুন
                      </button>
                    )}
                  </div>
                )}

                {(!examMode || examSubmitted) && (
                  <button
                    onClick={() => setShowAllB((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      showAllB
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {showAllB ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showAllB ? 'উত্তর লুকাও' : 'সব উত্তর দেখাও'}</span>
                  </button>
                )}

                <button
                  onClick={retakeB}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake
                </button>
              </div>

              {/* Score Pill */}
              {(!examMode || examSubmitted) && (
                <div className="flex items-center gap-2 text-xs font-black">
                  <span className="text-emerald-600 dark:text-emerald-400">✓ {scoreB.correct}</span>
                  <span className="text-rose-600 dark:text-rose-400">✗ {scoreB.wrong}</span>
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/30">
                    Set {bSetNo} নেট: {scoreB.net} / 100
                  </span>
                </div>
              )}
            </div>

            {/* Subject Pills + 5★ Quick Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              <button
                onClick={() => setOnly5StarB((v) => !v)}
                className={`px-2.5 py-1 rounded-xl text-xs font-black whitespace-nowrap border cursor-pointer transition-all ${
                  only5StarB
                    ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                    : 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-700/60'
                }`}
              >
                🔥 শুধু 5★ Must-Do
              </button>
              {SUBJECTS.map((sub) => {
                const cnt = sub === 'All' ? workingSetB.length : workingSetB.filter((q) => q.subject === sub).length;
                return (
                  <button
                    key={sub}
                    onClick={() => {
                      setSubFilterB(sub);
                      if (examMode && sub !== 'All') activeExamSubjRef.current = sub;
                    }}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap border cursor-pointer transition-all ${
                      subFilterB === sub
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {SUB_LABELS[sub]} ({cnt})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Exam Submitted Full Subject-wise Analytics & Time Scorecard */}
          {examMode && examSubmitted && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-500/60 shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-emerald-100">
                      🌾 কৃষি গুচ্ছ মডেল টেস্ট বিশ্লেষণ (Set {bSetNo} · 🔀 শাফেল্ড)
                    </div>
                    <div className="text-2xl font-black mt-0.5">
                      নেট স্কোর: {scoreB.net} / {workingSetB.length}
                    </div>
                  </div>
                  <button
                    onClick={retakeB}
                    className="px-3.5 py-2 rounded-xl bg-white text-emerald-700 text-xs font-black cursor-pointer active:scale-95 shadow-sm"
                  >
                    🔀 নতুন সিরিয়ালে আবার দাও
                  </button>
                </div>

                {/* Top 4 KPI Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="rounded-xl bg-black/20 px-2.5 py-2">
                    <div className="text-[10px] text-emerald-100">⏱️ মোট সময় লেগেছে</div>
                    <div className="text-sm font-black text-amber-300">{formatDuration(totalElapsedB)}</div>
                    <div className="text-[10px] text-emerald-100/80">
                      গড় {scoreB.attempted > 0 ? Math.round(totalElapsedB / scoreB.attempted) : 0} সে/প্রশ্ন
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/20 px-2.5 py-2">
                    <div className="text-[10px] text-emerald-100">🎯 Accuracy</div>
                    <div className="text-sm font-black text-white">{scoreB.accuracy}%</div>
                    <div className="text-[10px] text-emerald-100/80">
                      সঠিক {scoreB.correct} / দাগানো {scoreB.attempted}
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/20 px-2.5 py-2">
                    <div className="text-[10px] text-emerald-100">❌ ভুল ও নেগেটিভ</div>
                    <div className="text-sm font-black text-rose-200">
                      {scoreB.wrong} (−{scoreB.neg})
                    </div>
                    <div className="text-[10px] text-emerald-100/80">প্রতি ভুলে −০.২৫</div>
                  </div>
                  <div className="rounded-xl bg-black/20 px-2.5 py-2">
                    <div className="text-[10px] text-emerald-100">⏭️ ছেড়ে দেওয়া</div>
                    <div className="text-sm font-black text-white">{workingSetB.length - scoreB.attempted}</div>
                    <div className="text-[10px] text-emerald-100/80">মোট {workingSetB.length} প্রশ্ন</div>
                  </div>
                </div>
              </div>

              {/* Subject-wise Breakdown */}
              <div className="p-3 sm:p-4 space-y-2">
                <div className="text-xs font-black text-slate-700 dark:text-slate-200">
                  📊 বিষয়ভিত্তিক পারফরম্যান্স ও সময়
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {examBreakdownB.map((row) => (
                    <div
                      key={row.subject}
                      className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-slate-900 dark:text-white">
                          {SUB_LABELS[row.subject]} ({row.total})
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
                          নেট: {row.net}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Correct / Wrong / Skipped Review Filter */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-black text-slate-500 dark:text-slate-400 mr-1">ফিল্টার:</span>
                  {([
                    { key: 'all' as const, label: `সব (${workingSetB.length})`, active: 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white' },
                    { key: 'correct' as const, label: `✓ সঠিক (${scoreB.correct})`, active: 'bg-emerald-600 text-white border-emerald-600' },
                    { key: 'wrong' as const, label: `✗ ভুল (${scoreB.wrong})`, active: 'bg-rose-600 text-white border-rose-600' },
                    { key: 'skipped' as const, label: `⏭️ বাদ (${workingSetB.length - scoreB.attempted})`, active: 'bg-amber-600 text-white border-amber-600' },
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

          {/* Question Cards (15 per page in Practice Mode for zero overwhelm) */}
          <div className="space-y-3">
            {visibleB.map((q) => {
              const picked = activeAnswersB[q.id];
              const isAnswered = picked !== undefined;
              const reveal = examMode ? examSubmitted : showAllB || isAnswered;

              return (
                <div
                  key={q.id}
                  id={`agri-q-${q.id}`}
                  className="scroll-mt-32 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-black">
                        #{q.num}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold">
                        {q.sub_part}
                      </span>
                      {q.double_verified && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/50 text-[10px] font-black">
                          🔥 5★ Double-Verified
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${tagStyle(q.tag)}`}>
                        {q.tag}
                      </span>
                      {q.agri_years_hit !== undefined && (
                        <span className="px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-400/30 text-[10px] font-bold">
                          Agri {q.agri_years_hit}/11 বছর ({q.agri_total_qs} Q)
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      {q.chapter}
                    </span>
                  </div>

                  <div className="text-[15px] sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                    <MathText text={q.question} />
                  </div>

                  {/* Symmetric 4 Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, idx) => {
                      const isSelected = picked === idx;
                      const isCorrect = idx === q.ans;
                      let cls =
                        'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-400';

                      if (reveal) {
                        if (isCorrect) {
                          cls =
                            'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-500/50 font-bold';
                        } else if (isSelected && !isCorrect) {
                          cls =
                            'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200 ring-1 ring-rose-500/40';
                        }
                      } else if (isSelected) {
                        cls =
                          'bg-emerald-600/15 border-emerald-600 text-emerald-900 dark:text-emerald-200 font-bold';
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (examMode) {
                              if (examSubmitted) return;
                              activeExamSubjRef.current = q.subject;
                              setExamAnswersB((prev) => ({ ...prev, [q.id]: idx }));
                            } else {
                              setAnswersB((prev) => ({ ...prev, [q.id]: idx }));
                            }
                          }}
                          className={`text-left px-3.5 py-3 rounded-xl border text-[13.5px] sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer active:scale-[0.99] ${cls}`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-white/85 dark:bg-slate-900/85 border border-slate-300/70 dark:border-slate-700 flex items-center justify-center text-xs font-black shrink-0">
                              {LETTERS[idx]}
                            </span>
                            <span className="break-words leading-snug">
                              <MathText text={opt} />
                            </span>
                          </span>
                          {reveal && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {reveal && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Hidden 4-Option Solution Block */}
                  {reveal && (
                    <div className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 p-3 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> সঠিক উত্তর: ({LETTERS[q.ans]})
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> {q.ref}
                        </span>
                      </div>

                      {q.why && (
                        <div className="rounded-lg bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200/70 dark:border-indigo-800/60 px-2.5 py-2 text-[11.5px] text-indigo-950 dark:text-indigo-200 leading-relaxed">
                          <strong className="text-indigo-700 dark:text-indigo-300">📊 কেন ২৬–২৭ এ আসতে পারে (Real Data Proof):</strong>{' '}
                          <MathText text={q.why} />
                        </div>
                      )}

                      <div className="space-y-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                        {q.optionAnalysis.map((line, i) => (
                          <div key={i} className={i === q.ans ? 'font-bold text-emerald-800 dark:text-emerald-300' : ''}>
                            • <MathText text={line} />
                          </div>
                        ))}
                      </div>

                      <div className="pt-1.5 border-t border-slate-200/70 dark:border-slate-800 text-amber-800 dark:text-amber-300 font-semibold flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          <strong>Exam Trap:</strong> <MathText text={q.trap} />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!examMode && totalPagesB > 1 && (
            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                disabled={safePageB === 0}
                onClick={() => {
                  setPageB((p) => Math.max(0, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-black bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                ← আগের ১৫টি
              </button>
              <span className="text-xs font-black text-slate-600 dark:text-slate-300">
                পৃষ্ঠা {safePageB + 1} / {totalPagesB} ({filteredB.length} প্রশ্ন)
              </span>
              <button
                disabled={safePageB >= totalPagesB - 1}
                onClick={() => {
                  setPageB((p) => Math.min(totalPagesB - 1, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-black bg-emerald-600 text-white disabled:opacity-40 cursor-pointer"
              >
                পরের ১৫টি →
              </button>
            </div>
          )}

          {examMode && !examSubmitted && (
            <div className="pt-2">
              <button
                onClick={() => {
                  setExamSubmitted(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>✅ পরীক্ষা সাবমিট করো ({scoreB.attempted}/{workingSetB.length})</span>
              </button>
            </div>
          )}

          {examMode && (
            <ExamQuestionNavigator
              items={workingSetB.map((q, idx) => {
                const picked = activeAnswersB[q.id];
                return {
                  id: q.id,
                  label: idx + 1,
                  answered: picked !== undefined,
                  isCorrect: picked === q.ans,
                };
              })}
              secondsLeft={secondsLeft}
              submitted={examSubmitted}
              onJumpTo={(id) => {
                if (subFilterB !== 'All') {
                  setSubFilterB('All');
                  window.setTimeout(() => {
                    document.getElementById(`agri-q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 60);
                } else {
                  document.getElementById(`agri-q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              onSubmit={() => setExamSubmitted(true)}
              onRetake={retakeB}
            />
          )}
        </div>
      )}

      {/* ==================== TAB 2: PACK A (60 VERBATIM REPEAT VAULT) ==================== */}
      {activeTab === 'pack_a' && (
        <div className="space-y-4">
          <div className="sticky top-14 z-30 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-3 shadow-sm space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAllA((v) => !v)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    showAllA
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {showAllA ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showAllA ? 'উত্তর লুকাও' : 'সব উত্তর দেখাও'}</span>
                </button>
                <button
                  onClick={retakeA}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake
                </button>
              </div>
              <div className="text-xs font-black text-teal-700 dark:text-teal-300">
                ✓ {scoreA.correct} / {scoreA.attempted} সঠিক (মোট ৬০টি আসল রিপিট প্রশ্ন)
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {SUBJECTS.map((sub) => {
                const cnt = sub === 'All' ? DATA.pack_a.length : DATA.pack_a.filter((q) => q.subject === sub).length;
                return (
                  <button
                    key={sub}
                    onClick={() => setSubFilterA(sub)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap border cursor-pointer ${
                      subFilterA === sub
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {SUB_LABELS[sub]} ({cnt})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            {filteredA.map((q, idx) => {
              const picked = answersA[q.id];
              const reveal = showAllA || picked !== undefined;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="px-2 py-0.5 rounded-lg bg-teal-600 text-white text-[11px] font-black">
                        R#{idx + 1}
                      </span>
                      {q.year_tags.map((t) => (
                        <span
                          key={t}
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                            t.includes('2026')
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-400/40'
                              : 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-400/30'
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">{q.chapter}</span>
                  </div>

                  <div className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white leading-relaxed">
                    <MathText text={q.question} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, i) => {
                      const isSelected = picked === i;
                      const isCorrect = i === q.ans;
                      let cls =
                        'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-teal-400';
                      if (reveal) {
                        if (isCorrect)
                          cls =
                            'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
                        else if (isSelected)
                          cls =
                            'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
                      }
                      return (
                        <button
                          key={i}
                          onClick={() => setAnswersA((prev) => ({ ...prev, [q.id]: i }))}
                          className={`text-left px-3 py-2 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded-md bg-white/80 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-700 flex items-center justify-center text-[11px] font-black shrink-0">
                              {LETTERS[i]}
                            </span>
                            <span className="break-words">
                              <MathText text={opt} />
                            </span>
                          </span>
                          {reveal && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {reveal && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {reveal && (
                    <div className="rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-900/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
                      <strong className="text-teal-700 dark:text-teal-300">উত্তর ({LETTERS[q.ans]}):</strong>{' '}
                      <MathText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: PACK C (1-CHAPTER FLASHCARD DRILL & BIG-FONT CHEAT-SHEET) ==================== */}
      {activeTab === 'pack_c' && (
        <div className="space-y-4">
          {/* 🔥 2026-27 Cross-Exam Echo Watchlist Card (Collapsed by default, big readable font when opened) */}
          <div className="rounded-2xl bg-gradient-to-br from-rose-50 via-amber-50/70 to-orange-50 dark:from-rose-950/30 dark:via-amber-950/20 dark:to-slate-900 border border-amber-300/70 dark:border-amber-800/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-rose-800 dark:text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> 🔥 2026–27 Cross-Exam Echo Watchlist ({DATA.pack_c.echo_watchlist.length})
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                  চলতি ২০২৬–২৭ সেশনের আসল DU 'Ka', MAT ও DU 'Kha' পরীক্ষায় আসা যে ২৫টি কনসেপ্ট কৃষি গুচ্ছে ইকো হতে পারে।
                </p>
              </div>
              <button
                onClick={() => setShowEchoList((v) => !v)}
                className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-amber-300/80 dark:border-slate-700 text-xs sm:text-sm font-black text-rose-700 dark:text-amber-300 shadow-2xs cursor-pointer"
              >
                {showEchoList ? 'বন্ধ করো ▲' : 'দেখো (২৫টি) ▼'}
              </button>
            </div>

            {showEchoList && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {DATA.pack_c.echo_watchlist.map((ec) => (
                  <div
                    key={ec.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/90 dark:border-slate-800 p-3.5 space-y-2 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-black">
                        {ec.source}
                      </span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {SUB_LABELS[ec.subject] || ec.subject}
                      </span>
                    </div>
                    <div className="text-sm sm:text-[15px] font-black text-slate-900 dark:text-white leading-snug">
                      <MathText text={ec.concept} />
                    </div>
                    <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-amber-100 leading-relaxed">
                      <span className="text-amber-700 dark:text-amber-300 font-black mr-1">কৃষি অ্যাঙ্গেল:</span>
                      <MathText text={ec.agri_angle} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Controls: Subject + Mode + Filters */}
          <div className="sticky top-14 z-30 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm space-y-3">
            {/* Subject Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {DATA.pack_c.subjects.map((s) => {
                const memSub = s.facts.filter((f) => memorized[f.id]).length;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setMatrixSub(s.subject);
                      setSelectedChapter('');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border cursor-pointer ${
                      matrixSub === s.subject
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {s.icon} {s.subject} ({memSub}/{s.count})
                  </button>
                );
              })}
            </div>

            {/* Mode Switcher + Filters + Search */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
                  <button
                    onClick={() => setPackCMode('flashcard')}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer ${
                      packCMode === 'flashcard'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    📇 ফ্ল্যাশকার্ড (১টা করে)
                  </button>
                  <button
                    onClick={() => setPackCMode('sheet')}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer ${
                      packCMode === 'sheet'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    📋 অধ্যায় শিট
                  </button>
                </div>

                <button
                  onClick={() => setUnmemorizedOnly((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    unmemorizedOnly
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  🔁 বাকিগুলো
                </button>

                <button
                  onClick={() => setFullOnlyFilter((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    fullOnlyFilter
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-300/50'
                  }`}
                >
                  🌱 Full-Syl
                </button>
              </div>

              <div className="relative w-full sm:w-52">
                <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="অধ্যায় বা ফ্যাক্ট খুঁজো..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Chapter Selector Bar (1 Chapter at a time — zero endless scroll!) */}
          {groupedMatrixChapters.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm sm:text-base text-slate-500">
              এই ফিল্টারে কোনো ফ্যাক্ট বাকি নেই! 🎉
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2 shadow-2xs">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                  <span>📌 অধ্যায় বেছে নাও (একবারে ১টি অধ্যায় পড়ো)</span>
                  <span className="text-emerald-700 dark:text-emerald-400">
                    মোট {groupedMatrixChapters.length} অধ্যায়
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {groupedMatrixChapters.map((grp) => {
                    const chDone = grp.facts.filter((f) => memorized[f.id]).length;
                    const isAllDone = chDone === grp.facts.length && grp.facts.length > 0;
                    const isActive = activeChapterGroup?.chapter === grp.chapter;
                    return (
                      <button
                        key={grp.chapter}
                        onClick={() => setSelectedChapter(grp.chapter)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          isActive
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : isAllDone
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        {isAllDone ? '✓ ' : ''}
                        {grp.chapter} ({chDone}/{grp.facts.length})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ==================== MODE 1: ONE-BY-ONE FLIP FLASHCARD DRILL ==================== */}
              {packCMode === 'flashcard' && activeChapterGroup && activeChapterFacts.length > 0 && (() => {
                const f = activeChapterFacts[safeCardIdx];
                const baseTitle = f.title.replace(/\s*\(\d+\/\d+\)\s*$/, '').trim();
                const factLines = splitFactLines(f.detail);
                const isMem = !!memorized[f.id];

                const goNext = () => {
                  setCardFlipped(false);
                  if (safeCardIdx < activeChapterFacts.length - 1) {
                    setCardIdx(safeCardIdx + 1);
                  } else {
                    setCardIdx(0);
                  }
                };

                const goPrev = () => {
                  setCardFlipped(false);
                  if (safeCardIdx > 0) {
                    setCardIdx(safeCardIdx - 1);
                  } else {
                    setCardIdx(activeChapterFacts.length - 1);
                  }
                };

                return (
                  <div className="max-w-2xl mx-auto space-y-4">
                    {/* Card Progress Header */}
                    <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 px-1">
                      <span>📌 {activeChapterGroup.chapter}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black">
                        কার্ড {safeCardIdx + 1} / {activeChapterFacts.length}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{
                          width: `${((safeCardIdx + 1) / activeChapterFacts.length) * 100}%`,
                        }}
                      />
                    </div>

                    {/* Flip Flashcard */}
                    <div
                      onClick={() => setCardFlipped((v) => !v)}
                      className={`min-h-[260px] sm:min-h-[300px] rounded-3xl border-2 p-5 sm:p-7 flex flex-col justify-between cursor-pointer select-none transition-all shadow-md ${
                        cardFlipped
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-500'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black text-slate-700 dark:text-slate-200">
                          {cardFlipped
                            ? `✅ আসল তথ্য (${factLines.length}টি পয়েন্ট)`
                            : '🧠 মনে করো তো?'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {f.is_full_only && (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-black">
                              FULL-SYLLABUS
                            </span>
                          )}
                          {isMem && (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-black">
                              ✓ মুখস্থ
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="my-5 space-y-4">
                        <div className="text-center text-xs sm:text-sm font-black text-emerald-700 dark:text-emerald-400">
                          ⚡ {baseTitle}
                        </div>

                        {!cardFlipped ? (
                          <div className="text-center space-y-4">
                            {factLines.length === 1 ? (
                              <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-relaxed">
                                {factLines[0].cue ? (
                                  <MathText text={factLines[0].cue.replace(/[:=→⇒]\s*$/, '').trim()} />
                                ) : (
                                  <span>{baseTitle}</span>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-2 text-left max-w-lg mx-auto">
                                {factLines.map((ln, i) => (
                                  <div
                                    key={i}
                                    className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-sm sm:text-[15px] font-bold text-slate-800 dark:text-slate-100"
                                  >
                                    <span className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-black flex items-center justify-center shrink-0">
                                      {i + 1}
                                    </span>
                                    <span>
                                      {ln.cue ? (
                                        <MathText text={ln.cue.replace(/[:=→⇒]\s*$/, '').trim()} />
                                      ) : (
                                        <span>পয়েন্ট #{i + 1} মনে করো</span>
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs sm:text-sm font-bold text-indigo-700 dark:text-indigo-300">
                              <Eye className="w-4 h-4" /> উত্তর দেখতে কার্ডে ট্যাপ করো
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2.5 text-left">
                            {factLines.map((ln, i) => (
                              <div
                                key={i}
                                className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/90 dark:border-emerald-800/70 px-4 py-3 flex items-start gap-3 shadow-2xs"
                              >
                                <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                                  {i + 1}
                                </span>
                                <div className="flex-1 min-w-0 text-sm sm:text-base leading-relaxed">
                                  {ln.cue ? (
                                    <>
                                      <span className="font-black text-emerald-800 dark:text-emerald-300 mr-1.5">
                                        <MathText text={ln.cue} />
                                      </span>
                                      <span className="font-bold text-slate-900 dark:text-white">
                                        <MathText text={ln.body} />
                                      </span>
                                    </>
                                  ) : (
                                    <span className="font-bold text-slate-900 dark:text-white">
                                      <MathText text={ln.body} />
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="text-center text-[11px] font-semibold text-slate-400">
                        {cardFlipped ? 'আবার প্রশ্ন দেখতে ট্যাপ করো' : 'ট্যাপ করে উত্তর মিলাও'}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        onClick={goPrev}
                        className="py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-black text-slate-700 dark:text-slate-200 hover:border-slate-400 cursor-pointer"
                      >
                        ← আগেরটা
                      </button>

                      <button
                        onClick={() => {
                          setMemorized((prev) => ({ ...prev, [f.id]: false }));
                          goNext();
                        }}
                        className="py-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-xs sm:text-sm font-black text-amber-800 dark:text-amber-300 hover:bg-amber-100 cursor-pointer"
                      >
                        🔁 পরে দেখব
                      </button>

                      <button
                        onClick={() => {
                          setMemorized((prev) => ({ ...prev, [f.id]: true }));
                          goNext();
                        }}
                        className="py-3 rounded-2xl bg-emerald-600 text-white text-xs sm:text-sm font-black hover:bg-emerald-700 shadow-sm cursor-pointer"
                      >
                        ✅ পারি (পরেরটা)
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* ==================== MODE 2: CLEAN BIG-FONT 1-CHAPTER CHEAT-SHEET ==================== */}
              {packCMode === 'sheet' && activeChapterGroup && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
                  {/* Chapter Header */}
                  <div className="px-4 py-3.5 bg-gradient-to-r from-emerald-50 via-teal-50/60 to-transparent dark:from-emerald-950/50 dark:via-teal-950/30 dark:to-transparent border-b border-emerald-200/70 dark:border-emerald-900/50 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-black text-emerald-950 dark:text-emerald-200">
                      📌 {activeChapterGroup.chapter}
                    </h3>
                    <button
                      onClick={() =>
                        toggleTopicMemorized(activeChapterGroup.facts.map((f) => f.id))
                      }
                      className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
                    >
                      ✓ অধ্যায় সব মার্ক করো
                    </button>
                  </div>

                  {/* Topic Blocks inside this ONE chapter */}
                  <div className="p-3.5 sm:p-4 space-y-4">
                    {activeChapterGroup.topics.map((topic) => (
                      <div
                        key={topic.baseTitle}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                      >
                        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                              ⚡ {topic.baseTitle}
                            </span>
                            {topic.isFullOnly && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">
                                FULL-SYLLABUS
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                            {topic.facts.length} কার্ড
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {topic.facts.map((f) => {
                            const isMem = !!memorized[f.id];
                            const lines = splitFactLines(f.detail);
                            return (
                              <div
                                key={f.id}
                                onClick={() => toggleMemorized(f.id)}
                                className={`px-4 py-3.5 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                                  isMem
                                    ? 'bg-emerald-50/60 dark:bg-emerald-950/25'
                                    : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                                }`}
                              >
                                <div className="flex-1 min-w-0 space-y-2">
                                  {lines.map((ln, i) => (
                                    <div
                                      key={i}
                                      className="flex items-start gap-2 text-sm sm:text-[15px] leading-relaxed"
                                    >
                                      <span className="text-emerald-600 dark:text-emerald-400 font-black mt-0.5 shrink-0">
                                        ▸
                                      </span>
                                      <div className="flex-1 min-w-0">
                                        {ln.cue ? (
                                          <>
                                            <span className="font-black text-emerald-800 dark:text-emerald-300 mr-1.5">
                                              <MathText text={ln.cue} />
                                            </span>
                                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                              <MathText text={ln.body} />
                                            </span>
                                          </>
                                        ) : (
                                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                                            <MathText text={ln.body} />
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                <span
                                  className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
                                    isMem
                                      ? 'bg-emerald-600 border-emerald-600 text-white'
                                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
                                  }`}
                                >
                                  <Check className="w-4 h-4" />
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
