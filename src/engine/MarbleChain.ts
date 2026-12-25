import { CATCHUP, S } from './GameConfig';

export interface Marble { c: number; d: number; vd: number; chk: boolean } // d = logic distance, vd = drawn distance

/** The chain is an ordered list, index 0 = front (closest to the hole). Pure logic, no rendering. */
export class MarbleChain {
  constructor(public marbles: Marble[] = []) {}

  static generate(n: number, nc: number, rand: () => number = Math.random): MarbleChain {
    const m: Marble[] = [];
    for (let k = 0; k < n; k++) {
      let c: number;
      do { c = Math.floor(rand() * nc); } while (k > 1 && m[k - 1].c === c && m[k - 2].c === c);
      m.push({ c, d: -k * S, vd: -k * S, chk: false });
    }
    return new MarbleChain(m);
  }

  get length() { return this.marbles.length; }
  get head() { return this.marbles[0]; }
  get tailEntering() { return this.length > 0 && this.marbles[this.length - 1].d < 0; }

  /** Inclusive [left, right] indices of the same-color run around i. */
  runAt(i: number): [number, number] {
    const m = this.marbles, c = m[i].c;
    let l = i, r = i;
    while (l > 0 && m[l - 1].c === c) l--;
    while (r < m.length - 1 && m[r + 1].c === c) r++;
    return [l, r];
  }

  /** Insert before index idx (idx === length appends). Front marbles are pushed forward to keep spacing. */
  insertAt(idx: number, c: number, drawOffset = 0): Marble {
    const m = this.marbles;
    const d = idx < m.length ? m[idx].d + S : m[m.length - 1].d - S;
    const nm: Marble = { c, d, vd: d + drawOffset, chk: false };
    m.splice(idx, 0, nm);
    for (let i = idx - 1; i >= 0; i--) if (m[i].d < m[i + 1].d + S) m[i].d = m[i + 1].d + S;
    return nm;
  }

  /** Remove marbles matching pred. The marble right behind each gap is flagged so a chain reaction can be checked when it closes. */
  removeWhere(pred: (m: Marble, i: number) => boolean): Marble[] {
    const keep: Marble[] = [], gone: Marble[] = [];
    let prev = false;
    this.marbles.forEach((x, i) => {
      const r = pred(x, i);
      if (r) gone.push(x); else { if (prev && keep.length) x.chk = true; keep.push(x); }
      prev = r;
    });
    this.marbles = keep;
    return gone;
  }

  /** Move the head, let followers close gaps, ease the drawn positions. */
  advance(dt: number, speed: number) {
    const m = this.marbles;
    if (!m.length) return;
    m[0].d += speed * dt;
    for (let i = 1; i < m.length; i++) {
      const w = m[i - 1].d - S;
      if (m[i].d < w) m[i].d = Math.min(w, m[i].d + (CATCHUP + speed) * dt);
    }
    for (const x of m) x.vd += (x.d - x.vd) * Math.min(1, dt * 18);
  }

  /** Index of a flagged marble whose gap has just closed (flag is cleared), or -1. */
  popClosedGap(): number {
    const m = this.marbles;
    for (let i = 1; i < m.length; i++) {
      if (m[i].chk && m[i - 1].d - S - m[i].d < 0.5) { m[i].chk = false; return i; }
    }
    return -1;
  }
}
