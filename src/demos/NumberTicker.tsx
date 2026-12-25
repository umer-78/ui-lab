import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';
import { formatTicker } from '../lib/logic';

const button = 'h-11 rounded-lg bg-white px-4 font-semibold hover:bg-emerald-200';

export function NumberTicker() {
  const spring = useLabSpring();
  const [target, setTarget] = useState(12480);
  const value = useSpring(0, spring);
  const text = useTransform(value, (v) => formatTicker(v));

  useEffect(() => { value.set(target); }, [target, value]);

  return (
    <div>
      {/* The animated number is hidden from screen readers; they hear only the settled value. */}
      <motion.p aria-hidden="true" className="text-6xl font-extrabold tracking-tight">{text}</motion.p>
      <p className="sr-only" aria-live="polite">{formatTicker(target)}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => setTarget((t) => t + 1000)} className={button}>+1,000</button>
        <button type="button" onClick={() => setTarget(Math.round(Math.random() * 1_000_000))} className={button}>Random</button>
        <button type="button" onClick={() => setTarget(0)} className={button}>Zero</button>
      </div>
    </div>
  );
}
