import { chordNotes, chordLabel, chordChanges } from "../src/chords";
import { describe, it, expect } from "vitest";
import {
  schema,
  sequence,
  lines,
  signature,
  midi,
  transpose,
  analyze,
  chromatic,
  label,
  name,
  fits,
  capacity,
  Q,
  sum,
  mod,
  keyAt,
  tonic,
} from "../src/music";
import { spacing, staffRows, measureWidths } from "../src/layout";
import { readABC, loadSongs } from "../src/import";
import { pulses, position } from "../src/audio";
import { instrument } from "../src/settings";
const songs = Object.values(
  import.meta.glob("../src/data/*.json", { eager: true, import: "default" }),
).map((v) => schema.parse(v));
describe("repertoire", () => {
  it("Popcorn keeps the pickup, low A and full bars across source lines", () => {
    const s = songs.find((song) => song.id === "song-17")!;
    expect(s.phrases.map((p) => p.from)).toEqual([0, 5, 9, 13]);
    expect(s.measures.map(sum)).toEqual([Q, ...Array(16).fill(4 * Q)]);
    for (const i of [1, 2, 5, 6]) {
      const notes = s.measures[i].notes;
      expect(notes.slice(0, 5).map((n) => midi(n.pitches[0]))).toEqual([
        69, 64, 60, 64, 57,
      ]);
      expect(notes[4].ticks).toBe(Q);
    }
  });
  for (const s of songs)
    it(s.title, () => {
      expect(lines(s).flat()).toEqual(s.measures.map((_, i) => i));
      for (const m of s.measures)
        if (!m.partial) expect(sum(m)).toBe(capacity(m.meter));
      const events = sequence(s);
      expect(
        events.every(
          (e, i) => !i || events[i - 1].time + events[i - 1].n.ticks === e.time,
        ),
      ).toBe(true);
      for (let d = -12; d <= 12; d++) {
        const k = keyAt(s.key, d);
        expect(tonic(k)).toBe(mod(tonic(s.key) + d));
        expect(k.endsWith("m")).toBe(s.key.endsWith("m"));
        const pitches = s.measures.flatMap((b) =>
          b.notes.flatMap((n) => n.pitches),
        );
        expect(
          pitches.every((p) => midi(transpose(p, s.key, d)) === midi(p) + d),
        ).toBe(true);
      }
    });
});
it("Ode", () => {
  expect(lines(songs[0]).map((r) => r.length)).toEqual([4, 4, 4, 4]);
  expect(
    sequence(songs[0])
      .slice(0, 4)
      .map((e) => midi(e.n.pitches[0])),
  ).toEqual([64, 64, 65, 67]);
  expect(analyze(songs[0]).tones).toEqual([60, 62, 64, 65, 67]);
});
it("stable spelling", () => {
  expect(name(chromatic(71))).toBe("H");
  expect(name(chromatic(70))).toBe("B");
  expect(name(chromatic(71), true)).toBe("B");
  expect(name(chromatic(70), true)).toBe("Bb");
  expect(name(transpose(chromatic(64), "C", 2))).toBe("Fis");
  expect(name(transpose(chromatic(71), "C", -1))).toBe("Ais");
  expect(signature("F")).toEqual([0, 0, 0, 0, 0, 0, -1]);
  expect(label(transpose(chromatic(60), "C", 12), 3, "C", [])).toBe("C5");
  expect(label(chromatic(62), 5, "D", [])).toBe("1");
  expect(label(chromatic(65), 4, "C", [])).toBe("Fa");
  expect(label(chromatic(65), 6, "C", instrument(0))).toBe("4");
});
it("instrument fit", () => {
  expect(instrument(3, 42).at(-1)).toBe(77);
  expect(fits([62, 64, 66, 67, 69], instrument(0))).toContain(-2);
  expect(fits([60, 61, 62], instrument(0))).toEqual([]);
});
it("pickup, tuplets, repeat endings and validation", () => {
  const s = readABC("X:1\nT:Test\nL:1/8\nM:4/4\nK:C\nC2|:(3CDE F6|1G8:|2A6|");
  expect(schema.parse(s).measures[0].notes[0].ticks).toBe(Q);
  expect(
    sequence(s)
      .filter((e) => e.tick === 0)
      .map((e) => e.i),
  ).toEqual([0, 1, 2, 1, 3]);
  expect(loadSongs(JSON.stringify(s))).toEqual([s]);
  s.measures[1].notes.pop();
  expect(() => schema.parse(s)).toThrow();
});
it("clock and tempo", () => {
  const start = position(0, 1.25, 120, Q);
  expect(position(start, 0.5, 60, Q)).toBe(3 * Q);
  expect(pulses("6/8", 1)).toEqual([0, Q * 1.5]);
  expect(pulses("3/8", 1)).toHaveLength(3);
  expect(pulses("3/4", 2)).toHaveLength(6);
  expect(pulses("4/4", 1)).toHaveLength(4);
});

it("spaces quarter notes evenly regardless of subdivisions in other rows", () => {
  const x = spacing([1, 1, 1, 1], [42, 42, 42, 42], 260);
  expect(x[2] - x[1]).toBeCloseTo(x[1] - x[0]);
  expect(x[3] - x[2]).toBeCloseTo(x[1] - x[0]);
});
it("keeps pickups with four measures and respects phrase boundaries at every width", () => {
  const song = readABC(
    "X:1\nT:Test\nM:4/4\nL:1/4\nK:C\nC|CDEF|GABC|CDEF|GABC|CDEF|GABC|CDEF|GAB|",
  );
  expect(lines(song)).toEqual([
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8],
  ]);
  for (const width of [0, 1, 2, 3, 6])
    for (const screen of [390, 760, 1440]) {
      const rows = staffRows(song, width, [], screen, false);
      expect(rows[0].slice(0, 2)).toEqual([0, 1]);
      expect(rows.some((r) => r[0] === 5)).toBe(true);
      expect(rows.flat()).toEqual(song.measures.map((_, i) => i));
    }
});
it("sets Adeste fideles with a compact pickup and four aligned columns", () => {
  const s = songs.find((s) => s.id === "song-07")!;
  expect(sum(s.measures[0])).toBe(Q);
  expect(sum(s.measures.at(-1)!)).toBe(3 * Q);
  for (const print of [false, true]) {
    const rows = staffRows(s, 0, [], 1366, print);
    expect(rows.map((r) => r.length)).toEqual([5, 4, 4, 4, 4]);
    const { widths, indent } = measureWidths(
      s,
      rows,
      s.measures.map((b) => b.notes.map(() => 42)),
    );
    expect(widths[0]).toBeLessThan(widths[1] / 3);
    for (const row of rows.slice(1)) {
      expect(indent[row[0]]).toBe(widths[0]);
      expect(row.map((i) => widths[i])).toEqual(widths.slice(1, 5));
    }
  }
});
it("keeps every measure and justifies each system at phone, tablet and desktop widths", () => {
  for (const s of songs) {
    const slots = s.measures.map((b) =>
      b.notes.map((n) => (n.den < 8 ? 42 : 36)),
    );
    for (const screen of [390, 760, 1366]) {
      const rows = staffRows(s, 0, [], screen, false);
      expect(rows.flat()).toEqual(s.measures.map((_, i) => i));
      const { widths, total, indent } = measureWidths(s, rows, slots);
      for (const row of rows) {
        expect(row.reduce((x, i) => x + widths[i], indent[row[0]])).toBeCloseTo(
          total,
        );
        for (const i of row) {
          const xs = spacing(
            s.measures[i].notes.map((n) => n.ticks),
            slots[i],
            widths[i],
          );
          expect(xs[0]).toBeGreaterThan(0);
          expect(xs.at(-1)! + 12).toBeLessThan(widths[i]);
        }
      }
    }
  }
});

describe("chord checks", () => {
  it("keeps all 18 harmonizations playable and the canon melody-only", () => {
    for (const song of songs) {
      const changes = sequence(song).filter((e) => e.n.chord);
      if (song.id === "song-02") {
        expect(song.title).toBe("Bruder Jakob");
        expect(changes).toHaveLength(0);
        continue;
      }
      expect(changes.length, song.title).toBeGreaterThan(1);
      const symbols = new Set(changes.map(({ n }) => n.chord!));
      for (const symbol of symbols) {
        const pitches = chordNotes(symbol, 0);
        for (let shift = -12; shift <= 12; shift++) {
          const label = chordLabel(symbol, song.key, shift, true);
          const root = label
            .match(/^[A-G][♭♯]?/)![0]
            .replace("♯", "#")
            .replace("♭", "b");
          const tones = chordNotes(symbol, shift);
          expect(tonic(root), song.title + " " + label).toBe(mod(tones[0]));
          expect(tones.map((n) => mod(n - shift))).toEqual(
            pitches.map((n) => mod(n)),
          );
        }
      }
    }
  });
  // Beat locations are in the local arrangements, including any pickup.
  // A suspension must not move the harmony to the note of resolution.
  it("keeps the first beat of Jingle Bells bars 6 and 7 under the suspensions", () => {
    const s = songs.find((s) => s.id === "song-10")!;
    expect(s.measures[5].notes[0].chord).toBe("C");
    expect(s.measures[6].notes[0].chord).toBe("D7");
    expect(s.measures[6].notes[1].chord).toBeUndefined();
  });
  it("preserves the birthday pickup and the C – G7 – C ending", () => {
    const s = songs.find((s) => s.id === "song-05")!;
    expect(s.title).toBe("Zum Geburtstag");
    expect(
      sequence(s)
        .filter((e) => e.n.chord)
        .map((e) => [e.i, e.tick / Q, e.n.chord]),
    ).toEqual([
      [1, 0, "C"],
      [2, 2, "G7"],
      [5, 2, "C"],
      [9, 0, "F"],
      [10, 0, "C"],
      [11, 0, "G7"],
      [11, 2, "C"],
    ]);
  });
  it("keeps the Mozart development in F and the chromatic chords of the aria", () => {
    const serenade = songs.find((s) => s.id === "song-12")!;
    expect(
      [59, 60, 61, 62, 63].map(
        (i) => serenade.measures[i].notes.find((n) => n.chord)?.chord,
      ),
    ).toEqual(["F", "C7", "F", "C7", "F"]);
    const aria = songs.find((s) => s.id === "song-13")!;
    expect(
      [58, 59, 60, 64, 65, 66].map((i) => aria.measures[i].notes[0].chord),
    ).toEqual(["F#dim7", "D7", "Gm", "G#dim7", "E7", "A"]);
  });
  it("preserves the spelling of borrowed chords and the altered dominants", () => {
    expect(chordLabel("Bb7#11", "Am", 2, false)).toBe("C7♯11");
    expect(chordLabel("F7#11", "Am", 5, false)).toBe("B7♯11");
    expect(chordLabel("Bb", "C", 2, true)).toBe("C");
    expect(chordLabel("Eb", "C", 7, true)).toBe("B♭");
    expect(chordNotes("F7#11", 0)).toEqual([53, 57, 63, 71]);
    expect(chordNotes("Em7b5", 0)).toEqual([52, 55, 58, 62]);
  });
  it("transposes guitar and localized labels together", () => {
    expect(chordNotes("Am", 2)).toEqual([59, 62, 66]);
    expect(chordLabel("Am", "Am", 2, false)).toBe("Hm");
    expect(chordLabel("Am", "Am", 2, true)).toBe("Bm");
    expect(chordLabel("C7", "C", -2, false)).toBe("B7");
    expect(chordNotes("G7", 0)).toEqual([55, 59, 62, 65]);
  });
  it("skips unchanged harmonies including across a repeat", () => {
    const events = ["C", undefined, "C", "G7", "C"].map((chord, time) => ({
      n: { chord },
      time,
    }));
    const changes = chordChanges(events);
    expect([...changes.keys()]).toEqual([0, 3, 4]);
    expect(changes.get(0)?.ticks).toBe(3);
  });
});
