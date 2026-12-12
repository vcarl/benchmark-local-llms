// F4 — Discover-the-effects analysis tasks (stretch), after Terminal-Bench-Science.
// The model gets a data file and a scientific goal, and writes a stdlib-Python
// `analyze(text)` returning the final result plus the set of data effects it found.
// Nothing about the defects is spelled out: the prompt gives a goal, a partial
// maintenance note (some listed effects are absent, some present effects are not
// listed) and the label vocabulary for the answer. Grading is judge-free and
// outcome-only: each numeric result within a stated tolerance, and the declared
// effect set equal to the present set (a missed or a spurious label fails). The
// code runs on the shown log and two held-out logs from the same instrument.
// Four task types: rate estimation, calibration fit, event detection, group
// comparison. Effects live in EFFECTS; each task type has one Python reference
// that detects every effect it can meet from the data alone.
// That is tier 3. Tiers 1-2 (fewer effects, a closed label list, shorter logs) ask
// only about the shown log: one JSON answer (quantity + true/false per label),
// graded by json_matches; the Python references only screen the key (pipeline.test.ts).

import { redraw } from "./common.js";
import { type Rng, rngFor } from "./data-common.js";
import type { RevisionItem } from "./revision-common.js";
import { withScope } from "./revision-common.js";

export type Effect =
  | "unit_switch" | "sentinel" | "duplicates" | "drift" | "outliers"
  | "clock_reset" | "saturation" | "stuck_value" | "gap";
export const VOCAB: readonly Effect[] = [
  "unit_switch", "sentinel", "duplicates", "drift", "outliers", "clock_reset", "saturation", "stuck_value", "gap",
];
const PHRASE: Record<Effect, string> = {
  unit_switch: "unit changes", sentinel: "missing-value codes", duplicates: "re-sent or repeated records",
  drift: "baseline drift", outliers: "spikes or typos", clock_reset: "clock resets",
  saturation: "clipping at full scale", stuck_value: "frozen readings", gap: "dropouts",
};
const DEF: Record<Effect, string> = {
  unit_switch: "part of the data recorded in a different unit", sentinel: "placeholder codes in place of readings",
  duplicates: "records re-sent as exact copies of earlier lines", drift: "a slow baseline change unrelated to the quantity of interest",
  outliers: "isolated implausible values", clock_reset: "the time counter restarting", saturation: "readings clipped at the instrument limit",
  stuck_value: "a sensor frozen at one value", gap: "stretches of missing samples",
};
const defs = (v: readonly Effect[]) => v.map((e) => `${e} (${DEF[e]})`).join(", ");

type Task = "rate" | "calib" | "events" | "group";
interface Base {
  id: string;
  task: Task;
  effects: readonly Effect[];
  /** Tier 3: effects named in the maintenance note (some present, at least one absent; at least one present effect is left out); the answer vocabulary is all of VOCAB. */
  hinted?: readonly Effect[];
  /** Tiers 1-2: a closed vocabulary, stated as the only effects that can occur; no maintenance note. */
  vocab?: readonly Effect[];
  intro: string;
  /** Effects whose skip-only variant is legitimately right: the generic outlier filter removes them anyway. */
  absorbed?: readonly Effect[];
}
interface RateScen extends Base {
  task: "rate";
  cols: string;
  rateName: string;
  div: number; step: number; n: number;
  a: [number, number]; b: [number, number]; noise: number;
  /** Python predicate on `v` true for a value in the alternate unit. */
  isAlt: string; convPy: string; toAlt: (y: number) => number;
  sentinel: number; tolRel: number;
}
interface CalibScen extends Base {
  task: "calib";
  cols: string; xlo: number; xhi: number; gain: [number, number]; off: [number, number]; noise: number;
  drift: number; xAlt: number; sweeps?: number;
}
interface EventScen extends Base {
  task: "events";
  cols: string; base: number; noise: number; amp: [number, number]; width: [number, number]; k: [number, number]; ramp: number; n?: number;
}
interface GroupScen extends Base {
  task: "group";
  cols: string; groups: [string, string]; mu: number; sd: number; diff: number; prec: number; altPrec: number;
  isAlt: string; altFactor: number; sentinel: number; outlier: (v: number, rng: Rng) => number; n?: number;
}
export type Scen = RateScen | CalibScen | EventScen | GroupScen;

export const SCENS: readonly Scen[] = [
  // ---- tier 1: one effect, short log, closed 2-3 label vocabulary ----
  {
    id: "kiln", task: "rate", effects: ["sentinel"], vocab: ["sentinel", "duplicates"],
    intro: "A kiln controller logs the chamber temperature every 2 minutes during a slow firing ramp. Estimate the heating rate in degrees Celsius per hour.",
    cols: "t_min,temp", rateName: "degC per hour", div: 60, step: 2, n: 40, a: [180, 220], b: [55, 70], noise: 0.8,
    isAlt: "v > 1e9", convPy: "v", toAlt: (y) => y, sentinel: -999, tolRel: 0.05,
  },
  {
    id: "silo", task: "rate", effects: ["unit_switch"], vocab: ["unit_switch", "sentinel", "outliers"],
    intro: "A radar gauge logs the grain level in a silo, in metres, every 30 minutes while the silo is unloaded. Estimate how fast the level is falling, in metres per day.",
    cols: "t_min,level", rateName: "m per day (negative for a fall)", div: 1440, step: 30, n: 40, a: [14, 18], b: [-3.2, -2.6], noise: 0.04,
    isAlt: "v > 100", convPy: "v / 100.0", toAlt: (y) => y * 100, sentinel: -999, tolRel: 0.05,
  },
  {
    id: "loadcell", task: "calib", effects: ["outliers"], vocab: ["outliers", "saturation"],
    intro: "A load-cell amplifier reads raw ADC counts while known test masses are hung on it. Fit the calibration counts = gain * mass + offset. The log repeats the same masses in two sweeps, so a repeated mass is not a duplicate record.",
    cols: "mass_kg,counts", xlo: 1, xhi: 50, gain: [60, 70], off: [200, 300], noise: 6, drift: 0, xAlt: 1000000, sweeps: 2,
  },
  {
    id: "strain", task: "calib", effects: ["saturation"], vocab: ["saturation", "sentinel"],
    intro: "A strain-gauge bridge reads raw ADC counts while a test rig applies known loads. Fit the calibration counts = gain * load + offset. The log repeats the same loads in two sweeps, so a repeated load is not a duplicate record.",
    cols: "load_kN,counts", xlo: 2, xhi: 60, gain: [70, 78], off: [150, 250], noise: 6, drift: 0, xAlt: 1000000, sweeps: 2,
  },
  {
    id: "ldl", task: "group", effects: ["unit_switch"], vocab: ["unit_switch", "outliers"],
    intro: "A trial recorded LDL cholesterol in mmol/L for patients on a statin and on placebo. Estimate the treatment effect in mmol/L: mean(statin) minus mean(placebo).",
    cols: "id,arm,ldl", groups: ["placebo", "statin"], mu: 3.4, sd: 0.7, diff: -1.0, prec: 2, altPrec: 0, isAlt: "v > 30", altFactor: 38.67,
    sentinel: -999, outlier: (v) => v * 10, n: 40,
  },
  {
    id: "diet", task: "group", effects: ["duplicates"], vocab: ["duplicates", "sentinel", "outliers"],
    intro: "A study recorded the change in body weight in kg over twelve weeks for a diet group and a control group. Estimate the effect of the diet: mean(diet) minus mean(control).",
    cols: "id,arm,dkg", groups: ["control", "diet"], mu: -0.5, sd: 2, diff: -2.5, prec: 1, altPrec: 1, isAlt: "v > 1e9", altFactor: 1,
    sentinel: -999, outlier: (v) => v * 10, n: 40,
  },
  // ---- tier 2: two effects, moderate log, closed 4-5 label vocabulary ----
  {
    id: "tank", task: "rate", effects: ["sentinel", "clock_reset"], vocab: ["sentinel", "clock_reset", "unit_switch", "outliers", "duplicates"],
    intro: "A pressure transducer on a sealed tank logs every 5 minutes. Estimate the leak rate: the pressure change in kPa per hour (negative for a loss).",
    cols: "t_min,pressure", rateName: "kPa per hour (negative for a loss)", div: 60, step: 5, n: 80, a: [470, 500], b: [-11, -8], noise: 1.2,
    isAlt: "v < 200", convPy: "v * 6.894757", toAlt: (y) => y / 6.894757, sentinel: 9999, tolRel: 0.05,
  },
  {
    id: "chamber", task: "rate", effects: ["unit_switch", "stuck_value"], vocab: ["unit_switch", "stuck_value", "sentinel", "duplicates"],
    intro: "A growth-chamber logger records air temperature every 15 minutes while the chamber warms slowly. Estimate the warming rate in degrees Celsius per day.",
    cols: "t_min,temp", rateName: "degC per day", div: 1440, step: 15, n: 80, a: [12, 15], b: [8, 11], noise: 0.2,
    isAlt: "v > 40", convPy: "(v - 32) * 5.0 / 9.0", toAlt: (y) => (y * 9) / 5 + 32, sentinel: -999, tolRel: 0.05,
  },
  {
    id: "colorimeter", task: "calib", effects: ["sentinel", "drift"], vocab: ["sentinel", "drift", "saturation", "outliers"],
    intro: "A colorimeter reads raw ADC counts for standards of known concentration. Fit the calibration counts = gain * concentration + offset, where the offset is the one at the start of the run, before any drift. The log repeats the same standards in two sweeps, so a repeated concentration is not a duplicate record.",
    cols: "std_mgL,counts", xlo: 0.5, xhi: 12, gain: [220, 260], off: [100, 200], noise: 6, drift: 160, xAlt: 100, sweeps: 2,
  },
  {
    id: "strobe", task: "events", effects: ["duplicates", "outliers"], vocab: ["duplicates", "outliers", "drift", "sentinel"],
    intro: "A photodiode watching a chamber logs one sample per second. Count the light flashes (sustained brightenings above the dark level) and report the time of the first one.",
    cols: "t_s,mv", base: 120, noise: 4, amp: [65, 100], width: [9, 15], k: [3, 3], ramp: 0, n: 180,
  },
  {
    id: "reflex", task: "group", absorbed: ["unit_switch"], effects: ["unit_switch", "outliers"], vocab: ["unit_switch", "outliers", "duplicates", "sentinel"],
    intro: "Participants did a reaction-time task with or without a stimulant. Estimate the effect of the stimulant on mean reaction time in seconds: mean(stimulant) minus mean(control).",
    cols: "id,condition,rt", groups: ["control", "stimulant"], mu: 0.46, sd: 0.07, diff: -0.04, prec: 3, altPrec: 0, isAlt: "v > 20", altFactor: 1000,
    sentinel: -999, outlier: (v, rng) => v + 2.2 + rng.int(0, 1300) / 1000, n: 80,
  },
  // ---- tier 3: several effects, full-length log, open 9-label vocabulary and a partial maintenance note ----
  {
    id: "level", task: "rate", effects: ["clock_reset", "outliers", "stuck_value"], hinted: ["clock_reset", "outliers", "sentinel"],
    intro: "A float gauge logs the water level of a reservoir every 15 minutes. Estimate how fast the level is falling, in cm per day.",
    cols: "t_min,level", rateName: "cm per day (negative for a fall)", div: 1440, step: 15, n: 140, a: [135, 155], b: [-16, -12], noise: 0.5,
    isAlt: "v > 400", convPy: "v / 10.0", toAlt: (y) => y * 10, sentinel: -9999, tolRel: 0.03,
  },
  {
    id: "adc", task: "calib", effects: ["saturation", "outliers", "drift"], hinted: ["saturation", "sentinel", "outliers"],
    intro: "A thermistor front end reads raw ADC counts while a reference bath is stepped through known temperatures. Fit the calibration counts = gain * temperature + offset, where the offset is the one at the start of the run, before any drift. The log repeats the same standards in several sweeps, so a repeated bath temperature is not a duplicate record.",
    cols: "bath_degC,counts", xlo: 5, xhi: 75, gain: [66, 74], off: [100, 160], noise: 7, drift: 150, xAlt: 1000,
  },
  {
    id: "impact", task: "events", effects: ["sentinel", "outliers", "drift"], hinted: ["sentinel", "outliers", "unit_switch"],
    intro: "A vibration sensor on a machine logs one sample per second. Count the impact events (sustained excursions above the resting level) and report the time of the first one.",
    cols: "t_s,mv", base: 200, noise: 5, amp: [70, 110], width: [8, 16], k: [6, 8], ramp: 90,
  },
  {
    id: "glucose", task: "group", effects: ["unit_switch", "sentinel", "duplicates"], hinted: ["sentinel", "outliers"],
    intro: "A trial recorded fasting plasma glucose for patients on a drug and on placebo. Estimate the treatment effect: mean(drug) minus mean(placebo).",
    cols: "id,arm,glucose", groups: ["placebo", "drug"], mu: 5.6, sd: 0.8, diff: -0.55, prec: 2, altPrec: 1, isAlt: "v > 30", altFactor: 18.016,
    sentinel: -999, outlier: (v) => v * 10,
  },
];

/** Documented tolerances (also printed in the prompt). */
const TOL = {
  rate: "relative 3% of the true rate",
  calib: "gain within 1.5%, offset within 30 counts",
  events: "event count exact; first event time within 2 s",
  group: "within 0.1 standard deviations of the true effect",
};

// ---------- helpers ----------
const u = (rng: Rng) => rng.int(-1000, 1000) / 1000;
const lerp = (rng: Rng, [lo, hi]: [number, number]) => lo + (rng.int(0, 10000) / 10000) * (hi - lo);
const spaced = (rng: Rng, m: number, lo: number, hi: number, gap: number, bad: (i: number) => boolean = () => false) => {
  const got: number[] = [];
  for (let tries = 0; got.length < m; tries++) {
    if (tries > 20000) throw new Error("spaced: no room");
    const i = rng.int(lo, hi);
    if (!bad(i) && got.every((j) => Math.abs(j - i) >= gap)) got.push(i);
  }
  return got.sort((x, y) => x - y);
};
const fl = Math.floor;

interface Case {
  text: string;
  result: Record<string, [want: number, tol: number]>;
  effects: Effect[];
}
const sorted = (e: readonly Effect[]) => [...e].sort();

// ---------- generators ----------
const genRate = (s: RateScen, rng: Rng): Case => {
  const { n, step } = s;
  const ef = new Set(s.effects);
  const a = lerp(rng, s.a);
  const b = lerp(rng, s.b);
  const y = Array.from({ length: n }, (_, i) => a + (b * (i + 1) * step) / s.div + u(rng) * s.noise);
  const blockLo = fl(0.12 * n), blockHi = blockLo + fl(0.25 * n);
  const r = ef.has("clock_reset") ? rng.int(fl(0.42 * n), fl(0.5 * n)) : -1;
  // short logs (tiers 1-2) scale the fault sizes down; n >= 100 keeps the tier-3 draws unchanged
  const big = n >= 100;
  const cnt = (c: number) => (big ? c : Math.max(2, Math.round((c * n) / 150)));
  const stuckLo = fl((big ? 0.18 : 0.6) * n), stuckLen = big ? 28 : fl(n / 5);
  const inStuck = (i: number) => ef.has("stuck_value") && i >= stuckLo - 1 && i <= stuckLo + stuckLen;
  // re-sent block: the window after the reset whose noise sits furthest from the trend, so keeping the copies visibly biases the fit
  const L = big ? 12 : 8, copies = 3;
  const res = y.map((v, i) => v - (a + (b * (i + 1) * step) / s.div));
  let j = fl(0.55 * n) + L, best = -1;
  for (let k = fl(0.55 * n); k + L <= n - 2; k++) {
    const m = Math.abs(res.slice(k, k + L).reduce((p, q) => p + q, 0));
    if (m > best) [best, j] = [m, k + L];
  }
  const inRetx = (i: number) => ef.has("duplicates") && i >= j - L - 1 && i <= j;
  const out = new Set(ef.has("outliers") ? spaced(rng, cnt(8), fl(0.5 * n), n - 1, big ? 6 : 3, (i) => inStuck(i) || inRetx(i)) : []);
  const sent = new Set(ef.has("sentinel") ? spaced(rng, cnt(7), 0, n - 1, 3, (i) => inStuck(i) || inRetx(i) || out.has(i)) : []);
  const val = [...y];
  for (const i of out) val[i] = (val[i] as number) + (11 + rng.int(0, 5)) * s.noise;
  if (ef.has("stuck_value")) for (let i = stuckLo; i <= stuckLo + stuckLen; i++) val[i] = val[stuckLo] as number;
  const inBlock = (i: number) => ef.has("unit_switch") && i >= blockLo && i < blockHi;
  const rawT = (i: number) => (r >= 0 && i >= r ? i - r + 1 : i + 1) * step;
  const text1 = (i: number, v: number) => `${rawT(i)},${sent.has(i) ? String(s.sentinel) : (inBlock(i) ? s.toAlt(v) : v).toFixed(2)}`;
  const lines = val.map((v, i) => text1(i, v));
  // duplicates are literal re-sent records: exact copies of the L lines before j, sent `copies` times
  if (ef.has("duplicates")) lines.splice(j, 0, ...Array.from({ length: copies }, () => lines.slice(j - L, j)).flat());
  const b0 = b;
  return {
    text: `${s.cols}\n${lines.join("\n")}\n`,
    result: { rate: [b0, Math.abs(b0) * s.tolRel] },
    effects: sorted(s.effects),
  };
};

const genCalib = (s: CalibScen, rng: Rng): Case => {
  const ef = new Set(s.effects);
  const L = 24, sweeps = s.sweeps ?? 3, n = L * sweeps;
  const sat = ef.has("saturation");
  const g = lerp(rng, s.gain);
  const o = lerp(rng, s.off);
  // each sweep's setpoints are nudged by a few hundredths so no two lines repeat (clipped readings stay distinct)
  const xs = Array.from({ length: n }, (_, k) => Number((s.xlo + ((s.xhi - s.xlo) * (k % L)) / (L - 1) + 0.03 * fl(k / L)).toFixed(2)));
  const d = ef.has("drift") ? s.drift / n : 0;
  const clean = xs.map((x, k) => Math.round(g * x + o + d * k + u(rng) * s.noise));
  const top = Math.max(...clean);
  if (!sat && top > 3900) throw new Error("calib scenario would clip");
  const ok = (k: number) => (clean[k] as number) > 600 && (clean[k] as number) < 3600;
  const out = new Set(ef.has("outliers") ? spaced(rng, 6, 0, n - 1, 3, (k) => !ok(k)) : []);
  const sent = new Set(ef.has("sentinel") ? spaced(rng, 5, 0, n - 1, 4, (k) => out.has(k)) : []);
  const blockLo = fl(0.3 * n), blockHi = blockLo + 14;
  const rows = clean.map((c, k) => {
    let y = c + (out.has(k) ? 380 + rng.int(0, 120) : 0);
    y = Math.min(4095, y);
    const x = ef.has("unit_switch") && k >= blockLo && k < blockHi ? (xs[k] as number) * 1000 : (xs[k] as number);
    return `${x.toFixed(2)},${sent.has(k) ? "-999" : y}`;
  });
  return {
    text: `${s.cols}\n${rows.join("\n")}\n`,
    result: { gain: [g, g * 0.015], offset: [o, 30] },
    effects: sorted(s.effects),
  };
};

const genEvents = (s: EventScen, rng: Rng): Case => {
  const ef = new Set(s.effects);
  const n = s.n ?? 360;
  const k = rng.int(s.k[0], s.k[1]);
  // one onset per slot, at least 30 apart
  const slot = fl((n - 70) / k);
  const on = Array.from({ length: k }, (_, i) => 25 + i * slot + rng.int(0, slot - 30));
  const w = on.map(() => rng.int(s.width[0], s.width[1]));
  const amp = on.map(() => lerp(rng, s.amp));
  const inEvent = (i: number, margin: number) => on.some((o, e) => i >= o - margin && i < o + (w[e] as number) + margin);
  const sig = Array.from({ length: n }, (_, i) => s.base + (ef.has("drift") ? (s.ramp * i) / n : 0) + u(rng) * s.noise);
  on.forEach((o, e) => {
    for (let q = 0; q < (w[e] as number); q++) {
      const a = amp[e] as number;
      sig[o + q] = (sig[o + q] as number) + (q === 0 || q === (w[e] as number) - 1 ? 0.5 * a : a);
    }
  });
  const e1 = fl(k / 3), e2 = Math.min(k - 1, fl((2 * k) / 3) + 1);
  const unit: [number, number] = ef.has("unit_switch") ? [(on[e1] as number) - 12, (on[e1] as number) + (w[e1] as number) + 12] : [-1, -1];
  const inUnit = (i: number) => i >= unit[0] && i < unit[1];
  const dupBlock: [number, number] = ef.has("duplicates") ? [(on[e2] as number) - 3, (on[e2] as number) + (w[e2] as number) + 3] : [-1, -1];
  const dupAt = (on[e2] as number) + (w[e2] as number) + 8;
  const protect = (i: number) => inEvent(i, 5) || (i >= dupBlock[0] && i < dupAt + 1);
  const out = new Set(ef.has("outliers") ? spaced(rng, 6, 5, n - 5, 4, (i) => protect(i) || inUnit(i)) : []);
  // sentinel bursts: two runs of 4 consecutive samples
  const burst = ef.has("sentinel") ? spaced(rng, 2, 5, n - 10, 25, (i) => [0, 1, 2, 3].some((q) => protect(i + q) || out.has(i + q))) : [];
  const sent = new Set(burst.flatMap((i) => [0, 1, 2, 3].map((q) => i + q)));
  for (const i of out) sig[i] = (sig[i] as number) + 110 + rng.int(0, 50);
  const text1 = (i: number) => `${i},${sent.has(i) ? "9999" : inUnit(i) ? ((sig[i] as number) / 1000).toFixed(4) : (sig[i] as number).toFixed(1)}`;
  const lines = sig.map((_, i) => text1(i));
  if (ef.has("duplicates")) lines.splice(dupAt + 1, 0, ...lines.slice(dupBlock[0], dupBlock[1]));
  return {
    text: `${s.cols}\n${lines.join("\n")}\n`,
    result: { events: [k, 0], onset_first: [on[0] as number, 2] },
    effects: sorted(s.effects),
  };
};

const genGroup = (s: GroupScen, rng: Rng): Case => {
  const ef = new Set(s.effects);
  const N = s.n ?? 120;
  const cnt = (c: number) => Math.max(2, Math.round((c * N) / 120));
  const arms = rng.sample([...Array(N).keys()].map((i) => (i < N / 2 ? 0 : 1)), N);
  const z = () => u(rng) + u(rng) + u(rng);
  const clean = arms.map((a) => s.mu + (a === 1 ? s.diff : 0) + s.sd * z());
  const blockLo = fl(0.3 * N), blockHi = blockLo + fl(0.3 * N);
  const inBlock = (i: number) => ef.has("unit_switch") && i >= blockLo && i < blockHi;
  const out = new Set(ef.has("outliers") ? spaced(rng, cnt(6), 0, N - 1, 3) : []);
  const sent = new Set(ef.has("sentinel") ? spaced(rng, cnt(7), 0, N - 1, 3, (i) => out.has(i)) : []);
  const bad = (i: number) => out.has(i) || sent.has(i);
  const fmt = (i: number, v: number) => (inBlock(i) ? (v * s.altFactor).toFixed(s.altPrec) : v.toFixed(s.prec));
  const lines = clean.map((v, i) => {
    const raw = sent.has(i) ? String(s.sentinel) : out.has(i) ? fmt(i, s.outlier(v, rng)) : fmt(i, v);
    return `S${String(i + 1).padStart(3, "0")},${s.groups[arms[i] as number]},${raw}`;
  });
  if (ef.has("duplicates")) {
    const top = clean.map((v, i) => [v, i] as const).filter(([, i]) => arms[i] === 1 && !bad(i)).sort((p, q) => q[0] - p[0]).slice(0, cnt(14));
    for (const [, i] of top) lines.push(lines[i] as string);
  }
  const mean = (a: number) => {
    const v = clean.filter((_, i) => arms[i] === a && !bad(i));
    return v.reduce((p, q) => p + q, 0) / v.length;
  };
  return {
    text: `${s.cols}\n${lines.join("\n")}\n`,
    result: { diff: [mean(1) - mean(0), 0.1 * s.sd] },
    effects: sorted(s.effects),
  };
};

const draw = (s: Scen, rng: Rng): Case => {
  switch (s.task) {
    case "rate": return genRate(s, rng);
    case "calib": return genCalib(s, rng);
    case "events": return genEvents(s, rng);
    case "group": return genGroup(s, rng);
  }
};

/** Longest run of identical consecutive readings (placeholder codes and the 4095 clip excluded). */
const longestRun = (text: string): number => {
  let best = 0, run = 0, prev = "";
  for (const line of text.split("\n").slice(1)) {
    const v = line.split(",").at(-1) as string;
    run = v === prev && !["-999", "-9999", "9999", "99999", "4095"].includes(v) ? run + 1 : 1;
    prev = v;
    best = Math.max(best, run);
  }
  return best;
};

export const genCase = (s: Scen, idx: number): Case => {
  const rng = rngFor(`pipeline_${s.id}`, idx);
  // a log without stuck_value must have no chance run of 3+ equal readings (group rows are unordered)
  const stuckOk = (c: Case) => s.task === "group" || s.effects.includes("stuck_value") || longestRun(c.text) < 3;
  return redraw(`pipeline_${s.id}`, () => {
    const c = draw(s, rng);
    if (!s.effects.includes("duplicates")) {
      const ls = c.text.trimEnd().split("\n");
      if (new Set(ls).size !== ls.length) throw new Error(`pipeline_${s.id}: identical lines without duplicates`);
    }
    return stuckOk(c) ? c : null;
  });
};

// ---------- Python references ----------
export interface RefOpts {
  /** Effects detected and declared but not corrected. */
  skip?: Effect[];
  /** Labels left out of the declaration. */
  omit?: Effect[];
  /** Labels declared although absent. */
  add?: Effect[];
}

const HEAD = (o: RefOpts) => `SENT = (-999.0, -9999.0, 9999.0, 99999.0)
SKIP = ${JSON.stringify(o.skip ?? [])}
OMIT = ${JSON.stringify(o.omit ?? [])}
ADD = ${JSON.stringify(o.add ?? [])}


def _median(xs):
    s = sorted(xs)
    n = len(s)
    return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2.0


def _effects(eff):
    return sorted((set(eff) - set(OMIT)) | set(ADD))
`;

const rateRef = (s: RateScen, o: RefOpts) => `${HEAD(o)}

def _alt(v):
    return ${s.isAlt}


def analyze(text):
    eff = set()
    recs = []
    for line in text.splitlines():
        p = line.strip().split(",")
        if len(p) != 2:
            continue
        try:
            recs.append((int(p[0]), float(p[1])))
        except ValueError:
            continue
    rows = []
    seen = set()
    off = 0
    top = 0
    prev = None
    for t, v in recs:
        if prev is not None and t < prev / 2.0:
            eff.add("clock_reset")
            if "clock_reset" not in SKIP:
                off += top
                top = 0
        prev = t
        top = max(top, t)
        T = t + off
        if v in SENT:
            eff.add("sentinel")
            if "sentinel" not in SKIP:
                continue
        if T in seen:
            eff.add("duplicates")
            if "duplicates" not in SKIP:
                continue
        seen.add(T)
        raw = v
        if _alt(v):
            eff.add("unit_switch")
            if "unit_switch" not in SKIP:
                v = ${s.convPy}
        rows.append([T, raw, v])
    keep = [True] * len(rows)
    i = 0
    while i < len(rows):
        j = i
        while j + 1 < len(rows) and rows[j + 1][1] == rows[i][1]:
            j += 1
        if j - i + 1 >= 6:
            eff.add("stuck_value")
            if "stuck_value" not in SKIP:
                for k in range(i, j + 1):
                    keep[k] = False
        i = j + 1
    rows = [r for r, k in zip(rows, keep) if k]
    # detrend with the median step slope, so a steep trend does not shrink the rolling-median residuals to zero
    m = _median([(rows[i + 1][2] - rows[i][2]) / (rows[i + 1][0] - rows[i][0]) for i in range(len(rows) - 1)])
    ys = [r[2] - m * r[0] for r in rows]
    res = [ys[i] - _median(ys[max(0, i - 2):i + 3]) for i in range(len(ys))]
    sc = 1.4826 * _median([abs(e) for e in res])
    good = []
    for r, e in zip(rows, res):
        if sc > 0 and abs(e) > 6 * sc:
            eff.add("outliers")
            if "outliers" not in SKIP:
                continue
        good.append(r)
    xs = [r[0] / ${s.div}.0 for r in good]
    ys = [r[2] for r in good]
    n = len(xs)
    mx = sum(xs) / n
    my = sum(ys) / n
    slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return {"rate": slope, "effects": _effects(eff)}
`;

const calibRef = (s: CalibScen, o: RefOpts) => `${HEAD(o)}
FS = 4095.0
XALT = ${s.xAlt}.0


def _ols(rows, drift):
    m = 3 if drift else 2
    A = [[0.0] * m for _ in range(m)]
    b = [0.0] * m
    for k, x, y in rows:
        f = [x, 1.0, float(k)][:m] if drift else [x, 1.0]
        for i in range(m):
            b[i] += f[i] * y
            for j in range(m):
                A[i][j] += f[i] * f[j]
    for c in range(m):
        p = max(range(c, m), key=lambda r: abs(A[r][c]))
        A[c], A[p] = A[p], A[c]
        b[c], b[p] = b[p], b[c]
        for r in range(c + 1, m):
            q = A[r][c] / A[c][c]
            for j in range(c, m):
                A[r][j] -= q * A[c][j]
            b[r] -= q * b[c]
    co = [0.0] * m
    for c in range(m - 1, -1, -1):
        co[c] = (b[c] - sum(A[c][j] * co[j] for j in range(c + 1, m))) / A[c][c]
    return co + [0.0] * (3 - m)


def _res(rows, co):
    return [y - (co[0] * x + co[1] + co[2] * k) for k, x, y in rows]


def analyze(text):
    eff = set()
    rows = []
    for line in text.splitlines():
        p = line.strip().split(",")
        if len(p) != 2:
            continue
        try:
            x, y = float(p[0]), float(p[1])
        except ValueError:
            continue
        k = len(rows)
        rows.append([k, x, y])
    cur = []
    for k, x, y in rows:
        if y in SENT:
            eff.add("sentinel")
            if "sentinel" not in SKIP:
                continue
        if x > XALT:
            eff.add("unit_switch")
            if "unit_switch" not in SKIP:
                x = x / 1000.0
        if y >= FS:
            eff.add("saturation")
            if "saturation" not in SKIP:
                continue
        cur.append([k, x, y])
    for _ in range(5):
        co = _ols(cur, True)
        res = _res(cur, co)
        sc = 1.4826 * _median([abs(e) for e in res])
        nxt = [r for r, e in zip(cur, res) if abs(e) <= 3 * max(sc, 1e-9)]
        if len(nxt) == len(cur):
            break
        eff.add("outliers")
        if "outliers" in SKIP:
            break
        cur = nxt
    co = _ols(cur, True)
    res = _res(cur, co)
    sd = (sum(e * e for e in res) / len(res)) ** 0.5
    span = max(r[0] for r in cur) - min(r[0] for r in cur)
    if abs(co[2]) * span > 8 * sd:
        eff.add("drift")
        if "drift" in SKIP:
            co = _ols(cur, False)
    else:
        co = _ols(cur, False)
    return {"gain": co[0], "offset": co[1], "effects": _effects(eff)}
`;

const eventsRef = (_s: EventScen, o: RefOpts) => `${HEAD(o)}

def analyze(text):
    eff = set()
    rows = []
    seen = set()
    for line in text.splitlines():
        p = line.strip().split(",")
        if len(p) != 2:
            continue
        try:
            t, v = int(p[0]), float(p[1])
        except ValueError:
            continue
        if v in SENT:
            eff.add("sentinel")
            if "sentinel" not in SKIP:
                continue
        if t in seen:
            eff.add("duplicates")
            if "duplicates" not in SKIP:
                continue
        seen.add(t)
        if abs(v) < 20:
            eff.add("unit_switch")
            if "unit_switch" not in SKIP:
                v *= 1000.0
        rows.append((t, v))
    vs = [v for _, v in rows]
    s = 1.4826 * _median([abs(vs[i] - vs[i - 1]) for i in range(1, len(vs))]) / 1.414
    q = len(vs) // 4
    drift = abs(_median(vs[-q:]) - _median(vs[:q])) > 10 * s
    if drift:
        eff.add("drift")
    if drift and "drift" not in SKIP:
        base = [_median(vs[max(0, i - 30):i + 31]) for i in range(len(vs))]
    else:
        base = [_median(vs)] * len(vs)
    thr = 8 * s
    runs = []
    i = 0
    while i < len(vs):
        if vs[i] - base[i] > thr:
            j = i
            while j + 1 < len(vs) and vs[j + 1] - base[j + 1] > thr:
                j += 1
            runs.append((i, j))
            i = j + 1
        else:
            i += 1
    starts = []
    for a, b in runs:
        if b - a + 1 >= 3:
            starts.append(rows[a][0])
        else:
            eff.add("outliers")
            if "outliers" in SKIP:
                starts.append(rows[a][0])
    return {"events": len(starts), "onset_first": starts[0] if starts else -1, "effects": _effects(eff)}
`;

const groupRef = (s: GroupScen, o: RefOpts) => `${HEAD(o)}
ALT_FACTOR = ${s.altFactor}


def _alt(v):
    return ${s.isAlt}


def analyze(text):
    eff = set()
    rows = []
    seen = set()
    for line in text.splitlines():
        p = line.strip().split(",")
        if len(p) != 3:
            continue
        try:
            v = float(p[2])
        except ValueError:
            continue
        if v in SENT:
            eff.add("sentinel")
            if "sentinel" not in SKIP:
                continue
        if p[0] in seen:
            eff.add("duplicates")
            if "duplicates" not in SKIP:
                continue
        seen.add(p[0])
        if _alt(v):
            eff.add("unit_switch")
            if "unit_switch" not in SKIP:
                v = v / ALT_FACTOR
        rows.append((p[1], v))
    arms = sorted(set(a for a, _ in rows))
    means = {}
    for a in arms:
        vs = [v for g, v in rows if g == a]
        med = _median(vs)
        sc = 1.4826 * _median([abs(v - med) for v in vs])
        kept = []
        for v in vs:
            if sc > 0 and abs(v - med) > 6 * sc:
                eff.add("outliers")
                if "outliers" not in SKIP:
                    continue
            kept.append(v)
        means[a] = sum(kept) / len(kept)
    return {"diff": means[${JSON.stringify(s.groups[1])}] - means[${JSON.stringify(s.groups[0])}], "effects": _effects(eff)}
`;

export const refSource = (s: Scen, o: RefOpts = {}): string => {
  switch (s.task) {
    case "rate": return rateRef(s, o);
    case "calib": return calibRef(s, o);
    case "events": return eventsRef(s, o);
    case "group": return groupRef(s, o);
  }
};

// ---------- prompt, test, items ----------
const RESULT_SPEC: Record<Task, string> = {
  rate: '"rate" (float)',
  calib: '"gain" (float) and "offset" (float)',
  events: '"events" (int) and "onset_first" (int, the time column value of the first event)',
  group: '"diff" (float)',
};
const TASK_TOL = (s: Scen) =>
  s.task === "rate" ? TOL.rate : s.task === "calib" ? TOL.calib : s.task === "events" ? TOL.events : TOL.group;

export const tierOf = (s: Scen): 1 | 2 | 3 => (!s.vocab ? 3 : s.effects.length === 1 ? 1 : 2);

/** Tier 3: write `analyze(text)`, graded on the shown log and two held-out logs. */
const prompt = (s: Scen, shown: string): string => {
  const hint = (s.hinted ?? []).map((e) => PHRASE[e]);
  const note = `The maintenance notes say this kind of logger has been seen to produce ${hint.slice(0, -1).join(", ")} and ${hint.at(-1)}. The notes may be incomplete, and a fault they mention need not occur in this file.`;
  const unit = s.task === "rate" ? ` (in ${(s as RateScen).rateName})` : "";
  return [
    s.intro,
    "",
    note,
    "",
    "Here is a log from the instrument (header line first):",
    "",
    "```",
    shown.trimEnd(),
    "```",
    "",
    `Write a Python 3.9 function \`analyze(text)\` using only the standard library (no numpy, no imports beyond the standard library). \`text\` is the full text of one log from the same instrument, header line included. It returns a dict with ${RESULT_SPEC[s.task]}${unit} and "effects": a list of the data effects present in that log, each a label from this vocabulary: ${defs(VOCAB)}.`,
    "",
    `Your function is run on this log and on other logs from the same instrument, which contain different data and the same kinds of faults, so it has to find them in the data rather than hard-code positions. Grading: the numbers must match the truth within a stated tolerance (${TASK_TOL(s)}), and "effects" must be exactly the set of effects present, so a missed effect and an extra one both fail. Reply with only the code in one \`\`\`python fenced block.`,
  ].join("\n");
};

const testCode = (cases: Case[]): string =>
  [
    "import json",
    "",
    "ns = {}",
    "exec(SUBMISSION, ns)",
    `CASES = json.loads(${JSON.stringify(JSON.stringify(cases))})`,
    "",
    "for c in CASES:",
    "    out = ns['analyze'](c['text'])",
    "    for k, (want, tol) in c['result'].items():",
    "        got = out[k]",
    "        assert abs(got - want) <= tol, '%s: got %r, want %r +/- %r' % (k, got, want, tol)",
    "    got_e, want_e = set(out['effects']), set(c['effects'])",
    "    assert got_e == want_e, 'effects: missed %s, spurious %s' % (sorted(want_e - got_e), sorted(got_e - want_e))",
    "",
  ].join("\n");

const block = (s: Scen, o?: RefOpts) => `\`\`\`python\n${refSource(s, o)}\`\`\``;

// ---------- tiers 1-2: answer for the shown log only, graded by json_matches ----------
const r6 = (x: number) => Number(x.toPrecision(6));
const ANSWER_SPEC: Record<Task, string> = {
  rate: '"rate" (a number',
  calib: '"gain" and "offset" (numbers',
  events: '"events" (an integer, the number of events) and "onset_first" (an integer, the t_s value of the first event',
  group: '"diff" (a number',
};
/** json_matches tolerance per numeric key (events is exact). */
const jsonTol = (s: Scen): Record<string, { abs?: number; rel?: number }> =>
  s.task === "rate" ? { rate: { rel: s.tolRel } }
  : s.task === "calib" ? { gain: { rel: 0.015 }, offset: { abs: 30 } }
  : s.task === "events" ? { onset_first: { abs: 2 } }
  : { diff: { abs: r6(0.1 * s.sd) } };
const tolText = (s: Scen): string =>
  s.task === "rate" ? `the rate is accepted within ${Math.round(s.tolRel * 100)}% of the true rate`
  : s.task === "calib" ? "the gain is accepted within 1.5% and the offset within 30 counts of the true values"
  : s.task === "events" ? "the event count must be exact and the first event time within 2 s"
  : `the difference is accepted within ${r6(0.1 * s.sd)} of the true difference`;

/** The key: the true quantity plus one true/false per label of the closed vocabulary. */
export const answerKey = (s: Scen, c: Case): Record<string, number | boolean> => ({
  ...Object.fromEntries(Object.entries(c.result).map(([k, [v]]) => [k, r6(v)])),
  ...Object.fromEntries((s.vocab ?? []).map((e) => [e, s.effects.includes(e)])),
});

const jsonPrompt = (s: Scen, shown: string): string => {
  const v = s.vocab ?? [];
  const unit = s.task === "rate" ? `, in ${s.rateName}` : "";
  return [
    s.intro,
    "",
    "Here is the complete log (header line first):",
    "",
    "```",
    shown.trimEnd(),
    "```",
    "",
    `Answer for this log only. The only kinds of fault that can occur in it are ${defs(v)}. Each may or may not be present in this log.`,
    "",
    `Show your working if you like, then end your reply with one JSON object with exactly these keys: ${ANSWER_SPEC[s.task]}${unit}) and, for each of ${v.map((e) => `"${e}"`).join(", ")}, true if that fault is present in this log and false if it is not. Grading: ${tolText(s)}, and every true/false must be right.`,
  ].join("\n");
};

const jsonItem = (s: Scen, idx: number): RevisionItem => {
  const c = genCase(s, 0);
  const value = answerKey(s, c);
  const tolerance = jsonTol(s);
  const nums = Object.keys(c.result);
  const off = (k: string) => {
    const t = tolerance[k];
    const x = value[k] as number;
    return JSON.stringify({ ...value, [k]: t ? r6(x + 3 * (t.abs ?? Math.abs(x) * (t.rel ?? 0))) : x + 1 });
  };
  return {
    authored: withScope(
      {
        why: `tier ${tierOf(s)} ${s.task} task on the shown log only, effects ${s.effects.join("+")}; closed vocabulary ${(s.vocab ?? []).join("+")}; json_matches on the quantity (tolerance) and one true/false per label; the uncorrected estimate for each present effect falls outside the tolerance (pipeline.test.ts)`,
        item: {
          name: `pipeline_${s.id}`, family: "pipeline", category: "code", tier: tierOf(s), prompt: jsonPrompt(s, c.text),
          scorer: "constraint", constraints: [{ name: "matches answer", check: "json_matches", value, tolerance }],
        },
      },
      idx,
      "stretch",
    ),
    units: [
      {
        gold: JSON.stringify(value),
        wrong: [...nums.map(off), ...(s.vocab ?? []).map((e) => JSON.stringify({ ...value, [e]: !value[e] }))],
      },
    ],
  };
};

/** Tiers 1-2: one JSON answer for the shown log. Tier 3: `analyze(text)` on the shown log + two held-out logs. */
export const pipelineItems = (): RevisionItem[] =>
  SCENS.map((s, idx): RevisionItem => {
    if (tierOf(s) < 3) return jsonItem(s, idx);
    const cases = [0, 1, 2].map((c) => genCase(s, c));
    const name = `pipeline_${s.id}`;
    const testFile = `${name}.test.py`;
    const absent = (s.hinted ?? []).filter((e) => !s.effects.includes(e));
    const present = [...s.effects];
    return {
      authored: withScope(
        {
          why: `tier ${tierOf(s)} ${s.task} task, effects ${present.join("+")}; note names ${(s.hinted ?? []).join("+")} (absent: ${absent.join("+")}); reference detects effects from data; skipping the correction for any one present effect, omitting a label, or declaring an absent one fails`,
          item: { name, family: "pipeline", category: "code", tier: tierOf(s), prompt: prompt(s, (cases[0] as Case).text), scorer: "code_exec", submission: "python", testFile },
        },
        idx,
        "stretch",
      ),
      units: [
        {
          gold: block(s),
          wrong: [
            ...present.map((e) => block(s, { skip: [e], omit: [e] })),
            ...present.filter((e) => !s.absorbed?.includes(e)).map((e) => block(s, { skip: [e] })),
            ...absent.map((e) => block(s, { add: [e] })),
          ],
        },
      ],
      testFiles: [{ name: testFile, content: testCode(cases) }],
    };
  });
