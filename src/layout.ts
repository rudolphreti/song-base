import { lines, Q, sum, capacity, type Song } from "./music";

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
  // With at most four attacks in a full bar, two pairs still fit on a
  // portrait tablet. Keep each pair together on a phone when space allows.
  const simple = song.measures.every(
    (b) => !b.partial && b.notes.length <= 4 && capacity(b.meter) <= 4 * Q,
  );
  const pairWidth = simple ? 380 : 530;
  const lineWidth = simple ? 760 : 855;
  const chunk =
    limit ||
    (!print && screen < pairWidth
      ? 1
      : (!print && screen < lineWidth) || dense
        ? 2
        : 4);
  return lines(song, limit, breaks).flatMap((row) => {
    // A short five-bar system (for example 3/8 with an opening rest)
    // can stay intact on wide paper or screens.
    if (
      row.length <= chunk ||
      (!limit &&
        chunk === 4 &&
        row.length === 5 &&
        row.reduce((n, i) => n + song.measures[i].notes.length, 0) <= 18)
    )
      return [row];
    const first = song.measures[row[0]];
    const pickup = row.length > 1 && sum(first) < capacity(first.meter) ? 1 : 0;
    const size = Math.ceil(
      (row.length - pickup) / Math.ceil((row.length - pickup) / chunk),
    );
    const result: number[][] = [];
    for (let i = pickup; i < row.length; i += size)
      result.push(row.slice(i === pickup ? 0 : i, i + size));
    return result;
  });
}

// Keep short pickups out of the full-measure columns. Give every system
// the same right edge, even if it has fewer bars or a partial final bar.
export function measureWidths(song: Song, rows: number[][], slots: number[][]) {
  const widths: number[] = [];
  const duration: number[] = [];
  const indent: number[] = [];
  let total = 0;
  const opening = rows[0];
  const first = song.measures[opening[0]];
  const pickup =
    opening[0] === 0 &&
    opening.length > 1 &&
    sum(first) < capacity(first.meter);
  const columns = opening.slice(pickup ? 1 : 0);
  const aligned = rows.every((row, j) => {
    const bars = j ? row : columns;
    return (
      bars.length === columns.length &&
      bars.every(
        (i) =>
          song.measures[i].meter === first.meter &&
          (sum(song.measures[i]) === capacity(first.meter) ||
            i === song.measures.length - 1),
      )
    );
  });
  for (const row of rows) {
    let used = 0;
    for (const i of row) {
      duration[i] = sum(song.measures[i]) / Q;
      const minimum = slots[i].reduce((a, b) => a + b, 0) + 18;
      widths[i] = Math.max(minimum, 54 * duration[i]);
      used += widths[i];
    }
    total = Math.max(total, used);
    indent[row[0]] = 0;
  }
  // Align matching systems by full measures, excluding the pickup.
  if (aligned) {
    total = pickup ? widths[0] : 0;
    for (let j = 0; j < columns.length; j++) {
      const indices = rows.map((r, k) => (k ? r[j] : columns[j]));
      const width = Math.max(...indices.map((i) => widths[i]));
      for (const i of indices) widths[i] = width;
      total += width;
    }
    if (pickup) for (const row of rows.slice(1)) indent[row[0]] = widths[0];
  } else {
    // Distribute spare space by musical time. Dense bars keep their minimum.
    for (const row of rows) {
      let remaining = total;
      const sorted = [...row].sort(
        (a, b) => widths[b] / duration[b] - widths[a] / duration[a],
      );
      let beats = row.reduce((a, i) => a + duration[i], 0);
      for (const i of sorted) {
        widths[i] = Math.max(widths[i], (remaining * duration[i]) / beats);
        remaining -= widths[i];
        beats -= duration[i];
      }
    }
  }
  return { widths, total, indent };
}

export function spacing(durations: number[], minGap: number[], width: number) {
  // Leave equal margins at both bar lines for regular rhythms.
  const step = width / durations.length;
  if (durations.length === 1)
    return [Math.min(step / 2 - 6, minGap[0] / 2 + 5)];
  if (
    durations.every((d) => d === durations[0]) &&
    step >= Math.max(...minGap) + 6
  )
    return durations.map((_, i) => i * step + Math.min(step / 2, 34) - 6);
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
