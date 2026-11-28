import type { UserProgress } from '../types/curriculum';
import { createInitialProgress, DEFAULT_SETTINGS } from './learningEngine';

const STORAGE_KEY = 'deutsch_master_progress_v1';

export interface StorageAdapter {
  loadProgress(): Promise<UserProgress>;
  saveProgress(progress: UserProgress): Promise<void>;
  resetProgress(): Promise<UserProgress>;
}

export function loadProgressSync(): UserProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
      unlockedLevels:
        Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length > 0
          ? parsed.unlockedLevels
          : ['A0'],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgressSync(progress: UserProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors gracefully
  }
}

export const localStorageAdapter: StorageAdapter = {
  async loadProgress() {
    return loadProgressSync();
  },
  async saveProgress(progress) {
    saveProgressSync(progress);
  },
  async resetProgress() {
    const fresh = createInitialProgress();
    saveProgressSync(fresh);
    return fresh;
  },
};

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(
    {
      app: 'Deutsch Master',
      exportedAt: new Date().toISOString(),
      version: 1,
      data: progress,
    },
    null,
    2
  );
}
