// Realistic debug items (Terminal-Bench `session-window-debug` style). Each item is a
// directory under `codesweep/<id>/`: a reference Python module (or a few) of 250-400
// lines, a short `DESIGN.md`, `bugs.json` (3 semantic bugs, each a good -> bad
// replacement plus a probe that proves it; two carry a symptom-level user report, one
// is unreported and instead names the DESIGN.md `invariant` it breaks), and
// `tests.py` (hidden behavioural `test_*` functions; modules are bound by stem).
// The prompt shows design note + buggy files + reports; the model returns only the files
// it changed, as whole files. The test harness starts from the buggy originals and
// replaces each file the reply names (an unknown name fails).
//
// Screen (needs Docker, or CODESWEEP_LOCAL=1 for a local python3 while authoring):
// the reference passes every test; the buggy original fails; each "all fixed except
// bug i" variant fails (for the unreported bug: that bug alone fails the tests); every
// probe holds (buggy gives `got`, reference `want`).

import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { sandboxArgs } from "../../../src/scoring/sandbox.js";
import { variantMeta } from "./data-common.js";
import type { RevisionItem } from "./revision-common.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "codesweep");

export interface Bug {
  readonly file: string;
  /** Unique substring of the reference file. */
  readonly good: string;
  /** Replacement that plants the bug. */
  readonly bad: string;
  /** Symptom-level report shown in the prompt, as a user would file it; no cause. Absent = unreported. */
  readonly report?: string;
  /** Unreported bugs only: the DESIGN.md sentence the bug breaks, verbatim. */
  readonly invariant?: string;
  /** Python statements assigning `result`; `repr(result)` is `got` on the buggy package, `want` on the reference. */
  readonly probe: { readonly code: string; readonly got: string; readonly want: string };
}

export interface SweepItem {
  readonly id: string;
  readonly domain: string;
  readonly design: string;
  readonly files: Readonly<Record<string, string>>;
  readonly bugs: readonly Bug[];
  readonly tests: string;
}

export const loadSweepItems = (root = ROOT): SweepItem[] =>
  readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(root, d.name, "bugs.json")))
    .map((d) => d.name)
    .sort()
    .map((id) => {
      const dir = path.join(root, id);
      const read = (n: string) => readFileSync(path.join(dir, n), "utf8");
      const files: Record<string, string> = {};
      for (const n of readdirSync(dir).sort())
        if (n.endsWith(".py") && n !== "tests.py") files[n] = read(n).trim();
      const meta = JSON.parse(read("bugs.json")) as { domain: string; bugs: Bug[] };
      return { id, domain: meta.domain, design: read("DESIGN.md").trim(), files, bugs: meta.bugs, tests: read("tests.py") };
    });

export const ITEMS = loadSweepItems();

// ── Marker format ───────────────────────────────────────────────────────────
const MARKER = /^# file: (\S+\.py)[ \t]*$/m;

/** Sections `# file: <name>.py` + body, blank-line separated. */
export const joinFiles = (files: Readonly<Record<string, string>>): string =>
  Object.entries(files)
    .map(([name, body]) => `# file: ${name}\n${body.trim()}\n`)
    .join("\n");

/** Inverse of `joinFiles` (text before the first marker is dropped). */
export const splitFiles = (text: string): Record<string, string> => {
  const parts = text.split(new RegExp(MARKER.source, "m")).slice(1);
  const out: Record<string, string> = {};
  for (let i = 0; i + 1 < parts.length; i += 2) out[parts[i] as string] = (parts[i + 1] as string).trim();
  return out;
};

/** The package with the bugs at `planted` indexes applied, the rest left as the reference. */
export const plant = (it: SweepItem, planted: readonly number[]): Record<string, string> => {
  const files = { ...it.files };
  for (const i of planted) {
    const b = it.bugs[i] as Bug;
    const body = files[b.file];
    if (body === undefined || body.split(b.good).length !== 2) throw new Error(`${it.id}: bug ${i} good text missing or not unique`);
    files[b.file] = body.replace(b.good, () => b.bad);
  }
  return files;
};

const allBugs = (it: SweepItem) => it.bugs.map((_, i) => i);

/** The files of `plant(it, planted)` that differ from the buggy original: what a reply returns. */
export const changedFiles = (it: SweepItem, planted: readonly number[]): Record<string, string> => {
  const buggy = plant(it, allBugs(it));
  return Object.fromEntries(Object.entries(plant(it, planted)).filter(([n, body]) => body !== buggy[n]));
};

export const testCode = (it: SweepItem, body: string = it.tests): string => {
  const mods = Object.keys(it.files).map((n) => n.replace(/\.py$/, ""));
  return `${[
    "import importlib, os, re, sys, tempfile",
    // A JSON object of strings is a valid Python dict literal.
    `files = ${JSON.stringify(plant(it, allBugs(it)))}`,
    'parts = re.split(r"(?m)^# file: (\\S+\\.py)[ \\t]*$", SUBMISSION)',
    "reply = dict(zip(parts[1::2], parts[2::2]))",
    "assert set(reply) <= set(files), sorted(set(reply) - set(files))",
    "files.update(reply)",
    "tmp = tempfile.mkdtemp()",
    "for name, body in files.items():",
    '    with open(os.path.join(tmp, name), "w") as fh:',
    "        fh.write(body)",
    "sys.path.insert(0, tmp)",
    ...mods.map((m) => `${m} = importlib.import_module(${JSON.stringify(m)})`),
  ].join("\n")}\n\n${body.trim()}\n`;
};

/** The runner footer: run every `test_*` function, fail with the names that failed. */
const RUNNER = [
  "_failed = []",
  "for _name, _fn in list(globals().items()):",
  '    if _name.startswith("test_") and callable(_fn):',
  "        try:",
  "            _fn()",
  "        except BaseException as _e:",
  '            _failed.append("%s: %r" % (_name, _e))',
  "assert not _failed, _failed",
].join("\n");

export const hiddenTests = (it: SweepItem): string => testCode(it, `${it.tests.trim()}\n\n${RUNNER}`);

export const testCount = (it: SweepItem): number => (it.tests.match(/^def test_/gm) ?? []).length;

// ── Screen ──────────────────────────────────────────────────────────────────
interface Job {
  readonly label: string;
  readonly submission: string;
  readonly tests: string;
  readonly expectPass: boolean;
}

const SCREEN_PY = `
import json, subprocess, sys
def run(job):
    prog = "SUBMISSION = " + json.dumps(job["submission"]) + "\\n" + job["tests"] + "\\nprint('OK')\\n"
    try:
        r = subprocess.run([sys.executable, "-"], input=prog, capture_output=True, text=True, timeout=20)
    except subprocess.TimeoutExpired:
        return False
    return r.returncode == 0 and "OK" in r.stdout
print(json.dumps([run(j) for j in json.load(sys.stdin)]))
`;

export const screenJobs = (items: readonly SweepItem[] = ITEMS): Job[] =>
  items.flatMap((it) => {
    const tests = hiddenTests(it);
    const job = (label: string, planted: readonly number[], expectPass: boolean, t = tests, extra = ""): Job => ({
      label: `${it.id} ${label}`,
      submission: joinFiles(changedFiles(it, planted)) + extra,
      tests: t,
      expectPass,
    });
    return [
      job("reference", [], true),
      job("reference plus an unknown file", [], false, tests, "\n# file: extra.py\nx = 1\n"),
      job("buggy original", allBugs(it), false),
      ...allBugs(it).map((i) => job(`${it.bugs[i]?.report === undefined ? "unreported bug alone" : "all fixed except bug"} ${i}`, [i], false)),
      ...it.bugs.flatMap((b, i) => {
        const probe = (v: string) => testCode(it, `${b.probe.code}\nassert repr(result) == ${JSON.stringify(v)}, repr(result)`);
        return [
          job(`probe ${i} on buggy original`, allBugs(it), true, probe(b.probe.got)),
          job(`probe ${i} on reference`, [], true, probe(b.probe.want)),
        ];
      }),
    ];
  });

const screenCache = new Map<string, string[]>();

/** Labels of jobs whose outcome contradicts expectation (empty = screen passes). */
export const screenProblems = (items: readonly SweepItem[] = ITEMS): string[] => {
  const key = items.map((i) => i.id).join(",");
  const hit = screenCache.get(key);
  if (hit) return hit;
  const jobs = screenJobs(items);
  const res = process.env["CODESWEEP_LOCAL"]
    ? spawnSync("python3", ["-I", "-c", SCREEN_PY], { input: JSON.stringify(jobs), encoding: "utf8" })
    : spawnSync("docker", sandboxArgs(`bench-author-${randomUUID()}`, 600, ["python3", "-c", SCREEN_PY]), {
        input: JSON.stringify(jobs),
        encoding: "utf8",
      });
  if (res.status !== 0) throw new Error(`codesweep screen failed: ${res.stderr}`);
  const passed = JSON.parse(res.stdout) as boolean[];
  const out = jobs.filter((j, k) => passed[k] !== j.expectPass).map((j) => j.label);
  screenCache.set(key, out);
  return out;
};

// ── Items ───────────────────────────────────────────────────────────────────
export const reports = (it: SweepItem): string[] => it.bugs.flatMap((b) => (b.report === undefined ? [] : [b.report]));

const block = (files: Record<string, string>) => `\`\`\`python\n${joinFiles(files)}\`\`\``;

export const buildItem = (it: SweepItem): RevisionItem => {
  const bad = screenProblems();
  if (bad.length > 0) throw new Error(`codesweep screen: ${bad.join("; ")}`);
  const meta = variantMeta(`codesweep_${it.id}`, 0);
  const testFile = `${meta.name}.test.py`;
  const names = Object.keys(it.files);
  const prompt =
    `A ${it.domain} module is not behaving as designed. Design note:\n\n${it.design}\n\n` +
    `Reported symptoms:\n\n${reports(it).map((r) => `- ${r}`).join("\n")}\n\n` +
    "These reports come from users and may not cover every defect: the code must satisfy every rule in the design note.\n\n" +
    `The code is below, ${names.length === 1 ? "one file" : `${names.length} files`}, each section starting with a \`# file: <name>.py\` line. ` +
    `Find and fix the faults so the code behaves as the design note says. Keep every public name and signature. ` +
    `Your fix is run against held-out behavioural tests that you cannot see, so fix the underlying behaviour rather than the listed examples.\n\n` +
    `${block(plant(it, allBugs(it)))}\n\n` +
    "Reply with a single ```python block holding only the files you changed, each in full and starting with its `# file: <name>.py` line; files you leave out are kept as shown.";
  return {
    authored: {
      why: `${it.domain}: ${it.bugs.length} semantic bugs across ${new Set(it.bugs.map((b) => b.file)).size} file(s), ${reports(it).length} reported; ${testCount(it)} hidden tests; symptom-level reports`,
      item: { ...meta, category: "code", tier: 3, prompt, scorer: "code_exec", submission: "python", testFile },
    },
    units: [
      {
        gold: block(changedFiles(it, [])),
        wrong: [block({}), ...allBugs(it).map((i) => block(changedFiles(it, [i])))],
      },
    ],
    testFiles: [{ name: testFile, content: hiddenTests(it) }],
  };
};

export const codesweepItems = (): RevisionItem[] => ITEMS.map(buildItem);
