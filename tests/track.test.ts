import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { at, buildPath } from '../src/engine/TrackSystem';

describe('TrackSystem', () => {
  it('builds a path with increasing arc length for every level', () => {
    for (const l of LEVELS) {
      const p = buildPath(l.pts);
      expect(p.len).toBeGreaterThan(1500);
      for (let i = 1; i < p.cum.length; i++) expect(p.cum[i]).toBeGreaterThanOrEqual(p.cum[i - 1]);
    }
  });
  it('positions marbles by path distance', () => {
    const p = buildPath([[0, 0], [100, 0]]);
    const q = at(p, 50);
    expect(q.x).toBeCloseTo(50, 0); expect(q.y).toBeCloseTo(0, 5); expect(q.a).toBeCloseTo(0, 5);
    expect(at(p, 9999).x).toBeCloseTo(100, 5);
  });
});
