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

interface SureShotSet {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  mcqs: SureShotMCQ[];
  written: SureShotWritten[];
}

interface SureShotDataset {
  meta: {
    id: string;
    title: string;
    subtitle: string;
    total_sets: number;
    total_mcqs: number;
    total_written: number;
    mcq_per_set: number;
    written_per_set: number;
    mcq_duration_minutes: number;
    written_duration_minutes: number;
    negative_marking: number;
    sources: string[];
  };
  sets: SureShotSet[];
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
const BEST_SCORES_KEY = 'ac_du_sure_shot_5_bests_v1';

interface CheatRow {
  chapter: string;
  formula: string;
  trap: string;
}

const LAST_NIGHT_FORMULAS: Record<'Physics' | 'Chemistry' | 'Higher Math', CheatRow[]> = {
  Physics: [
    {
      chapter: 'Thermodynamics (21 DU)',
      formula: 'সমোষ্ণ কাজ: $W = nRT\\ln\\frac{V_2}{V_1}$ • কার্নো দক্ষতা: $\\eta = 1 - \\frac{T_2}{T_1}$ • এন্ট্রপি: $\\Delta S = \\frac{dQ}{T}$ (একক: $\\text{J K}^{-1}$)',
      trap: '$T_1, T_2$ অবশ্যই Kelvin-এ বসাতে হবে ($^\\circ\\text{C} + 273$)',
    },
    {
      chapter: 'Current Electricity (20 DU)',
      formula: 'শান্ট: $S = \\frac{G}{n-1}$ • তার টেনে $n$ গুণ লম্বা করলে $R\' = n^2 R$ • শ্রেণি সমবায়ে কম ওয়াটের বাল্ব বেশি উজ্জ্বল ($P = I^2R$)',
      trap: 'প্রবাহ $50\\%$ বাড়লে $P \\propto I^2 \\implies (1.5)^2 = 2.25$ অর্থাৎ $125\\%$ বৃদ্ধি ($50\\%$ নয়!)',
    },
    {
      chapter: 'Newtonian Mechanics (20 DU)',
      formula: 'বন্দুকের পশ্চাৎ বেগ: $V = -\\frac{mv}{M}$ • ব্যাংকিং: $\\tan\\theta = \\frac{v^2}{rg}$ • নিরেট গোলক: $I = \\frac{2}{5}MR^2$',
      trap: 'গুলির ভর gram থেকে kg-তে নিতে ভুল হয়',
    },
    {
      chapter: 'Modern Physics (17 DU)',
      formula: '$E = \\gamma m_0 c^2$, $K = (\\gamma - 1)m_0 c^2$ • ডি-ব্রগলি: $\\lambda \\propto \\frac{1}{\\sqrt{K}}$ • ফটোতড়িৎ প্রবাহ $\\propto$ তীব্রতা',
      trap: 'মোট শক্তি $E = \\gamma m_0c^2$, কিন্তু গতিশক্তি $K = (\\gamma - 1)m_0c^2$',
    },
    {
      chapter: 'Periodic Motion (17 DU)',
      formula: '$T = 2\\pi\\sqrt{\\frac{L}{g}}$ • $L$ $44\\%$ বাড়লে $T$ বাড়বে $20\\%$ • সেকেন্ড দোলক: $T = 2\\text{ s}, L \\approx 0.993\\text{ m}$',
      trap: 'দোলনকাল ভরের উপর নির্ভর করে না',
    },
    {
      chapter: 'Optics (24 DU)',
      formula: '$P = P_1 + P_2$ (অভিসারী $+$, অপসারী $-$) • আপাত গভীরতা $= \\frac{\\text{প্রকৃত গভীরতা}}{\\mu}$ • অপটিক্যাল ফাইবার = পূর্ণ অভ্যন্তরীণ প্রতিফলন',
      trap: 'উত্তল লেন্সের $f, P$ ধনাত্মক; অবতলের ঋণাত্মক',
    },
    {
      chapter: 'Vector & Kinematics (27 DU)',
      formula: 'লম্ব শর্ত: $\\vec{A}\\cdot\\vec{B} = 0$ • প্রাস: $H_{\\max} = \\frac{R_{\\max}}{2}$ • সংরক্ষণশীল বল: $\\nabla \\times \\vec{F} = \\vec{0}$',
      trap: 'সামান্তরিকের দুটি কর্ণই হয়: $\\vec{A}+\\vec{B}$ এবং $\\vec{A}-\\vec{B}$',
    },
  ],
  Chemistry: [
    {
      chapter: 'Organic Chemistry (68 DU!)',
      formula: 'অর্থো-প্যারা (সক্রিয়কারী): $-\\text{OH}, -\\text{NH}_2, -\\text{CH}_3$ • মেটা (নিষ্ক্রিয়কারী): $-\\text{NO}_2, -\\text{CHO}, -\\text{COOH}, -\\text{CN}$ • সালফোনেশন ইলেকট্রোফাইল: $\\text{SO}_3$',
      trap: 'হ্যালোজেন ($-\\text{Cl}, -\\text{Br}$) অর্থো-প্যারা নির্দেশক কিন্তু বলয় নিষ্ক্রিয়কারী!',
    },
    {
      chapter: 'Periodic & Bonding (44 DU)',
      formula: 'সংকরায়ন: $H = \\frac{1}{2}(V + M - C + A)$ • বন্ধন কোণ: $\\text{CH}_4 (109.5^\\circ) > \\text{NH}_3 (107^\\circ) > \\text{H}_2\\text{O} (104.5^\\circ)$ • প্রথম IE: $\\text{N} > \\text{O}$, $\\text{Be} > \\text{B}$',
      trap: '$\\text{Zn}, \\text{Sc}$ d-ব্লক মৌল হলেও অবস্থান্তর মৌল নয়',
    },
    {
      chapter: 'Chemical Changes (36 DU)',
      formula: '$K_p = K_c(RT)^{\\Delta n}$ • বাফার $\\text{pH} = pK_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]}$ • প্রথম ক্রম $k$-এর একক: $\\text{s}^{-1}$',
      trap: '$\\Delta n =$ উৎপাদের গ্যাস মোল $-$ বিক্রিয়কের গ্যাস মোল (কঠিন/তরল বাদ!)',
    },
    {
      chapter: 'Qualitative Chemistry (33 DU)',
      formula: '$K_{ip} > K_{sp} \\implies$ অধঃক্ষেপ • কৌণিক নোড $= l$, রেডিয়াল নোড $= n - l - 1$ • শিখা: $\\text{Na}$ (সোনালি হলুদ), $\\text{K}$ (বেগুনি), $\\text{Ca}$ (ইটের লাল)',
      trap: 'সমআয়তন ২টি দ্রবণ মেশালে প্রতিটি আয়নের ঘনমাত্রা অর্ধেক হয়',
    },
    {
      chapter: 'Quantitative Chemistry (21 DU)',
      formula: '$S = \\frac{10 \\times \\%(w/v)}{M}$ • অম্লীয় মাধ্যমে $1\\text{ mol }\\text{K}_2\\text{Cr}_2\\text{O}_7 \\equiv 6e^-$; $1\\text{ mol }\\text{KMnO}_4 \\equiv 5e^-$',
      trap: '$\\text{K}_2\\text{Cr}_2\\text{O}_7$-এ ২টি $\\text{Cr}$ (+6 থেকে +3) $\\implies 2 \\times 3 = 6e^-$',
    },
    {
      chapter: 'Electrochemistry (13 DU)',
      formula: '$W = \\frac{M \\cdot Q}{n \\cdot F}$ • $1\\text{ mol }\\text{Al}^{3+} = 3\\text{ F}$, $\\text{Cu}^{2+} = 2\\text{ F}$, $\\text{Ag}^+ = 1\\text{ F}$ • $E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}$',
      trap: 'ক্যাথোডে আগে চার্জমুক্ত হয় যার বিজারণ বিভব বেশি ($\\text{Au}^{3+} > \\text{Ag}^+ > \\text{Cu}^{2+} > \\text{H}^+$)',
    },
  ],
  'Higher Math': [
    {
      chapter: 'Integration (29 DU!)',
      formula: '$\\int_0^1 x e^x\\,dx = 1$ • $\\int_0^{\\pi/2}\\frac{\\sin^n x}{\\sin^n x + \\cos^n x}\\,dx = \\frac{\\pi}{4}$ • $y^2=4ax, y=mx \\implies \\frac{8a^2}{3m^3}$ • $y^2=4ax, x^2=4by \\implies \\frac{16ab}{3}$',
      trap: '$\\int_{-a}^{a} f(x)\\,dx = 0$ যদি $f(-x) = -f(x)$ (বিজোড় ফাংশন) হয়!',
    },
    {
      chapter: 'Differentiation (28 DU!)',
      formula: '$\\lim_{x\\to 0}\\frac{e^{ax}-1}{\\sin bx} = \\frac{a}{b}$ • $a\\sin\\theta + b\\cos\\theta + c$ এর মান $= c \\pm \\sqrt{a^2+b^2}$ • $\\frac{\\ln x}{x}$-এর গুরুমান $= \\frac{1}{e}$',
      trap: 'লিখিতে $f\'\'(x) < 0$ বা $> 0$ না দেখালে পূর্ণ নম্বর কাটা যায়',
    },
    {
      chapter: 'Straight Line (19 DU)',
      formula: '$\\frac{x}{a} + \\frac{y}{b} = 1$ ও অক্ষদ্বয়ের ত্রিভুজ $= \\frac{1}{2}|ab|$ • সমান্তরাল: $ax + by + k = 0$ • লম্ব: $bx - ay + k = 0$',
      trap: 'ভরকেন্দ্র $G$, লম্ববিন্দু $H$ ও পরিকেন্দ্র $O$-কে ২:১ অনুপাতে অন্তর্বিভক্ত করে',
    },
    {
      chapter: 'Inverse Trig & Trig (32 DU)',
      formula: '$\\cos 20^\\circ\\cos 40^\\circ\\cos 80^\\circ = \\frac{1}{8}$ • $\\tan 20^\\circ\\tan 40^\\circ\\tan 80^\\circ = \\sqrt{3}$ • $\\sin^2 10^\\circ + \\dots + \\sin^2 80^\\circ = 4$',
      trap: '$\\tan^{-1}x + \\tan^{-1}y$ সূত্রে $xy > 1$ হলে $\\pi$ যোগ হয়',
    },
    {
      chapter: 'Conics (16 DU)',
      formula: '$y^2 = 4ax$: উপকেন্দ্র $(a,0)$, লম্ব $= 4a$ • উপবৃত্ত: $e = \\sqrt{1 - \\frac{b^2}{a^2}}$ • অনুবন্ধী অধিবৃত্ত: $\\frac{1}{e_1^2} + \\frac{1}{e_2^2} = 1$',
      trap: '$xy = c^2$ হলো আয়তাকার অধিবৃত্ত ($e = \\sqrt{2}$)',
    },
    {
      chapter: 'Circle & Polynomials (29 DU)',
      formula: 'কেন্দ্র $(-g,-f)$, ব্যাসার্ধ $\\sqrt{g^2+f^2-c}$ • মূল সমান $\\iff b^2-4ac=0$ • $\\alpha^3+\\beta^3 = (\\alpha+\\beta)^3 - 3\\alpha\\beta(\\alpha+\\beta)$',
      trap: '$2x^2 + 2y^2 + \\dots = 0$ থাকলে আগে $2$ দিয়ে ভাগ করে $x^2, y^2$-এর সহগ $1$ করবে!',
    },
  ],
};

const BIO_FINISHER_NUMBERS = [
  'DNA: ব্যাস 20 Å, ১ পূর্ণ প্যাঁচ 34 Å (১০ বেসজোড়), ২ ধাপের দূরত্ব 3.4 Å • রাইবোসোম 70S (আদিকোষ) ও 80S (প্রকৃতকোষ)',
  'অটোক্লেভ: 121°C, 15 lb চাপ, 20 মিনিট • এনজাইম অপটিমাম: 35–40°C, pH 6–9',
  'গ্লাইকোলাইসিস: একমুখী ধাপ ৩টি (১, ৩, ৯), নিট ATP = ২টি (সবাত শ্বসনে মোট ৩৬টি)',
  'ভ্রূণথলি (Polygonum): ৭ কোষ, ৮ নিউক্লিয়াস • লাইকেন: শৈবাল 5–10%, ছত্রাক 90–95%',
  'ঘাসফড়িং: ওমাটিডিয়া ≈ 2000, স্পাইরাকল ১০ জোড়া (২০টি)',
  'রক্ত: pH 7.35–7.45, প্লাজমা 55%, আয়তন ৪–৬ লি. • RBC আয়ুষ্কাল ১২০ দিন, রক্ত তঞ্চনকাল ৩–৮ মিনিট',
  'কার্ডিয়াক চক্র: মোট 0.8 s (অলিন্দ সিস্টোল 0.1 s + ডায়াস্টোল 0.7 s; নিলয় সিস্টোল 0.3 s + ডায়াস্টোল 0.5 s)',
  'ফুসফুস ব্রঙ্কোপালমোনারি সেগমেন্ট: ডান ১০টি, বাম ৮টি • অ্যালভিওলাসে $P_{\\text{O}_2} = 104\\text{ mmHg}$',
  'জিনতত্ত্ব অনুপাত: ১ম সূত্র 3:1, ২য় সূত্র 9:3:3:1, অসম্পূর্ণ প্রকটতা 1:2:1, দ্বৈত প্রচ্ছন্ন এপিস্ট্যাসিস 9:7, প্রকট এপিস্ট্যাসিস 13:3',
  'স্টপ কোডন: UAA, UAG, UGA (সূচনা কোডন AUG — মেথিওনিন) • চার্গাফের নিয়ম: A=T, G=C (G=30% ⇒ A=20%)',
];

const WRITTEN_SURE_SHOT_LIST: { subject: string; icon: string; items: string[] }[] = [
  {
    subject: 'Physics (৪টি × ২.৫ = ১০)',
    icon: '⚛️',
    items: [
      'Thermodynamics: বরফ → পানি → বাষ্পের মোট এন্ট্রপি পরিবর্তন ($\\Delta S = \\frac{mL}{T} + ms\\ln\\frac{T_2}{T_1}$)',
      'Current Electricity: কার্শফের সূত্র / তুল্য রোধ / শান্ট বা জুল হিটিং ($H = I^2Rt$)',
      'Kinematics / Waves: প্রাসের পাল্লা-উচ্চতা অথবা অগ্রগামী তরঙ্গ $y = A\\sin(\\omega t - kx)$ থেকে $f, \\lambda, v$',
      'Modern Physics / Optics: আপেক্ষিক ভর-শক্তি ($E = \\gamma m_0c^2$) অথবা যুক্ত লেন্সের ক্ষমতা ও ফোকাস দূরত্ব',
    ],
  },
  {
    subject: 'Chemistry (৪টি × ২.৫ = ১০)',
    icon: '🧪',
    items: [
      'Organic Chemistry: $\\text{C}_4\\text{H}_{10}\\text{O}$ ইথার/অ্যালকোহল সমাণু + IUPAC নাম, অথবা বেনজিন রূপান্তর',
      'Qualitative / Quantitative: $K_{ip}$ vs $K_{sp}$ অধঃক্ষেপণ অঙ্ক, অথবা কোয়ান্টাম সংখ্যার পূর্ণ টেবিল ($n=3$)',
      'Chemical Changes: হেসের সূত্র দিয়ে গঠন এনথালপি ($\\Delta H_f$) অথবা বাফার দ্রবণের pH ও লা শাতেলিয়ার নীতি',
      'Periodic Properties: $HCHO, XeF_4, IF_7, [Cu(NH_3)_4]^{2+}$ এর সংকরায়ন ও জ্যামিতিক আকৃতি (মুক্তজোড়সহ)',
    ],
  },
  {
    subject: 'Higher Math (৪টি × ২.৫ = ১০)',
    icon: '📐',
    items: [
      'Integration (Area): $x = y^2$ ও $y = x - 2$ অথবা $y = x^2$ ও $x = y^2$ দ্বারা আবদ্ধ ক্ষেত্রের ক্ষেত্রফল (টানা ৫ বছর!)',
      'Differentiation: $(\\cos x)^y = (\\sin y)^x \\implies \\frac{dy}{dx}$ অথবা $f(x) = \\frac{\\ln x}{x}$ এর গুরুমান $\\frac{1}{e}$ প্রমাণ',
      'Circle / Straight Line: বৃত্তের যে বিন্দুতে স্পর্শক $x$-অক্ষের সমান্তরাল তার স্থানাঙ্ক অথবা কোণের সমদ্বিখণ্ডক',
      'Polynomials / Inverse Trig: $\\alpha^3 + \\beta^3$ বা প্রতিসম রাশির মান অথবা $\\tan^{-1}$ সমীকরণ সমাধান',
    ],
  },
  {
    subject: 'Biology (২ উদ্ভিদ + ২ প্রাণী = ১০)',
    icon: '🧬',
    items: [
      'উদ্ভিদবিজ্ঞান ১: DNA ডাবল হেলিক্সের ৩টি বৈশিষ্ট্য / মাইটোসিস মেটাফেজের ৩টি বৈশিষ্ট্য / স্টার্চ বনাম সেলুলোজ ছক',
      'উদ্ভিদবিজ্ঞান ২: Malvaceae বা Poaceae গোত্রের ৫টি শনাক্তকারী বৈশিষ্ট্য + উদাহরণ (বৈজ্ঞানিক নামের নিচে আলাদা দাগ!)',
      'প্রাণিবিজ্ঞান ১: কার্ডিয়াক চক্রের ৪টি পর্যায়ের সময়সহ বর্ণনা / SAN–AVN পেসমেকার / পাকস্থলীর গ্যাস্ট্রিক গ্রন্থি',
      'প্রাণিবিজ্ঞান ২: সেরিব্রাম বনাম সেরিবেলাম (৫টি পার্থক্য ছক) / প্রতিবর্তী চক্রের (Reflex Arc) ৫টি অংশ / ৩টি প্রতিরক্ষা স্তর',
    ],
  },
];

const EXAM_HALL_RULES = [
  'প্রথম ৪৫ মিনিট (৬০ MCQ): রাউন্ড-১ এ যেগুলো ৩০ সেকেন্ডে পারো সব দাগাও (লক্ষ্য: ৪২–৪৮টি); রাউন্ড-২ এ ২টা অপশন বাদ দেওয়া প্রশ্নগুলো দাগাও।',
  'দ্বিতীয় ৪৫ মিনিট (১৬ Written): প্রতি প্রশ্নে গড়ে ২.৫ মিনিট। কোনো প্রশ্নই খালি রাখবে না—সূত্র, ছক, পয়েন্ট ও একক স্পষ্ট লিখবে।',
  'বায়োলজি লিখিতে ভূমিকা বাদ দিয়ে সরাসরি পয়েন্ট + ছক লিখবে এবং বৈজ্ঞানিক নামের গণ ও প্রজাতির নিচে আলাদা দাগ দেবে।',
  'শেষ ৩ দিনে নতুন কোনো বই ধরবে না—শুধু 👑 SURE-SHOT 5-এর ৫টি সেট ও ভুল প্রশ্নগুলো রিভিশন দিয়ে পর্যাপ্ত ঘুম দেবে।',
];

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const SureShotView: React.FC = () => {
  useSEO({
    title: "👑 DU FINAL 1 MASTER SET (60 MCQ + 16 Written) | Admission Crack 2026",
    description:
      "নতুন Higher Math 1st & 2nd Paper Mastery PDF [DU 25-26], Physics, Chemistry, Biology Mastery PDF ও ভেরিফায়েড ব্যাংক থেকে সংকলিত চূড়ান্ত DU 'ক' ইউনিট মাস্টার সেট — ৬০টি ইউনিক MCQ + ১৬টি লিখিত, প্রতিটি প্রশ্নে 📚 Ref, ⚡ ৫-সেকেন্ড ট্রিক ও ⚠️ ট্র্যাপসহ।",
    path: '/sure-shot',
  });

  const [selectedSetId, setSelectedSetId] = useState<string>(DATA.sets[0].id);
  const [activeTab, setActiveTab] = useState<'mcq' | 'written' | 'checklist'>('mcq');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('All');
  const [runnerMode, setRunnerMode] = useState<'practice' | 'exam'>('practice');
  const [checkedRules, setCheckedRules] = useState<Record<number, boolean>>({});

  // Per-set MCQ runner state
  const [answersBySet, setAnswersBySet] = useState<Record<string, Record<string, number>>>({});
  const [submittedBySet, setSubmittedBySet] = useState<Record<string, boolean>>({});
  const [examStartedBySet, setExamStartedBySet] = useState<Record<string, boolean>>({});
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const [revealedMcqs, setRevealedMcqs] = useState<Record<string, boolean>>({});
  const [secondsLeftBySet, setSecondsLeftBySet] = useState<Record<string, number>>(() =>
    Object.fromEntries(DATA.sets.map((s) => [s.id, DATA.meta.mcq_duration_minutes * 60]))
  );
  const [attemptBySet, setAttemptBySet] = useState<Record<string, number>>(() =>
    Object.fromEntries(DATA.sets.map((s) => [s.id, 1]))
  );
  const [bestScores, setBestScores] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(BEST_SCORES_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  // Written state (keyed by written question id)
  const [revealedWritten, setRevealedWritten] = useState<Record<string, boolean>>({});
  const [writtenDrafts, setWrittenDrafts] = useState<Record<string, string>>({});
  const [writtenChecked, setWrittenChecked] = useState<Record<string, boolean>>({});

  const currentSet = useMemo(
    () => DATA.sets.find((s) => s.id === selectedSetId) || DATA.sets[0],
    [selectedSetId]
  );

  const answers = answersBySet[currentSet.id] || {};
  const submitted = Boolean(submittedBySet[currentSet.id]);
  const examStarted = Boolean(examStartedBySet[currentSet.id]);
  const secondsLeft =
    secondsLeftBySet[currentSet.id] ?? DATA.meta.mcq_duration_minutes * 60;
  const attemptCount = attemptBySet[currentSet.id] ?? 1;

  // Countdown timer for active set in Exam Mode
  useEffect(() => {
    if (runnerMode !== 'exam' || !examStarted || submitted) return;
    if (secondsLeft <= 0) {
      setSubmittedBySet((prev) => ({ ...prev, [currentSet.id]: true }));
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeftBySet((prev) => ({
        ...prev,
        [currentSet.id]: Math.max(0, (prev[currentSet.id] ?? 0) - 1),
      }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [runnerMode, examStarted, submitted, secondsLeft, currentSet.id]);

  const filteredMcqs = useMemo(
    () =>
      subjectFilter === 'All'
        ? currentSet.mcqs
        : currentSet.mcqs.filter((q) => q.subject === subjectFilter),
    [currentSet.mcqs, subjectFilter]
  );

  const filteredWritten = useMemo(
    () =>
      subjectFilter === 'All'
        ? currentSet.written
        : currentSet.written.filter((w) => w.subject === subjectFilter),
    [currentSet.written, subjectFilter]
  );

  // Live MCQ scoring for current set (+1 correct, -0.25 wrong)
  const scoreStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    const bySubj: Record<string, { correct: number; wrong: number; total: number }> = {
      Physics: { correct: 0, wrong: 0, total: 15 },
      Chemistry: { correct: 0, wrong: 0, total: 15 },
      'Higher Math': { correct: 0, wrong: 0, total: 15 },
      Biology: { correct: 0, wrong: 0, total: 15 },
    };

    for (const q of currentSet.mcqs) {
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
    return {
      correct,
      wrong,
      attempted,
      unanswered: currentSet.mcqs.length - attempted,
      net,
      accuracy,
      bySubj,
    };
  }, [answers, currentSet.mcqs]);

  // Persist best score per set
  useEffect(() => {
    if (submitted || scoreStats.attempted === currentSet.mcqs.length) {
      setBestScores((prev) => {
        const curBest = prev[currentSet.id];
        const nextBest = curBest === undefined ? scoreStats.net : Math.max(curBest, scoreStats.net);
        if (nextBest === curBest) return prev;
        const updated = { ...prev, [currentSet.id]: nextBest };
        try {
          localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });
    }
  }, [submitted, scoreStats.attempted, scoreStats.net, currentSet.id, currentSet.mcqs.length]);

  const handleSelectOption = (qId: string, optIdx: number) => {
    if (runnerMode === 'practice') {
      if (answers[qId] !== undefined) return;
      setAnswersBySet((prev) => ({
        ...prev,
        [currentSet.id]: { ...(prev[currentSet.id] || {}), [qId]: optIdx },
      }));
    } else {
      if (submitted) return;
      if (!examStarted) {
        setExamStartedBySet((prev) => ({ ...prev, [currentSet.id]: true }));
      }
      setAnswersBySet((prev) => ({
        ...prev,
        [currentSet.id]: { ...(prev[currentSet.id] || {}), [qId]: optIdx },
      }));
    }
  };

  const handleRetakeCurrentSet = () => {
    setAnswersBySet((prev) => ({ ...prev, [currentSet.id]: {} }));
    setSubmittedBySet((prev) => ({ ...prev, [currentSet.id]: false }));
    setExamStartedBySet((prev) => ({ ...prev, [currentSet.id]: false }));
    setShowAllAnswers(false);
    setRevealedMcqs({});
    setSecondsLeftBySet((prev) => ({
      ...prev,
      [currentSet.id]: DATA.meta.mcq_duration_minutes * 60,
    }));
    setAttemptBySet((prev) => ({ ...prev, [currentSet.id]: (prev[currentSet.id] ?? 1) + 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchRunnerMode = (nextMode: 'practice' | 'exam') => {
    if (nextMode === runnerMode) return;
    setRunnerMode(nextMode);
    setShowAllAnswers(false);
    setRevealedMcqs({});
    setAnswersBySet((prev) => ({ ...prev, [currentSet.id]: {} }));
    setSubmittedBySet((prev) => ({ ...prev, [currentSet.id]: false }));
    setExamStartedBySet((prev) => ({ ...prev, [currentSet.id]: false }));
    setSecondsLeftBySet((prev) => ({
      ...prev,
      [currentSet.id]: DATA.meta.mcq_duration_minutes * 60,
    }));
  };

  const writtenDoneCount = currentSet.written.filter((w) => writtenChecked[w.id]).length;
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
                  FLAGSHIP VIP • DU FINAL 1 MASTER SET
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  100% Real PDF + Bank • 0 Duplicates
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
                <div className="text-lg sm:text-xl font-black text-amber-300">{currentSet.mcqs.length}</div>
                <div className="text-[10px] font-bold text-slate-400">15×4 MCQ</div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-amber-500/25 px-3 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-black text-amber-300">{currentSet.written.length}</div>
                <div className="text-[10px] font-bold text-slate-400">4×4 Written</div>
              </div>
              <div className="rounded-2xl bg-slate-900/90 border border-amber-500/25 px-3 py-2.5 text-center">
                <div className="text-lg sm:text-xl font-black text-emerald-400">
                  {bestScores[currentSet.id] !== undefined ? bestScores[currentSet.id] : '—'}
                </div>
                <div className="text-[10px] font-bold text-slate-400">
                  {currentSet.index === 1 ? 'Master Best' : `Set ${currentSet.index} Best`}
                </div>
              </div>
            </div>
          </div>

          {/* Verified Sources Pill Strip */}
          <div className="relative mt-4 pt-3.5 border-t border-amber-500/20 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <span className="font-bold text-amber-400/90">📚 Verified Sources:</span>
            <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/40 text-amber-200 font-bold">
              NEW: Higher Math 1st &amp; 2nd Paper PDF (DU 25-26)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              Physics Mastery PDF (15-26)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              Chemistry Mastery PDF (15-26)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              DU Bio Masterbook (2026-27)
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              Varsity + Weekly + Paper Final + Medical Banks
            </span>
          </div>
        </section>

        {/* MASTER SET + BONUS SETS SELECTOR */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {DATA.sets.map((s) => {
            const isSelected = s.id === currentSet.id;
            const isMaster = s.index === 1;
            const sAttempted = Object.keys(answersBySet[s.id] || {}).length;
            const sBest = bestScores[s.id];
            return (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedSetId(s.id);
                  setSubjectFilter('All');
                }}
                className={`text-left p-3 rounded-2xl border transition-all cursor-pointer active:scale-[0.98] ${
                  isSelected
                    ? 'bg-gradient-to-br from-amber-500/25 via-amber-500/15 to-yellow-500/10 border-amber-400 shadow-lg shadow-amber-500/15'
                    : isMaster
                      ? 'bg-amber-950/30 border-amber-500/40 hover:border-amber-400'
                      : 'bg-slate-900/90 border-slate-800 hover:border-amber-500/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-xs font-black ${
                      isSelected ? 'text-amber-300' : isMaster ? 'text-amber-200' : 'text-slate-200'
                    }`}
                  >
                    {isMaster ? '👑 MASTER SET' : `Bonus Set 0${s.index}`}
                  </span>
                  {sBest !== undefined && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                      {sBest}/60
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                  {isMaster ? 'NEW PDFs [DU 25-26] + Banks' : s.title.replace(/^SET 0\d • /, '')}
                </div>
                <div className="text-[10px] font-bold text-amber-400/80 mt-1">
                  {sAttempted}/60 MCQ • 16 Wr
                </div>
              </button>
            );
          })}
        </div>

        {/* ACTIVE SET BANNER */}
        <div className="rounded-2xl bg-slate-900/80 border border-amber-500/25 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs sm:text-sm font-black text-amber-300">
              {currentSet.title}
            </div>
            <div className="text-[11px] text-slate-400">{currentSet.subtitle}</div>
          </div>
          <div className="text-[11px] font-bold text-slate-300">
            Exact DU Blueprint: 15 Physics • 15 Chemistry • 15 Math • 15 Bio (+ 4×4 Written)
          </div>
        </div>

        {/* PRIMARY SECTION TABS: 60 MCQ vs 16 WRITTEN vs LAST-NIGHT CHECKLIST */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setActiveTab('mcq')}
              className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'mcq'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span className="truncate">🎯 60 MCQ ({scoreStats.attempted}/60)</span>
            </button>
            <button
              onClick={() => setActiveTab('written')}
              className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'written'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <PenTool className="w-4 h-4 shrink-0" />
              <span className="truncate">✍️ Written ({writtenDoneCount}/16)</span>
            </button>
            <button
              onClick={() => setActiveTab('checklist')}
              className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'checklist'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-emerald-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="truncate">⚡ শেষ রাতের চেকলিস্ট</span>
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
                onClick={handleRetakeCurrentSet}
                className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 text-xs font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                title="Unlimited Retake for this Set"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Set {currentSet.index} (#{attemptCount + 1})</span>
              </button>

              {runnerMode === 'practice' && (
                <button
                  onClick={() => setShowAllAnswers((prev) => !prev)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all border ${
                    showAllAnswers
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                      : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  {showAllAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showAllAnswers ? 'সব উত্তর লুকাও' : '👁 সব উত্তর দেখো (Answer Sheet)'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* SUBJECT FILTER STRIP */}
        {activeTab !== 'checklist' && (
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
        )}

        {/* ==================== TAB 1: 60-MCQ WAR-ROOM RUNNER ==================== */}
        {activeTab === 'mcq' && (
          <div className="space-y-4">
            {/* STICKY LIVE SCOREBOARD BAR */}
            <div className="sticky top-14 z-30 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-amber-500/30 p-3 sm:p-4 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs">
                <div className="font-black text-amber-300">SET 0{currentSet.index}</div>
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
                      onClick={() =>
                        setExamStartedBySet((prev) => ({ ...prev, [currentSet.id]: true }))
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Start Timer
                    </button>
                  )}

                  {!submitted && (
                    <button
                      onClick={() =>
                        setSubmittedBySet((prev) => ({ ...prev, [currentSet.id]: true }))
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" /> Submit Set {currentSet.index}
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
                        {currentSet.title} Scorecard (Attempt #{attemptCount})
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
                const isPeeked = Boolean(revealedMcqs[q.id]);
                const showFeedback =
                  (runnerMode === 'practice' && (isAnswered || showAllAnswers || isPeeked)) ||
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
                            S{currentSet.index}-Q{String(q.num).padStart(2, '0')}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${sMeta.badge}`}
                          >
                            {sMeta.icon} {q.subject} • {q.topic}
                          </span>
                        </div>
                        {showFeedback ? (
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
                              <>
                                <Eye className="w-3.5 h-3.5" /> উত্তর: ({OPT_LABELS[q.ans]})
                              </>
                            )}
                          </span>
                        ) : (
                          runnerMode === 'practice' && (
                            <button
                              onClick={() =>
                                setRevealedMcqs((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                              }
                              className="px-2.5 py-1 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition-all"
                            >
                              <Eye className="w-3 h-3" /> উত্তর দেখো
                            </button>
                          )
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

                    {/* 3-PART EXAM BREAKDOWN (Answer + Trick + Solution + Trap) */}
                    {showFeedback && (
                      <div className="pt-3 border-t border-slate-800 grid gap-2.5 text-xs sm:text-sm">
                        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/50 px-3.5 py-2.5 flex flex-wrap items-center gap-2">
                          <span className="font-black text-emerald-300">
                            ✅ সঠিক উত্তর: ({OPT_LABELS[q.ans]})
                          </span>
                          <span className="font-bold text-white">
                            <MathText text={q.opts[q.ans]} />
                          </span>
                        </div>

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
                  ✍️ SET 0{currentSet.index} DU Written — ১৬টি প্রশ্ন × ২.৫ = ৪০ নম্বর (৪৫ মিনিট)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  প্রতিটি বিষয় থেকে ৪টি করে (Physics 4 + Chemistry 4 + Higher Math 4 + Biology 4)। কোনো প্রশ্ন খালি রেখো না!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black">
                  Mastered: {writtenDoneCount}/16 (~{writtenEstimatedMarks} / 40 marks)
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
                            S{currentSet.index}-W{String(w.num).padStart(2, '0')} • {w.marks} Marks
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

        {/* ==================== TAB 3: LAST-NIGHT SUPER-FORMULA & WRITTEN CHECKLIST ==================== */}
        {activeTab === 'checklist' && (
          <div className="space-y-5">
            {/* Full Syllabus 2026-27 Alert Banner */}
            <div className="rounded-3xl bg-gradient-to-br from-amber-500/15 via-slate-900 to-emerald-950/40 border border-amber-400/40 p-5 space-y-2">
              <div className="text-sm sm:text-base font-black text-amber-300 flex items-center gap-2">
                <Crown className="w-4 h-4 fill-current" />
                DU &apos;Ka&apos; Unit 2026–27 — শেষ রাতের সুপার-ফর্মুলা ও লিখিত চেকলিস্ট (Full Syllabus)
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                ২১–২৫ সেশন শর্ট সিলেবাসে হওয়ায় যেসব অধ্যায় বাদ ছিল (উদ্ভিদ ২, ৩, ৫, ৬, ১০, ১২ এবং প্রাণী ৫, ৬, ৭, ৯, ১০; পদার্থ ও রসায়নের পূর্ণ অধ্যায়), এবার সেগুলো থেকেও প্রশ্ন আসবে। ৪টি DU Mastery PDF (2015–26) থেকে বাছাইকৃত সর্বাধিক রিপিটেড সূত্র ও ১৬টি লিখিত হটস্পট নিচে একসাথে দেওয়া হলো।
              </p>
            </div>

            {/* Physics, Chemistry, Higher Math Master Formula Cards */}
            {(['Physics', 'Chemistry', 'Higher Math'] as const).map((subj) => {
              const meta = SUBJ_META[subj];
              return (
                <section
                  key={subj}
                  className="rounded-3xl bg-slate-900/95 border border-slate-800 p-4 sm:p-6 space-y-3"
                >
                  <h2 className="text-sm sm:text-base font-black text-amber-300 flex items-center gap-2">
                    <span>{meta.icon}</span>
                    <span>
                      {subj} ({meta.bn}) — ৫-সেকেন্ড মাস্টার ফর্মুলা ★★★★★
                    </span>
                  </h2>
                  <div className="grid gap-2.5">
                    {LAST_NIGHT_FORMULAS[subj].map((row, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-1.5 text-xs sm:text-sm"
                      >
                        <div className="font-black text-amber-300">{row.chapter}</div>
                        <div className="text-slate-100 leading-relaxed">
                          <MathText text={row.formula} />
                        </div>
                        <div className="text-rose-300/95 text-xs flex items-start gap-1.5 pt-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            <strong>Trap: </strong>
                            <MathText text={row.trap} />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}

            {/* Biology 25/25 Finisher Numbers */}
            <section className="rounded-3xl bg-slate-900/95 border border-rose-500/30 p-4 sm:p-6 space-y-3">
              <h2 className="text-sm sm:text-base font-black text-rose-300 flex items-center gap-2">
                <span>🧬</span>
                <span>Biology — DU Bio Masterbook (P.18) ২৫/২৫ ফিনিশার নিশ্চিত সংখ্যা</span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {BIO_FINISHER_NUMBERS.map((line, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3 text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2"
                  >
                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-black text-[10px] shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <MathText text={line} />
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 16 Written Sure-Shot Topics */}
            <section className="rounded-3xl bg-slate-900/95 border border-amber-500/35 p-4 sm:p-6 space-y-3">
              <h2 className="text-sm sm:text-base font-black text-amber-300 flex items-center gap-2">
                <PenTool className="w-4 h-4" />
                <span>✍️ ১৬টি নিশ্চিত লিখিত হটস্পট (৪ × ৪ = ৪০ নম্বর)</span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {WRITTEN_SURE_SHOT_LIST.map((grp) => (
                  <div
                    key={grp.subject}
                    className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-2"
                  >
                    <div className="text-xs sm:text-sm font-black text-emerald-300">
                      {grp.icon} {grp.subject}
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
                      {grp.items.map((it, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-amber-400 font-black">{i + 1}.</span>
                          <span>
                            <MathText text={it} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Interactive 90-Minute Exam-Hall Checklist */}
            <section className="rounded-3xl bg-gradient-to-br from-emerald-950/50 via-slate-900 to-slate-950 border border-emerald-500/35 p-4 sm:p-6 space-y-3">
              <h2 className="text-sm sm:text-base font-black text-emerald-300 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>⏱️ পরীক্ষার হলের চূড়ান্ত চেকলিস্ট (৯০ মিনিট)</span>
              </h2>
              <div className="space-y-2">
                {EXAM_HALL_RULES.map((rule, idx) => {
                  const done = Boolean(checkedRules[idx]);
                  return (
                    <button
                      key={idx}
                      onClick={() =>
                        setCheckedRules((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className={`w-full text-left p-3.5 rounded-2xl border flex items-start gap-3 text-xs sm:text-sm transition-all cursor-pointer ${
                        done
                          ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
                          : 'bg-slate-950/70 border-slate-800 text-slate-200 hover:border-amber-400/40'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          done ? 'text-emerald-400' : 'text-slate-600'
                        }`}
                      />
                      <span className={done ? 'line-through opacity-80' : ''}>{rule}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
