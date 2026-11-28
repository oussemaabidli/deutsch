import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  Languages,
  Layers,
  Plus,
} from 'lucide-react';
import type { Lesson, UserProgress } from '../types/curriculum';
import { SpeakButton } from './GermanHelpers';
import { QuizEngine, type QuizCompletionPayload } from './QuizEngine';

type LessonStep = 'intro' | 'explanation' | 'vocabulary' | 'summary' | 'practice' | 'quiz';

interface LessonViewProps {
  lesson: Lesson;
  progress: UserProgress;
  onBack: () => void;
  onPracticeComplete: (lessonId: string) => void;
  onFinalQuizComplete: (lesson: Lesson, payload: QuizCompletionPayload) => void;
  onAddVocabToSRS: (vocabId: string) => void;
}

const STEPS: { id: LessonStep; label: string }[] = [
  { id: 'intro', label: '1. Introduction' },
  { id: 'explanation', label: '2. Explication' },
  { id: 'vocabulary', label: '3. Vocabulaire' },
  { id: 'summary', label: '4. Résumé' },
  { id: 'practice', label: '5. Pratique' },
  { id: 'quiz', label: '6. Quiz final' },
];

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  progress,
  onBack,
  onPracticeComplete,
  onFinalQuizComplete,
  onAddVocabToSRS,
}) => {
  const [step, setStep] = useState<LessonStep>('intro');
  const [showDerja, setShowDerja] = useState<boolean>(progress.settings.showDerjaByDefault);
  const [practiceBanner, setPracticeBanner] = useState(false);

  const isPracticeDone = progress.completedPracticeLessonIds.includes(lesson.id);
  const isLessonCompleted = progress.completedLessonIds.includes(lesson.id);
  const bestScore = progress.lessonScores[lesson.id];

  const handlePracticeFinish = () => {
    onPracticeComplete(lesson.id);
    setPracticeBanner(true);
  };

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const goToNextStep = () => {
    if (stepIndex < STEPS.length - 1) {
      setStep(STEPS[stepIndex + 1].id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Lesson Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Retour au parcours</span>
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
            <span>Niveau {lesson.level}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.grammarTopic}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{lesson.durationMinutes} min</span>
            {isLessonCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Validée ({bestScore ?? 100}%)
                </span>
              </>
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{lesson.title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">{lesson.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowDerja((d) => !d)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            showDerja
              ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
          }`}
        >
          <Languages className="w-4 h-4" aria-hidden="true" />
          <span>{showDerja ? 'Explications Derja : Activées' : 'Explications Derja : Masquées'}</span>
        </button>
      </div>

      {/* 6-Part Step Navigation */}
      <nav
        aria-label="Étapes de la leçon"
        className="flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
      >
        {STEPS.map((s) => {
          const active = step === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </nav>

      {/* A. Introduction */}
      {step === 'intro' && (
        <section className="p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-blue-600" aria-hidden="true" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Introduction de la leçon
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                Objectifs d’apprentissage
              </h4>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {lesson.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Prérequis</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {lesson.prerequisites.join(' · ')}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Validation requise</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Complétez l’étape Pratique puis obtenez au moins{' '}
                  <span className="font-mono font-semibold tabular-nums">
                    {progress.settings.passingScorePercent}%
                  </span>{' '}
                  au Quiz final (10 questions).
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={goToNextStep}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              <span>Passer à l’explication</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* B. Explanation */}
      {step === 'explanation' && (
        <section className="space-y-6">
          {lesson.explanation.sections.map((sec, i) => (
            <div
              key={i}
              className="p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
            >
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{sec.heading}</h3>
              <p className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {sec.contentFr}
              </p>

              {showDerja && sec.contentDerja && (
                <div
                  dir="rtl"
                  lang="ar-TN"
                  className="p-4 rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/20 text-sm text-slate-800 dark:text-amber-100 leading-relaxed"
                >
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1" dir="ltr">
                    Explication en Derja tunisienne :
                  </p>
                  <p>{sec.contentDerja}</p>
                </div>
              )}

              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Exemples en contexte
                </p>
                {sec.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{ex.de}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{ex.fr}</p>
                      {ex.pronunciation && (
                        <p className="text-xs font-mono text-blue-700 dark:text-blue-400 mt-0.5">
                          [{ex.pronunciation}]
                        </p>
                      )}
                    </div>
                    <SpeakButton text={ex.de} rate={progress.settings.ttsRate} compact />
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Grammar Tables */}
          {lesson.explanation.tables.map((tbl, tIdx) => (
            <div
              key={tIdx}
              className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 overflow-x-auto"
            >
              <h4 className="text-base font-bold text-slate-900 dark:text-white">{tbl.title}</h4>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    {tbl.headers.map((h) => (
                      <th key={h} className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-200">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {tbl.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

          {/* Common Mistakes & Daily Life */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Erreurs fréquentes à éviter et usage quotidien
            </h4>
            <div className="space-y-3">
              {lesson.explanation.commonMistakes.map((cm, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 space-y-1"
                >
                  <p className="text-sm text-red-700 dark:text-red-400">
                    À éviter : <span className="line-through">{cm.wrong}</span>
                  </p>
                  <p className="text-sm text-emerald-700 dark:text-emerald-400 font-semibold">
                    Correct : {cm.right}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">{cm.explanation}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 pt-2">
              <strong className="text-slate-900 dark:text-white">En situation réelle : </strong>
              {lesson.explanation.dailyLifeContext}
            </p>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={goToNextStep}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <span>Découvrir le vocabulaire</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* C. Vocabulary */}
      {step === 'vocabulary' && (
        <section className="p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
          <div className="flex items-center gap-3">
            <Layers className="w-6 h-6 text-blue-600" aria-hidden="true" />
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Vocabulaire de la leçon ({lesson.vocabulary.length} mots)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Écoutez la prononciation et ajoutez les mots à votre file de révision espacée (SRS).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lesson.vocabulary.map((v) => {
              const inSrs = Boolean(progress.srsCards[v.id]);
              return (
                <div
                  key={v.id}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-base font-bold text-slate-900 dark:text-white">
                        {v.article ? `${v.article} ` : ''}
                        {v.de}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {v.plural ? `Pluriel : ${v.plural} · ` : ''}
                        Prononciation : <span className="font-mono">{v.pronunciation}</span>
                      </p>
                    </div>
                    <SpeakButton
                      text={v.article ? `${v.article.replace(' (pl.)', '')} ${v.de}` : v.de}
                      rate={progress.settings.ttsRate}
                      compact
                    />
                  </div>
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-400">{v.fr}</p>
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                    <p className="font-medium">{v.exampleDe}</p>
                    <p className="text-slate-500 dark:text-slate-400">{v.exampleFr}</p>
                  </div>
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      disabled={inSrs}
                      onClick={() => onAddVocabToSRS(v.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 disabled:text-emerald-600"
                    >
                      {inSrs ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Dans votre SRS</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Ajouter à mes cartes SRS</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={goToNextStep}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              <span>Voir la fiche résumé</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* D. Summary */}
      {step === 'summary' && (
        <section className="p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-blue-600" aria-hidden="true" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Fiche de révision rapide
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Règles clés à retenir</h4>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {lesson.summary.keyRules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Pièges à éviter</h4>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {lesson.summary.essentialMistakesToAvoid.map((m, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Mémo express
            </p>
            <p className="text-sm font-mono text-slate-900 dark:text-white">
              {lesson.summary.quickRevisionSheet}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={goToNextStep}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              <span>Passer aux exercices pratiques</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* E. Practice */}
      {step === 'practice' && (
        <section className="space-y-4">
          {practiceBanner && (
            <div className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
                Exercices pratiques terminés ! Vous pouvez maintenant passer le Quiz final de validation.
              </p>
              <button
                type="button"
                onClick={() => setStep('quiz')}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                Aller au Quiz final
              </button>
            </div>
          )}

          <QuizEngine
            title={`Pratique guidée — ${lesson.title}`}
            subtitle="Entraînez-vous sans pression avant le quiz final."
            rawQuestions={lesson.practiceExercises}
            passingPercent={60}
            ttsRate={progress.settings.ttsRate}
            showDerjaHints={showDerja}
            onComplete={handlePracticeFinish}
            actionLabelOnFinish="Valider la pratique"
          />
        </section>
      )}

      {/* F. Final Quiz */}
      {step === 'quiz' && (
        <section className="space-y-4">
          {!isPracticeDone && (
            <div className="p-5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3">
                <ClipboardList className="w-5 h-5 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                    Étape Pratique requise avant la validation finale
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                    Complétez d’abord les exercices de l’onglet « 5. Pratique » afin que votre leçon puisse être validée.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep('practice')}
                className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 whitespace-nowrap shrink-0"
              >
                Faire la pratique d’abord
              </button>
            </div>
          )}

          {isPracticeDone && (
            <QuizEngine
              title={`Quiz final — ${lesson.title}`}
              subtitle={`10 questions · Score minimum requis : ${progress.settings.passingScorePercent}%`}
              rawQuestions={lesson.finalQuiz}
              questionLimit={10}
              passingPercent={progress.settings.passingScorePercent}
              ttsRate={progress.settings.ttsRate}
              showDerjaHints={showDerja}
              onComplete={(payload) => onFinalQuizComplete(lesson, payload)}
              onCancel={onBack}
              actionLabelOnFinish="Terminer le quiz final"
            />
          )}
        </section>
      )}
    </div>
  );
};
