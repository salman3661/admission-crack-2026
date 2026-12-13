import React, { useState, useMemo, useEffect } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  BookOpen,
  Zap,
  PenTool,
  Clock,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from 'lucide-react';
import duBData from '../data/du_b_final_master_2026.json';
import { useSEO } from '../lib/seo';

interface AnalysisItem {
  label: string;
  text: string;
}

interface DuBMcq {
  id: string;
  num: number;
  subject: string;
  question: string;
  options: string[];
  ans: string;
  ref: string;
  analysisItems: AnalysisItem[];
  trap: string;
  hasPassage?: boolean;
}

interface BoosterItem {
  num: number;
  text: string;
}

interface WrittenSection {
  title: string;
  content: string;
}

interface SegmentData {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  icon: string;
  passage: string;
  mcq_count: number;
  booster_count: number;
  written_count: number;
  mcqs: DuBMcq[];
  boosters: BoosterItem[];
  written: WrittenSection[];
}

const SEGMENTS = duBData.segments as SegmentData[];
const SPRINT = duBData.sprint as {
  title: string;
  subtitle: string;
  sections: WrittenSection[];
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

// Lightweight inline markdown renderer for bold, italic, code
function renderInlineMd(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-extrabold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 text-[0.9em] font-semibold"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic text-slate-700 dark:text-slate-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

// Clean readable block renderer for Written Model Packs & Sprint content
const MarkdownBlock: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let tableRows: string[][] = [];

  const flushTable = (keyPrefix: number) => {
    if (tableRows.length === 0) return;
    const header = tableRows[0];
    const body = tableRows
      .slice(1)
      .filter((r) => !r.every((c) => c.split('').every((ch) => ch === '-' || ch === ':' || ch === ' ')));
    blocks.push(
      <div key={`tbl-${keyPrefix}`} className="overflow-x-auto my-3 rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="w-full text-xs sm:text-sm text-left border-collapse">
          <thead className="bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200">
            <tr>
              {header.map((cell, ci) => (
                <th key={ci} className="px-3 py-2 font-extrabold border-b border-slate-200 dark:border-slate-700">
                  {renderInlineMd(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {body.map((row, ri) => (
              <tr key={ri} className="bg-white dark:bg-slate-900/60">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-3 py-2 text-slate-700 dark:text-slate-300 align-top">
                    {renderInlineMd(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    tableRows = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (line.startsWith('|') && line.endsWith('|')) {
      const cells = line
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      tableRows.push(cells);
      return;
    } else if (tableRows.length > 0) {
      flushTable(idx);
    }

    if (!line || line === '---') return;

    if (line.startsWith('#### ')) {
      blocks.push(
        <h4
          key={idx}
          className="text-sm sm:text-base font-black text-indigo-700 dark:text-indigo-300 mt-4 mb-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-800"
        >
          {renderInlineMd(line.slice(5))}
        </h4>
      );
    } else if (line.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={idx}
          className="my-2 pl-3.5 py-2 pr-3 border-l-4 border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30 rounded-r-xl text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
        >
          {renderInlineMd(line.slice(2))}
        </blockquote>
      );
    } else if (/^[-*]\s+/.test(line)) {
      blocks.push(
        <div key={idx} className="flex items-start gap-2 my-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
          <span>{renderInlineMd(line.replace(/^[-*]\s+/, ''))}</span>
        </div>
      );
    } else if (/^\d+\.\s+/.test(line)) {
      const m = line.match(/^(\d+)\.\s+(.+)$/);
      blocks.push(
        <div key={idx} className="flex items-start gap-2 my-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <span className="px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-black shrink-0">
            {m?.[1]}
          </span>
          <span>{renderInlineMd(m?.[2] || line)}</span>
        </div>
      );
    } else {
      blocks.push(
        <p key={idx} className="my-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {renderInlineMd(line)}
        </p>
      );
    }
  });
  flushTable(lines.length);

  return <div className="space-y-1">{blocks}</div>;
};

type ActiveSegmentId = 'bangla' | 'english' | 'gk' | 'sprint';
type SubTabId = 'mcqs' | 'boosters' | 'written';

export const DuBFinalView: React.FC = () => {
  useSEO({
    title: "DU 'Kha' (B Unit) 2026-27 Final Master Pack | Admission Crack",
    description:
      'Real Local DU-B Master QB Extracted & Double-Blind Backtested Pack — বাংলা (NEW HSC 2026), English, GK 2026 Compact Core, 40-Mark Written Model Pack & 18 Dec 7-Hour Sprint.',
    path: '/du-b-final',
  });

  const [activeSegId, setActiveSegId] = useState<ActiveSegmentId>('bangla');
  const [subTab, setSubTab] = useState<SubTabId>('mcqs');
  const [examMode, setExamMode] = useState(false);
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [peeked, setPeeked] = useState<Record<string, boolean>>({});
  const [boosterSearch, setBoosterSearch] = useState('');
  const [openWrittenIdx, setOpenWrittenIdx] = useState<Record<string, boolean>>({ 'bangla-0': true, 'english-0': true });

  const [readBoosters, setReadBoosters] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('dub_final_read_boosters_v1') || '{}');
    } catch {
      return {};
    }
  });

  const [doneWritten, setDoneWritten] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('dub_final_written_done_v1') || '{}');
    } catch {
      return {};
    }
  });

  const [doneSprint, setDoneSprint] = useState<Record<number, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('dub_final_sprint_done_v1') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('dub_final_read_boosters_v1', JSON.stringify(readBoosters));
    } catch {
      // ignore storage errors
    }
  }, [readBoosters]);

  useEffect(() => {
    try {
      localStorage.setItem('dub_final_written_done_v1', JSON.stringify(doneWritten));
    } catch {
      // ignore
    }
  }, [doneWritten]);

  useEffect(() => {
    try {
      localStorage.setItem('dub_final_sprint_done_v1', JSON.stringify(doneSprint));
    } catch {
      // ignore
    }
  }, [doneSprint]);

  const activeSeg = useMemo(
    () => SEGMENTS.find((s) => s.id === activeSegId) || null,
    [activeSegId]
  );

  // Switch subTab safely when moving to GK (no written tab)
  const handleSelectSegment = (id: ActiveSegmentId) => {
    setActiveSegId(id);
    setBoosterSearch('');
    if (id === 'gk' && subTab === 'written') {
      setSubTab('mcqs');
    }
  };

  // Compute score for current segment
  const segStats = useMemo(() => {
    if (!activeSeg) return { attempted: 0, correct: 0, wrong: 0, score: 0 };
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of activeSeg.mcqs) {
      const picked = answers[q.id];
      if (picked) {
        attempted++;
        if (picked === q.ans) correct++;
        else wrong++;
      }
    }
    const score = Number((correct - wrong * 0.25).toFixed(2));
    return { attempted, correct, wrong, score };
  }, [activeSeg, answers]);

  const handlePickOption = (qId: string, letter: string) => {
    if (examMode && answers[qId]) return;
    setAnswers((prev) => ({ ...prev, [qId]: letter }));
  };

  const handleRetakeSegment = () => {
    if (!activeSeg) return;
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
    setShowAllAnswers(false);
  };

  const filteredBoosters = useMemo(() => {
    if (!activeSeg) return [];
    const q = boosterSearch.trim().toLowerCase();
    if (!q) return activeSeg.boosters;
    return activeSeg.boosters.filter((b) => b.text.toLowerCase().includes(q));
  }, [activeSeg, boosterSearch]);

  const segmentCards: {
    id: ActiveSegmentId;
    icon: string;
    title: string;
    meta: string;
    activeRing: string;
    badgeBg: string;
  }[] = [
    {
      id: 'bangla',
      icon: '📕',
      title: 'বাংলা (NEW 2026)',
      meta: '30 MCQ · 50 Matrix · 20 Written',
      activeRing: 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40 shadow-md shadow-rose-500/15',
      badgeBg: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    },
    {
      id: 'english',
      icon: '📘',
      title: 'English (DU-B)',
      meta: '30 MCQ · 50 Matrix · 20 Written',
      activeRing: 'border-indigo-500 bg-indigo-50/90 dark:bg-indigo-950/40 shadow-md shadow-indigo-500/15',
      badgeBg: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    },
    {
      id: 'gk',
      icon: '🌍',
      title: 'GK 2026 Compact',
      meta: '30 Live MCQ · 55 Rapid Lines',
      activeRing: 'border-amber-500 bg-amber-50/90 dark:bg-amber-950/40 shadow-md shadow-amber-500/15',
      badgeBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    },
    {
      id: 'sprint',
      icon: '⏱️',
      title: '18 Dec 7-Hr Sprint',
      meta: 'After MAT · 90-Min Hall Plan',
      activeRing: 'border-teal-500 bg-teal-50/90 dark:bg-teal-950/40 shadow-md shadow-teal-500/15',
      badgeBg: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5">
      {/* TOP VIP HEADER */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-indigo-400/70 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 text-white p-5 sm:p-6 shadow-xl">
        <div className="absolute -top-20 -right-16 w-56 h-56 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />
        <div className="relative space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-400 to-violet-300 text-slate-950 text-[11px] font-black">
              <GraduationCap className="w-3.5 h-3.5" />
              DU 'KHA' (B UNIT) 2026-27 FINAL MASTER PACK
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-indigo-200 border border-indigo-400/35 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              530 Real QB Qs · 80.0% Blind (24–25) · 89.3% Final (25–26)
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            🎓 ঢাবি ‘খ’ (কলা, আইন ও সামাজিক বিজ্ঞান) ফাইনাল মাস্টার প্যাক
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100/90 max-w-3xl leading-relaxed">
            আসল ভার্সিটি ‘খ’ মাস্টার প্রশ্নব্যাংক (বাংলা, ইংরেজি ও সাধারণ জ্ঞান) থেকে ডাবল-ব্লাইন্ড ব্যাকটেস্টেড — NEW HSC 2026 বাংলা ১ম পত্র + ব্যাকরণ, DU-B Standard English, লাইভ-ভেরিফায়েড নভেম্বর ২০২৬ GK, পূর্ণাঙ্গ ৪০-নম্বর লিখিত মডেল প্যাক এবং ১৮ ডিসেম্বর রাতের ৭ ঘণ্টার স্প্রিন্ট।
          </p>

          <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-extrabold">
            <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15">📝 90 High-Yield MCQs</span>
            <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15">🔥 155 Top-85% Matrix Lines</span>
            <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15">✍️ 40-Mark Written Model Pack</span>
            <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15">⏱️ 18 Dec 7-Hr Sprint</span>
          </div>
        </div>
      </div>

      {/* 4 LARGE SUBJECT SEGMENT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {segmentCards.map((card) => {
          const isActive = activeSegId === card.id;
          return (
            <button
              key={card.id}
              onClick={() => handleSelectSegment(card.id)}
              className={`text-left p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer active:scale-[0.98] ${
                isActive
                  ? card.activeRing
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xl sm:text-2xl">{card.icon}</span>
                {isActive && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${card.badgeBg}`}>
                    ACTIVE
                  </span>
                )}
              </div>
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
                {card.title}
              </div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                {card.meta}
              </div>
            </button>
          );
        })}
      </div>

      {/* SPRINT VIEW */}
      {activeSegId === 'sprint' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
                <Clock className="w-5 h-5" /> {SPRINT.title}
              </h2>
              <p className="text-xs sm:text-sm text-teal-50 mt-0.5">{SPRINT.subtitle}</p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/15 text-xs font-black shrink-0">
              Completed: {Object.values(doneSprint).filter(Boolean).length} / {SPRINT.sections.length}
            </div>
          </div>

          <div className="space-y-3">
            {SPRINT.sections.map((sec, idx) => {
              const isDone = !!doneSprint[idx];
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border-2 p-4 sm:p-5 transition-all ${
                    isDone
                      ? 'border-emerald-400/70 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                      {sec.title}
                    </h3>
                    <button
                      onClick={() => setDoneSprint((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className={`shrink-0 px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isDone ? 'Done' : 'Mark Done'}
                    </button>
                  </div>
                  <MarkdownBlock content={sec.content} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBJECT VIEW (Bangla / English / GK) */}
      {activeSeg && (
        <div className="space-y-4">
          {/* Sub-Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSubTab('mcqs')}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                  subTab === 'mcqs'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                MCQs ({activeSeg.mcq_count})
              </button>
              <button
                onClick={() => setSubTab('boosters')}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                  subTab === 'boosters'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Zap className="w-4 h-4" />
                Top-85% Matrix ({activeSeg.booster_count})
              </button>
              {activeSeg.written.length > 0 && (
                <button
                  onClick={() => setSubTab('written')}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                    subTab === 'written'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  20-Mark Written ({activeSeg.written.length})
                </button>
              )}
            </div>

            {subTab === 'mcqs' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setExamMode((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                    examMode
                      ? 'bg-rose-600 text-white border-rose-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {examMode ? '🎯 Exam Mode ON' : 'Practice Mode'}
                </button>
                <button
                  onClick={() => setShowAllAnswers((v) => !v)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  {showAllAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showAllAnswers ? 'Hide All' : 'Show All'}
                </button>
                <button
                  onClick={handleRetakeSegment}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake
                </button>
              </div>
            )}
          </div>

          {/* SUB-TAB 1: MCQS */}
          {subTab === 'mcqs' && (
            <div className="space-y-4">
              {/* Live Scoreboard */}
              <div className="grid grid-cols-4 gap-2 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                <div>
                  <div className="text-[11px] font-bold text-slate-500">Attempted</div>
                  <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {segStats.attempted}/{activeSeg.mcq_count}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-emerald-600">Correct (+1)</div>
                  <div className="text-base sm:text-lg font-black text-emerald-600">{segStats.correct}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-rose-600">Wrong (−0.25)</div>
                  <div className="text-base sm:text-lg font-black text-rose-600">{segStats.wrong}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-indigo-600">Net Score</div>
                  <div className="text-base sm:text-lg font-black text-indigo-600">{segStats.score}</div>
                </div>
              </div>

              {/* English Reading Passage Banner */}
              {activeSeg.passage && (
                <div className="p-4 sm:p-5 rounded-2xl border-2 border-indigo-300 dark:border-indigo-700/70 bg-indigo-50/70 dark:bg-indigo-950/30 space-y-2">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" /> Reading Comprehension Passage (For Q1 – Q4)
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                    {renderInlineMd(activeSeg.passage)}
                  </p>
                </div>
              )}

              {/* MCQ Cards */}
              {activeSeg.mcqs.map((q) => {
                const picked = answers[q.id];
                const isRevealed = showAllAnswers || !!picked || !!peeked[q.id];

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-xs font-black shrink-0">
                          Q{q.num}
                        </span>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                          {renderInlineMd(q.question)}
                        </h3>
                      </div>

                      <button
                        onClick={() => setPeeked((p) => ({ ...p, [q.id]: !p[q.id] }))}
                        className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                      >
                        {isRevealed ? 'Hide' : 'Peek'}
                      </button>
                    </div>

                    {/* 4 Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, idx) => {
                        const letter = OPTION_LETTERS[idx];
                        const isCorrectOpt = letter === q.ans;
                        const isPickedOpt = picked === letter;

                        let btnCls =
                          'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                        if (isRevealed) {
                          if (isCorrectOpt) {
                            btnCls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-400/50';
                          } else if (isPickedOpt && !isCorrectOpt) {
                            btnCls =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                          }
                        } else if (isPickedOpt) {
                          btnCls = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200';
                        }

                        return (
                          <button
                            key={letter}
                            onClick={() => handlePickOption(q.id, letter)}
                            className={`text-left px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-all flex items-start gap-2.5 cursor-pointer ${btnCls}`}
                          >
                            <span className="w-6 h-6 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-current/20 flex items-center justify-center text-xs font-black shrink-0">
                              {letter}
                            </span>
                            <span className="flex-1 leading-snug">{renderInlineMd(opt)}</span>
                            {isRevealed && isCorrectOpt && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            )}
                            {isRevealed && isPickedOpt && !isCorrectOpt && (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Revealed Solution Panel */}
                    {isRevealed && (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-black">
                            ✅ Correct: ({q.ans})
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-bold">
                            📚 {renderInlineMd(q.ref)}
                          </span>
                        </div>

                        {/* 4-Option Analysis Cards */}
                        <div className="grid grid-cols-1 gap-1.5">
                          {q.analysisItems.map((item, ai) => (
                            <div
                              key={ai}
                              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                            >
                              <span className="font-black text-indigo-700 dark:text-indigo-300 mr-1.5">
                                {item.label}:
                              </span>
                              {renderInlineMd(item.text)}
                            </div>
                          ))}
                        </div>

                        {/* Trap Alert */}
                        {q.trap && (
                          <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-700/60 text-xs sm:text-sm text-amber-950 dark:text-amber-200 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-black mr-1">⚡ Trap / Must-Know:</span>
                              {renderInlineMd(q.trap)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* SUB-TAB 2: TOP-85% MATRIX / RAPID-FIRE BOOSTERS */}
          {subTab === 'boosters' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={boosterSearch}
                    onChange={(e) => setBoosterSearch(e.target.value)}
                    placeholder="Search topic, rule, author, 2026 fact..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="text-xs font-black text-emerald-700 dark:text-emerald-400 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 shrink-0">
                  Memorized:{' '}
                  {activeSeg.boosters.filter((b) => readBoosters[`${activeSeg.id}-${b.num}`]).length} /{' '}
                  {activeSeg.booster_count}
                </div>
              </div>

              <div className="space-y-2">
                {filteredBoosters.map((b) => {
                  const key = `${activeSeg.id}-${b.num}`;
                  const isRead = !!readBoosters[key];
                  return (
                    <div
                      key={key}
                      onClick={() => setReadBoosters((prev) => ({ ...prev, [key]: !prev[key] }))}
                      className={`p-3.5 sm:p-4 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                        isRead
                          ? 'border-emerald-400/70 bg-emerald-50/50 dark:bg-emerald-950/20'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                          isRead
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {isRead ? '✓' : b.num}
                      </span>
                      <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed flex-1">
                        {renderInlineMd(b.text)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-TAB 3: 20-MARK WRITTEN MODEL PACK */}
          {subTab === 'written' && activeSeg.written.length > 0 && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-600 to-indigo-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
                    <Sparkles className="w-5 h-5" /> {activeSeg.title} — Full 20-Mark Written Model Pack
                  </h2>
                  <p className="text-xs text-rose-50 mt-0.5">
                    Matched directly to Real DU-B 24–25 &amp; 25–26 Written Formats — tap any section to expand &amp; mark practiced.
                  </p>
                </div>
              </div>

              {activeSeg.written.map((sec, idx) => {
                const wKey = `${activeSeg.id}-${idx}`;
                const isOpen = !!openWrittenIdx[wKey];
                const isDone = !!doneWritten[wKey];

                return (
                  <div
                    key={wKey}
                    className={`rounded-2xl border-2 overflow-hidden transition-all ${
                      isDone
                        ? 'border-emerald-400/70 bg-emerald-50/30 dark:bg-emerald-950/15'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div
                      onClick={() => setOpenWrittenIdx((p) => ({ ...p, [wKey]: !p[wKey] }))}
                      className="p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-1 rounded-xl bg-rose-600/15 text-rose-700 dark:text-rose-300 text-xs font-black shrink-0">
                          Part {idx + 1}
                        </span>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                          {sec.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDoneWritten((prev) => ({ ...prev, [wKey]: !prev[wKey] }));
                          }}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {isDone ? '✓ Practiced' : 'Mark Practiced'}
                        </button>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {isOpen && (
                      <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                        <MarkdownBlock content={sec.content} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
