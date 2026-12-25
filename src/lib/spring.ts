// The arithmetic of a spring, with no React and no DOM, tested in src/test/spring.test.ts.
//
// A spring pulls a mass towards 1 with a force of stiffness x distance, and damping brakes it.
// The formulas below are the exact solution, so the curve drawn on the page is the movement
// Motion plays.

export interface Spring {
  stiffness: number;
  damping: number;
  mass: number;
}

export const LIMITS = {
  stiffness: { min: 20, max: 1200, step: 5 },
  damping: { min: 1, max: 80, step: 0.5 },
  mass: { min: 0.2, max: 5, step: 0.1 },
} as const;

export const START: Spring = { stiffness: 300, damping: 14, mass: 1 };

export const PRESETS: { name: string; spring: Spring }[] = [
  { name: 'Crisp', spring: { stiffness: 520, damping: 38, mass: 1 } },
  { name: 'Lively', spring: START },
  { name: 'Rubber', spring: { stiffness: 420, damping: 7, mass: 1 } },
  { name: 'Heavy', spring: { stiffness: 200, damping: 30, mass: 3 } },
  { name: 'Floaty', spring: { stiffness: 60, damping: 8, mass: 1 } },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const tidy = (value: number, step: number) => Number((Math.round(value / step) * step).toFixed(2));

/** Any numbers, turned into a spring inside the limits and on the sliders' steps. */
export function tame(spring: Spring): Spring {
  const one = (key: keyof Spring) => tidy(clamp(Number.isFinite(spring[key]) ? spring[key] : START[key], LIMITS[key].min, LIMITS[key].max), LIMITS[key].step);
  return { stiffness: one('stiffness'), damping: one('damping'), mass: one('mass') };
}

/** Damping as a share of what it takes to arrive without overshooting: 1 is exactly enough. */
export function dampingRatio({ stiffness, damping, mass }: Spring): number {
  return damping / (2 * Math.sqrt(stiffness * mass));
}

/** Where the spring is after t seconds, starting still at 0 and pulled to 1. */
export function position(spring: Spring, t: number): number {
  if (t <= 0) return 0;
  const w = Math.sqrt(spring.stiffness / spring.mass), z = dampingRatio(spring);
  if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
  }
  if (z === 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const root = w * Math.sqrt(z * z - 1), a = -z * w + root, b = -z * w - root;
  return 1 - (a * Math.exp(b * t) - b * Math.exp(a * t)) / (a - b);
}

/** How far past the end it goes, as a share of the way: 0.2 is 20%. */
export function overshoot(spring: Spring): number {
  const z = dampingRatio(spring);
  return z >= 1 ? 0 : Math.exp((-z * Math.PI) / Math.sqrt(1 - z * z));
}

/** When it is first farthest: the top of the first bump, or null when there is none. */
export function firstPeak(spring: Spring): { t: number; x: number } | null {
  const z = dampingRatio(spring);
  if (z >= 1) return null;
  const wd = Math.sqrt(spring.stiffness / spring.mass) * Math.sqrt(1 - z * z);
  return { t: Math.PI / wd, x: 1 + overshoot(spring) };
}

/** Seconds until it stays within 1% of the end. */
export function settleTime(spring: Spring): number {
  let last = 0;
  for (let t = 0; t < 12; t += 1 / 240) if (Math.abs(position(spring, t) - 1) > 0.01) last = t;
  return last;
}

/**
 * The spring whose first bump is at this time and height: what dragging the curve means.
 * The mass is kept, because time and height only fix the other two.
 */
export function fromPeak(t: number, x: number, mass: number): Spring {
  const over = clamp(x - 1, 0.002, 0.92), log = Math.log(over);
  const z = -log / Math.sqrt(Math.PI ** 2 + log ** 2);
  const w = Math.PI / (clamp(t, 0.03, 4) * Math.sqrt(1 - z * z));
  return tame({ stiffness: mass * w * w, damping: 2 * z * mass * w, mass });
}

/** The same movement played slower: at 0.25 it takes four times as long. */
export function atSpeed({ stiffness, damping, mass }: Spring, speed: number): Spring {
  return { stiffness: stiffness * speed * speed, damping: damping * speed, mass };
}

/** The spring as you would write it in code. */
export function asCode({ stiffness, damping, mass }: Spring): string {
  return `{ type: 'spring', stiffness: ${stiffness}, damping: ${damping}${mass === 1 ? '' : `, mass: ${mass}`} }`;
}

/** The helpers a pattern imports from logic.ts, cut out of that file so a pasted copy needs nothing else. */
function helpers(names: string[], logic: string): string {
  const blocks = logic.split(/\n{2,}(?=\/\*\*|export )/);
  return names.map((name) => blocks.find((b) => new RegExp(`^export (?:function|interface) ${name}\\b`, 'm').test(b)) ?? '')
    .map((b) => b.trim().replace(/^export /m, '')).join('\n\n');
}

/** A pattern's source as you would paste it: your numbers in place of the lab's hook, helpers included, React and Motion the only imports. */
export function withSpring(source: string, spring: Spring, logic = ''): string {
  let extra = '';
  const out = source
    .replace(/^import \{ useLabSpring \} from .*\n/m, '')
    .replace(/^import \{ (.+) \} from '\.\.\/lib\/logic';\n/m, (_, list: string) => {
      extra = helpers(list.split(',').map((n) => n.trim().replace(/^type /, '')), logic);
      return extra ? '//helpers\n' : '';
    })
    .replace(/useLabSpring\(\)/g, `${asCode(spring)} as const`);
  return out.replace('//helpers\n', () => `\n${extra}\n`);
}

/** Read a spring out of an address like #s=300,14,1, or null when there is none. */
export function readSpring(hash: string): Spring | null {
  const m = /^#s=([\d.]{1,6}),([\d.]{1,6}),([\d.]{1,6})$/.exec(hash);
  if (!m) return null;
  const [stiffness, damping, mass] = m.slice(1).map(Number);
  return [stiffness, damping, mass].every(Number.isFinite) ? tame({ stiffness, damping, mass }) : null;
}
export const writeSpring = ({ stiffness, damping, mass }: Spring) => `#s=${stiffness},${damping},${mass}`;

/** What the numbers feel like, in words. */
export function describe(spring: Spring): string {
  const over = Math.round(overshoot(spring) * 100), s = settleTime(spring).toFixed(2);
  return over >= 1 ? `Goes ${over}% too far, then settles in ${s} s.` : `Arrives in ${s} s without going too far.`;
}
