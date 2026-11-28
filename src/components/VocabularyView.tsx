import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  FlipHorizontal,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import type { CEFRLevel, SRSCardState, UserProgress, VocabularyCategory } from '../types/curriculum';
import { ALL_VOCAB_CATEGORIES, VOCABULARY_BANK } from '../data/vocabularyBank';
import { getTodayDateString } from '../utils/learningEngine';
import { SpeakButton } from './GermanHelpers';

interface VocabularyViewProps {
  progress: UserProgress;
  onReviewCard: (vocabId: string, rating: 'again' | 'hard' | 'good' | 'easy') => void;
}

export const VocabularyView: React.FC<VocabularyViewProps> = ({ progress, onReviewCard }) => {
  const [mode, setMode] = useState<'srs' | 'catalog'>('srs');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | VocabularyCategory>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | CEFRLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const nowMs = Date.now();
  const todayKey = getTodayDateString();
  const wordsReviewedToday = progress.dailyActivity[todayKey]?.wordsReviewed ?? 0;
  const dailyTarget = progress.settings.dailyVocabTarget;

  const filteredVocab = useMemo(() => {
    return VOCABULARY_BANK.filter((v) => {
      if (selectedCategory !== 'ALL' && v.category !== selectedCategory) return false;
      if (selectedLevel !== 'ALL' && v.level !== selectedLevel) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          v.de.toLowerCase().includes(q) ||
          v.fr.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, selectedLevel, searchQuery]);

  // SRS Queue: due cards first, then unreviewed cards from filtered list
  const srsQueue = useMemo(() => {
    const due: typeof VOCABULARY_BANK = [];
    const unseen: typeof VOCABULARY_BANK = [];
    const upcoming: typeof VOCABULARY_BANK = [];

    for (const item of filteredVocab) {
      const card: SRSCardState | undefined = progress.srsCards[item.id];
      if (!card) {
        unseen.push(item);
      } else if (card.nextReviewAt <= nowMs || card.status === 'difficult') {
        due.push(item);
      } else {
        upcoming.push(item);
      }
    }
    return [...due, ...unseen, ...upcoming];
  }, [filteredVocab, progress.srsCards, nowMs]);

  const activeCard = srsQueue[currentIndex % Math.max(1, srsQueue.length)];
  const activeCardState = activeCard ? progress.srsCards[activeCard.id] : undefined;

  const knownCount = Object.values(progress.srsCards).filter((c) => c.status === 'known').length;
  const difficultCount = Object.values(progress.srsCards).filter(
    (c) => c.status === 'difficult'
  ).length;
  const totalReviewed = Object.keys(progress.srsCards).length;
  const retentionRate =
    totalReviewed > 0 ? Math.round((knownCount / totalReviewed) * 100) : 0;

  const handleRate = (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!activeCard) return;
    onReviewCard(activeCard.id, rating);
    setFlipped(false);
    setCurrentIndex((i) => (i + 1) % Math.max(1, srsQueue.length));
  };

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Entraînement Vocabulaire & Répétition Espacée (SRS)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {VOCABULARY_BANK.length} mots classés par thème · Objectif du jour :{' '}
            <span className="font-mono tabular-nums font-semibold">
              {wordsReviewedToday}/{dailyTarget}
            </span>{' '}
            cartes
          </p>
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'srs'}
            onClick={() => setMode('srs')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              mode === 'srs'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Cartes Flashcards (SRS)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'catalog'}
            onClick={() => setMode('catalog')}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              mode === 'catalog'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Liste thématique ({filteredVocab.length})
          </button>
        </div>
      </div>

      {/* Retention Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Aujourd’hui</p>
          <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
            {wordsReviewedToday} / {dailyTarget}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Mots connus</p>
          <p className="text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {knownCount}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Mots difficiles</p>
          <p className="text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-1">
            {difficultCount}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Taux de rétention</p>
          <p className="text-xl font-bold tabular-nums text-blue-600 dark:text-blue-400 mt-1">
            {totalReviewed > 0 ? `${retentionRate}%` : '—'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="vocab-search" className="sr-only">
            Rechercher un mot
          </label>
          <input
            id="vocab-search"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentIndex(0);
            }}
            placeholder="Rechercher en allemand ou français..."
            className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="vocab-category" className="sr-only">
            Catégorie
          </label>
          <select
            id="vocab-category"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value as 'ALL' | VocabularyCategory);
              setCurrentIndex(0);
              setFlipped(false);
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="ALL">Toutes les catégories ({ALL_VOCAB_CATEGORIES.length})</option>
            {ALL_VOCAB_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="vocab-level" className="sr-only">
            Niveau CECRL
          </label>
          <select
            id="vocab-level"
            value={selectedLevel}
            onChange={(e) => {
              setSelectedLevel(e.target.value as 'ALL' | CEFRLevel);
              setCurrentIndex(0);
              setFlipped(false);
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="ALL">Tous les niveaux (A0–B2)</option>
            {(['A0', 'A1', 'A2', 'B1', 'B2'] as CEFRLevel[]).map((lvl) => (
              <option key={lvl} value={lvl}>
                Niveau {lvl}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SRS Flashcard Mode */}
      {mode === 'srs' && (
        <div className="max-w-2xl mx-auto space-y-5">
          {!activeCard ? (
            <div className="p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Aucune carte ne correspond à vos filtres actuels.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSelectedLevel('ALL');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 underline"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                <span>
                  {activeCard.category} · Niveau {activeCard.level}
                </span>
                <span className="font-mono tabular-nums">
                  Carte {(currentIndex % srsQueue.length) + 1} / {srsQueue.length}
                  {activeCardState
                    ? ` · Intervalle : ${activeCardState.intervalDays} j`
                    : ' · Nouveau mot'}
                </span>
              </div>

              {/* Flashcard */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-10 min-h-[300px] flex flex-col justify-between">
                {!flipped ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Allemand (Recto)
                    </p>
                    <h3 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                      {activeCard.article ? `${activeCard.article} ` : ''}
                      {activeCard.de}
                    </h3>
                    {activeCard.plural && (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Pluriel : {activeCard.plural}
                      </p>
                    )}
                    <SpeakButton
                      text={
                        activeCard.article
                          ? `${activeCard.article.replace(' (pl.)', '')} ${activeCard.de}`
                          : activeCard.de
                      }
                      rate={progress.settings.ttsRate}
                    />
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      Traduction & Contexte (Verso)
                    </p>
                    <h3 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                      {activeCard.fr}
                    </h3>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      Prononciation : [{activeCard.pronunciation}]
                    </p>
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 w-full max-w-lg text-left space-y-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {activeCard.exampleDe}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {activeCard.exampleFr}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setFlipped((f) => !f)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <FlipHorizontal className="w-4 h-4" aria-hidden="true" />
                    <span>{flipped ? 'Voir le recto' : 'Retourner la carte'}</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRate('again')}
                      className="px-3.5 py-2 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 text-xs font-semibold hover:bg-red-100 transition-colors"
                    >
                      À revoir (10 min)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate('hard')}
                      className="px-3.5 py-2 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs font-semibold hover:bg-amber-100 transition-colors"
                    >
                      Difficile (1 j)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate('good')}
                      className="px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Je connais
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate('easy')}
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                    >
                      Facile (4 j+)
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Thematic Catalog List */}
      {mode === 'catalog' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {filteredVocab.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Aucun mot trouvé pour cette recherche.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredVocab.map((item) => {
                const state = progress.srsCards[item.id];
                return (
                  <div
                    key={item.id}
                    className="p-4 md:px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{item.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        {state && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                state.status === 'known'
                                  ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                                  : state.status === 'difficult'
                                    ? 'text-amber-600 dark:text-amber-400 font-medium'
                                    : 'text-blue-600 dark:text-blue-400 font-medium'
                              }
                            >
                              {state.status === 'known'
                                ? 'Maîtrisé'
                                : state.status === 'difficult'
                                  ? 'Difficile'
                                  : 'En apprentissage'}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-base font-bold text-slate-900 dark:text-white">
                        {item.article ? `${item.article} ` : ''}
                        {item.de}{' '}
                        <span className="font-normal text-slate-500 dark:text-slate-400 text-sm">
                          — {item.fr}
                        </span>
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {item.plural ? `Pl. : ${item.plural} · ` : ''}
                        <span className="font-mono">[{item.pronunciation}]</span> · {item.exampleDe} ({item.exampleFr})
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <SpeakButton
                        text={
                          item.article
                            ? `${item.article.replace(' (pl.)', '')} ${item.de}`
                            : item.de
                        }
                        rate={progress.settings.ttsRate}
                        compact
                      />
                      <button
                        type="button"
                        onClick={() => onReviewCard(item.id, 'good')}
                        aria-label={`Marquer ${item.de} comme connu`}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-emerald-50 hover:border-emerald-300 dark:hover:bg-emerald-950/30 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4 inline mr-1 text-emerald-600" aria-hidden="true" />
                        Connu
                      </button>
                      <button
                        type="button"
                        onClick={() => onReviewCard(item.id, 'hard')}
                        aria-label={`Marquer ${item.de} comme difficile`}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-amber-50 hover:border-amber-300 dark:hover:bg-amber-950/30 transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5 inline mr-1 text-amber-600" aria-hidden="true" />
                        Difficile
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
