import { SCORE } from './GameConfig';
export function baseScore(n: number): number {
  if (n < 3) return 0;
  if (n === 3) return SCORE[3];
  if (n === 4) return SCORE[4];
  return SCORE[5] + (n - 5) * SCORE.extraPerMarble;
}
/** combo starts at 1 for a player match and rises with every chain reaction. */
export function matchScore(n: number, combo: number): number {
  return Math.round(baseScore(n) * (1 + SCORE.comboStep * (Math.max(1, combo) - 1)));
}
