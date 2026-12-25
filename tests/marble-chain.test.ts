import { describe, expect, it } from 'vitest';
import { MarbleChain } from '../src/engine/MarbleChain';
import { S } from '../src/engine/GameConfig';

const make = (cols: number[]) => new MarbleChain(cols.map((c, k) => ({ c, d: 500 - k * S, vd: 500 - k * S, chk: false })));

describe('MarbleChain', () => {
  it('generates a chain with no initial 3-in-a-row and even spacing', () => {
    const ch = MarbleChain.generate(80, 4);
    for (let i = 2; i < ch.length; i++) expect(ch.marbles[i].c === ch.marbles[i - 1].c && ch.marbles[i].c === ch.marbles[i - 2].c).toBe(false);
    for (let i = 1; i < ch.length; i++) expect(ch.marbles[i - 1].d - ch.marbles[i].d).toBe(S);
  });
  it('finds same-color runs (matching detection)', () => {
    expect(make([1, 2, 2, 2, 3]).runAt(2)).toEqual([1, 3]);
    expect(make([1, 2, 3]).runAt(1)).toEqual([1, 1]);
  });
  it('inserts a marble and keeps spacing by pushing the front forward', () => {
    const ch = make([0, 1, 2, 3]);
    ch.insertAt(2, 9);
    for (let i = 1; i < ch.length; i++) expect(ch.marbles[i - 1].d - ch.marbles[i].d).toBeGreaterThanOrEqual(S - 1e-9);
    expect(ch.marbles.map(m => m.c)).toEqual([0, 1, 9, 2, 3]);
  });
  it('removal flags the marble behind the gap, and the gap closes (chain compression)', () => {
    const ch = make([1, 2, 2, 2, 1]);
    ch.removeWhere((_, i) => i >= 1 && i <= 3);
    expect(ch.marbles[1].chk).toBe(true);
    expect(ch.popClosedGap()).toBe(-1);
    for (let k = 0; k < 600; k++) ch.advance(1 / 120, 0);
    expect(ch.popClosedGap()).toBe(1);
    expect(ch.marbles[0].d - ch.marbles[1].d).toBeCloseTo(S, 0);
  });
  it('triggers a chain reaction when closing a gap joins equal colors', () => {
    const ch = make([1, 1, 2, 2, 2, 1]);
    ch.removeWhere((_, i) => i >= 2 && i <= 4);
    for (let k = 0; k < 600; k++) ch.advance(1 / 120, 0);
    const i = ch.popClosedGap();
    const [l, r] = ch.runAt(i);
    expect(r - l + 1).toBe(3);
  });
});
