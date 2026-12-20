import React, { useMemo, useState } from 'react';
import { Archive, ExternalLink, Search, CheckCircle2, FileText, BarChart3, Calendar } from 'lucide-react';
import rawArchive from '../data/exam_archive_2026.json';
import { useSEO } from '../lib/seo';

interface ArchiveQuestion {
  num: number;
  subject: string;
  q: string;
  ans: string;
}

interface ArchiveWritten {
  section: string;
  items: string[];
}

interface ArchiveExam {
  id: string;
  title: string;
  date: string;
  badge: string;
  vip_route: string;
  vip_label: string;
  audit: {
    direct_hit: string;
    concept_hit: string;
    combined_hit: string;
    note: string;
  };
  questions: ArchiveQuestion[];
  written: ArchiveWritten[];
}

interface ArchiveData {
  title: string;
  subtitle: string;
  exams: ArchiveExam[];
}

const ARCHIVE = rawArchive as ArchiveData;

interface ExamArchiveViewProps {
  onNavigate?: (path: string) => void;
}

export const ExamArchiveView: React.FC<ExamArchiveViewProps> = ({ onNavigate }) => {
  useSEO({
    title: '📦 2026 Exam Archive (DU A, MAT, DU B Original Papers) | Admission Crack 2026',
    description:
      'Archived original 2026-27 admission question papers (DU A, MAT, DU B), honest audit scorecards, and completed VIP study packs.',
    path: '/archive',
  });

  const [activeExamId, setActiveExamId] = useState<string>(ARCHIVE.exams[2]?.id || ARCHIVE.exams[0].id);
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [showAnswers, setShowAnswers] = useState<boolean>(true);

  const activeExam = useMemo(
    () => ARCHIVE.exams.find((e) => e.id === activeExamId) || ARCHIVE.exams[0],
    [activeExamId]
  );

  const subjects = useMemo(() => {
    const uniq = Array.from(new Set(activeExam.questions.map((q) => q.subject)));
    return ['All', ...uniq];
  }, [activeExam]);

  const filteredQuestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeExam.questions.filter((item) => {
      if (subjectFilter !== 'All' && item.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        item.q.toLowerCase().includes(q) ||
        item.ans.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    });
  }, [activeExam, subjectFilter, query]);

  const openRoute = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.href = path;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-7 space-y-5 pb-24">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white p-5 sm:p-7 border border-slate-700/70 shadow-xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-[11px] font-black mb-2.5">
          <Archive className="w-3.5 h-3.5" />
          COMPLETED 2026–27 EXAMS ARCHIVE
        </div>
        <h1 className="text-xl sm:text-2xl font-black tracking-tight">{ARCHIVE.title}</h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
          {ARCHIVE.subtitle}
        </p>
      </div>

      {/* 3 Exam Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {ARCHIVE.exams.map((exam) => {
          const isActive = exam.id === activeExam.id;
          return (
            <div
              key={exam.id}
              onClick={() => {
                setActiveExamId(exam.id);
                setSubjectFilter('All');
                setQuery('');
              }}
              className={`rounded-2xl border p-4 transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500/40 shadow-md'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {exam.date}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-black">
                  {exam.questions.length} Qs
                </span>
              </div>
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-1.5">
                {exam.title}
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                Audit Hit: {exam.audit.combined_hit}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openRoute(exam.vip_route);
                }}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-slate-900 dark:bg-slate-800 text-white hover:bg-indigo-600 transition-colors cursor-pointer"
              >
                <span>{exam.vip_label}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Honest Audit Scorecard */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            <span>{activeExam.title} — Honest Audit &amp; Original Paper</span>
          </h2>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            {activeExam.badge}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 p-3">
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">🎯 Direct / Exact Hit</div>
            <div className="text-base font-black text-emerald-900 dark:text-emerald-200 mt-0.5">
              {activeExam.audit.direct_hit}
            </div>
          </div>
          <div className="rounded-xl bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-800/60 p-3">
            <div className="text-[11px] font-bold text-sky-700 dark:text-sky-400">🔗 Same-Topic / Concept Hit</div>
            <div className="text-base font-black text-sky-900 dark:text-sky-200 mt-0.5">
              {activeExam.audit.concept_hit}
            </div>
          </div>
          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 p-3">
            <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400">✅ Combined Coverage</div>
            <div className="text-base font-black text-amber-900 dark:text-amber-200 mt-0.5">
              {activeExam.audit.combined_hit}
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-200/70 dark:border-slate-700/60">
          {activeExam.audit.note}
        </p>
      </div>

      {/* Filters + Search */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  subjectFilter === sub
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAnswers((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-pointer shrink-0"
            >
              {showAnswers ? '👁️ উত্তর দেখানো হচ্ছে' : '🙈 উত্তর লুকানো'}
            </button>
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="আসল প্রশ্ন খুঁজুন..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Original Questions List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
          {filteredQuestions.map((item) => (
            <div
              key={`${activeExam.id}_${item.num}`}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 space-y-2"
            >
              <div className="flex items-start gap-2.5">
                <span className="shrink-0 w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs font-black">
                  {item.num}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="inline-block text-[10px] font-black uppercase tracking-wide text-slate-400">
                    {item.subject}
                  </span>
                  <div className="text-[13.5px] font-bold text-slate-900 dark:text-white leading-snug">
                    {item.q}
                  </div>
                  {showAnswers && (
                    <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.ans}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Written Paper Section (if present, e.g., DU B Unit) */}
        {activeExam.written.length > 0 && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-amber-500" />
              <span>Original Written Question Paper (40 Marks)</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeExam.written.map((w, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-4 space-y-2"
                >
                  <div className="text-xs font-black text-amber-800 dark:text-amber-300">
                    {w.section}
                  </div>
                  <ul className="space-y-1.5">
                    {w.items.map((it, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
