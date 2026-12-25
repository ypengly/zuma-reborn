import { COLORS, SPECIAL_LABEL } from '../data/marbles';
import { LEVELS } from '../data/levels';
import { FX, FY, H, W } from './GameConfig';
import { at } from './TrackSystem';
import type { GameEngine } from './GameEngine';

const dark = (h: string, f: number) => { const n = parseInt(h.slice(1), 16); return `rgb(${((n >> 16) * f) | 0},${(((n >> 8) & 255) * f) | 0},${((n & 255) * f) | 0})`; };
let sprites: HTMLCanvasElement[] = [];
let layers: HTMLCanvasElement[] = [];

function makeSprites() {
  sprites = COLORS.map(c => {
    const k = document.createElement('canvas'); k.width = k.height = 64;
    const x = k.getContext('2d')!;
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(34, 36, 28, 0, 7); x.fill();
    const g = x.createRadialGradient(24, 22, 3, 32, 32, 30);
    g.addColorStop(0, '#fff'); g.addColorStop(0.25, c); g.addColorStop(1, dark(c, 0.45));
    x.fillStyle = g; x.beginPath(); x.arc(32, 32, 28, 0, 7); x.fill();
    return k;
  });
}
function makeLayer(e: GameEngine, bi: number) {
  const k = document.createElement('canvas'); k.width = W; k.height = H;
  const x = k.getContext('2d')!; x.lineCap = x.lineJoin = 'round';
  const P = e.paths[bi];
  ([[46, 'rgba(0,0,0,.5)'], [40, '#7d6a4a'], [34, '#3b2f22'], [26, '#21190f']] as [number, string][]).forEach(([w, c]) => {
    x.lineWidth = w; x.strokeStyle = c; x.beginPath();
    P.pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke();
  });
  return k;
}

function pattern(ctx: CanvasRenderingContext2D, x: number, y: number, i: number) {
  const r = 5; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath();
  switch (i % 8) {
    case 0: ctx.arc(x, y, r - 1, 0, 7); break;
    case 1: ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r); ctx.lineTo(x - r, y + r); break;
    case 2: ctx.rect(x - r + 1, y - r + 1, 2 * r - 2, 2 * r - 2); break;
    case 3: ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); break;
    case 4: case 6: ctx.rect(x - 1, y - r, 2, 2 * r); ctx.rect(x - r, y - 1, 2 * r, 2); break;
    case 5: ctx.rect(x - r, y - 1, 2 * r, 2); break;
    default: ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y - r); ctx.lineTo(x, y + r);
  }
  ctx.fill();
}

function ball(ctx: CanvasRenderingContext2D, e: GameEngine, x: number, y: number, c: number, s: string | null, z = 1) {
  ctx.drawImage(sprites[c], x - 17 * z, y - 17 * z, 34 * z, 34 * z);
  if (e.save.patterns) pattern(ctx, x, y, c);
  if (s) {
    ctx.lineWidth = 2.5; ctx.strokeStyle = s === 'rainbow' ? '#fff' : '#fff8c0';
    ctx.beginPath(); ctx.arc(x, y, 14 * z, 0, 7); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `bold ${11 * z}px Georgia`; ctx.textAlign = 'center'; ctx.fillText(SPECIAL_LABEL[s], x, y + 4 * z);
  }
}

export function render(ctx: CanvasRenderingContext2D, e: GameEngine, scale: number) {
  if (!sprites.length) makeSprites();
  if (!layers.length) layers = e.paths.map((_, i) => makeLayer(e, i));
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const bi = e.phase === 'menu' ? 0 : e.bi, L = LEVELS[bi], T = e.T;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, L.bg[0]); g.addColorStop(1, L.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,200,.5)';
  for (let i = 0; i < 30; i++) {
    ctx.globalAlpha = 0.3 + 0.3 * Math.sin(T * 2 + i);
    ctx.beginPath(); ctx.arc((i * 137.5 + Math.sin(T / 2 + i) * 20) % W, (i * 71.3 + Math.cos(T / 3 + i * 2) * 20) % H, 1.8, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.drawImage(layers[bi], 0, 0);
  const P = e.paths[bi], end = P.pts[P.pts.length - 1];
  const hg = ctx.createRadialGradient(end[0], end[1], 2, end[0], end[1], 26);
  hg.addColorStop(0, '#000'); hg.addColorStop(0.7, '#100'); hg.addColorStop(1, 'rgba(200,40,20,.6)');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(end[0], end[1], 26, 0, 7); ctx.fill();
  if (e.phase === 'menu') return;

  for (const m of e.chain.marbles) { if (m.vd < 0) continue; const p = at(e.path, m.vd); ball(ctx, e, p.x, p.y, m.c, null); }
  for (const p of e.proj) ball(ctx, e, p.x, p.y, p.c, p.s);
  for (const p of e.parts) { ctx.globalAlpha = Math.max(0, p.l * 2); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;

  ctx.setLineDash([4, 10]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(FX + Math.cos(e.aim) * 50, FY + Math.sin(e.aim) * 50); ctx.lineTo(FX + Math.cos(e.aim) * 320, FY + Math.sin(e.aim) * 320); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.translate(FX, FY); ctx.rotate(e.aim);
  ctx.fillStyle = '#2c7a3a'; ctx.strokeStyle = '#d9b24a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3e9a4d'; ctx.beginPath(); ctx.ellipse(6, 0, 26, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; [-14, 14].forEach(y => { ctx.beginPath(); ctx.arc(12, y, 8, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#111'; [-14, 14].forEach(y => { ctx.beginPath(); ctx.arc(15, y, 4, 0, 7); ctx.fill(); });
  ctx.restore();
  ball(ctx, e, FX + Math.cos(e.aim) * 30, FY + Math.sin(e.aim) * 30, e.cur.c, e.cur.s);
  ball(ctx, e, FX - Math.cos(e.aim) * 22, FY - Math.sin(e.aim) * 22, e.nxt.c, e.nxt.s, 0.6);

  ctx.textAlign = 'center'; ctx.font = 'bold 18px Georgia';
  for (const t of e.txt) { ctx.globalAlpha = Math.min(1, t.l * 2); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(t.t, t.x, t.y); ctx.fillText(t.t, t.x, t.y); }
  ctx.globalAlpha = 1;

  ctx.font = 'bold 17px Georgia'; ctx.fillStyle = '#f3e9c6'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
  const line = (t: string, x: number, al: CanvasTextAlign) => { ctx.textAlign = al; ctx.strokeText(t, x, 596); ctx.fillText(t, x, 596); };
  line(`Score ${e.score}`, 12, 'left');
  line(e.mode === 'adv' ? LEVELS[e.li].name : e.mode === 'arc' ? `Arcade · Wave ${e.wave + 1}` : `Time ${Math.max(0, Math.ceil(e.time))}s`, FX, 'center');
  line((e.combo > 1 ? `Combo x${e.combo}  ` : '') + (e.slow > 0 ? 'SLOW ' : '') + (e.freeze > 0 ? 'FREEZE' : ''), W - 12, 'right');
  const prog = e.chain.length ? Math.min(1, e.chain.head.d / e.path.len) : 0;
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(12, 10, 200, 10); ctx.fillStyle = prog > 0.8 ? '#e63946' : '#e8b94a'; ctx.fillRect(12, 10, 200 * prog, 10);
  if (prog > 0.8) { ctx.fillStyle = `rgba(230,40,30,${0.15 + 0.1 * Math.sin(T * 8)})`; ctx.fillRect(0, 0, W, H); }
}
