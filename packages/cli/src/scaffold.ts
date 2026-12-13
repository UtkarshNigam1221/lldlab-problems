import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { LANGUAGES, type Language } from 'lldlab-runner';

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HANDLE = /^[A-Za-z0-9-]{1,39}$/;
const STAGE = { id: 'greet', folder: '1-greet' };
const TEST_NAME = 'greets by name';

type Files = Record<string, string>;
type Template = { entry: string; starter: Files; solution: Files; tests: Files };

/**
 * A one-part problem per language that already passes `test`: the starter fails, the solution passes.
 * Contributors replace it with their own service, from a green baseline.
 */
const TEMPLATES: Record<Language, Template> = {
  typescript: {
    entry: 'greeter/greeter.ts',
    starter: { 'greeter/greeter.ts': "export function greet(name: string): string {\n  throw new Error('not implemented');\n}\n" },
    solution: { 'greeter/greeter.ts': 'export function greet(name: string): string {\n  return `Hello, ${name}!`;\n}\n' },
    tests: { 'greet.test.ts': `import { greet } from '../greeter/greeter';\n\ntest('${TEST_NAME}', () => assertEqual(greet('Ada'), 'Hello, Ada!'));\n` },
  },
  javascript: {
    entry: 'greeter/greeter.js',
    starter: { 'greeter/greeter.js': "export function greet(name) {\n  throw new Error('not implemented');\n}\n" },
    solution: { 'greeter/greeter.js': 'export function greet(name) {\n  return `Hello, ${name}!`;\n}\n' },
    tests: { 'greet.test.js': `import { greet } from '../greeter/greeter';\n\ntest('${TEST_NAME}', () => assertEqual(greet('Ada'), 'Hello, Ada!'));\n` },
  },
  python: {
    entry: 'greeter/greeter.py',
    starter: { 'greeter/__init__.py': '', 'greeter/greeter.py': 'def greet(name: str) -> str:\n    raise NotImplementedError\n' },
    solution: { 'greeter/__init__.py': '', 'greeter/greeter.py': 'def greet(name: str) -> str:\n    return f"Hello, {name}!"\n' },
    tests: { 'test_greet.py': `from greeter.greeter import greet\n\n\n@test("${TEST_NAME}")\ndef _():\n    assertEqual(greet("Ada"), "Hello, Ada!")\n` },
  },
  go: {
    entry: 'greeter/greeter.go',
    starter: { 'greeter/greeter.go': 'package greeter\n\nfunc Greet(name string) string {\n\tpanic("not implemented")\n}\n' },
    solution: { 'greeter/greeter.go': 'package greeter\n\nimport "fmt"\n\nfunc Greet(name string) string {\n\treturn fmt.Sprintf("Hello, %s!", name)\n}\n' },
    tests: { 'greet_test.go': `package main\n\nimport "app/greeter"\n\nfunc lldlabTests() {\n\ttest("${TEST_NAME}", func() {\n\t\tassertEqual(greeter.Greet("Ada"), "Hello, Ada!")\n\t})\n}\n` },
  },
};

const titleOf = (slug: string) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

function problemYaml(slug: string, author: string, languages: Language[]): string {
  return `slug: ${slug}                 # permanent once merged
title: ${titleOf(slug)}
summary: One line, 200 characters max.
difficulty: medium               # easy | medium | hard
kind: implement                  # implement | refactor | debug
domain: Area · Team              # shown instead of patterns until solved
patterns: []
tags: []
authors: [${author}]
timeLimitMs: 5000
languages: [${languages.join(', ')}]
entry:                           # the file that opens first; tests should only use it
${languages.map((l) => `  ${l}: ${TEMPLATES[l].entry}`).join('\n')}
stages:
  - id: ${STAGE.id}
    title: Greet
`;
}

const TICKET = `# Ticket title

Who you are (the team), the system, and what's missing, in a few sentences. This is what users read first.
See problems/checkout-promotions/README.md for an example.
`;
const STAGE_README = `# Greet

What to build in this part: the requirement, not the solution.
`;
const HINTS = 'An optional nudge, shown on request. Delete this file to offer no hint.\n';

export type ScaffoldResult = { ok: true; dir: string; files: string[] } | { ok: false; error: string };

export function scaffold(root: string, slug: string, opts: { author?: string; languages: Language[] }): ScaffoldResult {
  if (!SLUG.test(slug) || slug.length > 64) return { ok: false, error: `${slug}: use lowercase letters, digits and single hyphens, e.g. vending-machine` };
  const author = opts.author ?? 'your-github-handle';
  if (!HANDLE.test(author)) return { ok: false, error: `--author ${author}: not a GitHub handle` };
  const unknown = opts.languages.filter((l) => !LANGUAGES.includes(l));
  if (unknown.length || !opts.languages.length) return { ok: false, error: `--languages: unknown ${unknown.join(', ') || '(none)'}; use ${LANGUAGES.join(', ')}` };
  const dir = path.join(root, slug);
  if (existsSync(dir)) return { ok: false, error: `${dir} already exists` };

  const files: Files = {
    'problem.yaml': problemYaml(slug, author, opts.languages),
    'README.md': TICKET,
    [`stages/${STAGE.folder}/README.md`]: STAGE_README,
    [`stages/${STAGE.folder}/hints.md`]: HINTS,
  };
  for (const lang of opts.languages) {
    const t = TEMPLATES[lang];
    for (const kind of ['starter', 'solution', 'tests'] as const) {
      for (const [name, body] of Object.entries(t[kind])) files[`${lang}/stages/${STAGE.folder}/${kind}/${name}`] = body;
    }
  }
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    writeFileSync(path.join(dir, rel), body);
  }
  return { ok: true, dir, files: Object.keys(files) };
}
