import { create } from "zustand";
import { persist } from "zustand/middleware";
import { black, type Song } from "./music";
import { readSession, saveSession, type Bookmark } from "./session";
import ducks from "./data/song-04.json";
import bells from "./data/song-08.json";
export function instrument(kind: number, low = 55) {
  const tones = Array.from(
    { length: [13, 25, 25, 36, 36][kind] },
    (_, i) => i + (kind < 2 ? 60 : low),
  );
  return kind < 2 ? tones.filter((n) => !black(n)) : tones;
}
export const defaults = {
  shift: 0,
  tempo: 0,
  mode: 1,
  size: 18,
  above: false,
  show: 0,
  selected: [] as number[],
  breaks: [] as number[],
  level: 0,
  seasons: undefined as Song["seasons"],
  width: 0,
  numbers: false,
  motif: false,
  zoom: 100,
  paperZoom: 100,
  from: 0,
  to: 0,
  ab: undefined as [string, string] | undefined,
  title: true,
  composer: false,
  color: false,
};
export type Options = typeof defaults;
export const filters = {
  q: "",
  level: 0,
  cat: 0,
  season: 0,
  fit: false,
  low: 36,
  high: 108,
};
export const base = {
  language: 0,
  teacher: false,
  en: false,
  stars: [] as string[],
  recent: [] as string[],
  library: { ...filters, tab: 0, filter: false, list: false },
  bookmarks: {} as Partial<Record<string, Bookmark>>,
  songs: [] as Song[],
  options: {} as Partial<Record<string, Options>>,
  kind: 2,
  low: 55,
  bars: instrument(2),
  oct: 0,
  resume: true,
  follow: true,
  keys: false,
  used: true,
  palette: 0,
  voice: 0,
  volume: 65,
  chords: false,
  click: false,
  clickVol: 50,
  count: 0,
  division: 1,
  alone: false,
  loop: false,
  paper: "A4",
  orientation: 0,
  margin: 12,
  highlight: false,
};
export type Settings = typeof base;
export const useStore = create<Settings>()(
  persist(() => base, {
    name: "glockenspiel-v1",
    version: 4,
    migrate: (state, version) => {
      const saved = state as Settings;
      // Only v3 encoded bars 5–6 of Alle meine Entchen as a repeat.
      const duckRange = saved.options?.[ducks.id];
      if (version === 3 && duckRange) {
        const bar = (i: number) => (i >= 4 ? i + 2 : i);
        const includesRepeat = duckRange.from <= 2 && duckRange.to === 3;
        duckRange.from = bar(duckRange.from);
        duckRange.to = includesRepeat ? 5 : bar(duckRange.to);
        duckRange.breaks = (duckRange.breaks ?? []).map(bar);
      }
      const bellRange = saved.options?.[bells.id];
      if (bellRange?.from === 0 && bellRange.to === 11)
        bellRange.to = bells.measures.length - 1;
      const last = readSession();
      if (version === 3 && last) {
        // The played order is unchanged, but each return now has its own IDs.
        const score = [ducks, bells].find((s) => s.id === last.song);
        if (score) {
          const range = saved.options?.[score.id];
          const note = score.measures
            .slice(
              range?.from,
              range?.to === undefined ? undefined : range.to + 1,
            )
            .flatMap((bar) => bar.notes)[last.index];
          if (note) saveSession({ ...last, note: note.id });
        }
      }
      // The second quarter rest now belongs to the preceding half rest.
      if (last?.song === "song-05" && /^m(0|3|6)n1$/.test(last.note))
        saveSession({ ...last, note: last.note.replace(/n1$/, "n0") });
      if (last?.song === "song-09" && /^m(18|26|27)n2$/.test(last.note))
        saveSession({ ...last, note: last.note.replace(/n2$/, "n1") });
      // Preserve explicitly transposed pitches when the base key moves from Am to Fm.
      const axel = saved.options?.["song-16"];
      if (axel?.shift) axel.shift += 4;
      // Three line breaks in the old Popcorn score split a single bar each.
      const popcorn = saved.options?.["song-17"];
      if (version < 2 && popcorn) {
        const bar = (i: number) => i - Math.floor(i / 5);
        saved.options["song-17"] = {
          ...popcorn,
          from: bar(popcorn.from),
          to: bar(popcorn.to),
          breaks: [...new Set((popcorn.breaks ?? []).map(bar))],
        };
      }
      // Only replace the previous factory preset. Retain custom instruments.
      if (
        version === 0 &&
        saved.kind === 3 &&
        saved.low === 55 &&
        saved.bars.join() === instrument(3).join()
      )
        return { ...saved, kind: 2, bars: instrument(2) };
      return saved;
    },
  }),
);
export const set = useStore.setState;
export function editLibrary(changes: Partial<Settings["library"]>) {
  set((p) => ({ library: { ...p.library, ...changes } }));
}
export function options(s: Song, p: Settings): Options {
  return {
    ...defaults,
    tempo: s.tempo,
    to: s.measures.length - 1,
    ...(p.options[s.id] ?? {}),
  };
}
