import React from 'react';
import {
  Stethoscope,
  GraduationCap,
  Crown,
  ShieldCheck,
  Target,
  Sparkles,
  BookX,
  BarChart3,
  ClipboardList,
  Layers,
  BookMarked,
  FileJson,
  Zap,
  Flame,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { BANK_INDEX, getErrorLog, getMockTracker } from '../lib/library';
import { useSEO } from '../lib/seo';

export interface HomeHubViewProps {
  activeTrack: 'varsity' | 'medical';
  onNavigate: (path: string) => void;
}

export const HomeHubView: React.FC<HomeHubViewProps> = ({ activeTrack, onNavigate }) => {
  const isMedical = activeTrack === 'medical';
  const errorCount = getErrorLog().length;
  const dueCount = getErrorLog().filter((e) => new Date(e.retestDue).getTime() <= Date.now()).length;
  const mockCount = getMockTracker().length;

  useSEO({
    title: "Admission Crack 2026 | DU 'Ka' & Medical (MAT) Prep Engine",
    description: `${BANK_INDEX.total_questions}টি যাচাইকৃত প্রশ্ন, Master Set A/B/C, Real Exam Simulator, Mistake Book ও Weakness Radar — DU Ka ও MAT প্রস্তুতির সম্পূর্ণ ইঞ্জিন।`,
    path: '/',
  });

  const examMcqCount = isMedical
    ? (BANK_INDEX.by_exam.mat || 0) + (BANK_INDEX.by_exam.other || 0)
    : (BANK_INDEX.by_exam.du_ka || 0) + (BANK_INDEX.by_exam.other || 0);

  const cards = [
    {
      path: '/simulator',
      title: '🎯 Real Exam Simulator',
      badge: isMedical ? '৭৫ মি · ১০০ MCQ' : '৪৫+৪৫ মি · ৬০ MCQ + ৪০ লিখিত',
      desc: 'আসল পরীক্ষার টাইমার, −০.২৫ নেগেটিভ মার্কিং ও লিখিত খালি-সতর্কতাসহ পূর্ণাঙ্গ পরীক্ষা।',
      accent: 'from-emerald-600 to-teal-600 text-white',
      icon: Target,
      primary: true,
    },
    {
      path: '/weekly',
      title: '📅 সপ্তাহভিত্তিক ড্রিল (W01–09)',
      badge: `${Object.values(BANK_INDEX.by_week || {}).reduce((a, b) => a + b, 0)} প্রশ্ন`,
      desc: 'Week 01 থেকে Week 09 পর্যন্ত প্রতিটি সপ্তাহের ডেইলি ও সাপ্তাহিক সলভ শিট।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: Clock,
    },
    {
      path: '/master-set',
      title: '⚡ Master Sets (SET A / B / C)',
      badge: isMedical
        ? `${BANK_INDEX.master_sets.mat_set_a} + ${BANK_INDEX.master_sets.mat_set_b} + ${BANK_INDEX.master_sets.mat_set_c} প্রশ্ন`
        : `${BANK_INDEX.master_sets.du_ka_set_a} + ${BANK_INDEX.master_sets.du_ka_set_b} + ${BANK_INDEX.master_sets.du_ka_set_c} প্রশ্ন`,
      desc: 'LEARN→PREDICT→SELECT মডেলের ভিত্তিতে নির্বাচিত ২৬–২৭ এর সম্ভাব্য প্রশ্ন সেট।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: Sparkles,
    },
    {
      path: '/matcher',
      title: '🔍 প্রশ্ন ম্যাচার (কমনতা চেক)',
      badge: 'কোচিং শিট মিলিয়ে দেখো',
      desc: 'যেকোনো প্রশ্ন পেস্ট করে দেখো আগে কত বছরে, কত পেপারে এসেছে ও এর ট্র্যাপ কী।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: Target,
    },
    {
      path: '/formulas',
      title: '📐 সূত্র কার্ড + ট্র্যাপ (লিখিত)',
      badge: 'Unified Formula + Trap',
      desc: 'ব্যাংক থেকে সংগৃহীত সূত্র, EASY/POSSIBLE ব্যাজ, ট্র্যাপ ও সংযুক্ত প্রশ্ন ড্রিল।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: BookMarked,
    },
    {
      path: '/chapters',
      title: '🗂 অধ্যায় · টপিক · সপ্তাহ',
      badge: `${BANK_INDEX.chapters.length} অধ্যায় · ${Object.keys(BANK_INDEX.by_mega_type || {}).length} টপিক`,
      desc: 'প্রতিটি অধ্যায় ও টপিক (mega_type) অনুযায়ী সরাসরি ড্রিল এবং ২৬–২৭ সম্ভাবনা।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: Layers,
    },
    {
      path: '/mistake-book',
      title: '📕 Mistake Book (Error Log)',
      badge: dueCount > 0 ? `${dueCount}টি আজ Due` : `${errorCount}টি ভুল লগ`,
      desc: 'SM-2 ব্যবধানে (১ / ৩ / ৭ / ১৪ দিন) ভুল প্রশ্ন পুনরায় টেস্ট এবং কারণ লগ।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: BookX,
    },
    {
      path: '/weakness-radar',
      title: '📊 Weakness Radar',
      badge: 'অধ্যায়ভিত্তিক ক্ষতি',
      desc: 'কোন অধ্যায়ে কত নম্বর হারিয়েছো তার চার্ট ও এক-ক্লিক দুর্বল অধ্যায় ড্রিল।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: BarChart3,
    },
    {
      path: '/mock-tracker',
      title: '📋 Mock Tracker',
      badge: `${mockCount}টি মক সেভড`,
      desc: 'Paper Final, Subject Final ও Model Test 1–5 এর স্কোর ও Top-3 লসি চ্যাপ্টার।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: ClipboardList,
    },
    {
      path: '/bookmarks',
      title: '🔖 বুকমার্ক ও কাস্টম সেট',
      badge: 'সংরক্ষিত প্রশ্ন',
      desc: 'গুরুত্বপূর্ণ প্রশ্ন সংরক্ষণ, ট্যাগ/নোট, কাস্টম প্র্যাকটিস সেট ও Anki এক্সপোর্ট।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: BookMarked,
    },
    {
      path: '/bank',
      title: '📚 Paper Bank (অন-ডিমান্ড)',
      badge: `${BANK_INDEX.papers.length}টি পেপার · ${BANK_INDEX.total_questions} প্রশ্ন`,
      desc: 'Past Paper, Weekly Solve, Paper Final ও Model Test — শুধু খোলা পেপারই ডাউনলোড হবে।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: FileJson,
    },
    {
      path: '/recall',
      title: '🧠 GK Monthly & English Recall',
      badge: 'MAT ২৫ নম্বর স্পেশাল',
      desc: 'মাসিক সাম্প্রতিক সাধারণ জ্ঞান ও ইংরেজি Sure-Shot প্র্যাকটিস ডেক।',
      accent: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: Zap,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* #1 TOP HERO LAUNCH CARD: MAT 2026-27 FINAL MASTER PACK */}
      <button
        onClick={() => onNavigate('/mat-final')}
        className="w-full text-left relative overflow-hidden rounded-3xl border-2 border-emerald-400/80 bg-gradient-to-br from-slate-950 via-emerald-950/90 to-teal-950 text-white p-5 sm:p-7 shadow-2xl shadow-emerald-950/30 hover:scale-[1.005] active:scale-[0.995] transition-all cursor-pointer group"
      >
        <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 text-[11px] font-black">
                <Stethoscope className="w-3.5 h-3.5" />
                #1 FLAGSHIP VIP · MAT 2026-27
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-emerald-200 border border-emerald-400/35 text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Double-Blind Backtested
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-emerald-300">
              🩺 MAT 2026-27 FINAL MASTER PACK • 120 MCQ + 170 Boosters
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
              Bio 30 · Chem 25 · Phy 20 · Eng 15 · ২০২৬ হালনাগাদ GK 10 · মানবিক দক্ষতা 20 — প্রতিটি MCQ-তে 📚 Ref, 🔍 ৪-অপশন সিবলিং বিশ্লেষণ, ⚡ ট্র্যাপ এবং ১৭০টি র‍্যাপিড-ফায়ার বোল্ড-ফ্যাক্ট বুস্টার।
            </p>
          </div>

          <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-200/90">
              <span className="px-2 py-1 rounded-lg bg-slate-900/80 border border-emerald-400/35">120 MCQ</span>
              <span className="px-2 py-1 rounded-lg bg-slate-900/80 border border-emerald-400/35">170 Boosters</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 text-xs sm:text-sm font-black shadow-lg group-hover:translate-x-0.5 transition-transform">
              MAT Final শুরু করো <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </button>

      {/* #2 FLAGSHIP VIP LAUNCH CARD: DU 'KHA' (B UNIT) 2026-27 FINAL MASTER PACK */}
      <button
        onClick={() => onNavigate('/du-b-final')}
        className="w-full text-left relative overflow-hidden rounded-3xl border-2 border-indigo-400/80 bg-gradient-to-br from-slate-950 via-indigo-950/90 to-violet-950 text-white p-5 sm:p-7 shadow-2xl shadow-indigo-950/30 hover:scale-[1.005] active:scale-[0.995] transition-all cursor-pointer group"
      >
        <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-400 to-violet-300 text-slate-950 text-[11px] font-black">
                <GraduationCap className="w-3.5 h-3.5" />
                DU 'KHA' (B UNIT) 2026-27 VIP
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-indigo-200 border border-indigo-400/35 text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                530 Real QB Qs · 89.3% Coverage
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-indigo-300">
              🎓 DU B UNIT FINAL MASTER PACK • 90 MCQ + 155 Matrix + 40 Written
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/90 max-w-2xl leading-relaxed">
              বাংলা (NEW HSC 2026 + ব্যাকরণ + ২০ লিখিত) · English (DU-B Standard + ২০ লিখিত) · লাইভ-ভেরিফায়েড নভেম্বর ২০২৬ GK (৩০ MCQ + ৫৫ লাইন) · ১৮ ডিসেম্বর রাতের ৭-ঘণ্টার ফাইনাল স্প্রিন্ট।
            </p>
          </div>

          <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-200/90">
              <span className="px-2 py-1 rounded-lg bg-slate-900/80 border border-indigo-400/35">90 MCQ</span>
              <span className="px-2 py-1 rounded-lg bg-slate-900/80 border border-indigo-400/35">40 Written</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-400 to-violet-300 text-slate-950 text-xs sm:text-sm font-black shadow-lg group-hover:translate-x-0.5 transition-transform">
              DU B Final শুরু করো <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </button>

      {/* FLAGSHIP VIP LAUNCH CARD: DU FINAL 1 MASTER SET */}
      <button
        onClick={() => onNavigate('/sure-shot')}
        className="w-full text-left relative overflow-hidden rounded-3xl border-2 border-amber-400/70 bg-gradient-to-br from-slate-950 via-zinc-900 to-amber-950/60 text-white p-5 sm:p-7 shadow-2xl shadow-amber-900/25 hover:scale-[1.005] active:scale-[0.995] transition-all cursor-pointer group"
      >
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[11px] font-black">
                <Crown className="w-3.5 h-3.5 fill-current" />
                FLAGSHIP VIP • FINAL MASTER SET
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                NEW Higher Math [DU 25-26] + All PDFs & Banks
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-amber-300">
              👑 DU FINAL 1 MASTER SET (60 MCQ + 16 Written)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              নতুন Higher Math 1st &amp; 2nd Paper Mastery PDF [DU 25-26], Physics, Chemistry, Biology Mastery PDF ও ভেরিফায়েড ব্যাংক থেকে সংকলিত ১টি আল্ট্রা-কিউরেটেড চূড়ান্ত মাস্টার সেট (৬০ MCQ + ১৬ লিখিত, + বোনাস সেট ২–৫) — প্রতিটি প্রশ্নে 📚 Ref, ⚡ ৫-সেকেন্ড ট্রিক ও ⚠️ ট্র্যাপসহ।
            </p>
          </div>

          <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200/90">
              <span className="px-2 py-1 rounded-lg bg-slate-900/80 border border-amber-500/30">60 MCQ</span>
              <span className="px-2 py-1 rounded-lg bg-slate-900/80 border border-amber-500/30">16 Written</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-xs sm:text-sm font-black shadow-lg group-hover:translate-x-0.5 transition-transform">
              Master Set শুরু করো <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </button>

      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#056839] via-[#047857] to-[#0d9488] text-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold mb-3">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              {isMedical ? 'মেডিকেল (MAT) · ১৮ ডিসেম্বর ২০২৬' : "ঢাবি 'ক' (DU Ka) · ১২ ডিসেম্বর ২০২৬"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              টার্গেট ৭৮–৮০+ · প্র্যাকটিস ও প্রেডিকশন ইঞ্জিন
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1.5 max-w-xl">
              এক প্রস্তুতি, দুই পরীক্ষা — Physics, Chemistry ও Biology-র ~৭৫ নম্বর একই সিলেবাস থেকে।
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl px-3.5 py-2.5">
              <div className="text-lg sm:text-xl font-black">{BANK_INDEX.total_questions}</div>
              <div className="text-[10px] text-emerald-100">মোট প্রশ্ন</div>
            </div>
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl px-3.5 py-2.5">
              <div className="text-lg sm:text-xl font-black">{examMcqCount}</div>
              <div className="text-[10px] text-emerald-100">{isMedical ? 'MAT পুল' : 'DU Ka পুল'}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl px-3.5 py-2.5">
              <div className="text-lg sm:text-xl font-black">{BANK_INDEX.chapters.length}</div>
              <div className="text-[10px] text-emerald-100">অধ্যায়</div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center gap-4 text-xs text-emerald-50">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> ৪৫ সেকেন্ড/প্রশ্ন
          </span>
          <span>• EV = 1.25P − 0.25 (২০%+ নিশ্চিত হলে দাগো)</span>
          <span>• লিখিত কখনো খালি নয়</span>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.path}
              onClick={() => onNavigate(c.path)}
              className={`text-left rounded-3xl p-5 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex flex-col justify-between gap-4 ${
                c.primary ? `bg-gradient-to-br ${c.accent} shadow-md` : c.accent
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      c.primary ? 'bg-white/20 text-white' : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      c.primary ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {c.badge}
                  </span>
                </div>
                <h2 className={`text-base font-extrabold mb-1 ${c.primary ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                  {c.title}
                </h2>
                <p className={`text-xs leading-relaxed ${c.primary ? 'text-emerald-50' : 'text-slate-500 dark:text-slate-400'}`}>
                  {c.desc}
                </p>
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold ${c.primary ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}>
                শুরু করো <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
