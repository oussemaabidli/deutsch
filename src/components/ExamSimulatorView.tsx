import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  Play,
} from 'lucide-react';
import type { ExamResult, MockExam, UserProgress } from '../types/curriculum';
import { MOCK_EXAMS } from '../data/skillsAndExams';
import {
  checkQuestionAnswer,
  computeExamRecommendations,
  evaluateWritingSubmission,
} from '../utils/learningEngine';
import { GermanCharBar, SpeakButton } from './GermanHelpers';

interface ExamSimulatorViewProps {
  progress: UserProgress;
  onSaveExamResult: (result: ExamResult) => void;
}

export const ExamSimulatorView: React.FC<ExamSimulatorViewProps> = ({
  progress,
  onSaveExamResult,
}) => {
  const [activeExam, setActiveExam] = useState<MockExam | null>(null);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writingDraft, setWritingDraft] = useState('');
  const [speakingChecks, setSpeakingChecks] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [completedResult, setCompletedResult] = useState<ExamResult | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!activeExam || completedResult) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [activeExam, completedResult]);

  const startExam = (exam: MockExam) => {
    setActiveExam(exam);
    setSectionIdx(0);
    setAnswers({});
    setWritingDraft('');
    setSpeakingChecks({});
    setSecondsLeft(exam.totalDurationMinutes * 60);
    setCompletedResult(null);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const finishExam = () => {
    if (!activeExam) return;

    const lesenSec = activeExam.sections.find((s) => s.id === 'lesen');
    const hoerenSec = activeExam.sections.find((s) => s.id === 'hoeren');
    const schreibenSec = activeExam.sections.find((s) => s.id === 'schreiben');
    const sprechenSec = activeExam.sections.find((s) => s.id === 'sprechen');

    const scoreQuestions = (qs = lesenSec?.questions ?? []) => {
      if (qs.length === 0) return 0;
      const ok = qs.filter((q) => checkQuestionAnswer(q, answers[q.id] ?? '')).length;
      return Math.round((ok / qs.length) * 100);
    };

    const lesenScore = scoreQuestions(lesenSec?.questions);
    const hoerenScore = scoreQuestions(hoerenSec?.questions);
    const schreibenScore = schreibenSec?.writingPrompt
      ? evaluateWritingSubmission(schreibenSec.writingPrompt, writingDraft).scorePercent
      : 0;

    const checklistTotal =
      sprechenSec?.speakingTasks?.reduce((acc, t) => acc + t.checklist.length, 0) ?? 0;
    const checklistDone = Object.values(speakingChecks).filter(Boolean).length;
    const sprechenScore =
      checklistTotal > 0 ? Math.round((checklistDone / checklistTotal) * 100) : 0;

    const overallPercent = Math.round(
      (lesenScore + hoerenScore + schreibenScore + sprechenScore) / 4
    );
    const sectionScores = {
      lesen: lesenScore,
      hoeren: hoerenScore,
      schreiben: schreibenScore,
      sprechen: sprechenScore,
    };

    const result: ExamResult = {
      id: `exam_res_${activeExam.id}_${Date.now()}`,
      examId: activeExam.id,
      level: activeExam.level,
      timestamp: Date.now(),
      sectionScores,
      overallPercent,
      passed: overallPercent >= activeExam.passingScorePercent,
      recommendations: computeExamRecommendations(sectionScores),
    };

    setCompletedResult(result);
    onSaveExamResult(result);
  };

  // Result Report Screen
  if (activeExam && completedResult) {
    const lesenSec = activeExam.sections.find((s) => s.id === 'lesen');
    const hoerenSec = activeExam.sections.find((s) => s.id === 'hoeren');
    const reviewQuestions = [
      ...(lesenSec?.questions ?? []),
      ...(hoerenSec?.questions ?? []),
    ];

    return (
      <div className="space-y-6">
        <div className="p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Rapport de performance · {activeExam.title}
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {completedResult.passed
                  ? 'Examen blanc réussi !'
                  : 'Examen blanc non validé — Continuez votre entraînement'}
              </h2>
            </div>
            <div className="text-right">
              <p
                className={`text-4xl font-bold tabular-nums ${
                  completedResult.passed
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {completedResult.overallPercent}%
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Seuil de réussite : {activeExam.passingScorePercent}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {(
              [
                ['Lesen', completedResult.sectionScores.lesen],
                ['Hören', completedResult.sectionScores.hoeren],
                ['Schreiben', completedResult.sectionScores.schreiben],
                ['Sprechen', completedResult.sectionScores.sprechen],
              ] as const
            ).map(([label, val]) => (
              <div
                key={label}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
                  {val}%
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Recommandations personnalisées
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
              {completedResult.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveExam(null)}
              className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Retour aux examens blancs
            </button>
          </div>
        </div>

        {/* Detailed Correction */}
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Correction détaillée (Lesen & Hören)
          </h3>
          {reviewQuestions.map((q, idx) => {
            const ans = answers[q.id] ?? '';
            const ok = checkQuestionAnswer(q, ans);
            return (
              <div
                key={q.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {idx + 1}. {q.prompt}
                </p>
                <p className="text-xs">
                  Votre réponse :{' '}
                  <span className={ok ? 'text-emerald-600 font-semibold' : 'text-red-600 font-semibold'}>
                    {ans || '(aucune)'}
                  </span>{' '}
                  · Attendu : <span className="font-semibold text-emerald-700 dark:text-emerald-400">{q.correctAnswer}</span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{q.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Exam Runner
  if (activeExam) {
    const currentSec = activeExam.sections[sectionIdx];
    return (
      <div className="space-y-6">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeExam.title} · Section {sectionIdx + 1}/{activeExam.sections.length}
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{currentSec.title}</h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums text-slate-800 dark:text-slate-200">
              <Clock className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveExam(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white underline"
            >
              Abandonner
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {activeExam.sections.map((sec, idx) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSectionIdx(idx)}
              className={`flex-1 min-w-[120px] px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                sectionIdx === idx
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>

        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
          <p className="text-sm text-slate-600 dark:text-slate-300">{currentSec.instructions}</p>

          {(currentSec.id === 'lesen' || currentSec.id === 'hoeren') &&
            currentSec.questions?.map((q, qIdx) => (
              <div
                key={q.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-3"
              >
                {q.passage && (
                  <p className="text-sm p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200">
                    {q.passage}
                  </p>
                )}
                {q.audioText && (
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      Extrait audio {qIdx + 1}
                    </span>
                    <SpeakButton text={q.audioText} rate={progress.settings.ttsRate} compact />
                  </div>
                )}
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {qIdx + 1}. {q.prompt}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options?.map((opt) => {
                    const selected = answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                        className={`px-3.5 py-2.5 text-left text-xs sm:text-sm rounded-lg border transition-colors ${
                          selected
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

          {currentSec.id === 'schreiben' && currentSec.writingPrompt && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {currentSec.writingPrompt.instructionFr}
              </p>
              <textarea
                rows={7}
                value={writingDraft}
                onChange={(e) => setWritingDraft(e.target.value)}
                placeholder="Rédigez votre réponse d’examen en allemand..."
                className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              />
              <GermanCharBar onInsert={(ch) => setWritingDraft((p) => p + ch)} />
            </div>
          )}

          {currentSec.id === 'sprechen' &&
            currentSec.speakingTasks?.map((task) => (
              <div
                key={task.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-4"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {task.promptFr}
                </p>
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                      Exemple de réponse orale ({task.contextDe})
                    </span>
                    <SpeakButton text={task.sampleResponseDe} rate={progress.settings.ttsRate} compact />
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-200">{task.sampleResponseDe}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{task.sampleResponseFr}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Auto-évaluation orale (cochez après avoir pratiqué à voix haute) :
                  </p>
                  {task.checklist.map((item, idx) => {
                    const key = `${task.id}_${idx}`;
                    return (
                      <label key={key} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(speakingChecks[key])}
                          onChange={(e) =>
                            setSpeakingChecks((p) => ({ ...p, [key]: e.target.checked }))
                          }
                          className="w-4 h-4 rounded border-slate-300 text-blue-600"
                        />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              disabled={sectionIdx === 0}
              onClick={() => setSectionIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium disabled:opacity-40"
            >
              Section précédente
            </button>

            {sectionIdx < activeExam.sections.length - 1 ? (
              <button
                type="button"
                onClick={() => setSectionIdx((i) => i + 1)}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Section suivante
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
              >
                <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                <span>Terminer et noter l’examen</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Exam Catalog Screen
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Simulateur d’Examens Blancs (A1 à B2)
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Questions d’entraînement originales inspirées des exigences du CECRL (Lesen, Hören, Schreiben, Sprechen). Ce ne sont pas des sujets officiels Goethe, telc ou ÖSD.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MOCK_EXAMS.map((exam) => {
          const pastResults = progress.examResults.filter((r) => r.examId === exam.id);
          const best = pastResults.length
            ? Math.max(...pastResults.map((r) => r.overallPercent))
            : null;

          return (
            <div
              key={exam.id}
              className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Niveau {exam.level} · {exam.totalDurationMinutes} min</span>
                  {best !== null && (
                    <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                      Meilleur score : {best}%
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{exam.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{exam.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => startExam(exam)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Démarrer l’examen blanc {exam.level}</span>
              </button>
            </div>
          );
        })}
      </div>

      {progress.examResults.length > 0 && (
        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Historique de vos examens blancs
          </h3>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {progress.examResults.map((res) => (
              <div key={res.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Examen blanc {res.level} · {new Date(res.timestamp).toLocaleDateString('fr-FR')}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Lesen {res.sectionScores.lesen}% · Hören {res.sectionScores.hoeren}% · Schreiben{' '}
                    {res.sectionScores.schreiben}% · Sprechen {res.sectionScores.sprechen}%
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 text-sm font-bold font-mono tabular-nums ${
                    res.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {res.passed ? <CheckCircle2 className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                  {res.overallPercent}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
