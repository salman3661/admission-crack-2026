import React, { useState, useEffect, useMemo } from 'react';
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
  Brain,
  Check,
  Sparkles,
  Repeat,
  Target,
} from 'lucide-react';
import { MathText } from './MathText';
import { useSEO } from '../lib/seo';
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
  chapter: string;
  question: string;
  options: string[];
  ans: number;
  ref: string;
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
    title: '🌾 AGRI FINAL 2026–27 | কৃষি গুচ্ছ মাস্টার প্যাক (Anti-Leak Audited)',
    description:
      '১,৮৯০ আসল কৃষি প্রশ্ন (১৫–২৬), ৩-রাউন্ড ব্লাইন্ড ব্যাকটেস্ট, ১০০ ট্রিকি মডেল MCQ (অ্যান্টি-লিক), ৬০ ভার্ব্যাটিম রিপিট ভল্ট এবং টপ-৮৫% ডিসক্রিমিনেটর ম্যাট্রিক্স।',
    path: '/agri-final',
  });

  const [activeTab, setActiveTab] = useState<TabKey>('pack_b');

  // --- PACK B STATE (100 Tricky MCQs + 60-Min Exam Mode) ---
  const [subFilterB, setSubFilterB] = useState<string>('All');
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

  // --- PACK C STATE (Tricky Matrix + 2026-27 Echo Watchlist) ---
  const [matrixSub, setMatrixSub] = useState<string>('Biology');
  const [packCMode, setPackCMode] = useState<'mcq' | 'cards'>('mcq');
  const [packCPage, setPackCPage] = useState<number>(0);
  const [packCAnswers, setPackCAnswers] = useState<Record<string, number>>({});
  const [showAllC, setShowAllC] = useState(false);
  const [selfTestMode, setSelfTestMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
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

  // 60-Minute Exam Timer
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
    }, 1000);
    return () => window.clearInterval(id);
  }, [examMode, examSubmitted]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Pack B filtered & scoring (+1 / -0.25)
  const filteredB = useMemo(
    () => (subFilterB === 'All' ? DATA.pack_b : DATA.pack_b.filter((q) => q.subject === subFilterB)),
    [subFilterB]
  );

  const scoreB = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const q of DATA.pack_b) {
      const picked = answersB[q.id];
      if (picked !== undefined) {
        if (picked === q.ans) correct += 1;
        else wrong += 1;
      }
    }
    const net = +(correct - wrong * 0.25).toFixed(2);
    return { correct, wrong, attempted: correct + wrong, net };
  }, [answersB]);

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

  const startExamMode = () => {
    setAnswersB({});
    setShowAllB(false);
    setExamSubmitted(false);
    setSecondsLeft(60 * 60);
    setSubFilterB('All');
    setExamMode(true);
  };

  const exitExamMode = () => {
    setExamMode(false);
    setExamSubmitted(false);
  };

  const retakeB = () => {
    setAnswersB({});
    setShowAllB(false);
    setExamSubmitted(false);
    if (examMode) setSecondsLeft(60 * 60);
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

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Split a fact line into a bold visual cue + answer body for scannable option cards & self-test mode
  const splitCueAndBody = (detail: string): { cue: string | null; body: string } => {
    let inMath = false;
    for (let i = 0; i < Math.min(detail.length, 48); i++) {
      const ch = detail[i];
      if (ch === '$') {
        inMath = !inMath;
        continue;
      }
      if (!inMath && (ch === ':' || ch === '=' || ch === '→' || ch === '⇒')) {
        const left = detail.slice(0, i).trim();
        const right = detail.slice(i + 1).trim();
        if (left.length >= 2 && right.length >= 2) {
          return { cue: `${left} ${ch}`, body: right };
        }
      }
    }
    return { cue: null, body: detail };
  };

  // Build deterministic, real sibling-option 4-Option MCQs directly from Pack C facts (0 fake data)
  const packCMcqs = useMemo(() => {
    const allSubFacts = activeMatrixSubject.facts;
    const parsedAll = allSubFacts.map((f) => {
      const baseTitle = f.title.replace(/\s*\(\d+\/\d+\)\s*$/, '').trim();
      const { cue, body } = splitCueAndBody(f.detail);
      return { f, baseTitle, cue, body };
    });

    const filteredIds = new Set(groupedMatrixChapters.flatMap((g) => g.facts.map((f) => f.id)));

    const hashStr = (s: string) => {
      let h = 2166136261;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return Math.abs(h);
    };

    return parsedAll
      .filter((item) => filteredIds.has(item.f.id))
      .map((item) => {
        const { f, baseTitle, cue, body } = item;
        const cleanCue = cue ? cue.replace(/[:=→⇒]\s*$/, '').trim() : '';
        const question = cue
          ? `${baseTitle} — "${cleanCue}" এর ক্ষেত্রে নিচের কোনটি সঠিক?`
          : `${baseTitle} — নিচের কোন তথ্যটি সঠিক?`;
        const correctOpt = cue ? body : f.detail;

        // Gather distractors: Priority 1 = same topic siblings, Priority 2 = same chapter, Priority 3 = same subject closest length
        const seen = new Set<string>([correctOpt.trim()]);
        const distractors: string[] = [];

        const tryAdd = (candText: string) => {
          const t = candText.trim();
          if (!t || seen.has(t)) return;
          seen.add(t);
          distractors.push(t);
        };

        // 1. Same topic siblings
        for (const other of parsedAll) {
          if (distractors.length >= 3) break;
          if (other.f.id !== f.id && other.baseTitle === baseTitle) {
            tryAdd(other.cue ? other.body : other.f.detail);
          }
        }

        // 2. Same chapter
        if (distractors.length < 3) {
          const sameCh = parsedAll
            .filter((o) => o.f.id !== f.id && o.f.chapter === f.chapter && o.baseTitle !== baseTitle)
            .sort(
              (a, b) =>
                Math.abs((a.cue ? a.body : a.f.detail).length - correctOpt.length) -
                Math.abs((b.cue ? b.body : b.f.detail).length - correctOpt.length)
            );
          for (const other of sameCh) {
            if (distractors.length >= 3) break;
            tryAdd(other.cue ? other.body : other.f.detail);
          }
        }

        // 3. Same subject (length-matched to prevent length-leak)
        if (distractors.length < 3) {
          const sameSub = parsedAll
            .filter((o) => o.f.id !== f.id && o.f.chapter !== f.chapter)
            .sort(
              (a, b) =>
                Math.abs((a.cue ? a.body : a.f.detail).length - correctOpt.length) -
                Math.abs((b.cue ? b.body : b.f.detail).length - correctOpt.length)
            );
          for (const other of sameSub) {
            if (distractors.length >= 3) break;
            tryAdd(other.cue ? other.body : other.f.detail);
          }
        }

        const rawOpts = [correctOpt, ...distractors.slice(0, 3)];
        const seed = hashStr(f.id);
        // Deterministic Fisher-Yates shuffle
        const indices = rawOpts.map((_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
          const j = (seed + i * 7) % (i + 1);
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        const options = indices.map((idx) => rawOpts[idx]);
        const ans = indices.indexOf(0);

        return {
          id: f.id,
          chapter: f.chapter,
          baseTitle,
          isFullOnly: f.is_full_only,
          question,
          options,
          ans,
          fullFact: f.detail,
        };
      });
  }, [activeMatrixSubject, groupedMatrixChapters]);

  const packCStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const q of packCMcqs) {
      const picked = packCAnswers[q.id];
      if (picked !== undefined) {
        if (picked === q.ans) correct += 1;
        else wrong += 1;
      }
    }
    return { correct, wrong, attempted: correct + wrong };
  }, [packCMcqs, packCAnswers]);

  const PACK_C_PAGE_SIZE = 15;
  const packCTotalPages = Math.max(1, Math.ceil(packCMcqs.length / PACK_C_PAGE_SIZE));
  const safePackCPage = Math.min(packCPage, packCTotalPages - 1);
  const pagedPackCMcqs = useMemo(
    () =>
      packCMcqs.slice(
        safePackCPage * PACK_C_PAGE_SIZE,
        (safePackCPage + 1) * PACK_C_PAGE_SIZE
      ),
    [packCMcqs, safePackCPage]
  );

  useEffect(() => {
    setPackCPage(0);
  }, [matrixSub, unmemorizedOnly, fullOnlyFilter, searchQuery]);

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
    <div className="max-w-5xl mx-auto px-3 sm:px-4 pt-3 pb-24 space-y-5">
      {/* HERO VIP BANNER */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-lime-600 text-white p-5 sm:p-6 shadow-xl shadow-emerald-700/20 border border-lime-300/30">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[11px] font-black tracking-wide">
              <Sprout className="w-3.5 h-3.5 text-lime-200" />
              <span>#1 VIP · AGRI CLUSTER 2026–27 MASTER PACK</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              🌾 {DATA.title}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-50/95 max-w-2xl">
              {DATA.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-center">
            <div className="px-3 py-1.5 rounded-2xl bg-black/20 backdrop-blur-xs border border-white/15">
              <div className="text-[10px] text-lime-200 font-bold">Anti-Leak Ratio</div>
              <div className="text-sm font-black flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-lime-300" />
                {DATA.backtest_proof.anti_leak_audit.ratio} ≤ 1.15
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-black/20 backdrop-blur-xs border border-white/15">
              <div className="text-[10px] text-lime-200 font-bold">Blind Backtest</div>
              <div className="text-sm font-black">51.6 → 61.0 → 65.3%</div>
            </div>
          </div>
        </div>

        {/* Locked 25-26 Manbonton Bar */}
        <div className="mt-4 pt-3 border-t border-white/20 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          <span className="px-2 py-0.5 rounded-lg bg-white/20">মানবণ্টন (১০০ MCQ · ৬০ মি · −০.২৫):</span>
          {DATA.manbonton.breakdown.map((b) => (
            <span key={b.subject} className="px-2 py-0.5 rounded-lg bg-black/15 border border-white/15">
              {SUB_LABELS[b.subject]} {b.count}
            </span>
          ))}
        </div>
      </div>

      {/* 3 MAIN SUB-TABS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          onClick={() => setActiveTab('pack_b')}
          className={`p-3 rounded-2xl text-left border transition-all cursor-pointer active:scale-[0.99] ${
            activeTab === 'pack_b'
              ? 'bg-gradient-to-r from-emerald-600 to-lime-600 text-white border-emerald-400 shadow-lg shadow-emerald-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black flex items-center gap-1.5">
              <Target className="w-4 h-4" /> 🎯 Pack B: 100 Tricky MCQs
            </span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === 'pack_b' ? 'bg-white/20' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'}`}>
              {scoreB.attempted}/100
            </span>
          </div>
          <p className={`text-[11px] mt-1 ${activeTab === 'pack_b' ? 'text-emerald-50' : 'text-slate-500 dark:text-slate-400'}`}>
            আসল পরীক্ষার কঠিনতা · 0% অপশন লিক · ৬০ মি এক্সাম মোড
          </p>
        </button>

        <button
          onClick={() => setActiveTab('pack_a')}
          className={`p-3 rounded-2xl text-left border transition-all cursor-pointer active:scale-[0.99] ${
            activeTab === 'pack_a'
              ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white border-teal-400 shadow-lg shadow-teal-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-teal-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black flex items-center gap-1.5">
              <Repeat className="w-4 h-4" /> 🔁 Pack A: Repeat Vault (60)
            </span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === 'pack_a' ? 'bg-white/20' : 'bg-teal-500/10 text-teal-700 dark:text-teal-300'}`}>
              {scoreA.attempted}/60
            </span>
          </div>
          <p className={`text-[11px] mt-1 ${activeTab === 'pack_a' ? 'text-teal-50' : 'text-slate-500 dark:text-slate-400'}`}>
            সর্বাধিক রিপিট হওয়া আসল কৃষি বিগত প্রশ্ন (হুবহু অপশনসহ)
          </p>
        </button>

        <button
          onClick={() => setActiveTab('pack_c')}
          className={`p-3 rounded-2xl text-left border transition-all cursor-pointer active:scale-[0.99] ${
            activeTab === 'pack_c'
              ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-400 shadow-lg shadow-amber-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-amber-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black flex items-center gap-1.5">
              <Flame className="w-4 h-4" /> 🔥 Pack C: Matrix + Echo
            </span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === 'pack_c' ? 'bg-white/20' : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'}`}>
              {totalMemorizedCount}/{DATA.pack_c.total_facts}
            </span>
          </div>
          <p className={`text-[11px] mt-1 ${activeTab === 'pack_c' ? 'text-amber-50' : 'text-slate-500 dark:text-slate-400'}`}>
            {DATA.pack_c.total_facts} ডিসক্রিমিনেটর ফ্যাক্ট + ২৫টি ২০২৬–২৭ ইকো
          </p>
        </button>
      </div>

      {/* ==================== TAB 1: PACK B (100 TRICKY MCQs) ==================== */}
      {activeTab === 'pack_b' && (
        <div className="space-y-4">
          {/* Controls & Live Score Bar */}
          <div className="sticky top-14 z-30 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-3 shadow-sm space-y-2.5">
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
                    নেট স্কোর: {scoreB.net} / 100
                  </span>
                </div>
              )}
            </div>

            {/* Subject Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {SUBJECTS.map((sub) => {
                const cnt = sub === 'All' ? DATA.pack_b.length : DATA.pack_b.filter((q) => q.subject === sub).length;
                return (
                  <button
                    key={sub}
                    onClick={() => setSubFilterB(sub)}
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

          {/* Exam Submitted Summary Banner */}
          {examMode && examSubmitted && (
            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-100">কৃষি গুচ্ছ ৬০ মিনিট মডেল টেস্ট ফলাফল</div>
                <div className="text-2xl font-black mt-0.5">
                  নেট স্কোর: {scoreB.net} / 100
                </div>
                <div className="text-xs text-emerald-50 mt-0.5">
                  সঠিক: {scoreB.correct} (+{scoreB.correct}) · ভুল: {scoreB.wrong} (−{(scoreB.wrong * 0.25).toFixed(2)}) · উত্তরহীন: {100 - scoreB.attempted}
                </div>
              </div>
              <button
                onClick={retakeB}
                className="px-4 py-2 rounded-xl bg-white text-emerald-700 text-xs font-black cursor-pointer"
              >
                আবার পরীক্ষা দাও
              </button>
            </div>
          )}

          {/* Question Cards */}
          <div className="space-y-3">
            {filteredB.map((q) => {
              const picked = answersB[q.id];
              const isAnswered = picked !== undefined;
              const reveal = examMode ? examSubmitted : showAllB || isAnswered;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-black">
                        #{q.num}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold">
                        {q.sub_part}
                      </span>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${tagStyle(q.tag)}`}>
                        {q.tag}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      {q.chapter}
                    </span>
                  </div>

                  <div className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white leading-relaxed">
                    <MathText text={q.question} />
                  </div>

                  {/* Symmetric 4 Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                            if (examMode && examSubmitted) return;
                            setAnswersB((prev) => ({ ...prev, [q.id]: idx }));
                          }}
                          className={`text-left px-3 py-2.5 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="w-5 h-5 rounded-md bg-white/80 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-700 flex items-center justify-center text-[11px] font-black shrink-0">
                              {LETTERS[idx]}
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

      {/* ==================== TAB 3: PACK C (TRICKY MATRIX MCQ DRILL + 2026-27 ECHO WATCHLIST) ==================== */}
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

          {/* Matrix Sticky Controls */}
          <div className="sticky top-14 z-30 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm space-y-3">
            {/* Mode Switcher: MCQ Practice (Default) vs Big-Font Q&A Cards */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setPackCMode('mcq')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer ${
                    packCMode === 'mcq'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  🎯 MCQ প্র্যাকটিস ({packCMcqs.length})
                </button>
                <button
                  onClick={() => setPackCMode('cards')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer ${
                    packCMode === 'cards'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  📖 বড় ফন্ট Q&amp;A কার্ড
                </button>
              </div>

              {packCMode === 'mcq' ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-black">
                    ✓ {packCStats.correct} · ✗ {packCStats.wrong}
                  </span>
                  <button
                    onClick={() => setShowAllC((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    {showAllC ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showAllC ? 'উত্তর লুকাও' : 'সব উত্তর'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setPackCAnswers({});
                      setShowAllC(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> রিসেট
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setSelfTestMode((v) => !v);
                    setRevealedIds({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                    selfTestMode
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-300/60 dark:border-indigo-700'
                  }`}
                >
                  <Brain className="w-3.5 h-3.5" />
                  <span>🧠 Self-Test: {selfTestMode ? 'ON (ট্যাপ করে দেখো)' : 'OFF'}</span>
                </button>
              )}
            </div>

            {/* Filters + Search */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setUnmemorizedOnly((v) => !v)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    unmemorizedOnly
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  🔁 Unmemorized Only
                </button>

                <button
                  onClick={() => setFullOnlyFilter((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    fullOnlyFilter
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-300/50'
                  }`}
                >
                  🌱 Full-Syllabus Only
                </button>
              </div>

              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ফ্যাক্ট বা অধ্যায় খুঁজো..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Subject Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {DATA.pack_c.subjects.map((s) => {
                const memSub = s.facts.filter((f) => memorized[f.id]).length;
                return (
                  <button
                    key={s.id}
                    onClick={() => setMatrixSub(s.subject)}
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
          </div>

          {/* ==================== PACK C MODE 1: INTERACTIVE 4-OPTION MCQ PRACTICE ==================== */}
          {packCMode === 'mcq' && (
            <div className="space-y-4">
              {/* 15-Question Set Tabs */}
              {packCTotalPages > 1 && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                    <span>📑 সেট নির্বাচন করো (প্রতি সেটে ১৫টি প্রশ্ন)</span>
                    <span className="text-emerald-700 dark:text-emerald-400">
                      সেট {safePackCPage + 1} / {packCTotalPages}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {Array.from({ length: packCTotalPages }).map((_, pIdx) => {
                      const startNum = pIdx * PACK_C_PAGE_SIZE + 1;
                      const endNum = Math.min((pIdx + 1) * PACK_C_PAGE_SIZE, packCMcqs.length);
                      const slice = packCMcqs.slice(startNum - 1, endNum);
                      const doneInSet = slice.filter((item) => !!memorized[item.id]).length;
                      const allDone = doneInSet === slice.length && slice.length > 0;
                      const isActive = safePackCPage === pIdx;

                      return (
                        <button
                          key={pIdx}
                          onClick={() => setPackCPage(pIdx)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : allDone
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {allDone ? '✓ ' : ''}সেট {pIdx + 1} ({startNum}–{endNum})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {packCMcqs.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm sm:text-base text-slate-500">
                  এই ফিল্টারে কোনো প্রশ্ন বাকি নেই! 🎉
                </div>
              ) : (
                pagedPackCMcqs.map((q, idx) => {
                  const globalIdx = safePackCPage * PACK_C_PAGE_SIZE + idx;
                  const picked = packCAnswers[q.id];
                  const reveal = showAllC || picked !== undefined;
                  const isMem = !!memorized[q.id];

                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl bg-white dark:bg-slate-900 border p-4 sm:p-5 space-y-3.5 shadow-xs transition-colors ${
                        isMem
                          ? 'border-emerald-300/80 dark:border-emerald-800/80'
                          : 'border-slate-200/90 dark:border-slate-800'
                      }`}
                    >
                      {/* Top Meta Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white text-xs font-black">
                            M#{globalIdx + 1}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold">
                            📌 {q.chapter}
                          </span>
                          {q.isFullOnly && (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-black">
                              FULL-SYLLABUS
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => toggleMemorized(q.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                            isMem
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isMem ? 'মুখস্থ' : 'মার্ক'}</span>
                        </button>
                      </div>

                      {/* Large Readable Question Stem */}
                      <div className="text-[15px] sm:text-base font-extrabold text-slate-900 dark:text-white leading-relaxed">
                        <MathText text={q.question} />
                      </div>

                      {/* 4 Big Option Buttons */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, i) => {
                          const isSelected = picked === i;
                          const isCorrect = i === q.ans;
                          let cls =
                            'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-emerald-400 hover:bg-emerald-50/30 dark:hover:bg-slate-800';
                          if (reveal) {
                            if (isCorrect) {
                              cls =
                                'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-bold shadow-2xs';
                            } else if (isSelected) {
                              cls =
                                'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200 font-semibold';
                            } else {
                              cls =
                                'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 text-slate-500 dark:text-slate-400';
                            }
                          }
                          return (
                            <button
                              key={i}
                              onClick={() => {
                                setPackCAnswers((prev) => ({ ...prev, [q.id]: i }));
                                if (i === q.ans) {
                                  setMemorized((prev) => ({ ...prev, [q.id]: true }));
                                }
                              }}
                              className={`text-left px-3.5 py-3 rounded-xl border text-sm sm:text-[15px] leading-snug flex items-start justify-between gap-2.5 transition-all cursor-pointer ${cls}`}
                            >
                              <span className="flex items-start gap-2.5 min-w-0">
                                <span
                                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                                    reveal && isCorrect
                                      ? 'bg-emerald-600 text-white'
                                      : reveal && isSelected
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {LETTERS[i]}
                                </span>
                                <span className="break-words">
                                  <MathText text={opt} />
                                </span>
                              </span>
                              {reveal && isCorrect && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                              )}
                              {reveal && isSelected && !isCorrect && (
                                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Revealed Full Fact Box */}
                      {reveal && (
                        <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/60 px-3.5 py-2.5 text-sm font-semibold text-slate-800 dark:text-emerald-100 leading-relaxed">
                          <span className="text-emerald-700 dark:text-emerald-300 font-black mr-1.5">
                            ✔ সঠিক তথ্য ({LETTERS[q.ans]}):
                          </span>
                          <MathText text={q.fullFact} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {/* Bottom Prev / Next Set Controls */}
              {packCTotalPages > 1 && (
                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    disabled={safePackCPage === 0}
                    onClick={() => {
                      setPackCPage((p) => Math.max(0, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-black text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    ← আগের সেট
                  </button>
                  <span className="text-xs sm:text-sm font-black text-emerald-700 dark:text-emerald-300">
                    সেট {safePackCPage + 1} / {packCTotalPages}
                  </span>
                  <button
                    disabled={safePackCPage >= packCTotalPages - 1}
                    onClick={() => {
                      setPackCPage((p) => Math.min(packCTotalPages - 1, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-black disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shadow-xs"
                  >
                    পরের সেট →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ==================== PACK C MODE 2: BIG-FONT Q&A CARDS ==================== */}
          {packCMode === 'cards' && (
            <div className="space-y-5">
              {groupedMatrixChapters.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm sm:text-base text-slate-500">
                  এই ফিল্টারে কোনো ফ্যাক্ট বাকি নেই! 🎉
                </div>
              ) : (
                groupedMatrixChapters.map((grp) => {
                  const chMemCount = grp.facts.filter((f) => memorized[f.id]).length;
                  return (
                    <div
                      key={grp.chapter}
                      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs"
                    >
                      {/* Chapter Header */}
                      <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 via-teal-50/60 to-transparent dark:from-emerald-950/50 dark:via-teal-950/30 dark:to-transparent border-b border-emerald-200/70 dark:border-emerald-900/50 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-black text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                          <span>📌</span>
                          <span>{grp.chapter}</span>
                        </h3>
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            {chMemCount}/{grp.facts.length} মুখস্থ
                          </span>
                        </div>
                      </div>

                      {/* Topic Cards inside Chapter */}
                      <div className="p-3 sm:p-4 space-y-4 bg-slate-50/40 dark:bg-slate-950/30">
                        {grp.topics.map((topic) => {
                          const topicIds = topic.facts.map((f) => f.id);
                          const topicMem = topic.facts.filter((f) => memorized[f.id]).length;
                          const allTopicMem = topicMem === topic.facts.length && topic.facts.length > 0;
                          const isMulti = topic.facts.length > 1;

                          return (
                            <div
                              key={`${grp.chapter}-${topic.baseTitle}`}
                              className={`rounded-2xl border transition-all overflow-hidden ${
                                allTopicMem
                                  ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300/70 dark:border-emerald-800/70'
                                  : 'bg-white dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-800'
                              }`}
                            >
                              {/* Topic Card Header */}
                              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-black shrink-0">
                                    ⚡
                                  </span>
                                  <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
                                    {topic.baseTitle}
                                  </span>
                                  {topic.isFullOnly && (
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-black tracking-wide">
                                      FULL-SYLLABUS
                                    </span>
                                  )}
                                </div>

                                <button
                                  onClick={() => toggleTopicMemorized(topicIds)}
                                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-black border shrink-0 transition-all cursor-pointer ${
                                    allTopicMem
                                      ? 'bg-emerald-600 text-white border-emerald-600'
                                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>
                                    {isMulti ? `${topicMem}/${topic.facts.length}` : allTopicMem ? 'মুখস্থ' : 'মার্ক'}
                                  </span>
                                </button>
                              </div>

                              {/* Big-Font Q&A Option Grid */}
                              <div
                                className={`p-3 sm:p-3.5 grid gap-3 ${
                                  isMulti ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                                }`}
                              >
                                {topic.facts.map((f, idx) => {
                                  const isMem = !!memorized[f.id];
                                  const isHidden = selfTestMode && !revealedIds[f.id];
                                  const optLetter = idx < 26 ? String.fromCharCode(65 + idx) : `${idx + 1}`;
                                  const { cue, body } = splitCueAndBody(f.detail);

                                  return (
                                    <div
                                      key={f.id}
                                      onClick={() => (selfTestMode ? toggleReveal(f.id) : toggleMemorized(f.id))}
                                      className={`rounded-xl border p-3.5 space-y-2 transition-all cursor-pointer select-none ${
                                        isMem
                                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400/80 dark:border-emerald-700'
                                          : 'bg-slate-50/70 dark:bg-slate-800/45 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                                      }`}
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                          <span
                                            className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                                              isMem
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                                            }`}
                                          >
                                            {isMem ? <Check className="w-3.5 h-3.5" /> : optLetter}
                                          </span>
                                          {cue && (
                                            <span className="text-sm sm:text-[15px] font-black text-slate-900 dark:text-white leading-snug">
                                              <MathText text={cue} />
                                            </span>
                                          )}
                                        </div>

                                        {selfTestMode && (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              toggleMemorized(f.id);
                                            }}
                                            className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                                              isMem
                                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                                            }`}
                                          >
                                            <Check className="w-3.5 h-3.5" />
                                          </button>
                                        )}
                                      </div>

                                      {isHidden ? (
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs sm:text-sm font-bold text-indigo-700 dark:text-indigo-300">
                                          <Eye className="w-3.5 h-3.5" /> উত্তর দেখতে ট্যাপ করো...
                                        </div>
                                      ) : (
                                        <div className="rounded-lg bg-white dark:bg-slate-900/90 border border-emerald-200/70 dark:border-emerald-800/50 px-3 py-2 text-sm sm:text-[15px] font-bold text-emerald-950 dark:text-emerald-100 leading-relaxed">
                                          <MathText text={body} />
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
