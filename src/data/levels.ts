import { DESERT, JUNGLE, Pt, spiralTrack } from './tracks';
export interface Level { name: string; bg: [string, string]; n: number; col: number; v: number; pts: Pt[] }
// Add new levels/tracks here: control points are smoothed with a Catmull-Rom spline.
export const LEVELS: Level[] = [
  { name: 'Ancient Jungle', bg: ['#1c5a2e', '#0a2412'], n: 44, col: 4, v: 42, pts: JUNGLE },
  { name: 'Desert Temple', bg: ['#7a4a1e', '#2a1608'], n: 52, col: 5, v: 46, pts: DESERT },
  { name: 'Lost Atlantis', bg: ['#0e4a78', '#041528'], n: 58, col: 5, v: 50, pts: spiralTrack() },
];
