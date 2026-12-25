import type { Pt } from '../data/tracks';
export interface Path { pts: Pt[]; cum: number[]; len: number }
export interface PathPoint { x: number; y: number; a: number }

/** Smooth control points into a dense polyline with cumulative arc lengths. */
export function buildPath(ctrl: Pt[], samples = 14): Path {
  const n = ctrl.length, o: Pt[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = ctrl[Math.max(i - 1, 0)], b = ctrl[i], c = ctrl[i + 1], d = ctrl[Math.min(i + 2, n - 1)];
    for (let s = 0; s < samples; s++) {
      const t = s / samples, t2 = t * t, t3 = t2 * t;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3);
      o.push([f(0), f(1)]);
    }
  }
  o.push(ctrl[n - 1]);
  const cum = [0];
  for (let i = 1; i < o.length; i++) cum.push(cum[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]));
  return { pts: o, cum, len: cum[cum.length - 1] };
}

/** Position and direction (radians) at distance d along the path. */
export function at(P: Path, d: number): PathPoint {
  d = Math.max(0, Math.min(P.len, d));
  let lo = 0, hi = P.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.cum[m] <= d) lo = m; else hi = m; }
  const a = P.pts[lo], b = P.pts[hi], L = P.cum[hi] - P.cum[lo] || 1, t = (d - P.cum[lo]) / L;
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
