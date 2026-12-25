import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { afterAll, describe, expect, it } from 'vitest';
import { withSpring } from '../lib/spring';

// What "Copy with your spring" hands over must run in someone else's project, so each copy is type-checked alone.
const root = process.cwd(), out = join(root, 'node_modules/.copied');
const logic = readFileSync(join(root, 'src/lib/logic.ts'), 'utf8');
const files = readdirSync(join(root, 'src/demos'));
const copies = files.map((f) => ({ f, code: withSpring(readFileSync(join(root, 'src/demos', f), 'utf8'), { stiffness: 180, damping: 11, mass: 1.5 }, logic) }));

afterAll(() => rmSync(out, { recursive: true, force: true }));

describe('the code you copy', () => {
  it('covers all twelve patterns and imports nothing but React and Motion', () => {
    expect(files).toHaveLength(12);
    for (const { code } of copies) {
      expect([...code.matchAll(/^import .* from '(.+)';$/gm)].map((m) => m[1]).every((from) => from === 'react' || from === 'motion/react')).toBe(true);
      expect(code).toContain('stiffness: 180');
    }
  });

  it('type-checks on its own, every file', () => {
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    for (const { f, code } of copies) writeFileSync(join(out, f), code);
    const program = ts.createProgram(files.map((f) => join(out, f)), {
      strict: true, noEmit: true, skipLibCheck: true, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, moduleDetection: ts.ModuleDetectionKind.Force, types: [],
    });
    const problems = ts.getPreEmitDiagnostics(program).map((d) => `${d.file?.fileName.split('/').pop()}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`);
    expect(problems).toEqual([]);
  }, 60_000);
});
