import { describe, expect, it } from 'vitest';
import { defaultSave, loadSave, SAVE_KEY, writeSave } from '../src/stores/saveStore';
const fake = () => { const m: Record<string, string> = {}; return { getItem: (k: string) => m[k] ?? null, setItem: (k: string, v: string) => { m[k] = v; } }; };
describe('save system', () => {
  it('returns defaults when empty or corrupt', () => {
    expect(loadSave(fake())).toEqual(defaultSave());
    const s = fake(); s.setItem(SAVE_KEY, '{nope'); expect(loadSave(s)).toEqual(defaultSave());
    s.setItem(SAVE_KEY, JSON.stringify({ v: 99 })); expect(loadSave(s)).toEqual(defaultSave());
  });
  it('round-trips progress', () => {
    const s = fake(), save = defaultSave(); save.unlocked = 3; save.best.arc = 1234; save.patterns = true;
    writeSave(save, s); expect(loadSave(s)).toEqual(save);
  });
});
