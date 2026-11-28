import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Lock,
  Target,
} from 'lucide-react';
import type { ActiveRoute, CEFRLevel, UserProgress } from '../types/curriculum';
import { FULL_CURRICULUM } from '../data/curriculumIndex';
import {
  CEFR_ORDER,
  getCurrentCEFRLevel,
  getLearnedVocabCount,
  getOverallCurriculumProgress,
  getQuizAverage,
  getRecommendedNextLesson,
  getTodayDateString,
  getTotalStudyMinutes,
  getUserRankTitle,
  getWeakTopics,
  isLevelUnlocked,
} from '../utils/learningEngine';

interface DashboardViewProps {
  progress: UserProgress;
  onNavigate: (route: ActiveRoute) => void;
  onOpenLesson: (lessonId: string) => void;
  onStartPlacementTest: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  onNavigate,
  onOpenLesson,
  onStartPlacementTest,
}) => {
  const currentLevel = getCurrentCEFRLevel(progress);
  const overview = getOverallCurriculumProgress(progress, FULL_CURRICULUM);
  const nextLesson = getRecommendedNextLesson(progress, FULL_CURRICULUM);
  const quizAvg = getQuizAverage(progress);
  const totalMinutes = getTotalStudyMinutes(progress);
  const learnedWords = getLearnedVocabCount(progress);
  const weakTopics = getWeakTopics(progress);
  const { rank, nextRankXp } = getUserRankTitle(progress.xp);

  // Build last 7 days activity chart data strictly from real dailyActivity logs
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = getTodayDateString(d);
    const label = d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');
    const log = progress.dailyActivity[key];
    return {
      date: key,
      label,
      minutes: log?.minutesStudied ?? 0,
      xp: log?.xpEarned ?? 0,
    };
  });
  const maxMinutes = Math.max(progress.settings.dailyStudyMinutesTarget || 20, ...last7Days.map((d) => d.minutes));

  const todayKey = getTodayDateString();
  const todayActivity = progress.dailyActivity[todayKey];
  const todayMinutes = todayActivity?.minutesStudied ?? 0;
  const todayWords = todayActivity?.wordsReviewed ?? 0;

  const dailyMissions = [
    {
      id: 'm_study',
      title: `Étudier ${progress.settings.dailyStudyMinutesTarget} minutes aujourd’hui`,
      current: todayMinutes,
      target: progress.settings.dailyStudyMinutesTarget,
      done: todayMinutes >= progress.settings.dailyStudyMinutesTarget,
    },
    {
      id: 'm_vocab',
      title: `Réviser ${progress.settings.dailyVocabTarget} cartes de vocabulaire`,
      current: todayWords,
      target: progress.settings.dailyVocabTarget,
      done: todayWords >= progress.settings.dailyVocabTarget,
    },
    {
      id: 'm_lesson',
      title: 'Compléter 1 leçon aujourd’hui',
      current: todayActivity?.lessonsCompleted ?? 0,
      target: 1,
      done: (todayActivity?.lessonsCompleted ?? 0) >= 1,
    },
  ];

  const levelDescriptions: Record<CEFRLevel, string> = {
    A0: 'Alphabet & bases',
    A1: 'Débutant',
    A2: 'Élémentaire',
    B1: 'Intermédiaire',
    B2: 'Indépendant',
  };

  return (
    <div className="space-y-8">
      {/* Primary Focus Hero / Next Recommended Action */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Niveau actuel {currentLevel} · {rank} · {progress.xp} XP
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Bienvenue, {progress.settings.userName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Objectif : {progress.settings.learningGoal}.{' '}
              {nextLesson
                ? `Prochaine étape recommandée : ${nextLesson.lessonTitle} (${nextLesson.level} · ${nextLesson.moduleTitle}).`
                : 'Vous avez complété l’ensemble du parcours disponible !'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {nextLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson.lessonId)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <span>
                  {overview.completedLessons === 0 ? 'Commencer la leçon 1' : 'Continuer ma leçon'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onStartPlacementTest}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Test de niveau</span>
            </button>
          </div>
        </div>

        {/* Visual CEFR Roadmap A0 -> B2 */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Feuille de route CECRL (A0 → B2)
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Progression globale : {overview.percent}% ({overview.completedLessons}/{overview.totalLessons} leçons)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {CEFR_ORDER.map((lvl) => {
              const unlocked = isLevelUnlocked(progress, lvl);
              const stats = overview.byLevel[lvl] ?? { completed: 0, total: 0, percent: 0 };
              const isCurrent = lvl === currentLevel;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onNavigate('curriculum')}
                  className={`p-4 rounded-lg border text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    lvl === 'B2' ? 'col-span-2 sm:col-span-1' : ''
                  } ${
                    isCurrent
                      ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                      : unlocked
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-slate-300'
                        : 'border-slate-200 dark:border-slate-800 opacity-70 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-slate-900 dark:text-white">{lvl}</span>
                    {unlocked ? (
                      stats.percent === 100 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-label="Complété" />
                      ) : (
                        <span className="text-xs font-mono tabular-nums text-blue-700 dark:text-blue-400">
                          {stats.percent}%
                        </span>
                      )
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400 shrink-0" aria-label="Verrouillé" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{levelDescriptions[lvl]}</p>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all"
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real Computed KPI Strip */}
      <section aria-label="Statistiques d'apprentissage" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Leçons terminées</span>
            <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {overview.completedLessons}{' '}
            <span className="text-sm font-normal text-slate-500">/ {overview.totalLessons}</span>
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Moyenne aux quiz</span>
            <GraduationCap className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {progress.quizAttempts.length > 0 ? `${quizAvg}%` : '—'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {progress.quizAttempts.length} quiz réalisé(s)
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Vocabulaire maîtrisé</span>
            <Target className="w-4 h-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {learnedWords} <span className="text-sm font-normal text-slate-500">mots</span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Temps total : {totalMinutes} min
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Série quotidienne</span>
            <Flame className="w-4 h-4 text-red-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {progress.streakDays} <span className="text-sm font-normal text-slate-500">jour(s)</span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Prochain rang : {nextRankXp} XP
          </p>
        </div>
      </section>

      {/* Weekly Activity Chart + Missions & Weak Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <section className="lg:col-span-2 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Activité des 7 derniers jours
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Minutes d’étude enregistrées · Objectif : {progress.settings.dailyStudyMinutesTarget} min/jour
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Aujourd’hui : {todayMinutes} min
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {last7Days.map((day) => {
              const heightPct = Math.max(6, Math.round((day.minutes / maxMinutes) * 100));
              const metGoal = day.minutes >= progress.settings.dailyStudyMinutesTarget;
              return (
                <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {day.minutes > 0 ? `${day.minutes}m` : '0'}
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end rounded-md overflow-hidden border-b border-slate-200 dark:border-slate-700">
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        metGoal
                          ? 'bg-emerald-600'
                          : day.minutes > 0
                            ? 'bg-blue-600'
                            : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                      style={{ height: `${day.minutes > 0 ? heightPct : 3}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400 capitalize">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Daily Missions & Weak Topics */}
        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Missions du jour</h3>
              <button
                type="button"
                onClick={() => onNavigate('gamification')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                Voir succès
              </button>
            </div>
            <div className="space-y-3">
              {dailyMissions.map((m) => (
                <div key={m.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">{m.title}</span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {Math.min(m.current, m.target)}/{m.target}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${m.done ? 'bg-emerald-600' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              Points grammaticaux à renforcer
            </h3>
            {weakTopics.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aucun point faible détecté pour le moment. Réalisez des quiz pour analyser vos besoins ciblés.
              </p>
            ) : (
              <div className="space-y-2">
                {weakTopics.slice(0, 3).map((topic) => (
                  <div
                    key={topic}
                    className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-300 py-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{topic}</span>
                    </span>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => onNavigate('revision')}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ouvrir l’espace Révision</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
