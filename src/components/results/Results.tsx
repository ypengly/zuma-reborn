import type { GameEngine } from '../../engine/GameEngine';

export function Results({ engine: e }: { engine: GameEngine }) {
  const win = e.phase === 'win';
  return (
    <>
      <h1>{win ? 'VICTORY' : 'GAME OVER'}</h1>
      <p>{e.msg}</p>
      <p>Score <b>{e.score}</b> · Marbles cleared {e.cleared}</p>
      <small>Best ({e.mode}): {e.save.best[e.mode]}</small>
      <div className="row">
        {e.canNext && <button onClick={() => e.next()}>Next level</button>}
        <button onClick={() => e.retry()}>{win ? 'Replay' : 'Try again'}</button>
        <button onClick={() => e.toMenu()}>Menu</button>
      </div>
      {win && e.mode === 'adv' && !e.canNext && <p>You’ve cleared every level in this build.</p>}
    </>
  );
}
