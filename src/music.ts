import { z } from "zod";
export const Q = 5040;
export const minTempo = 30;
export const maxTempo = 400;
export const mod = (a: number, n = 12) => ((a % n) + n) % n;
const natural = [0, 2, 4, 5, 7, 9, 11];
export const letters = "CDEFGAB";
export const keys = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "F#",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
];
export const minor = [
  "Cm",
  "C#m",
  "Dm",
  "Ebm",
  "Em",
  "Fm",
  "F#m",
  "Gm",
  "G#m",
  "Am",
  "Bbm",
  "Bm",
];
const pitch = z.object({
  step: z.number().int().min(-28).max(35),
  alter: z.number().int().min(-2).max(2),
});
export type Pitch = z.infer<typeof pitch>;
export const midi = (p: Pitch) =>
  60 + 12 * Math.floor(p.step / 7) + natural[mod(p.step, 7)] + p.alter;
export function tonic(key: string) {
  return mod(
    natural[letters.indexOf(key[0])] +
      (key.includes("#") ? 1 : key.includes("b") ? -1 : 0),
  );
}
export function signature(key: string) {
  const count = mod(7 * (tonic(key) + (key.endsWith("m") ? 3 : 0)) + 5) - 5;
  const fifths =
    key === "Cb" || key === "Abm"
      ? -7
      : key.startsWith("Gb") || key === "Ebm"
        ? -6
        : key === "C#" || key === "A#m"
          ? 7
          : count;
  return [...letters].map((l) =>
    (fifths < 0 ? "BEADGCF" : "FCGDAEB").slice(0, Math.abs(fifths)).includes(l)
      ? Math.sign(fifths)
      : 0,
  );
}
export function keyAt(key: string, shift: number) {
  return mod(shift) === 0
    ? key
    : (key.endsWith("m") ? minor : keys)[mod(tonic(key) + shift)];
}
export function transpose(p: Pitch, key: string, shift: number): Pitch {
  const target = keyAt(key, shift);
  const base = letters.indexOf(target[0]) - letters.indexOf(key[0]);
  const root = (k: string) =>
    natural[letters.indexOf(k[0])] +
    (k.includes("#") ? 1 : k.includes("b") ? -1 : 0);
  const step =
    p.step + base + 7 * Math.round((shift - root(target) + root(key)) / 12);
  const alter = midi(p) + shift - midi({ step, alter: 0 });
  return Math.abs(alter) > 2 ? chromatic(midi(p) + shift) : { step, alter };
}
export const chromatic = (n: number) => {
  const k = keys[mod(n)];
  return {
    step: 7 * (Math.floor(n / 12) - 5) + letters.indexOf(k[0]),
    alter: k.includes("b") ? -1 : k.includes("#") ? 1 : 0,
  };
};
export function name(p: Pitch, en = false) {
  const l = letters[mod(p.step, 7)];
  if (!en && l === "B" && p.alter === -1) return "B";
  if (en) return l + ["bb", "b", "", "#", "##"][p.alter + 2];
  const suffix = ["eses", "es", "", "is", "isis"][p.alter + 2];
  return (
    (l === "B" ? "H" : l) +
    ("AE".includes(l) ? suffix.replace(/^es/, "s") : suffix)
  );
}
export function label(
  p: Pitch,
  mode: number,
  key: string,
  bars: number[],
  en = false,
) {
  const i = mod(p.step, 7),
    oct = 4 + Math.floor(p.step / 7),
    n = name(p, en);
  const degree = mod(i - letters.indexOf(key[0]), 7) + 1;
  const acc = (a: number) => (a > 0 ? "♯".repeat(a) : "♭".repeat(-a));
  return [
    "",
    n,
    n.toLowerCase() +
      (oct >= 4
        ? (["¹", "²", "³", "⁴", "⁵", "⁶"][oct - 4] ?? oct)
        : "′".repeat(3 - oct)),
    n + oct,
    ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"][i] + acc(p.alter),
    acc(p.alter - signature(key)[i]) + degree,
    bars.includes(midi(p)) ? String(bars.indexOf(midi(p)) + 1) : "–",
  ][mode];
}
const id = z.string().min(1).max(100);
export const chordSchema = z
  .string()
  .regex(/^[A-G][b#]?(?:m7?|m7b5|6|7|7#11|9|dim7?|sus4)?$/);
const note = z.object({
  id,
  chord: chordSchema.optional(),
  pitches: z.array(pitch).max(6),
  ticks: z.number().int().positive(),
  den: z.literal([1, 2, 4, 8, 16, 32, 64]),
  dots: z.number().int().min(0).max(2),
  tie: z.boolean(),
  tuple: z
    .tuple([z.number().int().min(2).max(9), z.number().int().positive().max(9)])
    .optional(),
  percussion: z.boolean().optional(),
});
const meter = z.string().regex(/^([1-9]|1[0-6])\/(2|4|8|16)$/);
const measure = z.object({
  id,
  meter,
  notes: z.array(note).min(1),
  start: z.boolean().optional(),
  repeat: z.boolean().optional(),
  ending: z.number().optional(),
  partial: z.boolean().optional(),
});
export const capacity = (m: string) => {
  const [a, b] = m.split("/").map(Number);
  return (Q * 4 * a) / b;
};
export const sum = (m: { notes: { ticks: number }[] }) =>
  m.notes.reduce((v, n) => v + n.ticks, 0);
export const seasons = ["spring", "summer", "autumn", "winter"] as const;
export const schema = z
  .object({
    version: z.literal(1),
    id,
    title: id,
    aliases: z.array(z.string()),
    composer: z.string(),
    seasons: z.array(z.enum(seasons)).max(4).optional(),
    category: z.number().int().min(0).max(4),
    difficulty: z.number().int().min(1).max(3).optional(),
    key: z
      .string()
      .refine((k) =>
        [...keys, ...minor, "Cb", "Gb", "C#", "Abm", "D#m", "A#m"].includes(k),
      ),
    tempo: z.number().min(minTempo).max(maxTempo),
    unit: z.number().positive(),
    source: z.string(),
    verified: z.boolean(),
    publish: z.boolean(),
    measures: z.array(measure).min(1).max(1000),
    // Number of opening measures to revisit once at the end of the piece.
    daCapoAlFine: z.number().int().positive().optional(),
    phrases: z
      .array(
        z.object({
          id,
          from: z.number().int().nonnegative(),
          section: z.string(),
          motif: z.string(),
          related: z.string().optional(),
        }),
      )
      .min(1),
  })
  .superRefine((s, c) => {
    const ids = new Set<string>();
    const check = (v: boolean, msg: string) => {
      if (!v) c.addIssue({ code: "custom", message: msg });
    };
    if (s.daCapoAlFine !== undefined)
      check(s.daCapoAlFine < s.measures.length, "daCapoAlFine");
    for (const a of [
      ...s.phrases,
      ...s.measures,
      ...s.measures.flatMap((b) => b.notes),
    ]) {
      check(!ids.has(a.id), a.id);
      ids.add(a.id);
    }
    s.phrases.forEach((f, i) =>
      check(
        f.from < s.measures.length &&
          (i ? f.from > s.phrases[i - 1].from : f.from === 0),
        f.id,
      ),
    );
    s.measures.forEach((b, i) => {
      const full = capacity(b.meter);
      check(
        sum(b) === full ||
          ((b.partial || !i || i === s.measures.length - 1) && sum(b) < full),
        b.id + " " + sum(b) / Q,
      );
      for (const n of b.notes)
        check(
          n.ticks ===
            ((4 * Q) / n.den) *
              [1, 1.5, 1.75][n.dots] *
              (n.tuple ? n.tuple[1] / n.tuple[0] : 1) ||
            Math.abs(
              n.ticks -
                ((4 * Q) / n.den) *
                  [1, 1.5, 1.75][n.dots] *
                  (n.tuple ? n.tuple[1] / n.tuple[0] : 1),
            ) < 1e-6,
          n.id,
        );
    });
    check(
      s.measures.some((b) => b.notes.some((n) => n.pitches.length)),
      s.id,
    );
  });
export type Song = z.infer<typeof schema>;
export type Bar = Song["measures"][number];
export type Note = Bar["notes"][number];
export function sequence(s: Song, from = 0, to = s.measures.length - 1) {
  const order: number[] = [];
  let start = from,
    ending = -1;
  for (let i = from; i <= to; i++) {
    const m = s.measures[i];
    if (m.start) {
      start = i;
      ending = -1;
    }
    if (m.ending === 1) ending = i;
    order.push(i);
    if (m.repeat) {
      for (let j = start; j < (ending < 0 ? i + 1 : ending); j++) order.push(j);
      start = i + 1;
      ending = -1;
    }
  }
  // Practising a selected range must never jump outside that range.
  if (s.daCapoAlFine && from === 0 && to === s.measures.length - 1)
    for (let i = 0; i < s.daCapoAlFine; i++) order.push(i);
  return eventsFor(s, order);
}

// A–B follows the written notes once per pass, even across a repeat sign.
export function loopSequence(s: Song, [a, b]: [string, string]) {
  const written = eventsFor(
    s,
    s.measures.map((_, i) => i),
  );
  const first = written.findIndex((e) => e.n.id === a);
  const last = written.findIndex((e) => e.n.id === b);
  if (first < 0 || last < 0) return;
  const start = Math.min(first, last);
  const { time, k } = written[start];
  return written
    .slice(start, Math.max(first, last) + 1)
    .map((e) => ({ ...e, time: e.time - time, k: e.k - k }));
}

function eventsFor(s: Song, order: number[]) {
  let time = 0;
  return order.flatMap((i, k) => {
    let tick = 0;
    return s.measures[i].notes.map((n) => {
      const e = { n, i, k, time, tick };
      time += n.ticks;
      tick += n.ticks;
      return e;
    });
  });
}
export function lines(s: Song, width = 0, breaks: number[] = []) {
  const starts = s.phrases.map((f) => f.from);
  const rows: number[][] = [];
  s.measures.forEach((_, i) => {
    if (
      !i ||
      breaks.includes(i) ||
      starts.includes(i) ||
      (width > 0 &&
        rows.at(-1)!.length >=
          width + (rows.length === 1 && s.measures[0].partial ? 1 : 0))
    )
      rows.push([]);
    rows.at(-1)!.push(i);
  });
  return rows;
}
export function analyze(s: Song) {
  const notes = s.measures.flatMap((b) => b.notes),
    ns = notes.flatMap((n) => n.pitches.map(midi)),
    tones = [...new Set(ns)].sort((a, b) => a - b);
  const low = tones[0],
    high = tones.at(-1)!;
  const jumps = ns.filter((n, i) => i && Math.abs(n - ns[i - 1]) > 5).length;
  const cost =
    tones.length +
    (high - low) / 3 +
    jumps / 4 +
    tones.filter(black).length * 2 +
    notes.filter((n) => n.ticks < Q || n.tuple).length / 12 +
    new Set(s.phrases.map((p) => p.motif)).size / 2 +
    notes.length / 60;
  return {
    tones,
    low,
    high,
    level: s.difficulty ?? (cost < 13 ? 1 : cost < 23 ? 2 : 3),
  };
}
export const black = (n: number) => [1, 3, 6, 8, 10].includes(mod(n));
export function fits(tones: number[], bars: number[]) {
  return bars
    .map((n) => n - tones[0])
    .filter((d) => tones.every((n) => bars.includes(n + d)))
    .sort(
      (a, b) =>
        tones.filter((n) => black(n + a)).length -
          tones.filter((n) => black(n + b)).length || Math.abs(a) - Math.abs(b),
    );
}
