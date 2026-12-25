import { useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';

const HOLD = 1.1;   // seconds

/** For the things you should not do by accident: it only happens if you keep holding. */
export function HoldButton() {
  const spring = useLabSpring();
  const progress = useMotionValue(0);
  const width = useTransform(progress, (p) => `${Math.max(0, Math.min(1, p)) * 100}%`);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  const [done, setDone] = useState(false);

  const press = () => {
    if (done || run.current) return;
    run.current = animate(progress, 1, { duration: HOLD * (1 - progress.get()), ease: 'linear', onComplete: () => { run.current = null; setDone(true); } });
  };
  const release = () => {
    if (done || !run.current) return;
    run.current.stop();
    run.current = null;
    animate(progress, 0, spring);
  };

  return (
    <div className="grid h-44 place-items-center">
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        animate={{ scale: 1 }}
        transition={spring}
        onPointerDown={press} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
        onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); if (!event.repeat) press(); } }}
        onKeyUp={(event) => { if (event.key === ' ' || event.key === 'Enter') release(); }}
        onContextMenu={(event) => event.preventDefault()}
        aria-label={done ? 'Emptied' : 'Hold to empty the bin'}
        className="relative h-16 w-64 touch-none overflow-hidden rounded-2xl bg-white text-lg font-bold select-none"
      >
        <motion.span aria-hidden="true" style={{ width }} className="absolute inset-y-0 left-0 bg-red-600" />
        <span className="relative mix-blend-normal">{done ? 'Emptied' : 'Hold to empty the bin'}</span>
      </motion.button>
      <button type="button" hidden={!done} onClick={() => { setDone(false); animate(progress, 0, spring); }} className="h-11 rounded-lg px-4 font-semibold underline underline-offset-4">Put it all back</button>
      <p className="sr-only" aria-live="polite">{done ? 'The bin is empty' : ''}</p>
    </div>
  );
}
