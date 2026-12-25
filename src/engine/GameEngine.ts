import { LEVELS } from '../data/levels';
import { COLORS } from '../data/marbles';
import { sfx } from './Audio';
import { CATCHUP, FX, FY, H, HIT_DIST, Mode, Phase, S, SHOT_SPEED, SPECIALS, Special, W } from './GameConfig';
import { MarbleChain } from './MarbleChain';
import { render } from './Renderer';
import { baseScore, matchScore } from './ScoreSystem';
import { Path, at, buildPath } from './TrackSystem';
import { Save, loadSave, writeSave } from '../stores/saveStore';

export interface Shot { c: number; s: Special }
interface Proj extends Shot { x: number; y: number; vx: number; vy: number }
interface Part { x: number; y: number; vx: number; vy: number; l: number; col: string }
interface Txt { x: number; y: number; t: string; l: number }
void CATCHUP; void baseScore;

/** Game simulation + input + render loop. Independent of React: the UI only listens via onChange. */
export class GameEngine {
  phase: Phase = 'menu'; msg = ''; mode: Mode = 'adv'; li = 0; bi = 0; wave = 0; nc = 4; v = 40;
  paths: Path[] = LEVELS.map(l => buildPath(l.pts));
  path: Path = this.paths[0]; chain = new MarbleChain();
  proj: Proj[] = []; parts: Part[] = []; txt: Txt[] = [];
  score = 0; combo = 0; cleared = 0; time = 90; slow = 0; freeze = 0; cool = 0; aim = -Math.PI / 2; T = 0;
  cur: Shot = { c: 0, s: null }; nxt: Shot = { c: 0, s: null };
  save: Save = loadSave();
  private raf = 0; private last = 0; private acc = 0; private off: (() => void)[] = [];
  private ctx: CanvasRenderingContext2D;

  constructor(private cv: HTMLCanvasElement, private onChange: () => void) { this.ctx = cv.getContext('2d')!; }

  // ---- lifecycle
  attach() {
    const on = <K extends keyof HTMLElementEventMap>(t: HTMLElement | Window, ev: string, f: (e: any) => void) => { t.addEventListener(ev, f); this.off.push(() => t.removeEventListener(ev, f)); };
    on(this.cv, 'pointermove', (e: PointerEvent) => this.setAim(e));
    on(this.cv, 'pointerdown', (e: PointerEvent) => { e.preventDefault(); this.setAim(e); if (e.button === 2) this.swap(); else this.shoot(); });
    on(this.cv, 'contextmenu', (e: Event) => e.preventDefault());
    on(window, 'keydown', (e: KeyboardEvent) => {
      if (e.code === 'Space') { e.preventDefault(); this.swap(); }
      else if (e.code === 'KeyP' || e.code === 'Escape') this.togglePause();
      else if (e.code === 'KeyC') this.togglePatterns();
      else if (e.code === 'ArrowLeft') this.aim -= 0.08;
      else if (e.code === 'ArrowRight') this.aim += 0.08;
      else if (e.code === 'Enter' || e.code === 'ArrowUp') this.shoot();
    });
    const fit = () => { const dpr = Math.min(devicePixelRatio || 1, 2), w = this.cv.clientWidth || W; this.cv.width = w * dpr; this.cv.height = (w * dpr * H) / W; };
    fit(); on(window, 'resize', fit);
    this.last = performance.now();
    const frame = (t: number) => {
      const dt = Math.min((t - this.last) / 1000, 0.05); this.last = t; this.T += dt;
      if (this.phase === 'play') { this.acc += dt; while (this.acc >= 1 / 120) { this.step(1 / 120); this.acc -= 1 / 120; } }
      render(this.ctx, this, this.cv.width / W);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }
  dispose() { cancelAnimationFrame(this.raf); this.off.forEach(f => f()); this.off = []; }
  private setAim(e: PointerEvent) { const r = this.cv.getBoundingClientRect(); this.aim = Math.atan2(((e.clientY - r.top) * H) / r.height - FY, ((e.clientX - r.left) * W) / r.width - FX); }
  private set(p: Phase, msg = '') { this.phase = p; this.msg = msg; this.onChange(); }

  // ---- public commands (used by React)
  get canNext() { return this.phase === 'win' && this.mode === 'adv' && this.li < LEVELS.length - 1; }
  startGame(mode: Mode, li = 0) { this.mode = mode; this.li = li; this.begin(false); }
  retry() { this.begin(false); }
  next() { this.li++; this.begin(false); }
  toMenu() { this.set('menu'); }
  togglePause() { if (this.phase === 'play') this.set('paused'); else if (this.phase === 'paused') this.set('play'); }
  togglePatterns() { this.save.patterns = !this.save.patterns; writeSave(this.save); this.onChange(); }
  swap() { if (this.phase === 'play') { [this.cur, this.nxt] = [this.nxt, this.cur]; sfx(400, 0.04); } }
  shoot() {
    if (this.phase !== 'play' || this.cool > 0) return;
    const a = this.aim;
    this.proj.push({ x: FX + Math.cos(a) * 34, y: FY + Math.sin(a) * 34, vx: Math.cos(a) * SHOT_SPEED, vy: Math.sin(a) * SHOT_SPEED, ...this.cur });
    this.cur = this.nxt; this.nxt = this.pick(); this.cool = 0.2; sfx(520, 0.06, 'triangle');
  }

  // ---- setup
  private pick(): Shot {
    const present = [...new Set(this.chain.marbles.map(m => m.c))];
    const c = present.length ? present[Math.floor(Math.random() * present.length)] : Math.floor(Math.random() * this.nc);
    return { c, s: Math.random() < 0.08 ? SPECIALS[Math.floor(Math.random() * SPECIALS.length)] : null };
  }
  private begin(keep: boolean) {
    this.wave = keep ? this.wave + 1 : 0;
    const bi = this.mode === 'adv' ? this.li : this.wave % LEVELS.length, b = LEVELS[bi];
    this.bi = bi; this.path = this.paths[bi];
    this.nc = this.mode === 'adv' ? b.col : Math.min(8, 4 + (this.wave >> 1));
    this.v = this.mode === 'adv' ? b.v : b.v + this.wave * 4;
    this.chain = MarbleChain.generate(this.mode === 'adv' ? b.n : 40 + this.wave * 4, this.nc);
    this.proj = []; this.parts = []; this.txt = []; this.slow = this.freeze = 0; this.cool = 0; this.aim = -Math.PI / 2;
    if (!keep) { this.score = 0; this.combo = 0; this.cleared = 0; this.time = 90; }
    this.cur = this.pick(); this.nxt = this.pick(); this.set('play');
  }

  // ---- simulation
  private step(dt: number) {
    this.cool -= dt; this.slow = Math.max(0, this.slow - dt); this.freeze = Math.max(0, this.freeze - dt);
    if (this.mode === 'ta') { this.time -= dt; if (this.time <= 0) return this.finish(false, 'Time’s up!'); }
    const ch = this.chain;
    if (ch.length) {
      const sp = this.v * (this.freeze > 0 ? 0 : this.slow > 0 ? 0.4 : 1) * (ch.tailEntering ? 5 : 1);
      ch.advance(dt, sp);
      const i = ch.popClosedGap(); if (i > 0) this.tryMatch(i, true);
      if (ch.length && ch.head.d >= this.path.len - S * 0.4) return this.finish(false, 'The marbles reached the hole!');
    }
    for (let k = this.proj.length - 1; k >= 0; k--) {
      const p = this.proj[k]; p.x += p.vx * dt; p.y += p.vy * dt;
      let hit = -1, best = HIT_DIST * HIT_DIST;
      this.chain.marbles.forEach((m, j) => { if (m.vd < 0) return; const q = at(this.path, m.vd), d2 = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d2 < best) { best = d2; hit = j; } });
      if (hit >= 0) { this.proj.splice(k, 1); this.insertShot(hit, p); }
      else if (p.x < -60 || p.x > W + 60 || p.y < -60 || p.y > H + 60) this.proj.splice(k, 1);
    }
    for (let k = this.parts.length - 1; k >= 0; k--) { const p = this.parts[k]; p.x += p.vx * dt; p.y += p.vy * dt; if ((p.l -= dt) <= 0) this.parts.splice(k, 1); }
    for (let k = this.txt.length - 1; k >= 0; k--) { const t = this.txt[k]; t.y -= 30 * dt; if ((t.l -= dt) <= 0) this.txt.splice(k, 1); }
    if (!this.chain.length) this.levelCleared();
  }
  private remove(pred: Parameters<MarbleChain['removeWhere']>[0]) {
    const gone = this.chain.removeWhere(pred);
    for (const m of gone) { const p = at(this.path, m.vd); for (let k = 0; k < 5; k++) this.parts.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, l: 0.5, col: COLORS[m.c] }); }
    return gone.length;
  }
  private tryMatch(i: number, react: boolean): boolean {
    const [l, r] = this.chain.runAt(i), n = r - l + 1;
    if (n < 3) return false;
    this.combo = react ? this.combo + 1 : 1;
    const pts = matchScore(n, this.combo), p = at(this.path, this.chain.marbles[i].vd);
    this.score += pts; this.cleared += n;
    this.txt.push({ x: p.x, y: p.y, t: (react ? `Chain x${this.combo}! ` : '') + `+${pts}`, l: 1.1 });
    if (this.mode === 'ta' && n >= 4) this.time += 2;
    this.remove((_, k) => k >= l && k <= r); sfx(300 + this.combo * 70, 0.15, 'triangle');
    return true;
  }
  private insertShot(j: number, p: Proj) {
    const ch = this.chain, hit = ch.marbles[j], pos = at(this.path, hit.vd);
    const dot = (p.x - pos.x) * Math.cos(pos.a) + (p.y - pos.y) * Math.sin(pos.a);
    const idx = dot > 0 ? j : j + 1, nm = ch.insertAt(idx, p.c, (dot > 0 ? -S : S) * 0.6);
    if (p.s === 'rainbow') {
      let best = nm.c, bl = 0;
      for (const o of [ch.marbles[idx - 1], ch.marbles[idx + 1]]) if (o) { nm.c = o.c; const [l, r] = ch.runAt(idx); if (r - l + 1 > bl) { bl = r - l + 1; best = o.c; } }
      nm.c = best;
    }
    sfx(180, 0.07, 'square');
    if (p.s === 'bomb') {
      const a = Math.max(0, idx - 2), b = idx + 2, n = this.remove((_, k) => k >= a && k <= b);
      this.score += 40 * n; this.cleared += n; this.combo = 0; this.txt.push({ x: pos.x, y: pos.y, t: `BOOM +${40 * n}`, l: 1.1 }); sfx(90, 0.3, 'sawtooth'); return;
    }
    if (p.s === 'light') {
      const hc = hit.c, n = this.remove(m => m.c === hc || m === nm);
      this.score += 25 * n; this.cleared += n; this.combo = 0; this.txt.push({ x: pos.x, y: pos.y, t: `ZAP +${25 * n}`, l: 1.1 }); sfx(700, 0.25, 'sawtooth'); return;
    }
    if (p.s === 'slow') { this.slow = 6; this.txt.push({ x: pos.x, y: pos.y, t: 'SLOW', l: 1 }); }
    if (p.s === 'freeze') { this.freeze = 3; this.txt.push({ x: pos.x, y: pos.y, t: 'FREEZE', l: 1 }); }
    if (!this.tryMatch(idx, false)) this.combo = 0;
  }
  private levelCleared() {
    if (this.mode === 'adv') { this.save.unlocked = Math.max(this.save.unlocked, Math.min(LEVELS.length, this.li + 2)); return this.finish(true, 'Level cleared!'); }
    const s = this.score + 200; this.begin(true); this.score = s; this.txt.push({ x: 400, y: 200, t: `Wave ${this.wave + 1}`, l: 1.5 });
  }
  private finish(win: boolean, msg: string) {
    this.save.best[this.mode] = Math.max(this.save.best[this.mode] || 0, this.score);
    writeSave(this.save); sfx(win ? 800 : 120, 0.5, 'triangle'); this.set(win ? 'win' : 'over', msg);
  }
}
