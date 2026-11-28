import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Flame,
  Lock,
  Moon,
  Sun,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { UserProgress, UserSettings } from '../types/curriculum';
import {
  ACHIEVEMENTS_CATALOG,
  getTodayDateString,
  getUserRankTitle,
} from '../utils/learningEngine';
import { exportProgressJson } from '../utils/storage';

interface GamificationViewProps {
  progress: UserProgress;
}

export const GamificationView: React.FC<GamificationViewProps> = ({ progress }) => {
  const { rank, nextRankXp } = getUserRankTitle(progress.xp);
  const unlockedCount = progress.unlockedAchievementIds.length;

  // Build 28-day study calendar grid
  const calendarDays = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    const key = getTodayDateString(d);
    const act = progress.dailyActivity[key];
    return {
      date: key,
      dayNum: d.getDate(),
      minutes: act?.minutesStudied ?? 0,
      xp: act?.xpEarned ?? 0,
    };
  });

  const weeklyXp = calendarDays.slice(-7).reduce((acc, d) => acc + d.xp, 0);
  const weeklyChallenges = [
    {
      title: 'Gagner 300 XP cette semaine',
      current: weeklyXp,
      target: 300,
    },
    {
      title: 'Compléter 3 leçons au total',
      current: progress.completedLessonIds.length,
      target: 3,
    },
    {
      title: 'Maintenir une série de 7 jours',
      current: progress.streakDays,
      target: 7,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Motivation, Succès & Défis
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Suivez vos points d’expérience, votre régularité quotidienne et vos badges CECRL.
        </p>
      </div>

      {/* XP & Streak Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Expérience totale</span>
            <Trophy className="w-4 h-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {progress.xp} XP
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Rang : {rank} · Prochain palier : {nextRankXp} XP
          </p>
        </div>

        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Série active</span>
            <Flame className="w-4 h-4 text-red-600" aria-hidden="true" />
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {progress.streakDays} jour(s)
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Dernière activité : {progress.lastActiveDate ?? 'Aujourd’hui'}
          </p>
        </div>

        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Badges débloqués</span>
            <Award className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {unlockedCount} / {ACHIEVEMENTS_CATALOG.length}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Objectif : Débloquer le badge Maître B2
          </p>
        </div>
      </div>

      {/* Study Calendar & Weekly Challenges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Calendrier d’étude (28 derniers jours)
          </h3>
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((d) => (
              <div
                key={d.date}
                title={`${d.date} : ${d.minutes} min · ${d.xp} XP`}
                className={`h-10 rounded-lg border flex flex-col items-center justify-center text-xs font-mono tabular-nums ${
                  d.minutes >= 20
                    ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold'
                    : d.minutes > 0
                      ? 'border-blue-300 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-slate-400'
                }`}
              >
                {d.dayNum}
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Vert = objectif quotidien atteint · Bleu = session enregistrée · Gris = repos
          </p>
        </section>

        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Défis hebdomadaires
          </h3>
          <div className="space-y-4">
            {weeklyChallenges.map((c) => {
              const pct = Math.min(100, Math.round((c.current / Math.max(1, c.target)) * 100));
              return (
                <div key={c.title} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">{c.title}</span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {Math.min(c.current, c.target)} / {c.target}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Achievements Grid */}
      <section className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Collection de badges
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const unlocked = progress.unlockedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-5 rounded-xl border flex items-start gap-4 ${
                  unlocked
                    ? 'border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 opacity-75'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {unlocked ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" aria-label="Débloqué" />
                  ) : (
                    <Lock className="w-6 h-6 text-slate-400" aria-label="Verrouillé" />
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-mono text-amber-600 dark:text-amber-400">
                    +{ach.xpReward} XP · {ach.category}
                  </p>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{ach.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{ach.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

interface SettingsViewProps {
  progress: UserProgress;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  progress,
  onUpdateSettings,
  onResetProgress,
}) => {
  const [nameInput, setNameInput] = useState(progress.settings.userName);
  const [goalInput, setGoalInput] = useState(progress.settings.learningGoal);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      userName: nameInput.trim() || 'Apprenant',
      learningGoal: goalInput.trim() || 'Maîtriser l’allemand jusqu’au niveau B2',
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deutsch-master-progression-${getTodayDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Profil & Paramètres
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Personnalisez votre rythme d’apprentissage, les explications en Derja, le thème visuel et vos données locales.
        </p>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5"
      >
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Profil apprenant</h3>

        <div className="space-y-2">
          <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Prénom ou pseudo
          </label>
          <input
            id="profile-name"
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="profile-goal" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Objectif personnel
          </label>
          <input
            id="profile-goal"
            type="text"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="daily-minutes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Objectif quotidien (min)
            </label>
            <select
              id="daily-minutes"
              value={progress.settings.dailyStudyMinutesTarget}
              onChange={(e) =>
                onUpdateSettings({ dailyStudyMinutesTarget: Number(e.target.value) })
              }
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              <option value={10}>10 min / jour</option>
              <option value={20}>20 min / jour</option>
              <option value={30}>30 min / jour</option>
              <option value={45}>45 min / jour</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="daily-vocab" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mots / jour (SRS)
            </label>
            <select
              id="daily-vocab"
              value={progress.settings.dailyVocabTarget}
              onChange={(e) =>
                onUpdateSettings({ dailyVocabTarget: Number(e.target.value) })
              }
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              <option value={10}>10 cartes</option>
              <option value={15}>15 cartes</option>
              <option value={25}>25 cartes</option>
              <option value={40}>40 cartes</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="passing-score" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Seuil de réussite quiz
            </label>
            <select
              id="passing-score"
              value={progress.settings.passingScorePercent}
              onChange={(e) =>
                onUpdateSettings({ passingScorePercent: Number(e.target.value) })
              }
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
            >
              <option value={70}>70 %</option>
              <option value={80}>80 % (Recommandé)</option>
              <option value={90}>90 % (Exigeant)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedNotice ? (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Profil enregistré !
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            Enregistrer le profil
          </button>
        </div>
      </form>

      {/* Preferences */}
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Préférences d’interface</h3>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">Thème visuel</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Basculer entre le mode clair et le mode sombre
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                theme: progress.settings.theme === 'light' ? 'dark' : 'light',
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            {progress.settings.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" />
                <span>Passer en mode clair</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <span>Passer en mode sombre</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Explications en Derja tunisienne par défaut
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Afficher automatiquement les notes en arabe tunisien dans les leçons
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Activer les explications en Derja tunisienne par défaut"
            checked={progress.settings.showDerjaByDefault}
            onChange={(e) => onUpdateSettings({ showDerjaByDefault: e.target.checked })}
            className="w-5 h-5 rounded border-slate-300 text-blue-600"
          />
        </div>

        <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Rappels d’étude quotidiens
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Préférence enregistrée pour votre futur suivi de notifications
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Activer les rappels d'étude"
            checked={progress.settings.studyRemindersEnabled}
            onChange={(e) => onUpdateSettings({ studyRemindersEnabled: e.target.checked })}
            className="w-5 h-5 rounded border-slate-300 text-blue-600"
          />
        </div>
      </section>

      {/* Data Export & Reset */}
      <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Données & Sauvegarde</h3>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <span>Exporter ma progression (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-200 dark:border-red-900 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Réinitialiser la progression</span>
          </button>
        </div>
      </section>

      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h4 id="reset-dialog-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Confirmer la réinitialisation ?
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Cette action effacera toutes vos leçons terminées, scores de quiz, cartes SRS, XP et badges. Vous repartirez du niveau A0.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
              >
                Oui, tout réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
