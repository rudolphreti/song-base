import { keyAt, keys, mod, signature, tonic } from "./music";

// Stored with international pitch names. Only the displayed spelling is localized.
const intervals = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  "7": [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  dim: [0, 3, 6],
  dim7: [0, 3, 6, 9],
  sus4: [0, 5, 7],
};
function parts(symbol: string, shift: number) {
  const root = symbol.match(/^[A-G][b#]?/)![0];
  return {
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
  const { pitch, quality } = parts(symbol, shift);
  const target = keyAt(key, shift);
  const sharp = signature(target).some((n) => n > 0) || target === "Am";
  const roots = sharp
    ? ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    : keys;
  let root =
    shift % 12 === 0
      ? symbol.slice(0, symbol.length - quality.length)
      : roots[pitch];
  if (!en && root === "B") root = "H";
  else if (!en && root === "Bb") root = "B";
  return root.replace("#", "♯").replace("b", "♭") + quality;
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
