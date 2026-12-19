import { chromatic, letters, mod, tonic, transpose } from "./music";

// Stored with international pitch names. Only the displayed spelling is localized.
const intervals = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  "7": [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  "6": [0, 4, 7, 9],
  // Omit the fifth in the four-note guitar voicings of extended dominants.
  "9": [0, 4, 10, 14],
  "7#11": [0, 4, 10, 18],
  dim: [0, 3, 6],
  dim7: [0, 3, 6, 9],
  sus4: [0, 5, 7],
};
function parts(symbol: string, shift: number) {
  const root = symbol.match(/^[A-G][b#]?/)![0];
  return {
    root,
    pitch: mod(tonic(root) + shift),
    quality: symbol.slice(root.length) as keyof typeof intervals,
  };
}
export function chordNotes(symbol: string, shift: number) {
  const { pitch, quality } = parts(symbol, shift);
  return intervals[quality].map((n) => 48 + pitch + n);
}
export function chordLabel(
  symbol: string,
  key: string,
  shift: number,
  en: boolean,
) {
  // Transpose the scale degree with the staff, including borrowed chords.
  const { root, pitch, quality } = parts(symbol, shift);
  const written = transpose(
    {
      step: letters.indexOf(root[0]),
      alter: root.endsWith("#") ? 1 : root.endsWith("b") ? -1 : 0,
    },
    key,
    shift,
  );
  // Prefer a simple enharmonic spelling to double accidentals on chord charts.
  const p = Math.abs(written.alter) > 1 ? chromatic(60 + pitch) : written;
  let letter = letters[mod(p.step, 7)];
  let accidental = ["♭", "", "♯"][p.alter + 1];
  if (!en && letter === "B") {
    if (p.alter === -1) accidental = "";
    else letter = "H";
  }
  return letter + accidental + quality.replace("#", "♯").replace("b", "♭");
}

// Follow playback order, including repeats and alternate endings.
export function chordChanges(
  events: { time: number; n: { chord?: string } }[],
) {
  const changes = new Map<number, { symbol: string; ticks: number }>();
  let last: { symbol: string; ticks: number } | undefined;
  let start = 0;
  for (const { time, n } of events) {
    if (!n.chord || n.chord === last?.symbol) continue;
    if (last) last.ticks = time - start;
    start = time;
    last = { symbol: n.chord, ticks: Infinity };
    changes.set(time, last);
  }
  return changes;
}
