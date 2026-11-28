import type {
  Achievement,
  CEFRLevel,
  ExamResult,
  LevelCurriculum,
  MistakeRecord,
  QuizAttempt,
  QuizQuestion,
  SRSCardState,
  UserProgress,
  UserSettings,
  WritingPrompt,
} from '../types/curriculum';

export const CEFR_ORDER: CEFRLevel[] = ['A0', 'A1', 'A2', 'B1', 'B2'];

export const ACHIEVEMENTS_CATALOG: Achievement[] = [
  {
    id: 'first_lesson',
    title: 'Premier pas en allemand',
    description: 'Terminer votre toute première leçon complète.',
    xpReward: 50,
    category: 'progression',
  },
  {
    id: 'five_lessons',
    title: 'Apprenti régulier',
    description: 'Compléter 5 leçons avec succès.',
    xpReward: 100,
    category: 'progression',
  },
  {
    id: 'words_25',
    title: 'Premiers 25 mots',
    description: 'Maîtriser 25 mots ou expressions dans le système SRS.',
    xpReward: 75,
    category: 'vocabulaire',
  },
  {
    id: 'words_100',
    title: '100 mots allemands',
    description: 'Maîtriser 100 mots allemands en mémoire longue durée.',
    xpReward: 250,
    category: 'vocabulaire',
  },
  {
    id: 'streak_7',
    title: 'Série de 7 jours',
    description: 'Étudier l’allemand pendant 7 jours consécutifs.',
    xpReward: 200,
    category: 'regularite',
  },
  {
    id: 'quiz_perfect',
    title: 'Sans faute',
    description: 'Obtenir 100 % à un quiz de leçon ou d’examen.',
    xpReward: 120,
    category: 'excellence',
  },
  {
    id: 'level_a0',
    title: 'Fondations A0 validées',
    description: 'Réussir l’examen de passage A0 vers A1.',
    xpReward: 150,
    category: 'progression',
  },
  {
    id: 'level_a1',
    title: 'Niveau A1 validé',
    description: 'Compléter et réussir l’examen final du niveau A1.',
    xpReward: 300,
    category: 'progression',
  },
  {
    id: 'level_a2',
    title: 'Niveau A2 validé',
    description: 'Compléter et réussir l’examen final du niveau A2.',
    xpReward: 400,
    category: 'progression',
  },
  {
    id: 'level_b1',
    title: 'Niveau B1 validé',
    description: 'Compléter et réussir l’examen final du niveau B1.',
    xpReward: 500,
    category: 'progression',
  },
  {
    id: 'level_b2',
    title: 'Maître B2',
    description: 'Atteindre et valider la maîtrise complète du niveau B2.',
    xpReward: 750,
    category: 'excellence',
  },
];

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(now: Date = new Date()): string {
  const d = new Date(now.getTime());
  d.setDate(d.getDate() - 1);
  return getTodayDateString(d);
}

export const DEFAULT_SETTINGS: UserSettings = {
  userName: 'Apprenant',
  learningGoal: 'Atteindre le niveau B2 pour étudier ou travailler en Allemagne',
  dailyStudyMinutesTarget: 20,
  dailyVocabTarget: 15,
  passingScorePercent: 80,
  showDerjaByDefault: true,
  theme: 'light',
  studyRemindersEnabled: false,
  ttsRate: 1,
};

export function createInitialProgress(): UserProgress {
  return {
    completedPracticeLessonIds: [],
    completedLessonIds: [],
    passedModuleIds: [],
    unlockedLevels: ['A0'],
    passedLevelExamIds: [],
    lessonScores: {},
    quizAttempts: [],
    examResults: [],
    mistakes: [],
    srsCards: {},
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    dailyActivity: {},
    unlockedAchievementIds: [],
    completedMissionIdsToday: { date: getTodayDateString(), ids: [] },
    completedWritingIds: [],
    completedReadingIds: [],
    completedListeningIds: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function normalizeGermanAnswer(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.,!?;:"'«»„“]+$/g, '')
    .replace(/^[.,!?;:"'«»„“]+/g, '')
    .trim()
    .toLowerCase();
}

export function checkQuestionAnswer(question: QuizQuestion, userAnswer: string): boolean {
  const normalizedUser = normalizeGermanAnswer(userAnswer);
  if (!normalizedUser) return false;

  const normalizedCorrect = normalizeGermanAnswer(question.correctAnswer);
  if (normalizedUser === normalizedCorrect) return true;

  if (question.acceptedAnswers && question.acceptedAnswers.length > 0) {
    return question.acceptedAnswers.some((alt) => normalizeGermanAnswer(alt) === normalizedUser);
  }
  return false;
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function prepareQuizQuestions(
  questions: QuizQuestion[],
  limit?: number,
  rng: () => number = Math.random
): QuizQuestion[] {
  const uniqueMap = new Map<string, QuizQuestion>();
  for (const q of questions) {
    if (!uniqueMap.has(q.id)) {
      uniqueMap.set(q.id, q);
    }
  }
  const randomized = shuffleArray(Array.from(uniqueMap.values()), rng).map((q) => {
    if (
      q.options &&
      q.options.length > 1 &&
      q.type !== 'true_false' &&
      q.type !== 'article_selection'
    ) {
      return { ...q, options: shuffleArray(q.options, rng) };
    }
    if (q.wordBank && q.wordBank.length > 1) {
      return { ...q, wordBank: shuffleArray(q.wordBank, rng) };
    }
    return q;
  });

  if (typeof limit === 'number' && limit > 0) {
    return randomized.slice(0, limit);
  }
  return randomized;
}

export function getNextLevel(level: CEFRLevel): CEFRLevel | null {
  const idx = CEFR_ORDER.indexOf(level);
  if (idx === -1 || idx >= CEFR_ORDER.length - 1) return null;
  return CEFR_ORDER[idx + 1];
}

export function isLevelUnlocked(progress: UserProgress, level: CEFRLevel): boolean {
  return progress.unlockedLevels.includes(level);
}

export function isLessonUnlocked(
  progress: UserProgress,
  curriculum: LevelCurriculum[],
  lessonId: string
): boolean {
  for (const lvl of curriculum) {
    for (let mIdx = 0; mIdx < lvl.modules.length; mIdx++) {
      const mod = lvl.modules[mIdx];
      const lIdx = mod.lessons.findIndex((l) => l.id === lessonId);
      if (lIdx !== -1) {
        if (!isLevelUnlocked(progress, lvl.level)) return false;
        // First lesson of first module in an unlocked level is always unlocked
        if (mIdx === 0 && lIdx === 0) return true;
        // If previous lesson in the same module is completed, unlocked
        if (lIdx > 0) {
          const prevLesson = mod.lessons[lIdx - 1];
          return progress.completedLessonIds.includes(prevLesson.id);
        }
        // First lesson of subsequent module: previous module must be passed OR all its lessons completed
        const prevModule = lvl.modules[mIdx - 1];
        return (
          progress.passedModuleIds.includes(prevModule.id) ||
          prevModule.lessons.every((l) => progress.completedLessonIds.includes(l.id))
        );
      }
    }
  }
  return false;
}

export function isModuleUnlocked(
  progress: UserProgress,
  curriculum: LevelCurriculum[],
  moduleId: string
): boolean {
  for (const lvl of curriculum) {
    const mIdx = lvl.modules.findIndex((m) => m.id === moduleId);
    if (mIdx !== -1) {
      if (!isLevelUnlocked(progress, lvl.level)) return false;
      if (mIdx === 0) return true;
      const prevModule = lvl.modules[mIdx - 1];
      return (
        progress.passedModuleIds.includes(prevModule.id) ||
        prevModule.lessons.every((l) => progress.completedLessonIds.includes(l.id))
      );
    }
  }
  return false;
}

export function getCurrentCEFRLevel(progress: UserProgress): CEFRLevel {
  for (let i = CEFR_ORDER.length - 1; i >= 0; i--) {
    if (progress.unlockedLevels.includes(CEFR_ORDER[i])) {
      return CEFR_ORDER[i];
    }
  }
  return 'A0';
}

export function getOverallCurriculumProgress(
  progress: UserProgress,
  curriculum: LevelCurriculum[]
): {
  completedLessons: number;
  totalLessons: number;
  percent: number;
  byLevel: Record<CEFRLevel, { completed: number; total: number; percent: number }>;
} {
  let completedLessons = 0;
  let totalLessons = 0;
  const byLevel = {} as Record<CEFRLevel, { completed: number; total: number; percent: number }>;

  for (const lvl of curriculum) {
    let lvlTotal = 0;
    let lvlCompleted = 0;
    for (const mod of lvl.modules) {
      for (const lesson of mod.lessons) {
        lvlTotal++;
        totalLessons++;
        if (progress.completedLessonIds.includes(lesson.id)) {
          lvlCompleted++;
          completedLessons++;
        }
      }
    }
    byLevel[lvl.level] = {
      completed: lvlCompleted,
      total: lvlTotal,
      percent: lvlTotal > 0 ? Math.round((lvlCompleted / lvlTotal) * 100) : 0,
    };
  }

  return {
    completedLessons,
    totalLessons,
    percent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    byLevel,
  };
}

export function getRecommendedNextLesson(
  progress: UserProgress,
  curriculum: LevelCurriculum[]
): { level: CEFRLevel; moduleTitle: string; lessonId: string; lessonTitle: string } | null {
  for (const lvl of curriculum) {
    if (!isLevelUnlocked(progress, lvl.level)) continue;
    for (const mod of lvl.modules) {
      for (const lesson of mod.lessons) {
        if (!progress.completedLessonIds.includes(lesson.id)) {
          return {
            level: lvl.level,
            moduleTitle: mod.title,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
          };
        }
      }
    }
  }
  const lastLvl = curriculum[curriculum.length - 1];
  const lastMod = lastLvl?.modules[lastLvl.modules.length - 1];
  const lastLesson = lastMod?.lessons[lastMod.lessons.length - 1];
  if (!lastLvl || !lastMod || !lastLesson) return null;
  return {
    level: lastLvl.level,
    moduleTitle: lastMod.title,
    lessonId: lastLesson.id,
    lessonTitle: lastLesson.title,
  };
}

export function reviewSRSCard(
  existing: SRSCardState | undefined,
  vocabId: string,
  rating: 'again' | 'hard' | 'good' | 'easy',
  nowMs: number = Date.now()
): SRSCardState {
  const prev: SRSCardState = existing ?? {
    vocabId,
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
    lapses: 0,
    nextReviewAt: nowMs,
    lastReviewedAt: nowMs,
    status: 'new',
  };

  let { intervalDays, easeFactor, repetitions, lapses } = prev;
  let status: SRSCardState['status'] = 'learning';

  if (rating === 'again') {
    repetitions = 0;
    lapses += 1;
    intervalDays = 0;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    status = 'difficult';
  } else if (rating === 'hard') {
    repetitions = Math.max(1, repetitions);
    intervalDays = intervalDays === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
    status = 'difficult';
  } else if (rating === 'good') {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 3;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
    status = intervalDays >= 3 ? 'known' : 'learning';
  } else {
    // easy
    if (repetitions === 0) intervalDays = 4;
    else if (repetitions === 1) intervalDays = 7;
    else intervalDays = Math.round(intervalDays * easeFactor * 1.3);
    repetitions += 1;
    easeFactor = Math.min(3.0, Number((easeFactor + 0.15).toFixed(2)));
    status = 'known';
  }

  const nextReviewAt =
    rating === 'again'
      ? nowMs + 10 * 60 * 1000 // 10 minutes
      : nowMs + intervalDays * 24 * 60 * 60 * 1000;

  return {
    vocabId,
    intervalDays,
    easeFactor,
    repetitions,
    lapses,
    nextReviewAt,
    lastReviewedAt: nowMs,
    status,
  };
}

export function getTopicMasteryStats(progress: UserProgress): {
  topic: string;
  correct: number;
  total: number;
  masteryPercent: number;
}[] {
  const map = new Map<string, { correct: number; total: number }>();

  for (const attempt of progress.quizAttempts) {
    for (const [topic, stats] of Object.entries(attempt.topicBreakdown)) {
      const prev = map.get(topic) ?? { correct: 0, total: 0 };
      map.set(topic, {
        correct: prev.correct + stats.correct,
        total: prev.total + stats.total,
      });
    }
  }

  return Array.from(map.entries())
    .map(([topic, { correct, total }]) => ({
      topic,
      correct,
      total,
      masteryPercent: total > 0 ? Math.round((correct / total) * 100) : 0,
    }))
    .sort((a, b) => a.masteryPercent - b.masteryPercent);
}

export function getWeakTopics(progress: UserProgress, thresholdPercent: number = 75): string[] {
  return getTopicMasteryStats(progress)
    .filter((t) => t.total >= 2 && t.masteryPercent < thresholdPercent)
    .map((t) => t.topic);
}

export function generateMistakesQuiz(
  progress: UserProgress,
  maxQuestions: number = 10
): QuizQuestion[] {
  const unresolved = progress.mistakes.filter((m) => !m.resolved);
  const pool = unresolved.length > 0 ? unresolved : progress.mistakes;
  const uniqueByQuestionId = new Map<string, QuizQuestion>();
  for (const m of pool) {
    if (!uniqueByQuestionId.has(m.questionId)) {
      uniqueByQuestionId.set(m.questionId, m.questionSnapshot);
    }
  }
  return prepareQuizQuestions(Array.from(uniqueByQuestionId.values()), maxQuestions);
}

export function updateStreakAndDailyActivity(
  progress: UserProgress,
  additions: {
    xpEarned?: number;
    minutesStudied?: number;
    lessonsCompleted?: number;
    wordsReviewed?: number;
  },
  now: Date = new Date()
): UserProgress {
  const today = getTodayDateString(now);
  const yesterday = getYesterdayDateString(now);

  let streakDays = progress.streakDays;
  if (progress.lastActiveDate === today) {
    streakDays = Math.max(1, streakDays);
  } else if (progress.lastActiveDate === yesterday) {
    streakDays = streakDays + 1;
  } else {
    streakDays = 1;
  }

  const prevDay = progress.dailyActivity[today] ?? {
    date: today,
    minutesStudied: 0,
    xpEarned: 0,
    lessonsCompleted: 0,
    wordsReviewed: 0,
  };

  const updatedDay = {
    date: today,
    minutesStudied: prevDay.minutesStudied + (additions.minutesStudied ?? 0),
    xpEarned: prevDay.xpEarned + (additions.xpEarned ?? 0),
    lessonsCompleted: prevDay.lessonsCompleted + (additions.lessonsCompleted ?? 0),
    wordsReviewed: prevDay.wordsReviewed + (additions.wordsReviewed ?? 0),
  };

  return {
    ...progress,
    xp: progress.xp + (additions.xpEarned ?? 0),
    streakDays,
    lastActiveDate: today,
    dailyActivity: {
      ...progress.dailyActivity,
      [today]: updatedDay,
    },
  };
}

export function evaluateAchievements(progress: UserProgress): {
  updatedProgress: UserProgress;
  newlyUnlocked: Achievement[];
} {
  const knownVocabCount = Object.values(progress.srsCards).filter(
    (c) => c.status === 'known'
  ).length;
  const hasPerfectQuiz = progress.quizAttempts.some((a) => a.scorePercent === 100);

  const checks: Record<string, boolean> = {
    first_lesson: progress.completedLessonIds.length >= 1,
    five_lessons: progress.completedLessonIds.length >= 5,
    words_25: knownVocabCount >= 25,
    words_100: knownVocabCount >= 100,
    streak_7: progress.streakDays >= 7,
    quiz_perfect: hasPerfectQuiz,
    level_a0: progress.passedLevelExamIds.includes('A0') || progress.unlockedLevels.includes('A1'),
    level_a1: progress.passedLevelExamIds.includes('A1'),
    level_a2: progress.passedLevelExamIds.includes('A2'),
    level_b1: progress.passedLevelExamIds.includes('B1'),
    level_b2: progress.passedLevelExamIds.includes('B2'),
  };

  const newlyUnlocked: Achievement[] = [];
  let bonusXp = 0;
  const nextUnlockedIds = new Set(progress.unlockedAchievementIds);

  for (const ach of ACHIEVEMENTS_CATALOG) {
    if (checks[ach.id] && !nextUnlockedIds.has(ach.id)) {
      nextUnlockedIds.add(ach.id);
      newlyUnlocked.push(ach);
      bonusXp += ach.xpReward;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { updatedProgress: progress, newlyUnlocked: [] };
  }

  return {
    newlyUnlocked,
    updatedProgress: {
      ...progress,
      xp: progress.xp + bonusXp,
      unlockedAchievementIds: Array.from(nextUnlockedIds),
    },
  };
}

export function recordQuizCompletion(
  progress: UserProgress,
  params: {
    mode: QuizAttempt['mode'];
    targetId: string;
    title: string;
    level: CEFRLevel;
    questions: QuizQuestion[];
    answers: Record<string, string>;
    durationSeconds: number;
  },
  now: Date = new Date()
): {
  updatedProgress: UserProgress;
  attempt: QuizAttempt;
  newlyUnlockedAchievements: Achievement[];
  unlockedNextLevel: CEFRLevel | null;
} {
  const passingThreshold = progress.settings.passingScorePercent || 80;
  let correctCount = 0;
  const topicBreakdown: Record<string, { correct: number; total: number }> = {};
  const newMistakes: MistakeRecord[] = [];
  const resolvedQuestionIds = new Set<string>();

  for (const q of params.questions) {
    const userAnswer = params.answers[q.id] ?? '';
    const isCorrect = checkQuestionAnswer(q, userAnswer);
    const topicEntry = topicBreakdown[q.topic] ?? { correct: 0, total: 0 };
    topicEntry.total += 1;
    if (isCorrect) {
      correctCount += 1;
      topicEntry.correct += 1;
      resolvedQuestionIds.add(q.id);
    } else {
      newMistakes.push({
        id: `${q.id}_${now.getTime()}`,
        questionId: q.id,
        topic: q.topic,
        prompt: q.prompt,
        userAnswer: userAnswer || '(aucune réponse)',
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        timestamp: now.getTime(),
        resolved: false,
        questionSnapshot: q,
      });
    }
    topicBreakdown[q.topic] = topicEntry;
  }

  const totalCount = params.questions.length;
  const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const passed = scorePercent >= passingThreshold;

  const attempt: QuizAttempt = {
    id: `attempt_${params.targetId}_${now.getTime()}`,
    mode: params.mode,
    targetId: params.targetId,
    title: params.title,
    level: params.level,
    scorePercent,
    correctCount,
    totalCount,
    passed,
    timestamp: now.getTime(),
    durationSeconds: params.durationSeconds,
    topicBreakdown,
  };

  // Mark previously failed questions as resolved if answered correctly now
  const updatedMistakes = progress.mistakes.map((m) =>
    resolvedQuestionIds.has(m.questionId) ? { ...m, resolved: true } : m
  );

  let nextCompletedLessons = [...progress.completedLessonIds];
  const nextLessonScores = { ...progress.lessonScores };
  let nextPassedModules = [...progress.passedModuleIds];
  let nextPassedLevels = [...progress.passedLevelExamIds];
  const nextUnlockedLevels = new Set<CEFRLevel>(progress.unlockedLevels);
  let unlockedNextLevel: CEFRLevel | null = null;
  let lessonsAdded = 0;

  if (params.mode === 'lesson') {
    const prevBest = nextLessonScores[params.targetId] ?? 0;
    nextLessonScores[params.targetId] = Math.max(prevBest, scorePercent);
    if (passed && !nextCompletedLessons.includes(params.targetId)) {
      nextCompletedLessons.push(params.targetId);
      lessonsAdded = 1;
    }
  } else if (params.mode === 'module' && passed) {
    if (!nextPassedModules.includes(params.targetId)) {
      nextPassedModules.push(params.targetId);
    }
  } else if (params.mode === 'level_exam' && passed) {
    if (!nextPassedLevels.includes(params.level)) {
      nextPassedLevels.push(params.level);
    }
    const nextLvl = getNextLevel(params.level);
    if (nextLvl && !nextUnlockedLevels.has(nextLvl)) {
      nextUnlockedLevels.add(nextLvl);
      unlockedNextLevel = nextLvl;
    }
  } else if (params.mode === 'placement') {
    // Placement score unlocks appropriate levels
    if (scorePercent >= 85) {
      ['A0', 'A1', 'A2', 'B1'].forEach((l) => nextUnlockedLevels.add(l as CEFRLevel));
      unlockedNextLevel = 'B1';
    } else if (scorePercent >= 65) {
      ['A0', 'A1', 'A2'].forEach((l) => nextUnlockedLevels.add(l as CEFRLevel));
      unlockedNextLevel = 'A2';
    } else if (scorePercent >= 40) {
      ['A0', 'A1'].forEach((l) => nextUnlockedLevels.add(l as CEFRLevel));
      unlockedNextLevel = 'A1';
    }
  }

  const baseXp = correctCount * 10 + (passed ? 40 : 10);
  const minutesAdded = Math.max(2, Math.round(params.durationSeconds / 60));

  let nextProgress: UserProgress = {
    ...progress,
    completedLessonIds: nextCompletedLessons,
    lessonScores: nextLessonScores,
    passedModuleIds: nextPassedModules,
    passedLevelExamIds: nextPassedLevels,
    unlockedLevels: Array.from(nextUnlockedLevels),
    quizAttempts: [attempt, ...progress.quizAttempts].slice(0, 200),
    mistakes: [...newMistakes, ...updatedMistakes].slice(0, 300),
  };

  nextProgress = updateStreakAndDailyActivity(
    nextProgress,
    {
      xpEarned: baseXp,
      minutesStudied: minutesAdded,
      lessonsCompleted: lessonsAdded,
    },
    now
  );

  const { updatedProgress, newlyUnlocked } = evaluateAchievements(nextProgress);

  return {
    updatedProgress,
    attempt,
    newlyUnlockedAchievements: newlyUnlocked,
    unlockedNextLevel,
  };
}

export function evaluateWritingSubmission(
  prompt: WritingPrompt,
  submission: string
): {
  wordCount: number;
  meetsMinWords: boolean;
  checkedElements: { label: string; found: boolean; explanation: string }[];
  scorePercent: number;
  feedbackFr: string[];
} {
  const cleaned = submission.trim();
  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const meetsMinWords = wordCount >= prompt.minWords;
  const lower = cleaned.toLowerCase();

  const checkedElements = prompt.requiredElements.map((el) => {
    const found = el.keywords.some((kw) => lower.includes(kw.toLowerCase()));
    return {
      label: el.label,
      found,
      explanation: el.explanation,
    };
  });

  const foundCount = checkedElements.filter((e) => e.found).length;
  const elementRatio = checkedElements.length > 0 ? foundCount / checkedElements.length : 1;
  const lengthRatio = Math.min(1, wordCount / Math.max(1, prompt.minWords));
  const scorePercent = Math.round((elementRatio * 0.75 + lengthRatio * 0.25) * 100);

  const feedbackFr: string[] = [];
  if (!meetsMinWords) {
    feedbackFr.push(
      `Longueur insuffisante : ${wordCount} mot(s) rédigé(s) sur un minimum recommandé de ${prompt.minWords} mots.`
    );
  } else {
    feedbackFr.push(`Bonne longueur : ${wordCount} mots rédigés.`);
  }

  for (const el of checkedElements) {
    if (!el.found) {
      feedbackFr.push(`Élément manquant (« ${el.label} ») : ${el.explanation}`);
    }
  }

  // Deterministic German capitalization check (sentences start with uppercase)
  if (cleaned.length > 0 && cleaned[0] === cleaned[0].toLowerCase() && /[a-zäöü]/.test(cleaned[0])) {
    feedbackFr.push('Attention : en allemand, commencez toujours votre phrase par une majuscule.');
  }

  return {
    wordCount,
    meetsMinWords,
    checkedElements,
    scorePercent,
    feedbackFr,
  };
}

export function getQuizAverage(progress: UserProgress): number {
  if (progress.quizAttempts.length === 0) return 0;
  const sum = progress.quizAttempts.reduce((acc, a) => acc + a.scorePercent, 0);
  return Math.round(sum / progress.quizAttempts.length);
}

export function getTotalStudyMinutes(progress: UserProgress): number {
  return Object.values(progress.dailyActivity).reduce((acc, d) => acc + d.minutesStudied, 0);
}

export function getLearnedVocabCount(progress: UserProgress): number {
  return Object.values(progress.srsCards).filter(
    (c) => c.status === 'known' || c.repetitions >= 2
  ).length;
}

export function getUserRankTitle(xp: number): { rank: string; nextRankXp: number } {
  if (xp < 250) return { rank: 'Débutant curieux', nextRankXp: 250 };
  if (xp < 750) return { rank: 'Explorateur A1', nextRankXp: 750 };
  if (xp < 1500) return { rank: 'Praticien A2', nextRankXp: 1500 };
  if (xp < 3000) return { rank: 'Intermédiaire B1', nextRankXp: 3000 };
  return { rank: 'Maître B2', nextRankXp: 5000 };
}

export function computeExamRecommendations(sectionScores: ExamResult['sectionScores']): string[] {
  const recs: string[] = [];
  if (sectionScores.lesen < 75) {
    recs.push('Compréhension écrite (Lesen) : lisez davantage de textes gradués et repérez les connecteurs logiques.');
  }
  if (sectionScores.hoeren < 75) {
    recs.push('Compréhension orale (Hören) : utilisez l’atelier d’écoute à vitesse 0.75x puis 1.0x et pratiquez la dictée.');
  }
  if (sectionScores.schreiben < 75) {
    recs.push('Expression écrite (Schreiben) : révisez la place du verbe (V2 et rejet en fin de subordonnée) et les formules de politesse.');
  }
  if (sectionScores.sprechen < 75) {
    recs.push('Expression orale (Sprechen) : entraînez-vous à voix haute avec les dialogues modèles pour automatiser les structures.');
  }
  if (recs.length === 0) {
    recs.push('Excellente performance globale dans les quatre compétences CECRL ! Passez au niveau supérieur ou consolidez le vocabulaire B2.');
  }
  return recs;
}
