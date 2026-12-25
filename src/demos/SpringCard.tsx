import { useRef } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';
import { dragBounds } from '../lib/logic';

const STEP = 28;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function SpringCard() {
  const spring = useLabSpring();
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lean = useTransform(x, [-160, 160], [-14, 14]);

  // Keyboard equivalent of dragging: arrows move within the same bounds, Escape goes home.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') { animate(x, 0, spring); animate(y, 0, spring); return; }
    const moves: Record<string, [number, number]> = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };
    const move = moves[event.key];
    if (!move || !box.current || !card.current) return;
    event.preventDefault();
    const b = dragBounds(box.current.getBoundingClientRect(), card.current.getBoundingClientRect());
    animate(x, clamp(x.get() + move[0], b.left, b.right), spring);
    animate(y, clamp(y.get() + move[1], b.top, b.bottom), spring);
  };

  return (
    <div ref={box} className="relative grid h-60 place-items-center overflow-hidden rounded-xl bg-emerald-950">
      <span aria-hidden="true" className="pointer-events-none absolute h-24 w-40 rounded-2xl border-2 border-dashed border-emerald-300/50" />
      <motion.div
        ref={card}
        drag
        dragConstraints={box}
        dragElastic={0.18}
        dragMomentum={false}
        onDragEnd={() => { animate(x, 0, { ...spring, velocity: x.getVelocity() }); animate(y, 0, { ...spring, velocity: y.getVelocity() }); }}
        style={{ x, y, rotate: lean }}
        whileTap={{ scale: 1.06 }}
        transition={spring}
        tabIndex={0}
        role="button"
        aria-label="Spring card. Drag it, or use the arrow keys; Escape sends it home."
        onKeyDown={onKeyDown}
        className="relative z-10 grid h-24 w-40 cursor-grab touch-none place-items-center rounded-2xl bg-red-600 text-lg font-bold text-white select-none active:cursor-grabbing"
      >
        Throw me
      </motion.div>
    </div>
  );
}
