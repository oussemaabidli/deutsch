import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  FileCheck2,
  Flame,
  Headphones,
  LayoutDashboard,
  Layers,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import type { ActiveRoute, UserProgress } from '../types/curriculum';
import { getCurrentCEFRLevel } from '../utils/learningEngine';

interface LayoutProps {
  activeRoute: ActiveRoute;
  progress: UserProgress;
  onNavigate: (route: ActiveRoute) => void;
  onToggleTheme: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ActiveRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'curriculum', label: 'Parcours A0–B2', icon: BookOpen },
  { id: 'quiz', label: 'Quiz & Tests', icon: ClipboardCheck },
  { id: 'vocabulary', label: 'Vocabulaire', icon: Layers },
  { id: 'skills', label: 'Écoute & Lecture', icon: Headphones },
  { id: 'revision', label: 'Révision', icon: RefreshCw },
  { id: 'exams', label: 'Examens blancs', icon: FileCheck2 },
  { id: 'gamification', label: 'Succès & XP', icon: Trophy },
  { id: 'settings', label: 'Paramètres', icon: Settings },
];

const MOBILE_NAV_ITEMS: { id: ActiveRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Accueil', icon: LayoutDashboard },
  { id: 'curriculum', label: 'Leçons', icon: BookOpen },
  { id: 'vocabulary', label: 'Mots', icon: Layers },
  { id: 'revision', label: 'Réviser', icon: RefreshCw },
  { id: 'exams', label: 'Examens', icon: FileCheck2 },
];

const ROUTE_TITLES: Record<ActiveRoute, string> = {
  dashboard: 'Tableau de bord',
  curriculum: 'Parcours CECRL (A0 à B2)',
  lesson: 'Espace Leçon',
  quiz: 'Quiz & Évaluations',
  vocabulary: 'Vocabulaire & SRS',
  skills: 'Écoute, Lecture & Rédaction',
  revision: 'Révision intelligente',
  exams: 'Simulateur d’examens blancs',
  gamification: 'Succès, Défis & XP',
  settings: 'Profil & Paramètres',
};

export const Layout: React.FC<LayoutProps> = ({
  activeRoute,
  progress,
  onNavigate,
  onToggleTheme,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentLevel = getCurrentCEFRLevel(progress);

  const handleMobileSelect = (route: ActiveRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {/* Subtle German accent stripe */}
        <div className="h-1 w-full flex" aria-hidden="true">
          <div className="flex-1 bg-slate-900 dark:bg-slate-700" />
          <div className="flex-1 bg-red-600" />
          <div className="flex-1 bg-amber-500" />
        </div>

        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-left focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white font-display whitespace-nowrap">
              Deutsch Master
            </span>
          </button>
        </div>

        <nav aria-label="Navigation principale" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeRoute === item.id || (activeRoute === 'lesson' && item.id === 'curriculum');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
          <div className="flex items-center justify-between">
            <span>Niveau débloqué</span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">{currentLevel}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Expérience</span>
            <span className="font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
              {progress.xp} XP
            </span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu de navigation"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="lg:hidden text-base font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              Deutsch Master
            </span>
            <span className="hidden lg:inline text-sm font-semibold text-slate-900 dark:text-white truncate">
              {ROUTE_TITLES[activeRoute]}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                {progress.streakDays}j
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                {progress.xp} XP
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentLevel}</span>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                progress.settings.theme === 'dark'
                  ? 'Activer le mode clair'
                  : 'Activer le mode sombre'
              }
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {progress.settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6 md:py-8 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/50"
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                Deutsch Master
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fermer le menu"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Menu mobile complet" className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeRoute === item.id || (activeRoute === 'lesson' && item.id === 'curriculum');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigation mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-5"
      >
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeRoute === item.id || (activeRoute === 'lesson' && item.id === 'curriculum');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
