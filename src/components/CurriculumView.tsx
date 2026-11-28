import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Lock,
  PlayCircle,
} from 'lucide-react';
import type { CEFRLevel, UserProgress } from '../types/curriculum';
import { FULL_CURRICULUM } from '../data/curriculumIndex';
import {
  getCurrentCEFRLevel,
  isLessonUnlocked,
  isLevelUnlocked,
  isModuleUnlocked,
} from '../utils/learningEngine';

interface CurriculumViewProps {
  progress: UserProgress;
  onOpenLesson: (lessonId: string) => void;
  onStartModuleQuiz: (moduleId: string) => void;
  onStartLevelExam: (level: CEFRLevel) => void;
  onStartPlacementTest: () => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  progress,
  onOpenLesson,
  onStartModuleQuiz,
  onStartLevelExam,
  onStartPlacementTest,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(() =>
    getCurrentCEFRLevel(progress)
  );

  const activeLevelData = FULL_CURRICULUM.find((c) => c.level === selectedLevel) ?? FULL_CURRICULUM[0];
  const levelUnlocked = isLevelUnlocked(progress, activeLevelData.level);
  const levelPassed = progress.passedLevelExamIds.includes(activeLevelData.level);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Parcours complet CECRL (A0 → B2)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Progression structurée par prérequis · Seuil de réussite configurable :{' '}
            <span className="font-mono tabular-nums">{progress.settings.passingScorePercent}%</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onStartPlacementTest}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Compass className="w-4 h-4 text-blue-600" aria-hidden="true" />
          <span>Passer le test de placement</span>
        </button>
      </div>

      {/* Interactive Level Tabs */}
      <div
        className="flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        role="tablist"
        aria-label="Niveaux CECRL"
      >
        {FULL_CURRICULUM.map((lvl) => {
          const unlocked = isLevelUnlocked(progress, lvl.level);
          const active = selectedLevel === lvl.level;
          const totalInLvl = lvl.modules.reduce((acc, m) => acc + m.lessons.length, 0);
          const doneInLvl = lvl.modules.reduce(
            (acc, m) =>
              acc + m.lessons.filter((l) => progress.completedLessonIds.includes(l.id)).length,
            0
          );

          return (
            <button
              key={lvl.level}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedLevel(lvl.level)}
              className={`flex-1 min-w-[110px] px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />}
              <span>{lvl.level}</span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {doneInLvl}/{totalInLvl}
              </span>
            </button>
          );
        })}
      </div>

      {/* Level Overview Card */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {activeLevelData.subtitle} · {levelUnlocked ? (levelPassed ? 'Validé' : 'Débloqué') : 'Verrouillé'}
          </p>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{activeLevelData.title}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
            {activeLevelData.description}
          </p>
        </div>

        <div className="shrink-0">
          {levelUnlocked ? (
            <button
              type="button"
              onClick={() => onStartLevelExam(activeLevelData.level)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-sm font-medium hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>
                {levelPassed
                  ? `Repasser l’examen ${activeLevelData.level}`
                  : `Examen final ${activeLevelData.level}`}
              </span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Réussissez le niveau précédent ou le test de placement</span>
            </div>
          )}
        </div>
      </div>

      {/* Modules & Lessons */}
      <div className="space-y-6">
        {activeLevelData.modules.map((mod) => {
          const modUnlocked = isModuleUnlocked(progress, FULL_CURRICULUM, mod.id);
          const modPassed = progress.passedModuleIds.includes(mod.id);
          const allLessonsDone = mod.lessons.every((l) =>
            progress.completedLessonIds.includes(l.id)
          );

          return (
            <section
              key={mod.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="p-5 md:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Module {mod.order} · {modPassed ? 'Test validé' : modUnlocked ? 'En cours' : 'Verrouillé'}
                  </p>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {mod.title}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{mod.description}</p>
                </div>

                <button
                  type="button"
                  disabled={!modUnlocked}
                  onClick={() => onStartModuleQuiz(mod.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  <span>{modPassed ? 'Refaire le quiz du module' : 'Quiz du module'}</span>
                </button>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {mod.lessons.map((lesson) => {
                  const unlocked = isLessonUnlocked(progress, FULL_CURRICULUM, lesson.id);
                  const completed = progress.completedLessonIds.includes(lesson.id);
                  const bestScore = progress.lessonScores[lesson.id];

                  return (
                    <div
                      key={lesson.id}
                      className="p-5 md:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div className="mt-0.5 shrink-0">
                          {completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-label="Leçon terminée" />
                          ) : unlocked ? (
                            <BookOpen className="w-5 h-5 text-blue-600" aria-label="Leçon débloquée" />
                          ) : (
                            <Lock className="w-5 h-5 text-slate-400" aria-label="Leçon verrouillée" />
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>Leçon {lesson.order}</span>
                            <span aria-hidden="true">·</span>
                            <span>{lesson.grammarTopic}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{lesson.durationMinutes} min</span>
                            {typeof bestScore === 'number' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                                  Meilleur score : {bestScore}%
                                </span>
                              </>
                            )}
                          </div>
                          <h5 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                            {lesson.title}
                          </h5>
                          <p className="text-sm text-slate-600 dark:text-slate-400">{lesson.subtitle}</p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => onOpenLesson(lesson.id)}
                          aria-label={
                            completed
                              ? `Réviser la leçon ${lesson.title}`
                              : unlocked
                                ? `Ouvrir la leçon ${lesson.title}`
                                : `Leçon verrouillée : ${lesson.title}`
                          }
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                            unlocked
                              ? completed
                                ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                              : 'border border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <PlayCircle className="w-4 h-4" aria-hidden="true" />
                          <span>{completed ? 'Réviser' : unlocked ? 'Étudier' : 'Verrouillée'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {allLessonsDone && !modPassed && (
                <div className="px-6 py-3 bg-blue-50 dark:bg-blue-950/30 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                  <p className="text-xs font-medium text-blue-900 dark:text-blue-200">
                    Toutes les leçons de ce module sont terminées ! Passez le quiz du module pour le valider officiellement.
                  </p>
                  <button
                    type="button"
                    onClick={() => onStartModuleQuiz(mod.id)}
                    className="text-xs font-semibold text-blue-700 dark:text-blue-300 underline whitespace-nowrap shrink-0"
                  >
                    Lancer maintenant
                  </button>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
