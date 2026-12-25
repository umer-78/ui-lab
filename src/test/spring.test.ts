import { describe, expect, it } from 'vitest';
import { LIMITS, PRESETS, START, asCode, atSpeed, dampingRatio, describe as words, firstPeak, fromPeak, overshoot, position, readSpring, settleTime, tame, withSpring, writeSpring, type Spring } from '../lib/spring';

/** The same spring stepped by force, to check the formulas against. */
function simulate({ stiffness, damping, mass }: Spring, until: number) {
  let x = 0, v = 0;
  const dt = 1 / 50000;
  for (let t = 0; t < until; t += dt) {
    v += ((stiffness * (1 - x) - damping * v) / mass) * dt;
    x += v * dt;
  }
  return x;
}

describe('the curve', () => {
  it('matches a spring stepped by force, whether it bounces, just arrives or creeps', () => {
    const springs: Spring[] = [...PRESETS.map((p) => p.spring), { stiffness: 100, damping: 20, mass: 1 }, { stiffness: 100, damping: 60, mass: 1 }];
    for (const s of springs) for (const t of [0.05, 0.2, 0.6]) expect(position(s, t)).toBeCloseTo(simulate(s, t), 2);
  });

  it('starts at 0 and ends at 1', () => {
    for (const { spring } of PRESETS) {
      expect(position(spring, 0)).toBe(0);
      expect(position(spring, 10)).toBeCloseTo(1, 5);
    }
  });

  it('peaks where it says it does', () => {
    const peak = firstPeak(START)!;
    expect(position(START, peak.t)).toBeCloseTo(peak.x, 6);
    expect(position(START, peak.t - 0.01)).toBeLessThan(peak.x);
    expect(position(START, peak.t + 0.01)).toBeLessThan(peak.x);
    expect(firstPeak({ stiffness: 100, damping: 20, mass: 1 })).toBeNull();
  });

  it('stays within 1% after the settle time', () => {
    for (const { spring } of PRESETS) {
      const end = settleTime(spring);
      for (let t = end + 0.01; t < end + 1; t += 0.01) expect(Math.abs(position(spring, t) - 1)).toBeLessThan(0.0101);
    }
  });
});

describe('dragging the curve', () => {
  it('finds the spring whose bump is under your finger', () => {
    for (const [t, x, mass] of [[0.18, 1.3, 1], [0.4, 1.1, 1], [0.3, 1.5, 2]] as const) {
      const peak = firstPeak(fromPeak(t, x, mass))!;
      expect(peak.t).toBeCloseTo(t, 1);
      expect(peak.x).toBeCloseTo(x, 1);
    }
  });

  it('stays inside the limits however far you drag', () => {
    for (const s of [fromPeak(0, 5, 1), fromPeak(99, 0, 5), fromPeak(0.001, 1, 0.2)]) {
      for (const key of ['stiffness', 'damping', 'mass'] as const) {
        expect(s[key]).toBeGreaterThanOrEqual(LIMITS[key].min);
        expect(s[key]).toBeLessThanOrEqual(LIMITS[key].max);
      }
    }
  });
});

describe('slow motion', () => {
  it('is the same movement stretched in time', () => {
    const slow = atSpeed(START, 0.2);
    expect(overshoot(slow)).toBeCloseTo(overshoot(START), 10);
    expect(position(slow, 1)).toBeCloseTo(position(START, 0.2), 10);
  });
});

describe('a spring in words, in code and in a link', () => {
  it('writes code you can paste, without a mass of 1', () => {
    expect(asCode({ stiffness: 300, damping: 14, mass: 1 })).toBe("{ type: 'spring', stiffness: 300, damping: 14 }");
    expect(asCode({ stiffness: 200, damping: 30, mass: 3 })).toContain('mass: 3');
  });

  it('puts the numbers into a copied pattern and drops the lab', () => {
    const source = "import { motion } from 'motion/react';\nimport { useLabSpring } from '../lib/LabSpring';\nimport { nap, type Bed } from '../lib/logic';\nconst spring = useLabSpring();\n";
    const logic = "// notes\n\n/** A rest. */\nexport function nap() {\n  return 1;\n}\n\nexport interface Bed {\n  soft: boolean;\n}\n\nexport function unused() {}\n";
    const out = withSpring(source, START, logic);
    expect(out).not.toMatch(/useLabSpring|LabSpring/);
    expect(out).toContain("const spring = { type: 'spring', stiffness: 300, damping: 14 } as const;");
    expect(out).toContain('/** A rest. */\nfunction nap() {');
    expect(out).toContain('interface Bed {');
    expect(out).not.toMatch(/unused|logic'/);
  });

  it('survives a link, and ignores a broken one', () => {
    expect(readSpring(writeSpring({ stiffness: 420, damping: 7.5, mass: 1.2 }))).toEqual({ stiffness: 420, damping: 7.5, mass: 1.2 });
    expect(readSpring('#s=99999,0,0')).toEqual({ stiffness: 1200, damping: 1, mass: 0.2 });
    for (const bad of ['', '#s=', '#s=1,2', '#s=a,b,c', '#s=1.2.3,4,5', '#cut']) expect(readSpring(bad)).toBeNull();
  });

  it('says what it will feel like', () => {
    expect(words({ stiffness: 100, damping: 20, mass: 1 })).toMatch(/without going too far/);
    expect(words(START)).toMatch(/^Goes 25% too far/);
    expect(dampingRatio({ stiffness: 100, damping: 20, mass: 1 })).toBe(1);
    expect(tame({ stiffness: NaN, damping: 3.14159, mass: 1 })).toEqual({ stiffness: START.stiffness, damping: 3, mass: 1 });
  });
});
