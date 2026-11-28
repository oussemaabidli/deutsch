import { curriculumA0 } from './curriculumA0';
import { curriculumA1 } from './curriculumA1';
import { curriculumA2 } from './curriculumA2';
import { curriculumB1 } from './curriculumB1';
import { curriculumB2 } from './curriculumB2';
import type { Lesson, LevelCurriculum, Module, QuizQuestion } from '../types/curriculum';

export const FULL_CURRICULUM: LevelCurriculum[] = [
  curriculumA0,
  curriculumA1,
  curriculumA2,
  curriculumB1,
  curriculumB2,
];

export function findLessonById(lessonId: string): Lesson | undefined {
  for (const lvl of FULL_CURRICULUM) {
    for (const mod of lvl.modules) {
      const found = mod.lessons.find((l) => l.id === lessonId);
      if (found) return found;
    }
  }
  return undefined;
}

export function findModuleById(moduleId: string): Module | undefined {
  for (const lvl of FULL_CURRICULUM) {
    const found = lvl.modules.find((m) => m.id === moduleId);
    if (found) return found;
  }
  return undefined;
}

export function getAllCurriculumQuestions(): QuizQuestion[] {
  const all: QuizQuestion[] = [];
  for (const lvl of FULL_CURRICULUM) {
    for (const mod of lvl.modules) {
      for (const lesson of mod.lessons) {
        all.push(...lesson.finalQuiz);
      }
      all.push(...mod.moduleQuiz);
    }
    all.push(...lvl.levelExam);
  }
  return all;
}

export const PLACEMENT_TEST_QUESTIONS: QuizQuestion[] = [
  ...curriculumA0.levelExam.slice(0, 2),
  ...curriculumA1.levelExam.slice(0, 3),
  ...curriculumA2.levelExam.slice(0, 3),
  ...curriculumB1.levelExam.slice(0, 2),
  ...curriculumB2.levelExam.slice(0, 2),
];
