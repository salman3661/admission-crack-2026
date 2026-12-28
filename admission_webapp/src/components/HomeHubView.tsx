import React from 'react';
import { Archive, Sprout, ArrowRight, Landmark, ShieldCheck } from 'lucide-react';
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
              ৪০০ আসল কৃষি-স্টাইল MCQ (৪টি পূর্ণাঙ্গ সেট · ০% পুরোনো কপি · ০% অপশন-লিক · ৬০ মি এক্সাম মোড) · ৬০ আসল রিপিট ভল্ট · ৪৭৫ ফ্যাক্ট ডিসক্রিমিনেটর নোট + ২৫টি ইকো!
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-emerald-800 text-xs sm:text-sm font-black shrink-0 group-hover:bg-lime-100 transition-colors self-start sm:self-center shadow-sm">
          এখনই শুরু করো <ArrowRight className="w-4 h-4" />
        </span>
      </button>

      {/* #2 ACTIVE VIP: JnU FINAL 2026-27 */}
      <button
        onClick={() => onNavigate('/jnu-final')}
        className="w-full text-left rounded-3xl bg-gradient-to-br from-indigo-800 via-violet-700 to-indigo-600 text-white p-5 sm:p-7 shadow-xl shadow-indigo-600/20 border border-indigo-300/40 hover:scale-[1.005] active:scale-[0.995] transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/25">
            <Landmark className="w-6 h-6 text-amber-300" />
          </div>
          <div className="space-y-1.5">
            <div className="inline-flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/25 text-[10px] font-black text-amber-200">
                <ShieldCheck className="w-3 h-3" />
                #2 ACTIVE VIP · 0% OPTION-LEAK AUDITED
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold text-white">
                10-Yr 1,120 Qs · 3-Round Backtested (17→24→25)
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black tracking-tight">
              🏛️ JnU FINAL — জগন্নাথ বিশ্ববিদ্যালয় ‘ক’ ইউনিট ২০২৬–২৭ মাস্টার প্যাক
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/95 leading-relaxed max-w-2xl">
              ৩৮৪ নতুন ২০২৬–২৭ MCQ (৩টি পূর্ণাঙ্গ সেট · ০% পুরোনো কপি · শর্টকাট ট্রিক + ফাঁদ + কেন আসবে) · ৮০ আসল রিপিট · অধ্যায়ভিত্তিক ফ্লিপ ফ্ল্যাশকার্ড + ৫৬ ইকো!
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-indigo-800 text-xs sm:text-sm font-black shrink-0 group-hover:bg-amber-100 transition-colors self-start sm:self-center shadow-sm">
          এখনই শুরু করো <ArrowRight className="w-4 h-4" />
        </span>
      </button>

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
