import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { main } from './main';

const fx = (p: string) => fileURLToPath(new URL(`../fixtures/${p}`, import.meta.url));

function capture() {
  const lines: string[] = [];
  return { io: { log: (s: string) => lines.push(s) }, lines };
}

describe('main', () => {
  it('validate passes the good fixtures', async () => {
    const { io, lines } = capture();
    expect(await main(['validate', '--root', fx('good')], io)).toBe(0);
    expect(lines).toContain('✓ hello');
  });

  it('--require-languages fails a problem missing one', async () => {
    const { io, lines } = capture();
    expect(await main(['validate', '--root', fx('good'), '--require-languages', 'javascript,go'], io)).toBe(1);
    expect(lines).toContain('✗ hello: listed problems must offer go; add it to languages');
  });

  it('--require-languages skips unlisted problems', async () => {
    const root = mkdtempSync(path.join(os.tmpdir(), 'unlisted-'));
    cpSync(fx('good/hello'), path.join(root, 'hello'), { recursive: true });
    writeFileSync(path.join(root, 'hello/problem.yaml'), `unlisted: true\n${readFileSync(fx('good/hello/problem.yaml'), 'utf8')}`);
    expect(await main(['validate', '--root', root, '--require-languages', 'javascript,go'], capture().io)).toBe(0);
  });

  it('--require-languages rejects an unknown language', async () => {
    const { io, lines } = capture();
    expect(await main(['validate', '--root', fx('good'), '--require-languages', 'typescript,golang'], io)).toBe(2);
    expect(lines[0]).toBe('--require-languages: unknown golang; use javascript, typescript, python, go');
  });

  it('validate fails with every issue listed', async () => {
    const { io, lines } = capture();
    expect(await main(['validate', '--root', fx('bad-schema')], io)).toBe(1);
    expect(lines.some((l) => l.startsWith('✗ wrong: problem.yaml /slug'))).toBe(true);
  });

  it('test runs every stage', async () => {
    const { io, lines } = capture();
    expect(await main(['test', 'hello', '--root', fx('good')], io)).toBe(0);
    expect(lines).toContain('  ✓ javascript greet solution');
    expect(lines).toContain('  ✓ javascript shout starter');
  });

  it('test fails on weak tests', async () => {
    const { io } = capture();
    expect(await main(['test', '--root', fx('weak')], io)).toBe(1);
  });

  it('build writes the output', async () => {
    const out = mkdtempSync(path.join(os.tmpdir(), 'cli-'));
    const { io } = capture();
    expect(await main(['build', '--root', fx('good'), '--out', out], io)).toBe(0);
    expect(existsSync(path.join(out, 'index.json'))).toBe(true);
  });

  it('build refuses when validation fails', async () => {
    const out = mkdtempSync(path.join(os.tmpdir(), 'cli-'));
    const { io } = capture();
    expect(await main(['build', '--root', fx('bad-schema'), '--out', out], io)).toBe(1);
    expect(existsSync(path.join(out, 'index.json'))).toBe(false);
  });

  it('unknown slug is an error', async () => {
    const { io, lines } = capture();
    expect(await main(['validate', 'nope', '--root', fx('good')], io)).toBe(1);
    expect(lines).toContain('✗ nope: no such problem folder');
  });

  it('prints usage for an unknown command', async () => {
    const { io, lines } = capture();
    expect(await main(['frobnicate'], io)).toBe(2);
    expect(lines[0]).toMatch(/^usage: /);
  });
  it('prints warnings without failing', async () => {
    const root = mkdtempSync(path.join(os.tmpdir(), 'warn-'));
    cpSync(fileURLToPath(new URL('../fixtures/design/promo', import.meta.url)), path.join(root, 'promo'), { recursive: true });
    writeFileSync(path.join(root, 'promo/javascript/stages/1-codes/tests/checkout.test.js'), "import { price } from '../promotions';\ntest('x', () => {});");
    const lines: string[] = [];
    expect(await main(['validate', '--root', root], { log: (s) => lines.push(s) })).toBe(0);
    expect(lines).toContain('! promo: javascript/stages/1-codes/tests/checkout.test.js imports promotions; tests should only use the entry point checkout.js');
  });
});
