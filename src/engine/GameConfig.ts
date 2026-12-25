export const W = 800, H = 600;      // logical board size
export const R = 15, S = 30;        // marble radius, spacing along the track
export const FX = 400, FY = 300;    // frog position
export const SHOT_SPEED = 950;
export const CATCHUP = 300;         // px/s a gap closes at
export const HIT_DIST = 27;         // projectile-to-marble collision distance
export const SCORE = { 3: 30, 4: 50, 5: 80, extraPerMarble: 30, comboStep: 0.5 };
export const SPECIALS = ['bomb', 'light', 'slow', 'freeze', 'rainbow'] as const;
export type Special = (typeof SPECIALS)[number] | null;
export type Mode = 'adv' | 'arc' | 'ta';
export type Phase = 'menu' | 'play' | 'paused' | 'win' | 'over';
