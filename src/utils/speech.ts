export interface SpeechSupport {
  supported: boolean;
  germanVoiceCount: number;
}

export function isSpeechSynthesisAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getGermanVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisAvailable()) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices.filter((v) => v.lang.toLowerCase().startsWith('de'));
}

export function speakGerman(
  text: string,
  rate: number = 1,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (reason: string) => void
): boolean {
  if (!isSpeechSynthesisAvailable()) {
    onError?.('La synthèse vocale du navigateur n’est pas disponible sur cet appareil.');
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.rate = rate;

    const germanVoices = getGermanVoices();
    if (germanVoices.length > 0) {
      const preferred =
        germanVoices.find((v) => v.lang === 'de-DE') ?? germanVoices[0];
      utterance.voice = preferred;
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => {
      onEnd?.();
      onError?.('Lecture audio interrompue ou non supportée par ce navigateur.');
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onError?.('Impossible de démarrer la synthèse vocale.');
    return false;
  }
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisAvailable()) {
    window.speechSynthesis.cancel();
  }
}
