import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import type { QuizQuestion, UserProgress } from '../types/curriculum';
import { FULL_CURRICULUM, getAllCurriculumQuestions } from '../data/curriculumIndex';
import { VOCABULARY_BANK } from '../data/vocabularyBank';
import {
  generateMistakesQuiz,
  getTopicMasteryStats,
  getWeakTopics,
  prepareQuizQuestions,
} from '../utils/learningEngine';
import { SpeakButton } from './GermanHelpers';
import { QuizEngine, type QuizCompletionPayload } from './QuizEngine';

interface RevisionViewProps {
  progress: UserProgress;
  onCompleteRevisionQuiz: (
    mode: 'mistakes' | 'revision',
    title: string,
    payload: QuizCompletionPayload
  ) => void;
  onOpenLesson: (lessonId: string) => void;
  onNavigateToVocab: () => void;
}

export const RevisionView: React.FC<RevisionViewProps> = ({
  progress,
  onCompleteRevisionQuiz,
  onOpenLesson,
  onNavigateToVocab,
}) => {
  const [activeQuiz, setActiveQuiz] = useState<{
    mode: 'mistakes' | 'revision';
    title: string;
    questions: QuizQuestion[];
  } | null>(null);

  const topicStats = useMemo(() => getTopicMasteryStats(progress), [progress]);
  const weakTopics = useMemo(() => getWeakTopics(progress, 75), [progress]);
  const unresolvedMistakes = useMemo(
    () => progress.mistakes.filter((m) => !m.resolved),
    [progress.mistakes]
  );

  const difficultVocab = useMemo(
    () =>
      VOCABULARY_BANK.filter(
        (v) => progress.srsCards[v.id]?.status === 'difficult'
      ),
    [progress.srsCards]
  );

  const allGrammarRules = useMemo(() => {
    const items: { lessonId: string; level: string; topic: string; title: string; sheet: string }[] = [];
    for (const lvl of FULL_CURRICULUM) {
      for (const mod of lvl.modules) {
        for (const lesson of mod.lessons) {
          items.push({
            lessonId: lesson.id,
            level: lvl.level,
            topic: lesson.grammarTopic,
            title: lesson.title,
            sheet: lesson.summary.quickRevisionSheet,
          });
        }
      }
    }
    return items;
  }, []);

  const handleStartMistakesQuiz = () => {
    const questions = generateMistakesQuiz(progress, 10);
    if (questions.length === 0) return;
    setActiveQuiz({
      mode: 'mistakes',
      title: 'Quiz personnalisé sur vos erreurs',
      questions,
    });
  };

  const handleStartSmartRevision = () => {
    const allQ = getAllCurriculumQuestions();
    const weakSet = new Set(weakTopics);
    const targeted = allQ.filter((q) => weakSet.has(q.topic));
    const pool = targeted.length >= 5 ? targeted : allQ;
    const questions = prepareQuizQuestions(pool, 10);
    setActiveQuiz({
      mode: 'revision',
      title:
        weakTopics.length > 0
          ? 'Session de révision ciblée (points faibles)'
          : 'Révision générale A0–B2',
      questions,
    });
  };

  if (activeQuiz) {
    return (
      <div className="space-y-4">
        <QuizEngine
          title={activeQuiz.title}
          subtitle="Chaque bonne réponse marque automatiquement l’erreur correspondante comme résolue."
          rawQuestions={activeQuiz.questions}
          passingPercent={progress.settings.passingScorePercent}
          ttsRate={progress.settings.ttsRate}
          showDerjaHints={progress.settings.showDerjaByDefault}
          onComplete={(payload) =>
            onCompleteRevisionQuiz(activeQuiz.mode, activeQuiz.title, payload)
          }
          onCancel={() => setActiveQuiz(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Centre de Révision Intelligente
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Analysez vos points faibles grammaticaux, rejouez vos erreurs passées et consolidez les mots difficiles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={progress.mistakes.length === 0}
            onClick={handleStartMistakesQuiz}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4 text-amber-600" aria-hidden="true" />
            <span>Quiz sur mes erreurs ({unresolvedMistakes.length})</span>
          </button>

          <button
            type="button"
            onClick={handleStartSmartRevision}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Session de révision du jour</span>
          </button>
        </div>
      </div>

      {/* Grammar Mastery Breakdown */}
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Maîtrise par thème grammatical
        </h3>

        {topicStats.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Réalisez des leçons ou des quiz pour voir apparaître vos taux de maîtrise par règle grammaticale.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topicStats.map((st) => (
              <div key={st.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {st.topic}
                  </span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      st.masteryPercent >= 80
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : st.masteryPercent >= 60
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {st.masteryPercent}% ({st.correct}/{st.total})
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      st.masteryPercent >= 80
                        ? 'bg-emerald-600'
                        : st.masteryPercent >= 60
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                    }`}
                    style={{ width: `${st.masteryPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Past Mistakes Log */}
        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Erreurs récentes à corriger ({unresolvedMistakes.length})
            </h3>
          </div>

          {unresolvedMistakes.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" aria-hidden="true" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Aucune erreur non résolue pour le moment !
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {unresolvedMistakes.slice(0, 12).map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-1"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{m.topic}</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{m.prompt}</p>
                  <p className="text-xs text-red-700 dark:text-red-400">
                    Votre réponse : {m.userAnswer}
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    Attendu : {m.correctAnswer}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">{m.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Difficult Vocabulary */}
        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Vocabulaire marqué « Difficile » ({difficultVocab.length})
            </h3>
            <button
              type="button"
              onClick={onNavigateToVocab}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Réviser en SRS
            </button>
          </div>

          {difficultVocab.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <RefreshCw className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Aucun mot marqué difficile. Utilisez les cartes SRS pour suivre vos mots complexes.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {difficultVocab.map((v) => (
                <div
                  key={v.id}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {v.article ? `${v.article} ` : ''}
                      {v.de} — <span className="font-normal text-slate-600 dark:text-slate-300">{v.fr}</span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{v.exampleDe}</p>
                  </div>
                  <SpeakButton text={v.de} rate={progress.settings.ttsRate} compact />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick Grammar Reference Sheets */}
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Fiches mémo des règles grammaticales (A0–B2)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {allGrammarRules.map((item) => (
            <button
              key={item.lessonId}
              type="button"
              onClick={() => onOpenLesson(item.lessonId)}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-left hover:border-blue-400 transition-colors space-y-1.5"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {item.level} · {item.topic}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
              <p className="text-xs font-mono text-blue-700 dark:text-blue-400 line-clamp-2">
                {item.sheet}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
