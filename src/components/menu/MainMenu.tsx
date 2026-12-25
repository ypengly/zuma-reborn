import { LEVELS } from '../../data/levels';
import type { GameEngine } from '../../engine/GameEngine';

export function MainMenu({ engine }: { engine: GameEngine }) {
  const s = engine.save;
  return (
    <>
      <h1>ZUMA REBORN</h1>
      <p className="sub">THE ANCIENT MARBLE QUEST</p>
      <div className="row">
        {LEVELS.map((l, i) => (
          <button key={l.name} disabled={i >= s.unlocked} onClick={() => engine.startGame('adv', i)}>
            {i >= s.unlocked ? '🔒 ' : ''}{i + 1}. {l.name}
          </button>
        ))}
      </div>
      <div className="row">
        <button onClick={() => engine.startGame('arc')}>Arcade (endless)</button>
        <button onClick={() => engine.startGame('ta')}>Time Attack (90s)</button>
        <button onClick={() => engine.togglePatterns()}>Patterns: {s.patterns ? 'on' : 'off'}</button>
      </div>
      <small>Best — Adventure {s.best.adv} · Arcade {s.best.arc} · Time Attack {s.best.ta}</small>
      <small>Aim with mouse or finger · click/tap to shoot · right-click or Space to swap · P to pause<br />Ringed marbles: B bomb, L lightning, S slow, F freeze, R rainbow</small>
    </>
  );
}
