import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { LIMITS, PRESETS, asCode, describe, firstPeak, fromPeak, position, writeSpring, type Spring } from '../lib/spring';
import { useLab, useLabSpring } from '../lib/LabSpring';
import { CopyButton } from './CopyButton';

const W = 400, H = 230, SPAN = 1.2, TOP = 1.75, BOTTOM = -0.12;   // seconds across, and the share of the way up and down
const px = (t: number) => (t / SPAN) * W, py = (x: number) => H - ((x - BOTTOM) / (TOP - BOTTOM)) * H;

function curve(spring: Spring) {
  let d = '';
  for (let i = 0; i <= 160; i++) { const t = (i / 160) * SPAN; d += `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(position(spring, t)).toFixed(1)}`; }
  return d;
}

/** The spring's own drawing. Take hold of the first bump: sideways is time, up is overshoot. */
export function Tuner() {
  const { spring, setSpring, slow, setSlow } = useLab();
  const id = useId(), svg = useRef<SVGSVGElement>(null), [held, setHeld] = useState(false);
  const path = useMemo(() => curve(spring), [spring]);
  const peak = firstPeak(spring);
  // a spring with no bump still needs something to hold: the point where it is almost there
  const grip = peak && peak.t <= SPAN ? peak : { t: Math.min(SPAN * 0.92, peak ? SPAN * 0.92 : 0.5), x: peak ? position(spring, SPAN * 0.92) : position(spring, 0.5) };

  const take = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    const t = ((e.clientX - r.left) / r.width) * SPAN, x = BOTTOM + (1 - (e.clientY - r.top) / r.height) * (TOP - BOTTOM);
    setSpring(fromPeak(Math.max(0.04, t), x, spring.mass));
  };
  const nudge = (e: React.KeyboardEvent) => {
    const by: Record<string, [number, number]> = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, 0.03], ArrowDown: [0, -0.03] };
    const step = by[e.key];
    if (!step) return;
    e.preventDefault();
    setSpring(fromPeak(grip.t + step[0], Math.max(1.004, grip.x + step[1]), spring.mass));
  };

  return (
    <div className="tuner">
      <svg
        ref={svg} viewBox={`0 0 ${W} ${H}`} className={held ? 'held' : ''} role="group" aria-label={`The spring over ${SPAN} seconds. ${describe(spring)}`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); take(e); }}
        onPointerMove={(e) => { if (held) take(e); }}
        onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)}
      >
        {[0.25, 0.5, 0.75, 1].map((t) => <g key={t}><line className="grid" x1={px(t)} x2={px(t)} y1={0} y2={H} /><text x={px(t) + 5} y={H - 7}>{t} s</text></g>)}
        <line className="goal" x1={0} x2={W} y1={py(1)} y2={py(1)} />
        <path d={path} />
        <circle className="halo" cx={px(grip.t)} cy={py(grip.x)} r={24} />
        <circle
          className="grip" cx={px(grip.t)} cy={py(grip.x)} r={11} tabIndex={0} role="slider" onKeyDown={nudge}
          aria-label="Shape of the spring: arrow keys change its timing and overshoot" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((grip.x - 1) * 100)} aria-valuetext={describe(spring)}
        />
      </svg>
      <p className="feel" aria-live="polite">{describe(spring)}</p>
      <Runner />
      <div className="presets" role="group" aria-label="Springs to start from">
        {PRESETS.map((p) => {
          const on = writeSpring(p.spring) === writeSpring(spring);
          return <button key={p.name} type="button" aria-pressed={on} onClick={() => setSpring(p.spring)}>{p.name}</button>;
        })}
      </div>
      <div className="sliders">
        {(['stiffness', 'damping', 'mass'] as const).map((key) => (
          <label key={key} htmlFor={`${id}-${key}`}>
            <span>{key[0].toUpperCase() + key.slice(1)}</span>
            <input id={`${id}-${key}`} type="range" {...LIMITS[key]} value={spring[key]} onChange={(e) => setSpring({ ...spring, [key]: Number(e.target.value) })} />
            <output htmlFor={`${id}-${key}`}>{spring[key]}</output>
          </label>
        ))}
      </div>
      <label className="slow"><input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} /> Everything at a fifth of the speed</label>
      <div className="take">
        <code>{asCode(spring)}</code>
        <CopyButton text={() => asCode(spring)} label="Copy spring" />
        <CopyButton text={() => window.location.origin + window.location.pathname + writeSpring(spring)} label="Copy link" />
      </div>
    </div>
  );
}

/** A block that crosses the track every time the spring changes, so you feel the numbers. */
function Runner() {
  const { spring } = useLab(), transition = useLabSpring(), [far, setFar] = useState(false), key = writeSpring(spring), last = useRef(key);
  useEffect(() => {
    if (last.current === key) return;
    last.current = key;
    const t = setTimeout(() => setFar((f) => !f), 160);
    return () => clearTimeout(t);
  }, [key]);
  return (
    <button type="button" className="runner" onClick={() => setFar(!far)} aria-label="Run the block across the track">
      <motion.span initial={false} animate={{ left: far ? '84%' : '0%' }} transition={transition} />
    </button>
  );
}
