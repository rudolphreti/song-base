import abc from "abcjs";
import {
  signature,
  schema,
  Q,
  letters,
  sum,
  capacity,
  type Note,
  type Bar,
  type Pitch,
  type Song,
} from "./music.ts";
type Input = {
  title: string;
  key: string;
  tempo: number;
  bars: Bar[];
  starts: number[];
  composer?: string;
};
function finish({
  title,
  key,
  tempo,
  bars,
  starts,
  composer = "",
}: Input): Song {
  const patterns: string[] = [],
    rhythms: string[] = [];
  const phrases = starts
    .filter((i, k) => i < bars.length && starts.indexOf(i) === k)
    .map((from, i) => {
      const ns = bars.slice(from, starts[i + 1]).flatMap((b) => b.notes);
      const pat = JSON.stringify(ns.map((n) => [n.pitches, n.ticks])),
        rh = ns.map((n) => n.ticks).join();
      const related = rhythms.indexOf(rh);
      patterns.push(pat);
      rhythms.push(rh);
      return {
        id: "p" + i,
        from,
        section: "",
        motif: String.fromCharCode(65 + (patterns.indexOf(pat) % 26)),
        related: related >= 0 ? "p" + related : undefined,
      };
    });
  return {
    version: 1,
    id: "local-" + crypto.randomUUID(),
    title,
    aliases: [],
    key,
    tempo,
    composer,
    category: 0,
    unit: Q,
    source: "Import",
    verified: false,
    publish: false,
    measures: bars,
    phrases,
  };
}
function rhythm(d: number, tuple?: [number, number]) {
  for (const den of [1, 2, 4, 8, 16, 32, 64] as const)
    for (let dots = 0; dots < 3; dots++)
      if (Math.abs(d * den - [1, 1.5, 1.75][dots]) < 1e-6)
        return {
          den,
          dots,
          tuple,
          ticks: Math.round(d * 4 * Q * (tuple ? tuple[1] / tuple[0] : 1)),
        };
  throw Error("♫ " + d);
}
type ElementABC = {
  el_type: string;
  type: string;
  startEnding?: string;
  duration: number;
  startTriplet?: number;
  tripletMultiplier?: number;
  endTriplet?: boolean;
  rest?: { type: string };
  pitches?: { pitch: number; accidental: string; startTie?: unknown }[];
  value?: { num: string; den: string }[];
};
export function readABC(text: string) {
  const t = abc.parseOnly(text)[0];
  if (!t || t.warnings?.length) throw Error(t?.warnings?.[0] ?? "ABC");
  const k = t.getKeySignature(),
    key = k.root + (k.acc || "") + (k.mode || "");
  const sig = signature(key),
    bars: Bar[] = [],
    starts: number[] = [];
  let meter = t.getMeterFraction().num + "/" + t.getMeterFraction().den,
    tuple: Note["tuple"],
    acc: Record<number, number> = {};
  const make = (): Bar => ({ id: "m" + bars.length, meter, notes: [] });
  let bar = make();
  const flush = () => {
    if (bar.notes.length) {
      bars.push(bar);
      bar = make();
      acc = {};
    }
  };
  for (const line of t.lines) {
    if (!line.staff) continue;
    if (line.staff.length !== 1 || line.staff[0].voices!.length !== 1)
      throw Error("1 voice");
    starts.push(bars.length);
    for (const e of line.staff[0].voices![0] as unknown as ElementABC[]) {
      if (e.el_type === "meter" && e.value) {
        meter = e.value[0].num + "/" + e.value[0].den;
        bar.meter = meter;
      }
      if (e.el_type === "bar") {
        if (e.type === "bar_right_repeat" || e.type === "bar_dbl_repeat")
          bar.repeat = true;
        flush();
        if (e.type === "bar_left_repeat" || e.type === "bar_dbl_repeat")
          bar.start = true;
        if (e.startEnding) bar.ending = Number(e.startEnding);
      }
      if (e.el_type !== "note") continue;
      if (e.startTriplet)
        tuple = [
          e.startTriplet,
          Math.round(e.tripletMultiplier! * e.startTriplet),
        ];
      const pitches = (e.pitches || []).map(({ pitch: step, accidental }) => {
        if (accidental)
          acc[step] =
            ["dblflat", "flat", "natural", "sharp", "dblsharp"].indexOf(
              accidental,
            ) - 2;
        return { step, alter: acc[step] ?? sig[((step % 7) + 7) % 7] };
      });
      bar.notes.push({
        id: bar.id + "n" + bar.notes.length,
        pitches,
        ...rhythm(e.duration, tuple),
        tie: !!e.pitches?.[0].startTie,
        percussion: e.rest?.type === "invisible",
      });
      if (e.endTriplet) tuple = undefined;
    }
    flush();
  }
  const song = finish({
    title: t.metaText.title || "ABC",
    key,
    tempo: Number(t.metaText.tempo?.bpm) || 100,
    bars,
    starts,
    composer: t.metaText.composer,
  });
  if (starts.length === 1 && bars.length > 4)
    return finish({
      ...song,
      bars,
      starts: bars.map((_, i) => i).filter((i) => !(i % 4)),
    });
  return song;
}
export function readXML(text: string) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const get = (e: ParentNode, s: string) =>
    e.querySelector(s)?.textContent || "";
  if (
    doc.querySelectorAll("part").length !== 1 ||
    doc.querySelector("backup,forward")
  )
    throw Error("MusicXML • 1 voice");
  const bars: Bar[] = [],
    starts: number[] = [];
  let meter = "4/4",
    div = 1;
  const fifths = Number(get(doc, "fifths")),
    key = (
      get(doc, "mode") === "minor"
        ? "Abm Ebm Bbm Fm Cm Gm Dm Am Em Bm F#m C#m G#m D#m A#m"
        : "Cb Gb Db Ab Eb Bb F C G D A E B F# C#"
    ).split(" ")[7 + fifths];
  doc.querySelectorAll("part > measure").forEach((m, i) => {
    if (get(m, "beats")) meter = get(m, "beats") + "/" + get(m, "beat-type");
    div = Number(get(m, "divisions")) || div;
    if (!i || i - starts.at(-1)! >= 4 || m.querySelector("[new-system=yes]"))
      starts.push(i);
    const b: Bar = {
      id: "m" + i,
      meter,
      notes: [],
      repeat: !!m.querySelector("[direction=backward]"),
      start: !!m.querySelector("[direction=forward]"),
      ending:
        Number(m.querySelector("ending[type=start]")?.getAttribute("number")) ||
        undefined,
    };
    for (const n of m.querySelectorAll("note")) {
      const pitches: Pitch[] = n.querySelector("rest")
        ? []
        : [
            {
              step:
                (Number(get(n, "octave")) - 4) * 7 +
                letters.indexOf(get(n, "step")),
              alter: Number(get(n, "alter")),
            },
          ];
      if (n.querySelector("chord")) {
        b.notes.at(-1)!.pitches.push(...pitches);
        continue;
      }
      const a = Number(get(n, "actual-notes")),
        c = Number(get(n, "normal-notes"));
      b.notes.push({
        id: b.id + "n" + b.notes.length,
        pitches,
        tie: !!n.querySelector("tie[type=start]"),
        ...rhythm(
          (Number(get(n, "duration")) / (4 * div)) * (a ? a / c : 1),
          a ? [a, c] : undefined,
        ),
      });
    }
    if (m.getAttribute("implicit") === "yes" && sum(b) < capacity(meter))
      b.partial = true;
    bars.push(b);
  });
  return finish({
    title: get(doc, "work-title") || get(doc, "movement-title") || "MusicXML",
    key,
    tempo: Number(doc.querySelector("sound")?.getAttribute("tempo")) || 100,
    bars,
    starts,
    composer: get(doc, "creator"),
  });
}
export function loadSongs(raw: string) {
  const text = raw.trim();
  const input = /^[{[]/.test(text)
    ? JSON.parse(text)
    : text.startsWith("<")
      ? readXML(text)
      : readABC(text);
  return (Array.isArray(input) ? input : [input]).map((v) => schema.parse(v));
}
