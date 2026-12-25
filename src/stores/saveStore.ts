import type { Mode } from '../engine/GameConfig';
export interface Save { v: 1; unlocked: number; best: Record<Mode, number>; patterns: boolean }
export const SAVE_KEY = 'zumaReborn.v1';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
export const defaultSave = (): Save => ({ v: 1, unlocked: 1, best: { adv: 0, arc: 0, ta: 0 }, patterns: false });
const store = (): Store | null => { try { return localStorage; } catch { return null; } };

export function loadSave(s: Store | null = store()): Save {
  try {
    const raw = s?.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    const p = JSON.parse(raw);
    if (!p || p.v !== 1) return defaultSave();
    const d = defaultSave();
    return { v: 1, unlocked: Math.max(1, Number(p.unlocked) || 1), best: { ...d.best, ...(p.best || {}) }, patterns: !!p.patterns };
  } catch { return defaultSave(); }
}
export function writeSave(save: Save, s: Store | null = store()) {
  try { s?.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* storage unavailable */ }
}
