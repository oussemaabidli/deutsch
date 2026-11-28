import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkQuestionAnswer,
  createInitialProgress,
  evaluateWritingSubmission,
  generateMistakesQuiz,
  getOverallCurriculumProgress,
  isLessonUnlocked,
  normalizeGermanAnswer,
  recordQuizCompletion,
  reviewSRSCard,
} from './learningEngine';
import type { LevelCurriculum, QuizQuestion, WritingPrompt } from '../types/curriculum';

const sampleQuestion: QuizQuestion = {
  id: 'q1',
  type: 'fill_blank',
  topic: 'Verbe sein',
  prompt: 'Complétez : Ich ___ aus Tunesien.',
  correctAnswer: 'bin',
  explanation: 'Avec ich, le verbe sein se conjugue bin.',
};

const sampleCurriculum: LevelCurriculum[] = [
  {
    level: 'A0',
    title: 'A0',
    subtitle: 'Préparation',
    description: 'Bases',
    modules: [
      {
        id: 'a0_m1',
        level: 'A0',
        order: 1,
        title: 'Module 1',
        description: 'Alphabet',
        lessons: [
          {
            id: 'a0_l1',
            level: 'A0',
            moduleId: 'a0_m1',
            order: 1,
            title: 'L1',
            subtitle: 'S1',
            durationMinutes: 10,
            objectives: [],
            prerequisites: [],
            grammarTopic: 'Alphabet',
            explanation: { sections: [], tables: [], commonMistakes: [], dailyLifeContext: '' },
            vocabulary: [],
            summary: { keyRules: [], essentialMistakesToAvoid: [], quickRevisionSheet: '' },
            practiceExercises: [],
            finalQuiz: [sampleQuestion],
          },
          {
            id: 'a0_l2',
            level: 'A0',
            moduleId: 'a0_m1',
            order: 2,
            title: 'L2',
            subtitle: 'S2',
            durationMinutes: 10,
            objectives: [],
            prerequisites: ['a0_l1'],
            grammarTopic: 'Umlauts',
            explanation: { sections: [], tables: [], commonMistakes: [], dailyLifeContext: '' },
            vocabulary: [],
            summary: { keyRules: [], essentialMistakesToAvoid: [], quickRevisionSheet: '' },
            practiceExercises: [],
            finalQuiz: [sampleQuestion],
          },
        ],
        moduleQuiz: [sampleQuestion],
      },
    ],
    levelExam: [sampleQuestion],
  },
  {
    level: 'A1',
    title: 'A1',
    subtitle: 'Débutant',
    description: 'A1',
    modules: [
      {
        id: 'a1_m1',
        level: 'A1',
        order: 1,
        title: 'A1 M1',
        description: 'Bases A1',
        lessons: [
          {
            id: 'a1_l1',
            level: 'A1',
            moduleId: 'a1_m1',
            order: 1,
            title: 'A1 L1',
            subtitle: 'S',
            durationMinutes: 15,
            objectives: [],
            prerequisites: [],
            grammarTopic: 'Pronoms',
            explanation: { sections: [], tables: [], commonMistakes: [], dailyLifeContext: '' },
            vocabulary: [],
            summary: { keyRules: [], essentialMistakesToAvoid: [], quickRevisionSheet: '' },
            practiceExercises: [],
            finalQuiz: [sampleQuestion],
          },
        ],
        moduleQuiz: [sampleQuestion],
      },
    ],
    levelExam: [sampleQuestion],
  },
];

test('normalizeGermanAnswer trims punctuation and preserves umlauts', () => {
  assert.equal(normalizeGermanAnswer('  Ich heiße   Müller! '), 'ich heiße müller');
  assert.equal(checkQuestionAnswer(sampleQuestion, ' bin. '), true);
  assert.equal(checkQuestionAnswer(sampleQuestion, 'bist'), false);
});

test('progressive lesson unlocking and level exam unlocking work accurately', () => {
  let progress = createInitialProgress();
  assert.equal(isLessonUnlocked(progress, sampleCurriculum, 'a0_l1'), true);
  assert.equal(isLessonUnlocked(progress, sampleCurriculum, 'a0_l2'), false);
  assert.equal(isLessonUnlocked(progress, sampleCurriculum, 'a1_l1'), false);

  // Failing quiz (<80%) should NOT unlock a0_l2
  const failResult = recordQuizCompletion(progress, {
    mode: 'lesson',
    targetId: 'a0_l1',
    title: 'L1',
    level: 'A0',
    questions: [sampleQuestion],
    answers: { q1: 'bist' },
    durationSeconds: 60,
  });
  progress = failResult.updatedProgress;
  assert.equal(failResult.attempt.passed, false);
  assert.equal(isLessonUnlocked(progress, sampleCurriculum, 'a0_l2'), false);
  assert.equal(progress.mistakes.length, 1);

  // Passing quiz (>=80%) unlocks a0_l2 and resolves previous mistake
  const passResult = recordQuizCompletion(progress, {
    mode: 'lesson',
    targetId: 'a0_l1',
    title: 'L1',
    level: 'A0',
    questions: [sampleQuestion],
    answers: { q1: 'bin' },
    durationSeconds: 90,
  });
  progress = passResult.updatedProgress;
  assert.equal(passResult.attempt.passed, true);
  assert.equal(isLessonUnlocked(progress, sampleCurriculum, 'a0_l2'), true);
  assert.equal(progress.mistakes[0].resolved, true);
  assert.ok(progress.unlockedAchievementIds.includes('first_lesson'));

  // Passing A0 level exam unlocks A1
  const examResult = recordQuizCompletion(progress, {
    mode: 'level_exam',
    targetId: 'A0_exam',
    title: 'Examen A0',
    level: 'A0',
    questions: [sampleQuestion],
    answers: { q1: 'bin' },
    durationSeconds: 120,
  });
  assert.equal(examResult.unlockedNextLevel, 'A1');
  assert.equal(isLessonUnlocked(examResult.updatedProgress, sampleCurriculum, 'a1_l1'), true);

  const overview = getOverallCurriculumProgress(examResult.updatedProgress, sampleCurriculum);
  assert.equal(overview.completedLessons, 1);
  assert.equal(overview.totalLessons, 3);
});

test('SRS scheduling increases interval on good/easy and resets on again', () => {
  const now = 1_700_000_000_000;
  let card = reviewSRSCard(undefined, 'v1', 'good', now);
  assert.equal(card.intervalDays, 1);
  assert.equal(card.repetitions, 1);

  card = reviewSRSCard(card, 'v1', 'good', now);
  assert.equal(card.intervalDays, 3);
  assert.equal(card.status, 'known');

  card = reviewSRSCard(card, 'v1', 'again', now);
  assert.equal(card.intervalDays, 0);
  assert.equal(card.lapses, 1);
  assert.equal(card.status, 'difficult');
});

test('generateMistakesQuiz builds quiz from unresolved mistakes', () => {
  const progress = createInitialProgress();
  const res = recordQuizCompletion(progress, {
    mode: 'lesson',
    targetId: 'a0_l1',
    title: 'L1',
    level: 'A0',
    questions: [sampleQuestion],
    answers: { q1: 'wrong' },
    durationSeconds: 45,
  });
  const quiz = generateMistakesQuiz(res.updatedProgress, 5);
  assert.equal(quiz.length, 1);
  assert.equal(quiz[0].id, 'q1');
});

test('evaluateWritingSubmission validates word count and required elements deterministically', () => {
  const prompt: WritingPrompt = {
    id: 'w1',
    level: 'A1',
    format: 'email',
    title: 'Se présenter',
    instructionFr: 'Présentez-vous.',
    requiredElements: [
      { label: 'Salutation', keywords: ['hallo', 'guten tag', 'liebe'], explanation: 'Commencez par Hallo ou Guten Tag.' },
      { label: 'Nom', keywords: ['heiße', 'name'], explanation: 'Utilisez Ich heiße...' },
    ],
    minWords: 6,
    modelAnswerDe: 'Hallo! Ich heiße Sami und komme aus Tunis.',
    modelAnswerFr: 'Bonjour ! Je m’appelle Sami et je viens de Tunis.',
    tipsFr: [],
  };

  const result = evaluateWritingSubmission(prompt, 'Hallo, ich heiße Sami und wohne in Tunis.');
  assert.equal(result.meetsMinWords, true);
  assert.equal(result.scorePercent, 100);
});
