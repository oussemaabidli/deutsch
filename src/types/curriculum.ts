export type CEFRLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2';

export type QuestionType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'word_order'
  | 'sentence_construction'
  | 'translation_de_fr'
  | 'translation_fr_de'
  | 'matching'
  | 'verb_conjugation'
  | 'article_selection'
  | 'listening_comprehension'
  | 'reading_comprehension';

export interface MatchingPair {
  id: string;
  left: string; // German
  right: string; // French
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  topic: string; // Grammar or vocab topic key for weak-topic tracking
  prompt: string; // Instruction / Question in French
  germanPrompt?: string; // Optional German text or audio text
  passage?: string; // Optional short reading passage for reading_comprehension
  audioText?: string; // Text spoken by TTS for listening_comprehension
  options?: string[]; // Choices for mcq, true_false, article_selection, listening_comprehension, reading_comprehension
  correctAnswer: string; // Exact expected string (or 'Vrai' / 'Faux')
  acceptedAnswers?: string[]; // Alternative valid German/French phrasings
  wordBank?: string[]; // Shuffled or base tokens for word_order / sentence_construction
  pairs?: MatchingPair[]; // For matching type
  explanation: string; // Why the answer is correct/incorrect + grammar rule
  derjaHint?: string; // Optional Tunisian Arabic hint
}

export interface GrammarTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ExampleSentence {
  de: string;
  fr: string;
  pronunciation?: string;
  note?: string;
}

export interface CommonMistake {
  wrong: string;
  right: string;
  explanation: string;
}

export interface LessonVocabularyItem {
  id: string;
  de: string;
  article?: 'der' | 'die' | 'das' | 'die (pl.)';
  plural?: string;
  fr: string;
  pronunciation: string;
  exampleDe: string;
  exampleFr: string;
  category: VocabularyCategory;
}

export interface Lesson {
  id: string;
  level: CEFRLevel;
  moduleId: string;
  order: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  objectives: string[];
  prerequisites: string[]; // Lesson IDs or descriptive prerequisites
  grammarTopic: string;
  explanation: {
    sections: {
      heading: string;
      contentFr: string;
      contentDerja?: string;
      examples: ExampleSentence[];
    }[];
    tables: GrammarTable[];
    commonMistakes: CommonMistake[];
    dailyLifeContext: string;
  };
  vocabulary: LessonVocabularyItem[];
  summary: {
    keyRules: string[];
    essentialMistakesToAvoid: string[];
    quickRevisionSheet: string;
  };
  practiceExercises: QuizQuestion[];
  finalQuiz: QuizQuestion[]; // 10 questions by default
}

export interface Module {
  id: string;
  level: CEFRLevel;
  order: number;
  title: string;
  description: string;
  lessons: Lesson[];
  moduleQuiz: QuizQuestion[];
}

export interface LevelCurriculum {
  level: CEFRLevel;
  title: string;
  subtitle: string;
  description: string;
  modules: Module[];
  levelExam: QuizQuestion[];
}

export type VocabularyCategory =
  | 'Salutations & Base'
  | 'Famille'
  | 'Nourriture & Boissons'
  | 'Maison & Logement'
  | 'Voyages & Transports'
  | 'École & Université'
  | 'Travail & Carrière'
  | 'Technologie'
  | 'Santé & Corps'
  | 'Loisirs & Temps libre'
  | 'Émotions & Relations'
  | 'Société & Médias'
  | 'Économie'
  | 'Nature & Environnement'
  | 'Allemand professionnel';

export interface VocabEntry extends LessonVocabularyItem {
  level: CEFRLevel;
}

export interface SRSCardState {
  vocabId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: number; // timestamp ms
  lastReviewedAt: number;
  status: 'new' | 'learning' | 'known' | 'difficult';
}

export interface ListeningActivity {
  id: string;
  level: CEFRLevel;
  title: string;
  context: string;
  dialogue: { speaker: string; de: string; fr: string }[];
  dictationSentences: { de: string; fr: string; hint: string }[];
  comprehensionQuestions: QuizQuestion[];
}

export interface ReadingPassage {
  id: string;
  level: CEFRLevel;
  title: string;
  topic: string;
  textDe: string;
  textFr: string;
  glossary: { word: string; baseForm: string; fr: string }[];
  questions: QuizQuestion[];
}

export interface WritingPrompt {
  id: string;
  level: CEFRLevel;
  format: 'phrase' | 'message' | 'email' | 'lettre_formelle' | 'essai_opinion' | 'argumentation';
  title: string;
  instructionFr: string;
  requiredElements: {
    label: string;
    keywords: string[]; // Deterministic keyword/pattern check (case-insensitive)
    explanation: string;
  }[];
  minWords: number;
  modelAnswerDe: string;
  modelAnswerFr: string;
  tipsFr: string[];
}

export interface MockExamSection {
  id: 'lesen' | 'hoeren' | 'schreiben' | 'sprechen';
  title: string;
  instructions: string;
  durationMinutes: number;
  questions?: QuizQuestion[]; // For lesen & hoeren
  writingPrompt?: WritingPrompt; // For schreiben
  speakingTasks?: {
    id: string;
    promptFr: string;
    contextDe: string;
    sampleResponseDe: string;
    sampleResponseFr: string;
    checklist: string[];
  }[];
}

export interface MockExam {
  id: string;
  level: Exclude<CEFRLevel, 'A0'>;
  title: string;
  subtitle: string;
  totalDurationMinutes: number;
  passingScorePercent: number;
  sections: MockExamSection[];
}

export interface MistakeRecord {
  id: string;
  questionId: string;
  topic: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  timestamp: number;
  resolved: boolean;
  questionSnapshot: QuizQuestion;
}

export interface QuizAttempt {
  id: string;
  mode: 'lesson' | 'module' | 'level_exam' | 'placement' | 'revision' | 'mistakes' | 'mock_exam';
  targetId: string;
  title: string;
  level: CEFRLevel;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  timestamp: number;
  durationSeconds: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
}

export interface ExamResult {
  id: string;
  examId: string;
  level: Exclude<CEFRLevel, 'A0'>;
  timestamp: number;
  sectionScores: {
    lesen: number;
    hoeren: number;
    schreiben: number;
    sprechen: number;
  };
  overallPercent: number;
  passed: boolean;
  recommendations: string[];
}

export interface DailyActivityLog {
  date: string; // YYYY-MM-DD
  minutesStudied: number;
  xpEarned: number;
  lessonsCompleted: number;
  wordsReviewed: number;
}

export interface UserSettings {
  userName: string;
  learningGoal: string;
  dailyStudyMinutesTarget: number;
  dailyVocabTarget: number;
  passingScorePercent: number;
  showDerjaByDefault: boolean;
  theme: 'light' | 'dark';
  studyRemindersEnabled: boolean;
  ttsRate: 0.75 | 1 | 1.25;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  category: 'progression' | 'vocabulaire' | 'regularite' | 'excellence';
}

export interface UserProgress {
  completedPracticeLessonIds: string[];
  completedLessonIds: string[];
  passedModuleIds: string[];
  unlockedLevels: CEFRLevel[];
  passedLevelExamIds: string[];
  lessonScores: Record<string, number>; // lessonId -> best %
  quizAttempts: QuizAttempt[];
  examResults: ExamResult[];
  mistakes: MistakeRecord[];
  srsCards: Record<string, SRSCardState>;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  dailyActivity: Record<string, DailyActivityLog>;
  unlockedAchievementIds: string[];
  completedMissionIdsToday: { date: string; ids: string[] };
  completedWritingIds: string[];
  completedReadingIds: string[];
  completedListeningIds: string[];
  settings: UserSettings;
}

export type ActiveRoute =
  | 'dashboard'
  | 'curriculum'
  | 'lesson'
  | 'quiz'
  | 'vocabulary'
  | 'skills'
  | 'revision'
  | 'exams'
  | 'gamification'
  | 'settings';
