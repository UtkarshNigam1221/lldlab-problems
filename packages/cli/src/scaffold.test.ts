import { mkdtempSync, mkdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { staticChecks } from './checks/static';
import { loadProblem } from './load';
import { main } from './main';
import { scaffold } from './scaffold';

const tmp = () => mkdtempSync(path.join(os.tmpdir(), 'scaffold-'));

function capture() {
  const lines: string[] = [];
  return { io: { log: (s: string) => lines.push(s) }, lines };
}

describe('scaffold', () => {
  it('writes a problem that loads and passes the static checks in every language', () => {
    const root = tmp();
    const r = scaffold(root, 'vending-machine', { author: 'ada', languages: ['typescript', 'javascript', 'python', 'go'] });
    expect(r.ok).toBe(true);
    const { source, issues } = loadProblem(path.join(root, 'vending-machine'));
    expect(issues).toEqual([]);
    expect(source!.meta.title).toBe('Vending Machine');
    expect(source!.meta.authors).toEqual(['ada']);
    expect(source!.meta.languages).toEqual(['typescript', 'javascript', 'python', 'go']);
    expect(staticChecks(source!).filter((i) => i.level !== 'warning')).toEqual([]);
  });

  it('refuses a bad slug, a bad handle, an unknown language and an existing folder', () => {
    const root = tmp();
    expect(scaffold(root, 'Vending_Machine', { languages: ['go'] })).toMatchObject({ ok: false });
    expect(scaffold(root, 'ok', { author: 'not a handle', languages: ['go'] })).toMatchObject({ ok: false });
    expect(scaffold(root, 'ok', { languages: ['golang' as never] })).toMatchObject({ ok: false, error: expect.stringContaining('golang') });
    mkdirSync(path.join(root, 'taken'));
    expect(scaffold(root, 'taken', { languages: ['go'] })).toMatchObject({ ok: false, error: expect.stringContaining('already exists') });
  });
});

describe('main new', () => {
  it('creates a problem whose starter fails and solution passes', async () => {
    const root = tmp();
    const { io, lines } = capture();
    expect(await main(['new', 'demo', '--root', root, '--languages', 'javascript,typescript'], io)).toBe(0);
    expect(lines[0]).toBe(`created ${path.join(root, 'demo')}:`);
    const run = capture();
    expect(await main(['test', 'demo', '--root', root], run.io)).toBe(0);
    expect(run.lines).toContain('  ✓ typescript greet solution');
    expect(run.lines).toContain('  ✓ javascript greet starter');
  });

  it('uses --require-languages as the default languages (npm run problems passes it)', async () => {
    const root = tmp();
    expect(await main(['new', 'demo', '--root', root, '--require-languages', 'typescript,go,python'], capture().io)).toBe(0);
    expect(loadProblem(path.join(root, 'demo')).source!.meta.languages).toEqual(['typescript', 'go', 'python']);
  });

  it('needs exactly one slug', async () => {
    const { io, lines } = capture();
    expect(await main(['new', '--root', tmp()], io)).toBe(2);
    expect(lines[0]).toMatch(/^usage: /);
  });
});
