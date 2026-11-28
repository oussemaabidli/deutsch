import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isSpeechSynthesisAvailable, speakGerman, stopSpeaking } from '../utils/speech';

const GERMAN_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

interface GermanCharBarProps {
  onInsert: (char: string) => void;
}

export const GermanCharBar: React.FC<GermanCharBarProps> = ({ onInsert }) => {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Caractères spéciaux allemands">
      <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Caractères :</span>
      {GERMAN_CHARS.map((ch) => (
        <button
          key={ch}
          type="button"
          onClick={() => onInsert(ch)}
          aria-label={`Insérer le caractère ${ch}`}
          className="min-w-[36px] h-9 px-2.5 text-sm font-mono font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-blue-50 hover:border-blue-300 dark:hover:bg-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          {ch}
        </button>
      ))}
    </div>
  );
};

interface SpeakButtonProps {
  text: string;
  rate?: number;
  label?: string;
  compact?: boolean;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  rate = 1,
  label = 'Écouter la prononciation',
  compact = false,
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const available = isSpeechSynthesisAvailable();

  const handleSpeak = () => {
    setErrorMsg(null);
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const ok = speakGerman(
      text,
      rate,
      () => setSpeaking(true),
      () => setSpeaking(false),
      (err) => {
        setSpeaking(false);
        setErrorMsg(err);
      }
    );
    if (!ok) {
      setSpeaking(false);
    }
  };

  if (!available) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Audio navigateur indisponible</span>
      </span>
    );
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleSpeak}
        aria-label={`${label} : ${text}`}
        className={`inline-flex items-center gap-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-sm'
        } ${
          speaking
            ? 'border-blue-600 bg-blue-600 text-white'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
        }`}
      >
        <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{speaking ? 'Lecture...' : compact ? 'Écouter' : label}</span>
      </button>
      {errorMsg && <span className="text-xs text-amber-700 dark:text-amber-400">{errorMsg}</span>}
    </div>
  );
};
