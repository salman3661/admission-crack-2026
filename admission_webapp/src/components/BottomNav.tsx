import React from 'react';
import {
  Archive,
  Sprout,
  LayoutDashboard,
  Flame,
  Calendar,
  FileText,
  User,
} from 'lucide-react';
import type { AppMode } from '../types';

interface BottomNavProps {
  currentMode: AppMode;
  currentPath?: string;
  onSelectMode: (mode: AppMode) => void;
  onNavigate?: (path: string) => void;
}

interface BottomNavItem {
  id: string;
  path: string;
  mode?: AppMode;
  label: string;
  vip?: boolean;
  vipEmerald?: boolean;
  icon: React.ReactNode;
}

const NAV_ITEMS: BottomNavItem[] = [
  {
    id: 'agri_final',
    path: '/agri-final',
    mode: 'agri_final',
    label: '🌾 AGRI FINAL',
    vipEmerald: true,
    icon: <Sprout className="w-[19px] h-[19px]" />,
  },
  {
    id: 'home',
    path: '/',
    mode: 'decks',
    label: 'হোম',
    icon: <LayoutDashboard className="w-[19px] h-[19px]" />,
  },
  {
    id: 'do_or_die',
    path: '/do-or-die',
    mode: 'do_or_die',
    label: '🔥 DO OR DIE',
    icon: <Flame className="w-[19px] h-[19px]" />,
  },
  {
    id: 'weekly',
    path: '/weekly',
    mode: 'weekly',
    label: 'Weekly',
    icon: <Calendar className="w-[19px] h-[19px]" />,
  },
  {
    id: 'paper_final',
    path: '/paper-final',
    mode: 'paper_final',
    label: 'Paper Final',
    icon: <FileText className="w-[19px] h-[19px]" />,
  },
  {
    id: 'archive',
    path: '/archive',
    mode: 'archive',
    label: '📦 Archive',
    icon: <Archive className="w-[19px] h-[19px]" />,
  },
  {
    id: 'account',
    path: '/account',
    label: 'প্রোফাইল',
    icon: <User className="w-[19px] h-[19px]" />,
  },
];

const BottomNavComponent: React.FC<BottomNavProps> = ({
  currentMode,
  currentPath = '/',
  onSelectMode,
  onNavigate,
}) => {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 select-none backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-t border-slate-200/70 dark:border-slate-800/70 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-md mx-auto px-2">
        <div className="py-1.5 flex items-center justify-around gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPath === item.path ||
              (item.mode !== undefined && currentMode === item.mode && currentPath !== '/account');

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (onNavigate) {
                    onNavigate(item.path);
                  } else if (item.mode) {
                    onSelectMode(item.mode);
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex-1 py-1.5 px-1 flex flex-col items-center justify-center rounded-xl transition-all duration-150 relative active:scale-95 cursor-pointer group ${
                  item.vipEmerald
                    ? isActive
                      ? 'text-emerald-700 dark:text-emerald-300 font-black'
                      : 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                    : item.vip
                      ? isActive
                        ? 'text-amber-700 dark:text-amber-300 font-black'
                        : 'text-amber-600 dark:text-amber-400 font-extrabold'
                      : isActive
                        ? 'text-emerald-700 dark:text-emerald-400 font-extrabold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                aria-label={item.label}
              >
                {item.vipEmerald ? (
                  <span
                    className={`absolute inset-0 rounded-xl -z-10 ${
                      isActive
                        ? 'bg-gradient-to-b from-emerald-400/25 to-teal-500/20 ring-1 ring-emerald-400/80'
                        : 'bg-emerald-500/12 ring-1 ring-emerald-400/45'
                    }`}
                  />
                ) : item.vip ? (
                  <span
                    className={`absolute inset-0 rounded-xl -z-10 ${
                      isActive
                        ? 'bg-gradient-to-b from-amber-400/25 to-yellow-500/20 ring-1 ring-amber-400/70'
                        : 'bg-amber-500/10 ring-1 ring-amber-400/35'
                    }`}
                  />
                ) : (
                  isActive && (
                    <span className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-500/20 ring-1 ring-emerald-500/25 dark:ring-emerald-400/25 rounded-xl -z-10" />
                  )
                )}

                <div
                  className={`transition-transform duration-150 ${
                    item.vip
                      ? 'scale-110 text-amber-500 dark:text-amber-300'
                      : isActive
                        ? 'scale-110 text-emerald-600 dark:text-emerald-400'
                        : 'group-hover:scale-105'
                  }`}
                >
                  {item.icon}
                </div>

                <span className="text-[10px] sm:text-[11px] tracking-tight mt-1 leading-none font-bold whitespace-nowrap">
                  {item.label}
                </span>

                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-1" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export const BottomNav = React.memo(BottomNavComponent);
