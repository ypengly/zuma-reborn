import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameEngine } from '../engine/GameEngine';
import { MainMenu } from '../components/menu/MainMenu';
import { Results } from '../components/results/Results';

export default function App() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<GameEngine | null>(null);
  const [, bump] = useState(0);

  useEffect(() => {
    const e = new GameEngine(ref.current!, () => bump(n => n + 1));
    e.attach(); setEngine(e);
    return () => e.dispose();
  }, []);

  const phase = engine?.phase ?? 'menu';
  const overlay = phase === 'menu' || phase === 'paused' || phase === 'win' || phase === 'over';
  return (
    <div id="w">
      <canvas ref={ref} width={800} height={600} />
      <AnimatePresence>
        {engine && overlay && (
          <motion.div id="ov" key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {phase === 'menu' && <MainMenu engine={engine} />}
            {phase === 'paused' && (<><h1>PAUSED</h1><div className="row"><button onClick={() => engine.togglePause()}>Resume</button><button onClick={() => engine.toMenu()}>Menu</button></div></>)}
            {(phase === 'win' || phase === 'over') && <Results engine={engine} />}
          </motion.div>
        )}
      </AnimatePresence>
      <div id="bar">
        <button onClick={() => engine?.swap()}>Swap (Space)</button>
        <button onClick={() => engine?.togglePause()}>Pause (P)</button>
        <button onClick={() => engine?.toMenu()}>Menu</button>
      </div>
    </div>
  );
}
