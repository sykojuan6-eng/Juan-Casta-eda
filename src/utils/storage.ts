import { PlayerProgress } from '../types/game';

const STORAGE_KEY = 'kiosko_arepas_progress_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  highScore: 0,
  bestDay: 1,
  totalDishesServed: 0,
  totalPerfectCooks: 0,
  endlessBestScore: 0,
};

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
      bestDay: typeof parsed.bestDay === 'number' ? parsed.bestDay : 1,
      totalDishesServed: typeof parsed.totalDishesServed === 'number' ? parsed.totalDishesServed : 0,
      totalPerfectCooks: typeof parsed.totalPerfectCooks === 'number' ? parsed.totalPerfectCooks : 0,
      endlessBestScore: typeof parsed.endlessBestScore === 'number' ? parsed.endlessBestScore : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(next: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}
