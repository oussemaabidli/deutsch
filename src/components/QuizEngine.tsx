import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../types/curriculum';
import { checkQuestionAnswer, prepareQuizQuestions, shuffleArray } from '../utils/learningEngine';
import { GermanCharBar, SpeakButton } from './GermanHelpers';

export interface QuizCompletionPayload {
  questions: QuizQuestion[];
  answers: Record<string, string>;
  durationSeconds: number;
}

interface QuizEngineProps {
  title: string;
  subtitle?: string;
  rawQuestions: QuizQuestion[];
  questionLimit?: number;
  passingPercent?: number;
  ttsRate?: number;
  showDerjaHints?: boolean;
  timedMinutes?: number;
  onComplete: (payload: QuizCompletionPayload) => void;
  onCancel?: () => void;
  actionLabelOnFinish?: string;
}

const TYPE_LABEL: Record<QuizQuestion['type'], string> = {
  mcq: 'Choix multiple',
  true_false: 'Vrai ou Faux',
  fill_blank: 'Texte à trous',
  word_order: 'Ordre des mots',
  sentence_construction: 'Construction de phrase',
  translation_de_fr: 'Traduction Allemand → Français',
  translation_fr_de: 'Traduction Français → Allemand',
  matching: 'Association de paires',
  verb_conjugation: 'Conjugaison',
  article_selection: 'Choix d’article',
  listening_comprehension: 'Compréhension orale',
  reading_comprehension: 'Compréhension écrite',
};

export const QuizEngine: React.FC<QuizEngineProps> = ({
  title,
  subtitle,
  rawQuestions,
  questionLimit,
  passingPercent = 80,
  ttsRate = 1,
  showDerjaHints = true,
  timedMinutes,
  onComplete,
  onCancel,
  actionLabelOnFinish = 'Terminer et enregistrer',
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    prepareQuizQuestions(rawQuestions, questionLimit)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});
  const [textDraft, setTextDraft] = useState('');
  const [orderedTokens, setOrderedTokens] = useState<string[]>([]);
  const [selectedLeftPair, setSelectedLeftPair] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [matchingError, setMatchingError] = useState<string | null>(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [finished, setFinished] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setQuestions(prepareQuizQuestions(rawQuestions, questionLimit));
    setCurrentIndex(0);
    setAnswers({});
    setSubmittedIds({});
    setTextDraft('');
    setOrderedTokens([]);
    setSelectedLeftPair(null);
    setMatchedPairs({});
    setMatchingError(null);
    setReviewMode(false);
    setFinished(false);
    setSecondsElapsed(0);
    startTimeRef.current = Date.now();
  }, [rawQuestions, questionLimit]);

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setSecondsElapsed(elapsed);
      if (timedMinutes && elapsed >= timedMinutes * 60) {
        setFinished(true);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished, timedMinutes]);

  const currentQuestion = questions[currentIndex];
  const shuffledRightPairs = useMemo(() => {
    if (!currentQuestion?.pairs) return [];
    return shuffleArray(currentQuestion.pairs.map((p) => p.right));
  }, [currentQuestion]);

  if (!currentQuestion) {
    return (
      <div className="p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
        <p className="text-slate-600 dark:text-slate-300">Aucune question disponible pour ce quiz.</p>
      </div>
    );
  }

  const isSubmitted = Boolean(submittedIds[currentQuestion.id]);
  const currentUserAnswer = answers[currentQuestion.id] ?? '';
  const isCurrentCorrect = isSubmitted && checkQuestionAnswer(currentQuestion, currentUserAnswer);

  const totalAnswered = Object.keys(submittedIds).length;
  const correctTotal = questions.filter(
    (q) => submittedIds[q.id] && checkQuestionAnswer(q, answers[q.id] ?? '')
  ).length;

  const remainingSeconds = timedMinutes ? Math.max(0, timedMinutes * 60 - secondsElapsed) : null;
  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelectOption = (opt: string) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt }));
    setSubmittedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const handleSubmitText = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitted || !textDraft.trim()) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: textDraft.trim() }));
    setSubmittedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const handleToggleWordToken = (token: string, indexInBank: number) => {
    if (isSubmitted) return;
    const key = `${indexInBank}::${token}`;
    if (orderedTokens.includes(key)) {
      setOrderedTokens((prev) => prev.filter((t) => t !== key));
    } else {
      setOrderedTokens((prev) => [...prev, key]);
    }
  };

  const handleSubmitWordOrder = () => {
    if (isSubmitted || orderedTokens.length === 0) return;
    const built = orderedTokens.map((k) => k.split('::').slice(1).join('::')).join(' ');
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: built }));
    setSubmittedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const handlePairClick = (side: 'left' | 'right', value: string) => {
    if (isSubmitted || !currentQuestion.pairs) return;
    setMatchingError(null);
    if (side === 'left') {
      setSelectedLeftPair(value);
      return;
    }
    if (!selectedLeftPair) return;
    const targetPair = currentQuestion.pairs.find((p) => p.left === selectedLeftPair);
    if (targetPair && targetPair.right === value) {
      const updated = { ...matchedPairs, [selectedLeftPair]: value };
      setMatchedPairs(updated);
      setSelectedLeftPair(null);
      if (Object.keys(updated).length === currentQuestion.pairs.length) {
        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: 'matched' }));
        setSubmittedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
      }
    } else {
      setMatchingError(`« ${selectedLeftPair} » ne correspond pas à « ${value} ». Essayez encore.`);
      setSelectedLeftPair(null);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setTextDraft('');
      setOrderedTokens([]);
      setSelectedLeftPair(null);
      setMatchedPairs({});
      setMatchingError(null);
    } else {
      setFinished(true);
      onComplete({
        questions,
        answers,
        durationSeconds: Math.max(1, secondsElapsed),
      });
    }
  };

  const handleRestart = () => {
    setQuestions(prepareQuizQuestions(rawQuestions, questionLimit));
    setCurrentIndex(0);
    setAnswers({});
    setSubmittedIds({});
    setTextDraft('');
    setOrderedTokens([]);
    setSelectedLeftPair(null);
    setMatchedPairs({});
    setMatchingError(null);
    setReviewMode(false);
    setFinished(false);
    setSecondsElapsed(0);
    startTimeRef.current = Date.now();
  };

  if (finished) {
    const finalCorrect = questions.filter((q) => checkQuestionAnswer(q, answers[q.id] ?? '')).length;
    const scorePercent = questions.length > 0 ? Math.round((finalCorrect / questions.length) * 100) : 0;
    const passed = scorePercent >= passingPercent;

    return (
      <div className="space-y-6">
        <div className="p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Résultat du quiz · Seuil de réussite {passingPercent}%
              </p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{title}</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div
                  className={`text-3xl font-bold tabular-nums ${
                    passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {scorePercent}%
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {finalCorrect} / {questions.length} bonnes réponses
                </p>
              </div>
              {passed ? (
                <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-10 h-10 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {passed
                ? 'Bravo ! Vous avez validé ce module avec succès et gagné de l’XP.'
                : `Score insuffisant pour valider (minimum requis : ${passingPercent}%). Révisez vos erreurs ci-dessous puis réessayez.`}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setReviewMode((r) => !r)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                {reviewMode ? 'Masquer la correction' : 'Revoir toutes les réponses'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Recommencer</span>
              </button>
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Continuer
                </button>
              )}
            </div>
          </div>
        </div>

        {reviewMode && (
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const userAns = answers[q.id] ?? '';
              const ok = checkQuestionAnswer(q, userAns);
              return (
                <div
                  key={q.id}
                  className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                >
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {idx + 1}. {q.prompt}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                        ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {ok ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Votre réponse : <span className="font-medium text-slate-900 dark:text-slate-100">{userAns || '(vide)'}</span>
                    {!ok && q.type !== 'matching' && (
                      <>
                        {' · '}Réponse attendue :{' '}
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">{q.correctAnswer}</span>
                      </>
                    )}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const progressPct = Math.round(((currentIndex + (isSubmitted ? 1 : 0)) / questions.length) * 100);
  const needsTextInput =
    currentQuestion.type === 'fill_blank' ||
    currentQuestion.type === 'translation_fr_de' ||
    (currentQuestion.type === 'verb_conjugation' && !currentQuestion.options) ||
    (currentQuestion.type === 'translation_de_fr' && !currentQuestion.options);
  const hasOptions = Boolean(currentQuestion.options && currentQuestion.options.length > 0);
  const isWordOrder =
    currentQuestion.type === 'word_order' || currentQuestion.type === 'sentence_construction';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
      {/* Header & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Question {currentIndex + 1} sur {questions.length}</span>
            <span aria-hidden="true">·</span>
            <span>{TYPE_LABEL[currentQuestion.type]}</span>
            <span aria-hidden="true">·</span>
            <span>{currentQuestion.topic}</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">{title}</h3>
          {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-4">
          {remainingSeconds !== null && (
            <div className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums text-slate-700 dark:text-slate-200">
              <Clock className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>{formatClock(remainingSeconds)}</span>
            </div>
          )}
          <span className="text-sm font-mono tabular-nums text-slate-600 dark:text-slate-300">
            Score : {correctTotal}/{totalAnswered}
          </span>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 underline"
            >
              Quitter
            </button>
          )}
        </div>
      </div>

      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Reading Passage if any */}
      {currentQuestion.passage && (
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          {currentQuestion.passage}
        </div>
      )}

      {/* Audio player if listening comprehension */}
      {currentQuestion.audioText && (
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Écoutez attentivement l’extrait audio en allemand :
          </p>
          <SpeakButton text={currentQuestion.audioText} rate={ttsRate} label="Écouter l’extrait" />
        </div>
      )}

      {/* Question Prompt */}
      <div className="space-y-2">
        <p className="text-lg font-semibold text-slate-900 dark:text-white leading-snug">
          {currentQuestion.prompt}
        </p>
        {showDerjaHints && currentQuestion.derjaHint && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Astuce (Derja) : {currentQuestion.derjaHint}
          </p>
        )}
      </div>

      {/* Answer Mechanics */}
      {hasOptions && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Choix de réponse">
          {currentQuestion.options!.map((opt) => {
            const isSelected = currentUserAnswer === opt;
            const isRightOption = checkQuestionAnswer(currentQuestion, opt);
            let style =
              'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-slate-800';
            if (isSubmitted) {
              if (isRightOption) {
                style =
                  'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
              } else if (isSelected) {
                style = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
              } else {
                style = 'border-slate-200 dark:border-slate-800 opacity-60 text-slate-500 dark:text-slate-400';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={isSubmitted}
                onClick={() => handleSelectOption(opt)}
                className={`min-h-[48px] px-4 py-3 text-left text-sm font-medium rounded-lg border transition-colors flex items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-blue-600 ${style}`}
              >
                <span>{opt}</span>
                {isSubmitted && isRightOption && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                )}
                {isSubmitted && isSelected && !isRightOption && (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {!hasOptions && needsTextInput && (
        <form onSubmit={handleSubmitText} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <label htmlFor={`quiz-input-${currentQuestion.id}`} className="sr-only">
              Votre réponse en allemand
            </label>
            <input
              id={`quiz-input-${currentQuestion.id}`}
              type="text"
              value={isSubmitted ? currentUserAnswer : textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              disabled={isSubmitted}
              placeholder="Tapez votre réponse ici..."
              autoComplete="off"
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {!isSubmitted && (
              <button
                type="submit"
                disabled={!textDraft.trim()}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                Vérifier
              </button>
            )}
          </div>
          {!isSubmitted && (
            <GermanCharBar onInsert={(ch) => setTextDraft((prev) => prev + ch)} />
          )}
        </form>
      )}

      {isWordOrder && currentQuestion.wordBank && (
        <div className="space-y-4">
          <div className="min-h-[56px] p-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center gap-2">
            {orderedTokens.length === 0 ? (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Cliquez sur les mots ci-dessous dans le bon ordre...
              </span>
            ) : (
              orderedTokens.map((key) => {
                const token = key.split('::').slice(1).join('::');
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setOrderedTokens((prev) => prev.filter((t) => t !== key))}
                    className="px-3 py-1.5 text-sm font-medium rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200"
                  >
                    {token}
                  </button>
                );
              })
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {currentQuestion.wordBank.map((token, idx) => {
              const key = `${idx}::${token}`;
              const used = orderedTokens.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  disabled={isSubmitted || used}
                  onClick={() => handleToggleWordToken(token, idx)}
                  className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors ${
                    used
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-blue-400'
                  }`}
                >
                  {token}
                </button>
              );
            })}
          </div>

          {!isSubmitted && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSubmitWordOrder}
                disabled={orderedTokens.length === 0}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                Valider la phrase
              </button>
              {orderedTokens.length > 0 && (
                <button
                  type="button"
                  onClick={() => setOrderedTokens([])}
                  className="px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Effacer
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {currentQuestion.type === 'matching' && currentQuestion.pairs && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Allemand</p>
              {currentQuestion.pairs.map((p) => {
                const isMatched = Boolean(matchedPairs[p.left]);
                const isSelected = selectedLeftPair === p.left;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isMatched || isSubmitted}
                    onClick={() => handlePairClick('left', p.left)}
                    className={`w-full min-h-[44px] px-4 py-2 text-left text-sm font-medium rounded-lg border transition-colors ${
                      isMatched
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                        : isSelected
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:border-blue-400'
                    }`}
                  >
                    {p.left}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Français</p>
              {shuffledRightPairs.map((rightText) => {
                const isMatched = Object.values(matchedPairs).includes(rightText);
                return (
                  <button
                    key={rightText}
                    type="button"
                    disabled={isMatched || isSubmitted}
                    onClick={() => handlePairClick('right', rightText)}
                    className={`w-full min-h-[44px] px-4 py-2 text-left text-sm font-medium rounded-lg border transition-colors ${
                      isMatched
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:border-blue-400'
                    }`}
                  >
                    {rightText}
                  </button>
                );
              })}
            </div>
          </div>
          {matchingError && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{matchingError}</p>
          )}
        </div>
      )}

      {/* Immediate Feedback & Rule Explanation */}
      {isSubmitted && (
        <div
          className={`p-4 rounded-lg border space-y-2 ${
            isCurrentCorrect
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30'
              : 'border-red-300 dark:border-red-800 bg-red-50/80 dark:bg-red-950/30'
          }`}
        >
          <div className="flex items-center gap-2">
            {isCurrentCorrect ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
            )}
            <span
              className={`text-sm font-bold ${
                isCurrentCorrect ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'
              }`}
            >
              {isCurrentCorrect ? 'Bonne réponse !' : 'Réponse incorrecte'}
            </span>
          </div>

          {!isCurrentCorrect && currentQuestion.type !== 'matching' && (
            <p className="text-sm text-slate-800 dark:text-slate-200">
              Réponse attendue :{' '}
              <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                {currentQuestion.correctAnswer}
              </strong>
            </p>
          )}

          <div className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
            <HelpCircle className="w-4 h-4 mt-0.5 text-slate-500 shrink-0" aria-hidden="true" />
            <p>{currentQuestion.explanation}</p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-sm font-medium hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{currentIndex < questions.length - 1 ? 'Question suivante' : actionLabelOnFinish}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
