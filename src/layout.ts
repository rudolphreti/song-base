import { lines, type Song } from "./music";

// Manual breaks can subdivide a phrase but never pull the next phrase onto it.
// The zoom factor is deliberately absent. Resizing changes only the number
// of complete measures in each subrow.
export function staffRows(
  song: Song,
  limit: number,
  breaks: number[],
  screen: number,
  print: boolean,
) {
  const dense =
    song.measures.some((b) => b.notes.length >= 7) && song.measures.length > 12;
  const chunk =
    limit ||
    (!print && screen < 530 ? 1 : (!print && screen < 855) || dense ? 2 : 4);
  return lines(song, limit, breaks).flatMap((row) => {
    if (row.length <= chunk) return [row];
    const pickup = row[0] === 0 && song.measures[0].partial ? 1 : 0;
    const size = Math.ceil(
      (row.length - pickup) / Math.ceil((row.length - pickup) / chunk),
    );
    const result: number[][] = [];
    for (let i = pickup; i < row.length; i += size)
      result.push(row.slice(i === pickup ? 0 : i, i + size));
    return result;
  });
}

// Preserve shared measure widths. Never insert an empty onset just because a
// different phrase has an eighth note at that position.
export function spacing(durations: number[], minGap: number[], width: number) {
  // Leave equal margins at both bar lines for regular rhythms.
  const step = width / durations.length;
  if (
    durations.every((d) => d === durations[0]) &&
    step >= Math.max(...minGap) + 10
  )
    return durations.map((_, i) => (i + 0.5) * step - 6);
  const total = durations.reduce((a, b) => a + b, 0);
  const inset = Math.max(...minGap) / 2 + 7;
  const span = width - inset - 12;
  const gaps = durations.map((d) => (d / total) * span);
  // Reserve enough room for accidentals, labels and adjacent note heads.
  let available = span;
  const floors = minGap.map((gap, i) => (gap + (minGap[i + 1] ?? gap)) / 2);
  const room = gaps.reduce((a, g, i) => a + Math.max(0, g - floors[i]), 0);
  available -= floors.reduce((a, b) => a + b, 0);
  let x = inset;
  return gaps.map((gap, i) => {
    const left = x;
    x +=
      floors[i] +
      (room
        ? (Math.max(0, gap - floors[i]) * Math.max(0, available)) / room
        : 0);
    return left;
  });
}
