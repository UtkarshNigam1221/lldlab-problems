import { existsSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { LANGUAGES, lockdown, type Language } from 'lldlab-runner';
import { checkCompiledSize, checkSlugsKept, compileProblem, fetchPublishedIndex, writeBuild } from './build';
import { staticChecks } from './checks/static';
import { runChecks } from './checks/run';
import type { Issue } from './issues';
import { listProblemDirs, loadProblem, type ProblemSource } from './load';
import { loadRuntimes } from './runtimes';
import { scaffold } from './scaffold';

const USAGE = [
  'usage: lldlab-problems <validate|test|build> [slug...] [--root problems] [--out dist] [--published <index.json URL>] [--yaegi-dir <dir>] [--require-languages <comma list>]',
  '       lldlab-problems new <slug> [--author <github handle>] [--languages <comma list>] [--root problems]',
].join('\n');

export async function main(argv: string[], io: { log(s: string): void } = console): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      root: { type: 'string', default: 'problems' },
      out: { type: 'string', default: 'dist' },
      published: { type: 'string', default: '' },
      'require-languages': { type: 'string', default: '' },
      'yaegi-dir': { type: 'string', default: process.env.LLDLAB_YAEGI_DIR ?? '' },
      author: { type: 'string' },
      languages: { type: 'string' },
    },
  });
  const [command, ...slugs] = positionals;
  if (command === 'new') return newProblem(slugs, values, io);
  if (!['validate', 'test', 'build'].includes(command ?? '')) {
    io.log(USAGE);
    return 2;
  }

  const root = values.root!;
  const required = values['require-languages']!.split(',').filter(Boolean) as Language[];
  const unknown = required.filter((l) => !LANGUAGES.includes(l));
  if (unknown.length) {
    io.log(`--require-languages: unknown ${unknown.join(', ')}; use ${LANGUAGES.join(', ')}`);
    io.log(USAGE);
    return 2;
  }
  const allDirs = listProblemDirs(root);
  const issues: Issue[] = [];
  const dirs = slugs.length ? slugs.map((s) => path.join(root, s)) : allDirs;
  const sources: ProblemSource[] = [];
  for (const dir of dirs) {
    if (!existsSync(dir)) {
      issues.push({ problem: path.basename(dir), message: 'no such problem folder' });
      continue;
    }
    const { source, issues: loadIssues } = loadProblem(dir);
    issues.push(...loadIssues);
    if (!source) continue;
    const missing = source.meta.unlisted ? [] : required.filter((lang) => !source.meta.languages.includes(lang));
    const found = [
      ...staticChecks(source),
      ...missing.map((lang) => ({ problem: source.slug, message: `listed problems must offer ${lang}; add it to languages` })),
      ...checkCompiledSize(compileProblem(source)),
    ];
    issues.push(...found);
    sources.push(source);
  }

  if (values.published) {
    const published = await fetchPublishedIndex(values.published);
    if ('index' in published) issues.push(...checkSlugsKept(published.index, allDirs.map((d) => path.basename(d))));
    else io.log(`note: ${values.published} returned HTTP ${published.missing} (not published yet?); skipped the slug check`);
  } else {
    io.log('note: no --published index; skipped the slug check');
  }

  const isError = (i: Issue) => i.level !== 'warning';
  if (command === 'test' && !issues.some(isError)) {
    const langs = [...new Set(sources.flatMap((s) => s.meta.languages))] as Language[];
    const runtimes = await loadRuntimes(langs, { yaegiDir: values['yaegi-dir'] || undefined });
    // Same as the browser worker: once the runtimes are loaded, contributed code gets no network globals.
    // ponytail: Node globals such as process stay reachable; the PR job has no secrets and a read-only token.
    lockdown(globalThis);
    for (const src of sources) {
      const { issues: runIssues, reports } = await runChecks(src, runtimes);
      io.log(`${runIssues.length ? '✗' : '✓'} ${src.slug}`);
      for (const r of reports) io.log(`  ${r.ok ? '✓' : '✗'} ${r.lang} ${r.stage} ${r.kind}`);
      issues.push(...runIssues);
    }
  } else if (command !== 'test') {
    const bad = new Set(issues.filter(isError).map((i) => i.problem));
    for (const src of sources) if (!bad.has(src.slug)) io.log(`✓ ${src.slug}`);
  }

  for (const i of issues.filter((i) => !isError(i))) io.log(`! ${i.problem}: ${i.message}`);
  const errors = issues.filter(isError);
  for (const i of errors) io.log(`✗ ${i.problem}: ${i.message}`);
  if (errors.length) return 1;

  if (command === 'build') {
    const compiled = sources.map((s) => ({ s, p: compileProblem(s) }));
    const reviews = compiled.flatMap(({ s, p }) => (s.review === undefined ? [] : [{ slug: s.slug, version: p.version, markdown: s.review }]));
    const written = writeBuild(values.out!, compiled.map(({ p }) => p), new Date(), reviews);
    io.log(`wrote ${written.length} files to ${values.out}`);
  }
  return 0;
}

/** `new <slug>`: a one-part problem that already passes `test`, to replace with your own. */
function newProblem(slugs: string[], values: { root?: string; author?: string; languages?: string; 'require-languages'?: string }, io: { log(s: string): void }): number {
  if (slugs.length !== 1) {
    io.log(USAGE);
    return 2;
  }
  // `npm run problems` passes the listed-problem languages as --require-languages: use them unless --languages says otherwise.
  const languages = (values.languages || values['require-languages'] || 'typescript,go,python').split(',').filter(Boolean) as Language[];
  const r = scaffold(values.root!, slugs[0], { author: values.author, languages });
  if (!r.ok) {
    io.log(`✗ ${r.error}`);
    return 1;
  }
  io.log(`created ${r.dir}:`);
  for (const f of r.files) io.log(`  ${f}`);
  io.log('');
  io.log(`It already passes: npm run problems -- test ${slugs[0]}`);
  io.log(`Next: fill in problem.yaml${values.author ? '' : ' (authors: your GitHub handle)'}, README.md and stages/1-greet/README.md, then replace`);
  io.log('the greeter with your service. Rename the part by changing its id in problem.yaml and its folders. See CONTRIBUTING.md.');
  return 0;
}
