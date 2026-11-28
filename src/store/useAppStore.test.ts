import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultProgress } from '../storage/repository';

// Provide minimal localStorage mock when running in Node Vitest environment
const memoryLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

if (typeof globalThis.localStorage === 'undefined') {
  Object.defineProperty(globalThis, 'localStorage', {
    value: memoryLocalStorage,
    configurable: true,
  });
}

describe('useAppStore state transitions', () => {
  beforeEach(async () => {
    memoryLocalStorage.clear();
    const { useAppStore } = await import('./useAppStore');
    useAppStore.setState({
      progress: createDefaultProgress(),
      isHydrated: false,
      isLoading: false,
      storageError: null,
    });
  });

  it('hydrates, updates settings, toggles theme, and resets cleanly', async () => {
    const { useAppStore } = await import('./useAppStore');
    await useAppStore.getState().hydrate();
    expect(useAppStore.getState().isHydrated).toBe(true);

    await useAppStore.getState().updateSettings({ userName: 'Nadia', passScore: 90 });
    expect(useAppStore.getState().progress.settings.userName).toBe('Nadia');
    expect(useAppStore.getState().progress.settings.passScore).toBe(90);

    await useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().progress.settings.theme).toBe('dark');

    await useAppStore.getState().resetAllProgress();
    expect(useAppStore.getState().progress.settings.userName).toBe('Apprenant');
    expect(useAppStore.getState().progress.settings.theme).toBe('light');
  });

  it('preserves existing state and sets storageError when importing invalid JSON', async () => {
    const { useAppStore } = await import('./useAppStore');
    await useAppStore.getState().hydrate();
    await useAppStore.getState().updateSettings({ userName: 'Amira' });

    await expect(useAppStore.getState().importProgressJson('{broken')).rejects.toThrow();
    expect(useAppStore.getState().progress.settings.userName).toBe('Amira');
    expect(useAppStore.getState().storageError).toMatch(/JSON invalide/);
  });
});
