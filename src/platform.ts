import { t } from './i18n';
import type { SaveData } from './types';

const STORAGE_KEY = 'deadline_goblin_save_v2';
const memStore = new Map<string, string>();

const DEFAULT_SAVE: SaveData = {
  bestPages: 0,
  bestReputation: 0,
  highestPublisherLevel: 1,
  fastestClearSec: null,
  clears: 0,
};

export async function loadSaveData(): Promise<SaveData> {
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      const res = await Promise.race([
        pf.get<SaveData>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      if (res && typeof res === 'object') {
        return { ...DEFAULT_SAVE, ...res };
      }
    }
  } catch {
    // Fallback below
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
    }
  } catch {
    const raw = memStore.get(STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
    }
  }
  return { ...DEFAULT_SAVE };
}

export async function saveProgress(data: SaveData): Promise<void> {
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      await pf.set(STORAGE_KEY, data);
      return;
    }
  } catch {
    // Fallback below
  }

  const serialized = JSON.stringify(data);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    memStore.set(STORAGE_KEY, serialized);
  }
}

export function updateTouchGamepad(
  enabled: boolean,
  onLook?: (dx: number, dy: number) => void,
): void {
  if (!enabled) {
    window.pillowfort?.gamepad?.setControls(null);
    return;
  }
  window.pillowfort?.gamepad?.setControls({
    dpad: 'wasd',
    a: { label: t('thumbInteract'), key: 'E' },
    b: { label: t('thumbJump'), key: 'Space' },
    x: { label: t('thumbNurture'), key: 'G' },
    y: { label: t('thumbBrute'), key: 'F' },
    look: onLook,
  });
}
