import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useMotionTemplate, useReducedMotion, useTransform } from 'motion/react';
import { useLab } from '../lib/LabSpring';
import type { Coil } from '../lib/coil';

/**
 * The name of the page is set in a typeface with a width axis, and the weight on the spring
 * drives it: pull the weight and the word stretches, let go and both settle together.
 */
export function Hero() {
  const { spring } = useLab();
  const host = useRef<HTMLDivElement>(null), coil = useRef<Coil | null>(null), calm = useReducedMotion();
  const pull = useMotionValue(0);
  const width = useTransform(pull, [-0.72, 0, 1], [58, 100, 150]);
  const settings = useMotionTemplate`"wdth" ${width}, "wght" 900`;

  useEffect(() => {
    const el = host.current;
    if (!el || typeof window.WebGLRenderingContext === 'undefined') return;
    let gone = false;
    // three.js is its own chunk and arrives after the words have been painted
    import('../lib/coil').then(({ createCoil }) => {
      if (gone) return;
      coil.current = createCoil(el, (x) => { if (!calm) pull.set(x); });
      if (!calm) coil.current.kick();
    }).catch(() => { /* no 3D here: the words and the curve still work */ });
    return () => { gone = true; coil.current?.dispose(); coil.current = null; };
  }, [calm, pull]);

  useEffect(() => { coil.current?.setSpring(spring); }, [spring]);

  return (
    <header className="hero">
      <nav className="top" aria-label="Links">
        <a href="https://umer-78.github.io/">All projects</a>
        <a href="https://github.com/umer-78/ui-lab">Code</a>
      </nav>
      <div className="hero-words">
        <motion.h1 style={{ fontVariationSettings: settings }}>UI Lab</motion.h1>
        <p className="lede">Tune one spring by hand and watch twelve React patterns move with it. Then copy the one you need, with your spring written in.</p>
        <div className="row">
          <a className="btn solid" href="#bench">Start tuning</a>
          <button className="btn" type="button" onClick={() => coil.current?.kick()}>Drop the weight</button>
        </div>
      </div>
      <div className="coil" ref={host} aria-hidden="true" />
    </header>
  );
}
