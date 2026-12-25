import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';

const TOOLS = [
  ['Draw', 'M4 20l4-1L19 8l-3-3L5 16z'], ['Cut', 'M6 18a2.5 2.5 0 1 0 .1 0zM18 18a2.5 2.5 0 1 0 .1 0zM8 16 18 4M16 16 6 4'], ['Measure', 'M3 15 15 3l6 6L9 21zM7 11l2 2M10 8l3 3M13 5l2 2'],
  ['Weigh', 'M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z'], ['Time', 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9 2h6'],
] as const;

function Tool({ name, path, pointer, onPick }: { name: string; path: string; pointer: MotionValue<number>; onPick: () => void }) {
  const spring = useLabSpring();
  const ref = useRef<HTMLButtonElement>(null);
  // the nearer the pointer, the bigger the tool
  const near = useTransform(pointer, (x) => {
    const box = ref.current?.getBoundingClientRect();
    return box ? x - box.left - box.width / 2 : Infinity;
  });
  const size = useSpring(useTransform(near, [-130, 0, 130], [46, 78, 46]), spring);
  return (
    <motion.button
      ref={ref} type="button" aria-label={name} title={name} onClick={onPick} style={{ width: size, height: size }}
      whileTap={{ y: -14 }} transition={spring}
      className="grid shrink-0 place-items-center rounded-2xl bg-emerald-200 text-emerald-950"
    >
      <svg viewBox="0 0 24 24" className="size-3/5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
    </motion.button>
  );
}

export function Dock() {
  const pointer = useMotionValue(Infinity);
  const [picked, setPicked] = useState('nothing yet');
  return (
    <div>
      <div
        className="flex h-28 items-end justify-center gap-2 rounded-2xl bg-emerald-950 px-3 pb-3 sm:gap-3"
        onPointerMove={(event) => pointer.set(event.clientX)}
        onPointerLeave={() => pointer.set(Infinity)}
      >
        {TOOLS.map(([name, path]) => <Tool key={name} name={name} path={path} pointer={pointer} onPick={() => setPicked(name)} />)}
      </div>
      <p className="mt-3" aria-live="polite">Picked up: {picked}</p>
    </div>
  );
}
