import { useEffect, useState } from 'react';
import { Award, X } from 'lucide-react';
import type {
  ActiveRoute,
  CEFRLevel,
  ExamResult,
  Lesson,
  UserProgress,
  UserSettings,
} from './types/curriculum';
import { findLessonById } from './data/curriculumIndex';
import {
  createInitialProgress,
  evaluateAchievements,
  recordQuizCompletion,
  reviewSRSCard,
  updateStreakAndDailyActivity,
} from './utils/learningEngine';
import { loadProgressSync, saveProgressSync } from './utils/storage';
import { Layout } from './components/Layout';
import { DashboardView } from './components/DashboardView';
import { CurriculumView } from './components/CurriculumView';
import { LessonView } from './components/LessonView';
import { StandaloneQuizHub } from './components/StandaloneQuizHub';
import type { QuizCompletionPayload } from './components/QuizEngine';
import { VocabularyView } from './components/VocabularyView';
import { SkillsLabView } from './components/SkillsLabView';
import { RevisionView } from './components/RevisionView';
import { ExamSimulatorView } from './components/ExamSimulatorView';
import { GamificationView, SettingsView } from './components/GamificationAndSettings';

interface QuizLaunchIntent {
  mode: 'placement' | 'module' | 'level_exam';
  targetId?: string;
}

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgressSync());
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('dashboard');
  const [activeLessonId, setActiveLessonId] = useState<string>('a0_l1');
  const [quizIntent, setQuizIntent] = useState<QuizLaunchIntent | null>(null);
  const [celebrationBanner, setCelebrationBanner] = useState<string | null>(null);

  useEffect(() => {
    saveProgressSync(progress);
  }, [progress]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.settings.theme === 'dark');
  }, [progress.settings.theme]);

  const showCelebration = (
    achievementTitles: string[],
    unlockedLevel: CEFRLevel | null
  ) => {
    const parts: string[] = [];
    if (unlockedLevel) {
      parts.push(`Niveau ${unlockedLevel} débloqué !`);
    }
    if (achievementTitles.length > 0) {
      parts.push(`Badge débloqué : ${achievementTitles.join(', ')}`);
    }
    if (parts.length > 0) {
      setCelebrationBanner(parts.join(' · '));
    }
  };

  const handleNavigate = (route: ActiveRoute) => {
    if (route !== 'quiz') {
      setQuizIntent(null);
    }
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setActiveRoute('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const handlePracticeComplete = (lessonId: string) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedPracticeLessonIds.includes(lessonId);
      const nextPractice = alreadyDone
        ? prev.completedPracticeLessonIds
        : [...prev.completedPracticeLessonIds, lessonId];
      const withActivity = updateStreakAndDailyActivity(
        {
          ...prev,
          completedPracticeLessonIds: nextPractice,
        },
        {
          xpEarned: alreadyDone ? 5 : 20,
          minutesStudied: 4,
        }
      );
      return evaluateAchievements(withActivity).updatedProgress;
    });
  };

  const handleFinalQuizComplete = (lesson: Lesson, payload: QuizCompletionPayload) => {
    let unlockedTitles: string[] = [];
    let unlockedLevel: CEFRLevel | null = null;

    setProgress((prev) => {
      const result = recordQuizCompletion(prev, {
        mode: 'lesson',
        targetId: lesson.id,
        title: `Quiz final — ${lesson.title}`,
        level: lesson.level,
        questions: payload.questions,
        answers: payload.answers,
        durationSeconds: payload.durationSeconds,
      });
      unlockedTitles = result.newlyUnlockedAchievements.map((a) => a.title);
      unlockedLevel = result.unlockedNextLevel;
      return result.updatedProgress;
    });

    showCelebration(unlockedTitles, unlockedLevel);
  };

  const handleAddVocabToSRS = (vocabId: string) => {
    setProgress((prev) => {
      if (prev.srsCards[vocabId]) return prev;
      const now = Date.now();
      return {
        ...prev,
        srsCards: {
          ...prev.srsCards,
          [vocabId]: {
            vocabId,
            intervalDays: 0,
            easeFactor: 2.5,
            repetitions: 0,
            lapses: 0,
            nextReviewAt: now,
            lastReviewedAt: now,
            status: 'learning',
          },
        },
      };
    });
  };

  const handleStandaloneQuizComplete = (
    mode: 'lesson' | 'module' | 'level_exam' | 'placement' | 'revision' | 'mistakes',
    targetId: string,
    title: string,
    level: CEFRLevel,
    payload: QuizCompletionPayload
  ) => {
    let unlockedTitles: string[] = [];
    let unlockedLevel: CEFRLevel | null = null;

    setProgress((prev) => {
      const result = recordQuizCompletion(prev, {
        mode,
        targetId,
        title,
        level,
        questions: payload.questions,
        answers: payload.answers,
        durationSeconds: payload.durationSeconds,
      });
      unlockedTitles = result.newlyUnlockedAchievements.map((a) => a.title);
      unlockedLevel = result.unlockedNextLevel;
      return result.updatedProgress;
    });

    showCelebration(unlockedTitles, unlockedLevel);
  };

  const handleReviewSRSCard = (
    vocabId: string,
    rating: 'again' | 'hard' | 'good' | 'easy'
  ) => {
    let unlockedTitles: string[] = [];
    setProgress((prev) => {
      const updatedCard = reviewSRSCard(prev.srsCards[vocabId], vocabId, rating);
      const next = updateStreakAndDailyActivity(
        {
          ...prev,
          srsCards: {
            ...prev.srsCards,
            [vocabId]: updatedCard,
          },
        },
        {
          xpEarned: rating === 'again' ? 2 : 6,
          minutesStudied: 1,
          wordsReviewed: 1,
        }
      );
      const ach = evaluateAchievements(next);
      unlockedTitles = ach.newlyUnlocked.map((a) => a.title);
      return ach.updatedProgress;
    });
    if (unlockedTitles.length > 0) {
      showCelebration(unlockedTitles, null);
    }
  };

  const handleSkillQuizComplete = (
    kind: 'listening' | 'reading',
    itemId: string,
    title: string,
    payload: QuizCompletionPayload
  ) => {
    let unlockedTitles: string[] = [];
    setProgress((prev) => {
      const result = recordQuizCompletion(prev, {
        mode: 'revision',
        targetId: itemId,
        title,
        level: 'A1',
        questions: payload.questions,
        answers: payload.answers,
        durationSeconds: payload.durationSeconds,
      });
      let next = result.updatedProgress;
      if (kind === 'listening' && !next.completedListeningIds.includes(itemId)) {
        next = {
          ...next,
          completedListeningIds: [...next.completedListeningIds, itemId],
        };
      }
      if (kind === 'reading' && !next.completedReadingIds.includes(itemId)) {
        next = {
          ...next,
          completedReadingIds: [...next.completedReadingIds, itemId],
        };
      }
      unlockedTitles = result.newlyUnlockedAchievements.map((a) => a.title);
      return next;
    });
    if (unlockedTitles.length > 0) {
      showCelebration(unlockedTitles, null);
    }
  };

  const handleWritingCompleted = (promptId: string) => {
    let unlockedTitles: string[] = [];
    setProgress((prev) => {
      const already = prev.completedWritingIds.includes(promptId);
      const next = updateStreakAndDailyActivity(
        {
          ...prev,
          completedWritingIds: already
            ? prev.completedWritingIds
            : [...prev.completedWritingIds, promptId],
        },
        {
          xpEarned: already ? 10 : 30,
          minutesStudied: 6,
        }
      );
      const ach = evaluateAchievements(next);
      unlockedTitles = ach.newlyUnlocked.map((a) => a.title);
      return ach.updatedProgress;
    });
    if (unlockedTitles.length > 0) {
      showCelebration(unlockedTitles, null);
    }
  };

  const handleRevisionQuizComplete = (
    mode: 'mistakes' | 'revision',
    title: string,
    payload: QuizCompletionPayload
  ) => {
    handleStandaloneQuizComplete(mode, `${mode}_${Date.now()}`, title, 'A1', payload);
  };

  const handleSaveExamResult = (result: ExamResult) => {
    let unlockedTitles: string[] = [];
    setProgress((prev) => {
      const next = updateStreakAndDailyActivity(
        {
          ...prev,
          examResults: [result, ...prev.examResults].slice(0, 50),
        },
        {
          xpEarned: result.passed ? 120 : 45,
          minutesStudied: 25,
        }
      );
      const ach = evaluateAchievements(next);
      unlockedTitles = ach.newlyUnlocked.map((a) => a.title);
      return ach.updatedProgress;
    });
    if (unlockedTitles.length > 0) {
      showCelebration(unlockedTitles, null);
    }
  };

  const handleUpdateSettings = (partial: Partial<UserSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    setCelebrationBanner(null);
    setActiveRoute('dashboard');
  };

  const activeLessonFound = findLessonById(activeLessonId);

  return (
    <Layout
      activeRoute={activeRoute}
      progress={progress}
      onNavigate={handleNavigate}
      onToggleTheme={handleToggleTheme}
    >
      {celebrationBanner && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{celebrationBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setCelebrationBanner(null)}
            aria-label="Fermer la notification"
            className="p-1 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeRoute === 'dashboard' && (
        <DashboardView
          progress={progress}
          onNavigate={handleNavigate}
          onOpenLesson={handleOpenLesson}
          onStartPlacementTest={() => {
            setQuizIntent({ mode: 'placement' });
            setActiveRoute('quiz');
          }}
        />
      )}

      {activeRoute === 'curriculum' && (
        <CurriculumView
          progress={progress}
          onOpenLesson={handleOpenLesson}
          onStartModuleQuiz={(moduleId) => {
            setQuizIntent({ mode: 'module', targetId: moduleId });
            setActiveRoute('quiz');
          }}
          onStartLevelExam={(level) => {
            setQuizIntent({ mode: 'level_exam', targetId: level });
            setActiveRoute('quiz');
          }}
          onStartPlacementTest={() => {
            setQuizIntent({ mode: 'placement' });
            setActiveRoute('quiz');
          }}
        />
      )}

      {activeRoute === 'lesson' && activeLessonFound && (
        <LessonView
          key={activeLessonFound.id}
          lesson={activeLessonFound}
          progress={progress}
          onBack={() => handleNavigate('curriculum')}
          onPracticeComplete={handlePracticeComplete}
          onFinalQuizComplete={handleFinalQuizComplete}
          onAddVocabToSRS={handleAddVocabToSRS}
        />
      )}

      {activeRoute === 'quiz' && (
        <StandaloneQuizHub
          key={`${quizIntent?.mode ?? 'hub'}_${quizIntent?.targetId ?? 'none'}`}
          progress={progress}
          initialMode={quizIntent?.mode ?? null}
          initialTargetId={quizIntent?.targetId ?? null}
          onQuizComplete={handleStandaloneQuizComplete}
          onNavigate={handleNavigate}
          onClearInitialIntent={() => setQuizIntent(null)}
        />
      )}

      {activeRoute === 'vocabulary' && (
        <VocabularyView progress={progress} onReviewCard={handleReviewSRSCard} />
      )}

      {activeRoute === 'skills' && (
        <SkillsLabView
          progress={progress}
          onUpdateRate={(rate) => handleUpdateSettings({ ttsRate: rate })}
          onSkillQuizComplete={handleSkillQuizComplete}
          onWritingCompleted={handleWritingCompleted}
        />
      )}

      {activeRoute === 'revision' && (
        <RevisionView
          progress={progress}
          onCompleteRevisionQuiz={handleRevisionQuizComplete}
          onOpenLesson={handleOpenLesson}
          onNavigateToVocab={() => handleNavigate('vocabulary')}
        />
      )}

      {activeRoute === 'exams' && (
        <ExamSimulatorView progress={progress} onSaveExamResult={handleSaveExamResult} />
      )}

      {activeRoute === 'gamification' && <GamificationView progress={progress} />}

      {activeRoute === 'settings' && (
        <SettingsView
          progress={progress}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
        />
      )}
    </Layout>
  );
}
