import { useState } from 'react';
import { motion } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';

const LINE = 'Every word gets its own spring and a short wait';

export function WordRise() {
  const spring = useLabSpring();
  const [round, setRound] = useState(0);
  return (
    <div>
      {/* The sentence is read once, whole; the moving copies are decoration. */}
      <p className="sr-only">{LINE}</p>
      <motion.p
        key={round}
        aria-hidden="true"
        className="min-h-32 text-3xl leading-tight font-extrabold"
        initial="down"
        whileInView="up"
        viewport={{ once: true, amount: 0.6 }}
        transition={{ staggerChildren: 0.06 }}
      >
        {LINE.split(' ').map((word, i) => (
          <span key={i} className="inline-block overflow-hidden pr-[0.26em] pb-1 align-bottom">
            <motion.span className="inline-block" variants={{ down: { y: '115%', rotate: 8 }, up: { y: 0, rotate: 0 } }} transition={spring}>{word}</motion.span>
          </span>
        ))}
      </motion.p>
      <button type="button" onClick={() => setRound(round + 1)} className="h-11 rounded-lg bg-white px-4 font-semibold hover:bg-emerald-200">Again</button>
    </div>
  );
}
