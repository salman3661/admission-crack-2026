import React from 'react';
import { Archive, Sprout, ArrowRight, Building2, ShieldCheck } from 'lucide-react';
import { useSEO } from '../lib/seo';

export interface HomeHubViewProps {
  activeTrack: 'varsity' | 'medical';
  onNavigate: (path: string) => void;
}

export const HomeHubView: React.FC<HomeHubViewProps> = ({ onNavigate }) => {
  useSEO({
    title: 'Admission Crack 2026 | Agri & JnU Final Master Packs',
    description:
      'Anti-leak audited, 3-round walk-forward backtested Agri Cluster & JnU 2026-27 admission master packs + 2026 Exam Archive.',
    path: '/',
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-4 pb-24">
      {/* #1 ACTIVE VIP: AGRI FINAL 2026-27 */}
      <button
        onClick={() => onNavigate('/agri-final')}
        className="w-full text-left rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-lime-600 text-white p-5 sm:p-7 shadow-xl shadow-emerald-600/20 border border-lime-300/40 hover:scale-[1.005] active:scale-[0.995] transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/25">
            <Sprout className="w-6 h-6 text-lime-200" />
          </div>
          <div className="space-y-1.5">
            <div className="inline-flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/25 text-[10px] font-black text-lime-200">
                <ShieldCheck className="w-3 h-3" />
                #1 ACTIVE VIP · ANTI-LEAK AUDITED
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold text-white">
                3-Round Backtested (23→24→25)
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black tracking-tight">
              🌾 AGRI FINAL — কৃষি গুচ্ছ ২০২৬–২৭ মাস্টার প্যাক
            </h1>
            <p className="text-xs sm:text-sm text-emerald-50/95 leading-relaxed max-w-2xl">
              ১০০ ট্রিকি মডেল MCQ (৬০ মি এক্সাম মোড, ০% অপশন-লিক) · ৬০ আসল রিপিট ভল্ট · ৪১০ ফ্যাক্ট ডিসক্রিমিনেটর ম্যাট্রিক্স + ২৫টি ২০২৬–২৭ ইকো!
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-emerald-800 text-xs sm:text-sm font-black shrink-0 group-hover:bg-lime-100 transition-colors self-start sm:self-center shadow-sm">
          এখনই শুরু করো <ArrowRight className="w-4 h-4" />
        </span>
      </button>

      {/* #2 NEXT ACTIVE TARGET: JnU FINAL 2026-27 */}
      <div className="w-full rounded-2xl border border-dashed border-sky-300 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/25 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              🏛️ JnU FINAL — জগন্নাথ বিশ্ববিদ্যালয় ২০২৬–২৭ (Next Target)
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              ৮৪৮টি আসল ফুল-সিলেবাস JnU প্রশ্ন এক্সট্রাকশন সম্পন্ন · ৩-রাউন্ড ব্যাকটেস্ট শেষে এখানেই যুক্ত হবে (Physics 32 + Chemistry 32 + Bio/Math 32)।
            </p>
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 text-[11px] font-black shrink-0 self-start sm:self-center">
          🔄 Backtesting...
        </span>
      </div>

      {/* #3 ARCHIVE: COMPLETED 2026 EXAMS */}
      <button
        onClick={() => onNavigate('/archive')}
        className="w-full text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-indigo-400 dark:hover:border-indigo-600 p-4 sm:p-5 shadow-xs transition-all cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Archive className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              📦 2026 Exam Archive (DU A · MAT · DU B)
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              সমাপ্ত ৩টি পরীক্ষার আসল প্রশ্নপত্র (২২০ MCQ + ৪০ Written), সৎ অডিট রিপোর্ট ও পুরোনো VIP প্যাকসমূহ এক জায়গায় সংরক্ষিত।
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold shrink-0 group-hover:bg-indigo-600 transition-colors self-start sm:self-center">
          Archive দেখো <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </button>
    </div>
  );
};
