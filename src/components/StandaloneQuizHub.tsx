import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  FileCheck2,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import type { ActiveRoute, CEFRLevel, QuizQuestion, UserProgress } from '../types/curriculum';
import {
  FULL_CURRICULUM,
  getAllCurriculumQuestions,
  PLACEMENT_TEST_QUESTIONS,
} from '../data/curriculumIndex';
import {
  generateMistakesQuiz,
  isLessonUnlocked,
  isLevelUnlocked,
  isModuleUnlocked,
  prepareQuizQuestions,
} from '../utils/learningEngine';
import { QuizEngine, type QuizCompletionPayload } from './QuizEngine';

interface StandaloneQuizHubProps {
  progress: UserProgress;
  initialMode?: 'placement' | 'module' | 'level_exam' | null;
  initialTargetId?: string | null;
  onQuizComplete: (
    mode: 'lesson' | 'module' | 'level_exam' | 'placement' | 'revision' | 'mistakes',
    targetId: string,
    title: string,
    level: CEFRLevel,
    payload: QuizCompletionPayload
  ) => void;
  onNavigate: (route: ActiveRoute) => void;
  onClearInitialIntent: () => void;
}

export const StandaloneQuizHub: React.FC<StandaloneQuizHubProps> = ({
  progress,
  initialMode,
  initialTargetId,
  onQuizComplete,
  onNavigate,
  onClearInitialIntent,
}) => {
  const [activeSession, setActiveSession] = useState<{
    mode: 'lesson' | 'module' | 'level_exam' | 'placement' | 'revision' | 'mistakes';
    targetId: string;
    title: string;
    level: CEFRLevel;
    questions: QuizQuestion[];
  } | null>(() => {
    if (initialMode === 'placement') {
      return {
        mode: 'placement',
        targetId: 'placement_a0_b2',
        title: 'Test de placement CECRL (A0–B2)',
        level: 'A0',
        questions: PLACEMENT_TEST_QUESTIONS,
      };
    }
    if (initialMode === 'module' && initialTargetId) {
      for (const lvl of FULL_CURRICULUM) {
        const mod = lvl.modules.find((m) => m.id === initialTargetId);
        if (mod) {
          return {
            mode: 'module',
            targetId: mod.id,
            title: `Quiz de module — ${mod.title}`,
            level: lvl.level,
            questions: mod.moduleQuiz,
          };
        }
      }
    }
    if (initialMode === 'level_exam' && initialTargetId) {
      const lvl = FULL_CURRICULUM.find((c) => c.level === initialTargetId);
      if (lvl) {
        return {
          mode: 'level_exam',
          targetId: `${lvl.level}_exam`,
          title: `Examen de validation du niveau ${lvl.level}`,
          level: lvl.level,
          questions: lvl.levelExam,
        };
      }
    }
    return null;
  });

  const [selectedLessonId, setSelectedLessonId] = useState<string>('a0_l1');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('a0_m1');
  const [selectedExamLevel, setSelectedExamLevel] = useState<CEFRLevel>('A0');

  const unlockedLessons = FULL_CURRICULUM.flatMap((lvl) =>
    lvl.modules.flatMap((m) =>
      m.lessons.filter((l) => isLessonUnlocked(progress, FULL_CURRICULUM, l.id))
    )
  );
  const unlockedModules = FULL_CURRICULUM.flatMap((lvl) =>
    lvl.modules.filter((m) => isModuleUnlocked(progress, FULL_CURRICULUM, m.id))
  );
  const unlockedLevels = FULL_CURRICULUM.filter((lvl) =>
    isLevelUnlocked(progress, lvl.level)
  );

  if (activeSession) {
    return (
      <QuizEngine
        title={activeSession.title}
        subtitle={`Niveau ${activeSession.level} · Seuil de réussite : ${progress.settings.passingScorePercent}%`}
        rawQuestions={activeSession.questions}
        passingPercent={
          activeSession.mode === 'placement' ? 40 : progress.settings.passingScorePercent
        }
        ttsRate={progress.settings.ttsRate}
        showDerjaHints={progress.settings.showDerjaByDefault}
        onComplete={(payload) =>
          onQuizComplete(
            activeSession.mode,
            activeSession.targetId,
            activeSession.title,
            activeSession.level,
            payload
          )
        }
        onCancel={() => {
          setActiveSession(null);
          onClearInitialIntent();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Centre de Quiz & Tests CECRL
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Choisissez parmi les 6 modes d’évaluation pour tester vos acquis, débloquer des niveaux ou corriger vos erreurs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* 1. Quiz de leçon */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <BookOpen className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">1. Quiz de leçon</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Rejouez rapidement le quiz de 10 questions d’une leçon débloquée.
            </p>
            <label htmlFor="quiz-lesson-select" className="sr-only">
              Choisir une leçon
            </label>
            <select
              id="quiz-lesson-select"
              value={selectedLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              {unlockedLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.level} · {l.title}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              const target =
                unlockedLessons.find((l) => l.id === selectedLessonId) ?? unlockedLessons[0];
              if (!target) return;
              setActiveSession({
                mode: 'lesson',
                targetId: target.id,
                title: `Quiz de leçon — ${target.title}`,
                level: target.level,
                questions: target.finalQuiz,
              });
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lancer</span>
          </button>
        </div>

        {/* 2. Quiz de module */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <Award className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">2. Quiz de module</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Validez un module complet pour débloquer le module suivant.
            </p>
            <label htmlFor="quiz-module-select" className="sr-only">
              Choisir un module
            </label>
            <select
              id="quiz-module-select"
              value={selectedModuleId}
              onChange={(e) => setSelectedModuleId(e.target.value)}
              className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              {unlockedModules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.level} · {m.title}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              const target =
                unlockedModules.find((m) => m.id === selectedModuleId) ?? unlockedModules[0];
              if (!target) return;
              setActiveSession({
                mode: 'module',
                targetId: target.id,
                title: `Quiz de module — ${target.title}`,
                level: target.level,
                questions: target.moduleQuiz,
              });
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lancer</span>
          </button>
        </div>

        {/* 3. Test de niveau / Placement */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <Compass className="w-5 h-5 text-amber-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              3. Test de niveau & Passage
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Évaluez votre niveau global A0–B2 pour débloquer votre palier, ou passez l’examen d’un niveau.
            </p>
            <label htmlFor="quiz-level-select" className="sr-only">
              Examen de niveau
            </label>
            <select
              id="quiz-level-select"
              value={selectedExamLevel}
              onChange={(e) => setSelectedExamLevel(e.target.value as CEFRLevel)}
              className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            >
              {unlockedLevels.map((lvl) => (
                <option key={lvl.level} value={lvl.level}>
                  Examen final {lvl.level}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setActiveSession({
                  mode: 'placement',
                  targetId: 'placement_a0_b2',
                  title: 'Test de placement CECRL (A0–B2)',
                  level: 'A0',
                  questions: PLACEMENT_TEST_QUESTIONS,
                })
              }
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Placement
            </button>
            <button
              type="button"
              onClick={() => {
                const lvl = unlockedLevels.find((l) => l.level === selectedExamLevel) ?? unlockedLevels[0];
                setActiveSession({
                  mode: 'level_exam',
                  targetId: `${lvl.level}_exam`,
                  title: `Examen de niveau ${lvl.level}`,
                  level: lvl.level,
                  questions: lvl.levelExam,
                });
              }}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold"
            >
              Examen {selectedExamLevel}
            </button>
          </div>
        </div>

        {/* 4. Révision générale */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <RefreshCw className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              4. Révision générale
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              12 questions aléatoires mélangées à travers tous vos niveaux débloqués.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const pool = prepareQuizQuestions(getAllCurriculumQuestions(), 12);
              setActiveSession({
                mode: 'revision',
                targetId: 'general_revision',
                title: 'Quiz de révision générale',
                level: unlockedLevels[unlockedLevels.length - 1]?.level ?? 'A0',
                questions: pool,
              });
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Démarrer 12 questions</span>
          </button>
        </div>

        {/* 5. Examens blancs */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <FileCheck2 className="w-5 h-5 text-indigo-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5. Examens blancs A1–B2
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Simulations chronométrées complètes : Lesen, Hören, Schreiben et Sprechen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('exams')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <span>Ouvrir le simulateur</span>
          </button>
        </div>

        {/* 6. Quiz sur les erreurs */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <RotateCcw className="w-5 h-5 text-red-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6. Quiz sur les erreurs
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Cible uniquement les questions que vous avez précédemment manquées ({progress.mistakes.filter((m) => !m.resolved).length} en attente).
            </p>
          </div>
          <button
            type="button"
            disabled={progress.mistakes.length === 0}
            onClick={() => {
              const qs = generateMistakesQuiz(progress, 10);
              if (qs.length === 0) return;
              setActiveSession({
                mode: 'mistakes',
                targetId: 'mistakes_custom',
                title: 'Quiz personnalisé sur mes erreurs',
                level: unlockedLevels[unlockedLevels.length - 1]?.level ?? 'A0',
                questions: qs,
              });
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Corriger mes erreurs</span>
          </button>
        </div>
      </div>
    </div>
  );
};
