import { create } from "zustand";
import { persist } from "zustand/middleware";
import { black, type Song } from "./music";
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
  title: true,
  composer: false,
  color: false,
};
export type Options = typeof defaults;
export const base = {
  language: 0,
  teacher: false,
  en: false,
  stars: [] as string[],
  recent: [] as string[],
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
    version: 2,
    migrate: (state, version) => {
      const saved = state as Settings;
      // Three line breaks in the old Popcorn score split a single bar each.
      const popcorn = saved.options?.["song-17"];
      if (popcorn) {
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
export function options(s: Song, p: Settings): Options {
  return {
    ...defaults,
    tempo: s.tempo,
    to: s.measures.length - 1,
    ...(p.options[s.id] ?? {}),
  };
}
