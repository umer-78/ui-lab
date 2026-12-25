import { useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';
import { thrown } from '../lib/logic';

const CARDS = ['Is the first tap obvious?', 'Does it work with one thumb?', 'What does an empty list say?', 'Can you undo it?'];
const TONES = ['bg-red-600 text-white', 'bg-white', 'bg-emerald-300', 'bg-emerald-950 text-white'];

function Card({ text, tone, depth, onGone }: { text: string; tone: string; depth: number; onGone: (side: number) => void }) {
  const spring = useLabSpring();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-16, 16]);
  return (
    <motion.li
      drag={depth === 0 ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.9}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, info) => { const side = thrown(info.offset.x, info.velocity.x); if (side) onGone(side); }}
      style={{ x, rotate, zIndex: 9 - depth }}
      initial={{ scale: 0.8, y: 40, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.06, y: depth * 15, opacity: 1 }}
      variants={{ gone: (side: number) => ({ x: side * 420, rotate: side * 24, opacity: 0, transition: { duration: 0.28 } }) }}
      exit="gone"
      transition={spring}
      aria-hidden={depth > 0}
      className={`absolute inset-x-4 top-0 grid h-40 touch-pan-y place-items-center rounded-2xl px-6 text-center text-xl font-bold select-none ${tone} ${depth === 0 ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      {text}
    </motion.li>
  );
}

export function CardStack() {
  const [top, setTop] = useState(0);
  const [side, setSide] = useState(1);
  const next = (to: number) => { setSide(to); setTop((t) => t + 1); };
  return (
    <div>
      <ul className="relative h-52 overflow-hidden" aria-label="Questions to ask of a screen">
        <AnimatePresence custom={side} initial={false}>
          {[2, 1, 0].map((depth) => {
            const n = top + depth;
            return <Card key={n} depth={depth} text={CARDS[n % CARDS.length]} tone={TONES[n % TONES.length]} onGone={next} />;
          })}
        </AnimatePresence>
      </ul>
      <div className="flex gap-2">
        <button type="button" onClick={() => next(-1)} className="h-11 rounded-lg bg-white px-4 font-semibold hover:bg-emerald-200">Throw left</button>
        <button type="button" onClick={() => next(1)} className="h-11 rounded-lg bg-white px-4 font-semibold hover:bg-emerald-200">Throw right</button>
      </div>
    </div>
  );
}
