import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  Headphones,
  PenTool,
  Volume2,
} from 'lucide-react';
import type { UserProgress } from '../types/curriculum';
import {
  LISTENING_ACTIVITIES,
  READING_PASSAGES,
  WRITING_PROMPTS,
} from '../data/skillsAndExams';
import {
  evaluateWritingSubmission,
  normalizeGermanAnswer,
} from '../utils/learningEngine';
import { isSpeechSynthesisAvailable, speakGerman } from '../utils/speech';
import { GermanCharBar, SpeakButton } from './GermanHelpers';
import { QuizEngine, type QuizCompletionPayload } from './QuizEngine';

interface SkillsLabViewProps {
  progress: UserProgress;
  onUpdateRate: (rate: 0.75 | 1 | 1.25) => void;
  onSkillQuizComplete: (
    kind: 'listening' | 'reading',
    itemId: string,
    title: string,
    payload: QuizCompletionPayload
  ) => void;
  onWritingCompleted: (promptId: string) => void;
}

export const SkillsLabView: React.FC<SkillsLabViewProps> = ({
  progress,
  onUpdateRate,
  onSkillQuizComplete,
  onWritingCompleted,
}) => {
  const [activeTab, setActiveTab] = useState<'listening' | 'reading' | 'writing'>('listening');

  // Listening state
  const [selectedListeningId, setSelectedListeningId] = useState(LISTENING_ACTIVITIES[0].id);
  const [showListeningTranslation, setShowListeningTranslation] = useState(false);
  const [dictationInputs, setDictationInputs] = useState<Record<string, string>>({});
  const [dictationChecked, setDictationChecked] = useState<Record<string, boolean>>({});

  // Reading state
  const [selectedReadingId, setSelectedReadingId] = useState(READING_PASSAGES[0].id);
  const [showReadingFr, setShowReadingFr] = useState(false);

  // Writing state
  const [selectedWritingId, setSelectedWritingId] = useState(WRITING_PROMPTS[0].id);
  const [writingDraft, setWritingDraft] = useState('');
  const [writingEval, setWritingEval] = useState<ReturnType<typeof evaluateWritingSubmission> | null>(
    null
  );
  const [showModelAnswer, setShowModelAnswer] = useState(false);

  const activeListening =
    LISTENING_ACTIVITIES.find((l) => l.id === selectedListeningId) ?? LISTENING_ACTIVITIES[0];
  const activeReading =
    READING_PASSAGES.find((r) => r.id === selectedReadingId) ?? READING_PASSAGES[0];
  const activeWriting =
    WRITING_PROMPTS.find((w) => w.id === selectedWritingId) ?? WRITING_PROMPTS[0];

  const ttsAvailable = isSpeechSynthesisAvailable();

  const handlePlayFullDialogue = () => {
    const fullText = activeListening.dialogue.map((d) => d.de).join(' ');
    speakGerman(fullText, progress.settings.ttsRate);
  };

  const handleCheckWriting = (e: React.FormEvent) => {
    e.preventDefault();
    const res = evaluateWritingSubmission(activeWriting, writingDraft);
    setWritingEval(res);
    if (res.scorePercent >= 70) {
      onWritingCompleted(activeWriting.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Atelier Écoute, Lecture & Rédaction
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Dialogues audio à vitesse réglable, dictées, textes gradués et correction rédactionnelle déterministe.
          </p>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400">Vitesse audio :</span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {([0.75, 1, 1.25] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onUpdateRate(r)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors ${
                  progress.settings.ttsRate === r
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Skill Tabs */}
      <div
        className="flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'listening'}
          onClick={() => setActiveTab('listening')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'listening'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Headphones className="w-4 h-4" aria-hidden="true" />
          <span>Écoute & Dictée</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reading'}
          onClick={() => setActiveTab('reading')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'reading'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>Lecture graduée</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'writing'}
          onClick={() => setActiveTab('writing')}
          className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'writing'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <PenTool className="w-4 h-4" aria-hidden="true" />
          <span>Écriture & Correction</span>
        </button>
      </div>

      {/* LISTENING TAB */}
      {activeTab === 'listening' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {LISTENING_ACTIVITIES.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  setSelectedListeningId(act.id);
                  setDictationChecked({});
                }}
                className={`px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                  selectedListeningId === act.id
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {act.level} · {act.title}
              </button>
            ))}
          </div>

          {!ttsAvailable && (
            <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-sm text-amber-900 dark:text-amber-200">
              Votre navigateur ne fournit pas d’API Web Speech pour la synthèse vocale allemande. Vous pouvez tout de même lire les dialogues et réaliser les exercices écrits ci-dessous.
            </div>
          )}

          <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Niveau {activeListening.level} · {activeListening.context}
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeListening.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {ttsAvailable && (
                  <button
                    type="button"
                    onClick={handlePlayFullDialogue}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    <span>Écouter tout le dialogue ({progress.settings.ttsRate}x)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowListeningTranslation((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{showListeningTranslation ? 'Masquer traduction' : 'Afficher traduction'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {activeListening.dialogue.map((line, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                      {line.speaker}
                    </p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                      {line.de}
                    </p>
                    {showListeningTranslation && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{line.fr}</p>
                    )}
                  </div>
                  <SpeakButton text={line.de} rate={progress.settings.ttsRate} compact />
                </div>
              ))}
            </div>
          </section>

          {/* Dictation */}
          <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Exercice de dictée et prononciation
            </h4>
            {activeListening.dictationSentences.map((ds, idx) => {
              const key = `${activeListening.id}_d_${idx}`;
              const val = dictationInputs[key] ?? '';
              const checked = dictationChecked[key];
              const isMatch =
                checked && normalizeGermanAnswer(val) === normalizeGermanAnswer(ds.de);

              return (
                <div
                  key={key}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Phrase {idx + 1} · Indice : {ds.hint}
                    </span>
                    <SpeakButton text={ds.de} rate={progress.settings.ttsRate} compact />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) =>
                        setDictationInputs((p) => ({ ...p, [key]: e.target.value }))
                      }
                      placeholder="Écrivez exactement ce que vous entendez..."
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setDictationChecked((p) => ({ ...p, [key]: true }))}
                      className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      Vérifier la dictée
                    </button>
                  </div>
                  <GermanCharBar
                    onInsert={(ch) =>
                      setDictationInputs((p) => ({ ...p, [key]: (p[key] ?? '') + ch }))
                    }
                  />
                  {checked && (
                    <p
                      className={`text-xs font-medium ${
                        isMatch
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {isMatch
                        ? `Parfait ! Traduction : ${ds.fr}`
                        : `Phrase exacte : « ${ds.de} » (${ds.fr})`}
                    </p>
                  )}
                </div>
              );
            })}
          </section>

          <QuizEngine
            title={`Compréhension orale — ${activeListening.title}`}
            rawQuestions={activeListening.comprehensionQuestions}
            passingPercent={60}
            ttsRate={progress.settings.ttsRate}
            onComplete={(payload) =>
              onSkillQuizComplete('listening', activeListening.id, activeListening.title, payload)
            }
          />
        </div>
      )}

      {/* READING TAB */}
      {activeTab === 'reading' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {READING_PASSAGES.map((rp) => (
              <button
                key={rp.id}
                type="button"
                onClick={() => setSelectedReadingId(rp.id)}
                className={`px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                  selectedReadingId === rp.id
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {rp.level} · {rp.title}
              </button>
            ))}
          </div>

          <section className="p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Niveau {activeReading.level} · {activeReading.topic}
                </p>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeReading.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SpeakButton
                  text={activeReading.textDe}
                  rate={progress.settings.ttsRate}
                  label="Écouter le texte"
                />
                <button
                  type="button"
                  onClick={() => setShowReadingFr((s) => !s)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  {showReadingFr ? 'Masquer traduction FR' : 'Afficher traduction FR'}
                </button>
              </div>
            </div>

            <p className="text-base leading-relaxed text-slate-800 dark:text-slate-200">
              {activeReading.textDe}
            </p>

            {showReadingFr && (
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeReading.textFr}
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Aide lexicale du texte
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activeReading.glossary.map((g, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <p className="font-bold text-slate-900 dark:text-white">{g.word}</p>
                    <p className="text-slate-500 dark:text-slate-400">{g.baseForm}</p>
                    <p className="text-blue-700 dark:text-blue-400 font-medium mt-0.5">{g.fr}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <QuizEngine
            title={`Questions de compréhension — ${activeReading.title}`}
            rawQuestions={activeReading.questions}
            passingPercent={60}
            ttsRate={progress.settings.ttsRate}
            onComplete={(payload) =>
              onSkillQuizComplete('reading', activeReading.id, activeReading.title, payload)
            }
          />
        </div>
      )}

      {/* WRITING TAB */}
      {activeTab === 'writing' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {WRITING_PROMPTS.map((wp) => {
              const done = progress.completedWritingIds.includes(wp.id);
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => {
                    setSelectedWritingId(wp.id);
                    setWritingDraft('');
                    setWritingEval(null);
                    setShowModelAnswer(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                    selectedWritingId === wp.id
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />}
                  <span>
                    {wp.level} · {wp.title}
                  </span>
                </button>
              );
            })}
          </div>

          <section className="p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Niveau {activeWriting.level} · Longueur conseillée : {activeWriting.minWords}+ mots
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {activeWriting.title}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-2">
                {activeWriting.instructionFr}
              </p>
            </div>

            <form onSubmit={handleCheckWriting} className="space-y-3">
              <label htmlFor="writing-textarea" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Votre rédaction en allemand
              </label>
              <textarea
                id="writing-textarea"
                rows={6}
                value={writingDraft}
                onChange={(e) => setWritingDraft(e.target.value)}
                placeholder="Rédigez votre texte en allemand ici..."
                className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <GermanCharBar onInsert={(ch) => setWritingDraft((prev) => prev + ch)} />
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModelAnswer((s) => !s)}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    {showModelAnswer ? 'Masquer le corrigé modèle' : 'Voir le corrigé modèle'}
                  </button>
                  <button
                    type="submit"
                    disabled={!writingDraft.trim()}
                    className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
                  >
                    Analyser mon texte
                  </button>
                </div>
              </div>
            </form>

            {writingEval && (
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Analyse structurelle et grammaticale
                  </h4>
                  <span className="text-lg font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                    {writingEval.scorePercent}%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {writingEval.checkedElements.map((el, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-lg border text-xs ${
                        el.found
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                          : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                      }`}
                    >
                      <p className="font-semibold">
                        {el.found ? '✓ ' : '• '}
                        {el.label}
                      </p>
                      {!el.found && <p className="mt-1 opacity-90">{el.explanation}</p>}
                    </div>
                  ))}
                </div>

                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {writingEval.feedbackFr.map((fb, idx) => (
                    <li key={idx}>· {fb}</li>
                  ))}
                </ul>
              </div>
            )}

            {showModelAnswer && (
              <div className="p-5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-blue-900 dark:text-blue-200">
                    Proposition modèle ({activeWriting.level})
                  </p>
                  <SpeakButton text={activeWriting.modelAnswerDe} rate={progress.settings.ttsRate} compact />
                </div>
                <p className="text-sm text-slate-900 dark:text-white whitespace-pre-line">
                  {activeWriting.modelAnswerDe}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line pt-1">
                  {activeWriting.modelAnswerFr}
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
