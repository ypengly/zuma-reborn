import { describe, expect, it } from 'vitest';
import { baseScore, matchScore } from '../src/engine/ScoreSystem';
describe('ScoreSystem', () => {
  it('scores matches', () => { expect(baseScore(2)).toBe(0); expect(baseScore(3)).toBe(30); expect(baseScore(4)).toBe(50); expect(baseScore(5)).toBe(80); expect(baseScore(7)).toBe(140); });
  it('applies combo multiplier', () => { expect(matchScore(3, 1)).toBe(30); expect(matchScore(3, 3)).toBe(60); });
});
