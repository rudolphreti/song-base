import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Ellipsis,
  TriangleAlert,
  BookOpen,
  Heart,
  History,
  ChevronDown,
  Search,
  SlidersHorizontal,
  Printer,
  Upload,
  Download,
  Play,
  Pause,
  ChevronLeft,
  Settings2,
  Maximize,
  Scan,
  Minimize,
  Repeat,
  SkipForward,
  SkipBack,
  Square,
  Metronome,
  Guitar,
  Piano,
  RotateCcw,
  Check,
  X,
  LayoutGrid,
  List,
  Globe,
  Music2,
  GraduationCap,
  Smile,
  Minus,
  Plus,
  type LucideIcon,
} from "lucide-react";
import {
  schema,
  minTempo,
  maxTempo,
  seasons,
  label,
  analyze,
  fits,
  keyAt,
  tonic,
  mod,
  midi,
  chromatic,
  black,
  lines,
  type Song,
} from "./music";
import { loadSongs } from "./import";
import {
  useStore,
  set,
  options,
  instrument,
  filters,
  editLibrary,
  type Options,
} from "./settings";
import { translate, type Word } from "./i18n";
import { Art } from "./Artwork";
import { Score } from "./Score";
import { readSession, saveSession, readScroll, saveScroll } from "./session";
import { player, preview } from "./audio";
import "./style.css";

const baseSongs = Object.values(
  import.meta.glob("./data/*.json", { eager: true, import: "default" }),
).map((v) => schema.parse(v));
const localPack = document.getElementById("private-repertoire")?.textContent;
// Prefer the bundled score when an earlier import has the same ID and title.
// Keep the original in storage, including any locally edited arrangement.
function sameSong(existing: Song, imported: Song) {
  return (
    existing.id === imported.id &&
    (existing.title === imported.title ||
      (existing.id === "song-05" && imported.title === "Happy Birthday") ||
      (existing.id === "song-02" &&
        existing.title === "Bruder Jakob" &&
        imported.title === "Bruder Jakob / Panie Janie"))
  );
}
function mergeSongs(base: Song[], imports: Song[]) {
  const catalog = new Map(base.map((song) => [song.id, song]));
  for (const song of imports) {
    const existing = catalog.get(song.id);
    if (!existing) catalog.set(song.id, song);
    else if (!sameSong(existing, song)) {
      let id = "local-" + song.id;
      while (catalog.has(id)) id = "local-" + id;
      catalog.set(id, { ...song, id });
    }
  }
  return [...catalog.values()].sort((a, b) => a.id.localeCompare(b.id));
}
const built = localPack
  ? mergeSongs(baseSongs, loadSongs(localPack))
  : baseSongs;
const toggle = <T,>(a: T[], v: T) =>
  a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
const range = (n: number, start = 0) =>
  Array.from({ length: n }, (_, i) => i + start);
const useT = () => translate(useStore((p) => p.language));
function Icon({
  icon: I,
  title,
  on,
  action,
  style = "",
}: {
  icon: LucideIcon;
  title: string;
  on?: boolean;
  action: () => void;
  style?: string;
}) {
  return (
    <button
      aria-label={title}
      title={title}
      aria-pressed={on}
      className={"icon " + style}
      onClick={action}
    >
      <I />
    </button>
  );
}
function Choice({
  title,
  items,
  value,
  change,
}: {
  title: string;
  items: (number | string)[];
  value: number;
  change: (i: number) => void;
}) {
  return (
    <label className="choice">
      <span>{title}</span>
      <select
        aria-label={title}
        value={value}
        onChange={(e) => change(+e.target.value)}
      >
        {items.map((item, i) => (
          <option key={i} value={i}>
            {item}
          </option>
        ))}
      </select>
    </label>
  );
}
function Switch({
  title,
  value,
  change,
}: {
  title: string;
  value: boolean;
  change: (v: boolean) => void;
}) {
  return (
    <label className="switch">
      <input type="checkbox" checked={value} onChange={() => change(!value)} />
      {title}
    </label>
  );
}
function Slider({
  title,
  min,
  max,
  value,
  change,
}: {
  title: string;
  min: number;
  max: number;
  value: number;
  change: (v: number) => void;
}) {
  return (
    <label className="slider">
      {title}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => change(+e.target.value)}
      />
      <b>{value}</b>
    </label>
  );
}
function Badge({ level }: { level: number }) {
  return (
    <span className={"badge l" + level}>
      <i />
      <i />
      <i />
      {useT()("levels").split(",")[level - 1]}
    </span>
  );
}
const toneName = (n: number, en: boolean) =>
  label(chromatic(n), 3, "C", [], en);
const pitchName = (n: number, en: boolean) =>
  label(chromatic(n), 2, "C", [], en);
function pitchRange(ns: number[], en: boolean) {
  if (!ns.length) return "—";
  const low = pitchName(ns[0], en),
    high = pitchName(ns[ns.length - 1], en);
  return low === high ? low : low + "–" + high;
}
function keyName(key: string, en: boolean, t: ReturnType<typeof translate>) {
  const k = key.replace(/m$/, "");
  return (
    (en
      ? k
      : k === "Bb"
        ? "B"
        : k === "B"
          ? "H"
          : k
              .replace("#", "is")
              .replace("Ab", "As")
              .replace("Eb", "Es")
              .replace("b", "es")) +
    "-" +
    t(key.endsWith("m") ? "minor" : "major")
  );
}
function Header({ tab, go }: { tab: number; go: (n: number) => void }) {
  const p = useStore(),
    t = useT();
  return (
    <header>
      <div className="wrap">
        <button className="brand" onClick={() => go(0)}>
          <img src="./logo.svg" alt="" />
          Glockenspiel
        </button>
        <nav>
          {[BookOpen, Heart, History].map((I, i) => (
            <button
              key={i}
              className={tab === i ? "active" : ""}
              onClick={() => go(i)}
            >
              <I />
              {t((["library", "fav", "recent"] as const)[i])}
            </button>
          ))}
        </nav>
        <div className="end">
          <label className="lang">
            <Globe />
            {["DE", "PL", "EN"][p.language]}
            <ChevronDown />
            <select
              aria-label={t("lang")}
              value={p.language}
              onChange={(e) => set({ language: +e.target.value })}
            >
              <option value="0">Deutsch (AT)</option>
              <option value="1">Polski</option>
              <option value="2">English</option>
            </select>
          </label>
          <button className="mode" onClick={() => set({ teacher: !p.teacher })}>
            {p.teacher ? <GraduationCap /> : <Smile />}
            {t(p.teacher ? "teacher" : "child")}
            <ChevronDown />
          </button>
        </div>
      </div>
    </header>
  );
}
function Library({
  songs,
  tab,
  open,
  print,
}: {
  songs: Song[];
  tab: number;
  open: (s: Song, play: boolean) => void;
  print: (s: Song[]) => void;
}) {
  const p = useStore(),
    t = useT(),
    { q, level, cat, season, filter, fit, low, high, list } = p.library,
    [select, S] = useState(false),
    [picked, P] = useState<string[]>([]),
    [error, E] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    const scroll = readScroll(tab);
    window.scrollTo(0, scroll);
    // The local font can change row heights on a cold reload.
    let active = true;
    if (scroll && document.fonts.status === "loading")
      void document.fonts.ready.then(() => {
        if (active) window.scrollTo(0, scroll);
      });
    const remember = () => saveScroll(tab);
    window.addEventListener("pagehide", remember);
    return () => {
      active = false;
      window.removeEventListener("pagehide", remember);
    };
  }, [tab]);
  const categories = t("categories").split(","),
    levels = t("levels").split(",");
  const normalize = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l");
  const show = songs.filter((s) => {
    const assigned = p.options[s.id]?.seasons ?? s.seasons ?? [];
    if (
      season &&
      (season === seasons.length + 1
        ? assigned.length > 0
        : !assigned.includes(seasons[season - 1]))
    )
      return false;
    const a = analyze(s);
    return (
      (!tab || (tab === 1 ? p.stars : p.recent).includes(s.id)) &&
      (!level || level === (p.options[s.id]?.level || a.level)) &&
      (!cat || s.category === cat - 1) &&
      a.low >= low &&
      a.high <= high &&
      (!fit || fits(a.tones, p.bars).length) &&
      normalize([s.title, s.composer, ...s.aliases].join(" ")).includes(
        normalize(q.trim()),
      )
    );
  });
  if (tab === 2)
    show.sort((a, b) => p.recent.indexOf(a.id) - p.recent.indexOf(b.id));
  function reset() {
    editLibrary(filters);
  }
  async function add(files: File[]) {
    try {
      const arr = (
        await Promise.all(files.map(async (f) => loadSongs(await f.text())))
      ).flat();
      const map = new Map(p.songs.map((s) => [s.id, s]));
      for (const s of arr) {
        if (built.some((b) => sameSong(b, s))) continue;
        if (built.some((b) => b.id === s.id))
          s.id = "local-" + crypto.randomUUID();
        map.set(s.id, s);
      }
      set({ songs: [...map.values()] });
      reset();
      E("");
    } catch (e) {
      E(t("error") + " · " + String(e).slice(0, 200));
    }
  }
  return (
    <main className="wrap library">
      <div className="heading">
        <h1>
          {t((["title", "fav", "recent"] as const)[tab])}
          <small>{show.length}</small>
        </h1>
        <div className="actions">
          {select ? (
            <>
              <button onClick={() => P(show.map((s) => s.id))}>
                {t("all")}
              </button>
              <button
                className="primary"
                disabled={!picked.length}
                onClick={() =>
                  print(songs.filter((s) => picked.includes(s.id)))
                }
              >
                <Printer />
                {t("preview")} ({picked.length})
              </button>
              <Icon
                title={t("cancel")}
                icon={X}
                action={() => {
                  S(false);
                  P([]);
                }}
              />
            </>
          ) : (
            <>
              {p.teacher && (
                <>
                  <input
                    hidden
                    ref={input}
                    type="file"
                    multiple
                    accept=".json,.abc,.xml,.musicxml"
                    onChange={(e) => {
                      add(Array.from(e.target.files || []));
                      e.target.value = "";
                    }}
                  />
                  <button
                    className="outline"
                    onClick={() => input.current?.click()}
                  >
                    <Upload />
                    {t("import")}
                  </button>
                </>
              )}
              <button className="outline" onClick={() => S(true)}>
                <Printer />
                {t("print")}
              </button>
            </>
          )}
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="tools">
        <label className="search">
          <Search />
          <input
            placeholder={t("search")}
            value={q}
            onChange={(e) => editLibrary({ q: e.target.value })}
          />
          {q && (
            <Icon
              icon={X}
              action={() => editLibrary({ q: "" })}
              title={t("reset")}
            />
          )}
        </label>
        <Choice
          title={t("level")}
          items={[t("level"), ...levels]}
          value={level}
          change={(level) => editLibrary({ level })}
        />
        <Choice
          title={t("category")}
          items={[t("category"), ...categories]}
          value={cat}
          change={(cat) => editLibrary({ cat })}
        />
        <Choice
          title={t("season")}
          items={[t("season"), ...seasons.map(t), t("yearRound")]}
          value={season}
          change={(season) => editLibrary({ season })}
        />
        <Icon
          icon={SlidersHorizontal}
          title={t("filter")}
          on={filter || fit || low !== 36 || high !== 108}
          action={() => editLibrary({ filter: !filter })}
        />
        <div className="views">
          <Icon
            icon={LayoutGrid}
            title={t("grid")}
            on={!list}
            action={() => editLibrary({ list: false })}
          />
          <Icon
            icon={List}
            title={t("list")}
            on={list}
            action={() => editLibrary({ list: true })}
          />
        </div>
      </div>
      {filter && (
        <div className="filters">
          <b>{t("range")}</b>
          <Choice
            title={t("min")}
            items={range(high - 35, 36).map((n) => toneName(n, p.en))}
            value={low - 36}
            change={(i) => editLibrary({ low: i + 36 })}
          />
          <Choice
            title={t("max")}
            items={range(109 - low, low).map((n) => toneName(n, p.en))}
            value={high - low}
            change={(i) => editLibrary({ high: i + low })}
          />
          <Switch
            title={t("fit")}
            value={fit}
            change={(fit) => editLibrary({ fit })}
          />
          <button onClick={reset}>
            <RotateCcw />
            {t("reset")}
          </button>
        </div>
      )}
      {!show.length && (
        <div className="empty">
          <Music2 />
          <h2>{t("empty")}</h2>
          <button className="outline" onClick={reset}>
            {t("reset")}
          </button>
        </div>
      )}
      <div className={"grid " + (list ? "list" : "")}>
        {show.map((s) => {
          const a = analyze(s),
            star = p.stars.includes(s.id),
            checked = picked.includes(s.id);
          const action = () =>
            select ? P(toggle(picked, s.id)) : open(s, false);
          return (
            <article key={s.id} className={checked ? "picked" : ""}>
              <button className="card" onClick={action}>
                <div className="art">
                  <Art id={s.id} />
                </div>
                <div className="desc">
                  <strong>{s.title}</strong>
                  <span>
                    {s.composer === "Trad."
                      ? t("traditional")
                      : s.composer || categories[s.category]}
                  </span>
                </div>
              </button>
              {select ? (
                <Icon
                  icon={Check}
                  title={t("select")}
                  style="heart"
                  on={checked}
                  action={action}
                />
              ) : (
                <Icon
                  icon={Heart}
                  title={t("fav")}
                  style="heart"
                  on={star}
                  action={() => set({ stars: toggle(p.stars, s.id) })}
                />
              )}
              <footer>
                <Badge level={p.options[s.id]?.level || a.level} />
                <span className="category">{categories[s.category]}</span>
                <Icon
                  icon={select ? Check : Play}
                  style="listen"
                  on={select ? checked : undefined}
                  title={select ? t("select") : t("play") + " · " + s.title}
                  action={() => (select ? action() : open(s, true))}
                />
              </footer>
            </article>
          );
        })}
      </div>
    </main>
  );
}
function download(song: Song) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(song, null, 2)], { type: "application/json" }),
  );
  a.download = song.id + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
type PanelProps = {
  s: Song;
  o: Options;
  edit: (v: Partial<Options>) => void;
  print?: boolean;
  showRange?: boolean;
};
function Panel({ s, o, edit, print, showRange }: PanelProps) {
  const p = useStore(),
    t = useT(),
    a = analyze(s),
    count = s.measures.length;
  const assigned = o.seasons ?? s.seasons ?? [];
  const written = a.tones.map((n) => n + o.shift);
  const missing = written.filter((n) => !p.bars.includes(n));
  const playable = fits(a.tones, p.bars).filter(
    (v, i, all) => all.findIndex((d) => mod(d) === mod(v)) === i,
  );
  const status = t(missing.length ? "incompatible" : "playable");
  const tones = (
    ns: number[],
    active: number[],
    action: (n: number) => void,
  ) => (
    <div className="tones">
      {ns.map((n) => (
        <button
          key={n}
          aria-pressed={active.includes(n)}
          onClick={() => action(n)}
        >
          {pitchName(n, p.en)}
        </button>
      ))}
    </div>
  );
  const sections = [
    ...new Set(s.phrases.map((f) => f.section).filter(Boolean)),
  ];
  const rangeEdit = (i: number, j: number) =>
    edit({ from: s.phrases[i].from, to: (s.phrases[j]?.from ?? count) - 1 });
  const flag = (
    k: "above" | "numbers" | "motif" | "title" | "composer" | "color",
    text: Word = k,
  ) => <Switch title={t(text)} value={o[k]} change={(v) => edit({ [k]: v })} />;
  const soundLabels = range(73, 36).map((n) => pitchName(n, p.en));
  return (
    <div className="panel">
      {print && (
        <details open>
          <summary>{t("paper")}</summary>
          <Choice
            title={t("paper")}
            items={["A4", "A3"]}
            value={p.paper === "A4" ? 0 : 1}
            change={(i) => set({ paper: i ? "A3" : "A4" })}
          />
          <Choice
            title={t("orientation")}
            items={[t("auto"), t("vertical"), t("horizontal")]}
            value={p.orientation}
            change={(orientation) => set({ orientation })}
          />
          <Slider
            title={t("margin")}
            min={5}
            max={32}
            value={p.margin}
            change={(margin) => set({ margin })}
          />
          {flag("title", "heading")}
          {flag("composer")}
          {flag("color")}
        </details>
      )}
      {!print && (
        <details open={!showRange}>
          <summary>{t("practice")}</summary>
          <Choice
            title={t("part")}
            items={[
              t("all"),
              ...sections,
              ...s.phrases.map(
                (f, i) => t("phrase") + " " + (i + 1) + " · " + (f.from + 1),
              ),
              ...(o.ab ? [t("loopAB")] : []),
            ]}
            value={(() => {
              if (o.ab) return sections.length + s.phrases.length + 1;
              if (!o.from && o.to === count - 1) return 0;
              const idx = s.phrases.findIndex((f) => f.from === o.from);
              if (idx < 0) return 0;
              if ((s.phrases[idx + 1]?.from ?? count) - 1 === o.to)
                return sections.length + 1 + idx;
              return sections.indexOf(s.phrases[idx].section) + 1;
            })()}
            change={(i) => {
              if (!i) edit({ from: 0, to: count - 1 });
              else if (i <= sections.length) {
                const match = (f: Song["phrases"][number]) =>
                  f.section === sections[i - 1];
                rangeEdit(
                  s.phrases.findIndex(match),
                  s.phrases.findLastIndex(match) + 1,
                );
              } else rangeEdit(i - 1 - sections.length, i - sections.length);
            }}
          />
          <Choice
            title={t("from")}
            value={o.from}
            items={range(count, 1)}
            change={(from) => edit({ from, to: Math.max(from, o.to) })}
          />
          <Choice
            title={t("to")}
            value={o.to}
            items={range(count, 1)}
            change={(to) => edit({ to, from: Math.min(to, o.from) })}
          />
          {(o.ab || o.from > 0 || o.to < count - 1) && (
            <button onClick={() => edit({ from: 0, to: count - 1 })}>
              <RotateCcw />
              {t("all")}
            </button>
          )}

          <Switch
            title={t("resume")}
            value={p.resume}
            change={(resume) => set({ resume, bookmarks: {} })}
          />
          <Switch
            title={t("follow")}
            value={p.follow}
            change={(follow) => set({ follow })}
          />
          <Switch
            title={t("highlight")}
            value={p.highlight}
            change={(highlight) => set({ highlight })}
          />
        </details>
      )}
      <details open={showRange} className="key-panel">
        <summary>{t("key")}</summary>
        <Choice
          title={t("key")}
          items={range(12).map((k) =>
            keyName(keyAt(s.key, k - tonic(s.key)), p.en, t),
          )}
          value={mod(tonic(s.key) + o.shift)}
          change={(v) => {
            let shift =
              playable.find((d) => mod(tonic(s.key) + d) === v) ??
              o.shift + mod(v - tonic(s.key) - o.shift + 6) - 6;
            if (a.low + shift < 36) shift += 12;
            if (a.high + shift > 108) shift -= 12;
            edit({ shift });
          }}
        />
        <button className="restore" onClick={() => edit({ shift: 0 })}>
          <RotateCcw />
          {t("reset")} · {keyName(s.key, p.en, t)}
        </button>
        <div
          className={"comparison" + (missing.length ? " warning" : "")}
          role="status"
        >
          <strong>
            {missing.length ? <TriangleAlert /> : <Check />}
            {status}
          </strong>
          <p>
            {t("scoreRange")} <b>{pitchRange(written, p.en)}</b>
          </p>
          <p>
            {t("instrument")}{" "}
            <b>{p.bars.length ? pitchRange(p.bars, p.en) : t("emptyBars")}</b>
          </p>
          {!!missing.length && (
            <div>{missing.map((n) => pitchName(n, p.en)).join(", ")}</div>
          )}
        </div>
        {playable.length ? (
          <>
            <button
              className="primary"
              onClick={() => edit({ shift: playable[0] })}
            >
              {t("best")}
            </button>
            <p>{t("match")}</p>
            <div className="tones">
              {playable.map((v) => (
                <button
                  key={v}
                  aria-pressed={v === o.shift}
                  onClick={() => edit({ shift: v })}
                >
                  {keyName(keyAt(s.key, v), p.en, t)}
                </button>
              ))}
            </div>
          </>
        ) : (
          t("none")
        )}
        <Choice
          title={t("instrument")}
          items={t("types").split(",")}
          value={p.kind}
          change={(kind) =>
            set({
              kind,
              low: kind === 3 ? Math.min(73, p.low) : p.low,
              bars:
                kind === 4
                  ? p.bars
                  : instrument(kind, kind === 3 ? Math.min(73, p.low) : p.low),
            })
          }
        />
        {(p.kind === 3 || p.kind === 2) && (
          <Choice
            title={t("low")}
            items={soundLabels.slice(0, p.kind === 2 ? 49 : 38)}
            value={p.low - 36}
            change={(i) =>
              set({ low: i + 36, bars: instrument(p.kind, i + 36) })
            }
          />
        )}
        <details className="bar-editor">
          <summary>{t("barEditor")}</summary>
          {tones(p.kind === 4 ? range(73, 36) : p.bars, p.bars, (n) =>
            set({
              kind: 4,
              bars: toggle(p.bars, n).sort((a, b) => a - b),
            }),
          )}
        </details>
      </details>
      {(p.teacher || print) && (
        <>
          <details>
            <summary>{t("mode")}</summary>
            <Choice
              title={t("notes")}
              value={+p.en}
              items={["H / B", "B / Bb"]}
              change={(i) => set({ en: !!i })}
            />
            <Choice
              title={t("mode")}
              items={t("modes").split(",")}
              value={o.mode}
              change={(mode) => edit({ mode })}
            />
            <Choice
              title={t("show")}
              items={t("conditions").split(",")}
              value={o.show}
              change={(show) => edit({ show })}
            />
            {o.show === 3 &&
              tones(
                a.tones.map((n) => n + o.shift),
                o.selected,
                (n) => edit({ selected: toggle(o.selected, n) }),
              )}
            {flag("above")}
            <Slider
              title={t("size")}
              min={12}
              max={30}
              value={o.size}
              change={(size) => edit({ size })}
            />
          </details>
          <details>
            <summary>{t("layout")}</summary>
            <Choice
              title={t("level")}
              value={o.level}
              items={[t("auto"), ...t("levels").split(",")]}
              change={(level) => edit({ level })}
            />
            <Choice
              title={t("staff")}
              items={[
                "–",
                ...range(count - 1, 2).map(
                  (i) => (o.breaks.includes(i - 1) ? "✓ " : "") + i,
                ),
              ]}
              value={0}
              change={(i) => {
                if (i) edit({ breaks: toggle(o.breaks, i) });
              }}
            />
            <Choice
              title={t("width")}
              items={[t("auto"), 1, 2, 3, 4, 5, 6, 7, 8]}
              value={o.width}
              change={(width) => edit({ width })}
            />
            <Slider
              title={t("zoom")}
              min={50}
              max={print ? 100 : 300}
              value={print ? o.paperZoom : o.zoom}
              change={(zoom) => edit(print ? { paperZoom: zoom } : { zoom })}
            />
            {flag("numbers")}
            {flag("motif")}
          </details>
        </>
      )}
      {!print && (
        <>
          <details>
            <summary>{t("sound")}</summary>
            <Voice />
            <details className="source">
              <summary>FluidR3 GM · CC BY 3.0</summary>
              Frank Wen · Benjamin Gleitzman ·{" "}
              <a href="https://github.com/gleitz/midi-js-soundfonts/tree/044fab8e1456bfafc5776e86dfd6bb8697149aef/FluidR3_GM">
                MIDI.js Soundfonts
              </a>{" "}
              ·{" "}
              <a href="https://creativecommons.org/licenses/by/3.0/us/">
                CC BY 3.0
              </a>{" "}
              · MP3 / EQ
            </details>
            <Slider
              title={t("volume")}
              min={0}
              max={100}
              value={p.volume}
              change={(volume) => set({ volume })}
            />
          </details>
          <details>
            <summary>{t("metro")}</summary>
            <Switch
              title={t("metro")}
              value={p.click}
              change={(click) => set({ click })}
            />
            <Switch
              title={t("alone")}
              value={p.alone}
              change={(alone) => set({ alone })}
            />
            <Slider
              title={t("volume")}
              min={0}
              max={100}
              value={p.clickVol}
              change={(clickVol) => set({ clickVol })}
            />
            <Choice
              title={t("count")}
              items={[0, 1, 2]}
              value={p.count}
              change={(count) => set({ count })}
            />
            <Choice
              title={t("division")}
              items={[1, 2, 3, 4]}
              value={p.division - 1}
              change={(i) => set({ division: i + 1 })}
            />
          </details>
          <details>
            <summary>{t("instrument")}</summary>
            <Switch
              title={t("used")}
              value={p.used}
              change={(used) => set({ used })}
            />
            <Choice
              title={t("colors")}
              items={t("palettes").split(",")}
              value={p.palette}
              change={(palette) => set({ palette })}
            />
            {p.teacher && (
              <>
                <Choice
                  title={t("oct")}
                  items={[-2, -1, 0, 1, 2]}
                  value={p.oct + 2}
                  change={(i) => set({ oct: i - 2 })}
                />
              </>
            )}
          </details>
          {p.teacher && (
            <>
              <details>
                <summary>{t("season")}</summary>
                <div className="tones">
                  {seasons.map((name) => (
                    <button
                      key={name}
                      aria-pressed={assigned.includes(name)}
                      onClick={() => edit({ seasons: toggle(assigned, name) })}
                    >
                      {t(name)}
                    </button>
                  ))}
                  <button
                    aria-pressed={!assigned.length}
                    onClick={() => edit({ seasons: [] })}
                  >
                    {t("yearRound")}
                  </button>
                </div>
              </details>
              <button onClick={() => download({ ...s, seasons: assigned })}>
                <Download />
                {t("export")} JSON
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
function editSong(s: Song, v: Partial<Options>) {
  // An explicit choice of bars or phrase takes over from the note selection.
  if ("from" in v || "to" in v) v = { ...v, ab: undefined };
  set((p) => ({
    options: { ...p.options, [s.id]: { ...options(s, p), ...v } },
  }));
}
function Keys({ used, current }: { used: number[]; current: number[] }) {
  const p = useStore(),
    bars = p.bars.filter((n) => !p.used || used.includes(n));
  const start = bars[0] ?? 60;
  function x(n: number) {
    const a = chromatic(n);
    return a.step + (a.alter > 0 ? 0.5 : a.alter < 0 ? -0.5 : 0);
  }
  return (
    <div className={"keys palette" + p.palette}>
      <div
        style={{
          width: Math.max(1, x(bars.at(-1) ?? start) - x(start) + 1) * 52,
        }}
      >
        {bars.map((n) => (
          <button
            key={n}
            className={black(n) ? "sharp" : ""}
            aria-pressed={current.includes(n)}
            style={{
              left: (x(n) - x(start)) * 52,
              height: Math.max(56, 96 - (n - start) * 0.8),
              ...(p.palette === 1
                ? { background: "hsl(" + mod(n) * 30 + " 75% 78%)" }
                : {}),
            }}
            onClick={() => preview([n])}
          >
            {toneName(n, p.en)}
          </button>
        ))}
      </div>
    </div>
  );
}
function Voice() {
  const p = useStore(),
    t = useT();
  return (
    <Choice
      title={t("sound")}
      items={["MIDI Glockenspiel", t("piano"), "Marimba", t("vibes")]}
      value={p.voice}
      change={(voice) => {
        set({ voice });
        preview([72]);
      }}
    />
  );
}
function Practice({
  s,
  auto,
  back,
  print,
}: {
  s: Song;
  auto: boolean;
  back: () => void;
  print: () => void;
}) {
  const p = useStore(),
    t = useT(),
    o = options(s, p),
    [side, D] = useState<false | true | "range">(false),
    [more, setMore] = useState(false),
    [full, F] = useState(false);
  const [cursor, U] = useState({ index: 0, beat: 0, playing: false, count: 0 });
  // null = normal practice, "" = waiting for A, otherwise the first note ID.
  const [anchor, pick] = useState<string | null>(null);
  const engine = useMemo(
    () => player(s, U),
    [s, o.from, o.to, o.ab, p.division],
  );
  const fragment = engine.fragment;
  const first = fragment?.[0].n.id;
  const last = fragment?.at(-1)?.n.id;
  const once = useRef(auto);
  function toggleAB() {
    if (fragment) {
      editSong(s, { ab: undefined });
      return;
    }
    engine.stop(false);
    setMore(false);
    pick("");
  }
  useEffect(() => {
    const saved = useStore.getState().resume ? readSession() : undefined;
    // Prefer the exact occurrence. Editing rests can move a note's index.
    let index = 0;
    if (saved?.song === s.id)
      index =
        engine.events[saved.index]?.n.id === saved.note
          ? saved.index
          : Math.max(
              0,
              engine.events.findIndex((e) => e.n.id === saved.note),
            );
    engine.jump(index, false);
    if (once.current) {
      once.current = false;
      engine.play();
    }
    return engine.dispose;
  }, [engine, s]);
  useEffect(() => {
    const event = engine.events[cursor.index];
    if (!p.resume) saveSession();
    else if (event)
      saveSession({ song: s.id, index: cursor.index, note: event.n.id });
  }, [p.resume, s.id, engine, cursor.index]);
  const [awake, wake] = useState(false);
  const idle = useRef(0);
  function reveal() {
    if (!full) return;
    wake(true);
    clearTimeout(idle.current);
    idle.current = window.setTimeout(() => wake(false), 2400);
  }
  function leave() {
    if (document.fullscreenElement) void document.exitFullscreen();
    F(false);
    wake(false);
  }
  async function toggleFull() {
    setMore(false);
    if (full) {
      leave();
      return;
    }
    wake(false);
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      /* CSS presentation on iOS */
    }
    F(true);
  }
  useEffect(() => {
    function sync() {
      F(!!document.fullscreenElement);
      wake(false);
    }
    function keys(e: KeyboardEvent) {
      if (anchor !== null) {
        if (e.key === "Escape") pick(null);
        if (e.code === "Space" && !(e.target instanceof HTMLButtonElement))
          e.preventDefault();
        return;
      }
      if (e.key === "Escape" && more) {
        setMore(false);
        return;
      }
      if (e.key === "Escape" && side) {
        D(false);
        return;
      }
      if (full && e.key === "Escape") leave();
      if (full && e.key === "Tab") reveal();
      if (
        (e.code === "Space" || e.key === " ") &&
        !e.defaultPrevented &&
        !e.isComposing &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.shiftKey &&
        !side &&
        !more &&
        !(
          e.target instanceof Element &&
          e.target.closest(
            'input:not([type="range"]), select, textarea, [contenteditable], button:not(.play)',
          )
        )
      ) {
        e.preventDefault();
        if (!e.repeat) {
          if (cursor.playing) engine.stop(false);
          else engine.play();
        }
      }
    }
    document.addEventListener("keydown", keys);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("keydown", keys);
    };
  }, [full, side, more, cursor.playing, engine, anchor]);
  useEffect(() => () => clearTimeout(idle.current), []);
  const e = engine.events[cursor.index] ?? engine.events[0],
    tones = analyze(s).tones.map((n) => n + o.shift);
  const tempo = (n: number) =>
    editSong(s, { tempo: Math.min(maxTempo, Math.max(minTempo, n)) });
  const star = p.stars.includes(s.id);
  const playing = cursor.playing;
  const currentTones = e.n.pitches.map((q) => midi(q) + o.shift);
  const [compact, setCompact] = useState(
    () => matchMedia("(max-width: 470px)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(max-width: 470px)");
    const resize = () => setCompact(query.matches);
    query.addEventListener("change", resize);
    return () => query.removeEventListener("change", resize);
  }, []);
  const previous = (
    <Icon
      icon={SkipBack}
      title={t("prev")}
      action={() => engine.jump(cursor.index - 1)}
    />
  );
  const next = (
    <Icon
      icon={SkipForward}
      title={t("next")}
      action={() => engine.jump(cursor.index + 1)}
    />
  );
  const notFound = tones.filter((n) => !p.bars.includes(n));
  const abTitle = t(fragment ? "clearAB" : "loopAB");
  return (
    <main
      className={
        "wrap practice" +
        (full ? " presentation" : "") +
        (awake || side || more ? " awake" : "")
      }
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" && !e.buttons) reveal();
      }}
      onPointerDown={(e) => {
        reveal();
        if (!(e.target as Element).closest(".extras,.more")) setMore(false);
      }}
    >
      {anchor !== null && (
        <div className="loop-picker">
          <strong role="status">
            <span>{anchor ? "B" : "A"}</span>
            {t(anchor ? "chooseB" : "chooseA")}
          </strong>
          <Icon icon={X} title={t("cancel")} action={() => pick(null)} />
        </div>
      )}
      <div
        hidden={anchor !== null}
        className="navigation"
        onClick={(event) => {
          // A pointer click must not redirect the next Space to e.g. +5.
          // Keep native activation for buttons reached with the keyboard.
          if (event.detail > 0)
            (event.target as Element).closest("button")?.blur();
        }}
      >
        <div className="heading">
          <Icon
            title={t("back")}
            icon={ChevronLeft}
            style="outline"
            action={() => {
              leave();
              back();
            }}
          />
          <div className="song" title={s.title}>
            <h2>{s.title}</h2>
            <span>
              {keyName(keyAt(s.key, o.shift), p.en, t)} ·{" "}
              {s.measures[e.i].meter} · {t("bar")} {e.i + 1}/{s.measures.length}
            </span>
          </div>
          <button
            className={"compat" + (notFound.length ? " warning" : "")}
            title={
              t(notFound.length ? "incompatible" : "playable") +
              " · " +
              pitchRange(p.bars, p.en)
            }
            aria-label={
              t(notFound.length ? "incompatible" : "playable") +
              " · " +
              pitchRange(p.bars, p.en)
            }
            onClick={() => D("range")}
          >
            {notFound.length ? <TriangleAlert /> : <Check />}
            <span>
              {p.bars.length ? pitchRange(p.bars, p.en) : t("emptyBars")}
            </span>
          </button>
          <div className="controls">
            <div>
              {!compact && previous}{" "}
              <Icon
                style="primary play"
                icon={playing ? Pause : Play}
                title={t(playing ? "pause" : "play")}
                action={() => (playing ? engine.stop(false) : engine.play())}
              />
              {!compact && next}{" "}
              <Icon icon={Square} title="Stop" action={() => engine.stop()} />
              <button
                className="loop-ab"
                aria-pressed={!!fragment}
                aria-label={abTitle}
                title={abTitle}
                onClick={toggleAB}
              >
                A–B
              </button>
            </div>
          </div>
          <button
            className="more icon"
            aria-label={t("more")}
            aria-expanded={more}
            onClick={() => setMore(!more)}
          >
            <Ellipsis />
          </button>
          <div className={"extras" + (more ? " expanded" : "")}>
            <div className="controls">
              <div className="speed">
                <Icon
                  title="−5"
                  icon={Minus}
                  action={() => tempo(o.tempo - 5)}
                />
                <button title={t("reset")} onClick={() => tempo(s.tempo)}>
                  {o.tempo} BPM
                </button>
                <Icon
                  title="+5"
                  icon={Plus}
                  action={() => tempo(o.tempo + 5)}
                />
                <input
                  aria-label={t("tempo")}
                  type="range"
                  min={minTempo}
                  max={maxTempo}
                  value={o.tempo}
                  onChange={(e) => tempo(+e.target.value)}
                />
              </div>
              <div>
                {compact && (
                  <>
                    {previous}
                    {next}
                  </>
                )}
                <Icon
                  icon={Repeat}
                  title={t("loop")}
                  on={!fragment && p.loop}
                  action={() => {
                    if (fragment) editSong(s, { ab: undefined });
                    set({ loop: !!fragment || !p.loop });
                  }}
                />
                <Icon
                  icon={Metronome}
                  title={t("metro")}
                  style={
                    playing && (p.click || p.alone) && cursor.beat % 2
                      ? "pulse"
                      : ""
                  }
                  on={p.click || p.alone}
                  action={() =>
                    set({ click: !(p.click || p.alone), alone: false })
                  }
                />
                {s.measures.some((m) => m.notes.some((n) => n.chord)) && (
                  <button
                    type="button"
                    className="icon chord-switch"
                    role="switch"
                    aria-checked={p.chords}
                    aria-label={t("chords")}
                    title={t("chords")}
                    onClick={() => set({ chords: !p.chords })}
                  >
                    <Guitar />
                    <span aria-hidden="true" />
                  </button>
                )}
                <Icon
                  icon={Piano}
                  title={t("instrument")}
                  on={p.keys}
                  action={() => set({ keys: !p.keys })}
                />
              </div>
            </div>
            <div className="actions">
              <div className="voice">
                <Voice />
              </div>
              <button
                className="fit"
                title={t("fitScore")}
                aria-label={t("fitScore")}
                onClick={() => editSong(s, { zoom: 100 })}
              >
                <Scan />
                {o.zoom}%
              </button>
              <Icon
                icon={Heart}
                title={t("fav")}
                on={star}
                action={() => set({ stars: toggle(p.stars, s.id) })}
              />
              <Icon
                title={t("print")}
                icon={Printer}
                action={() => {
                  leave();
                  print();
                }}
              />
            </div>
          </div>
          <Icon
            icon={full ? Minimize : Maximize}
            title={t("full")}
            action={toggleFull}
          />
          <Icon
            title={t("settings")}
            icon={Settings2}
            on={!!side}
            action={() => D(!side)}
          />
        </div>{" "}
      </div>
      <div className="sheet">
        <Score
          song={s}
          o={
            fragment || anchor !== null
              ? {
                  ...o,
                  from: 0,
                  to: s.measures.length - 1,
                  ab: first && last ? [first, last] : undefined,
                }
              : o
          }
          loopStart={anchor || first}
          loopEnd={anchor || last}
          zoomChange={(zoom) => editSong(s, { zoom })}
          active={cursor.count || anchor !== null ? undefined : e.n.id}
          onNote={(id) => {
            if (anchor !== null) {
              if (!anchor) pick(id);
              else {
                // Start a new selection at its own beginning, not the old bookmark.
                saveSession();
                once.current = true;
                editSong(s, { ab: [anchor, id] });
                pick(null);
              }
              return;
            }
            const index = engine.events.findIndex((a) => a.n.id === id);
            if (index >= 0) {
              engine.jump(index, !playing);
              if (playing) engine.play();
            } else if (!fragment) {
              const n = s.measures
                .flatMap((b) => b.notes)
                .find((n) => n.id === id);
              if (n)
                preview(
                  n.pitches.map((q) => midi(q) + o.shift),
                  n.chord,
                  o.shift,
                );
            }
          }}
        />
      </div>
      {cursor.count > 0 && <b className="count">{cursor.count}</b>}
      {p.keys && <Keys used={tones} current={currentTones} />}
      {side && (
        <>
          <div className="shade" onClick={() => D(false)} />
          <aside>
            <div className="heading">
              <h2>{t("settings")}</h2>
              <Icon title={t("close")} icon={X} action={() => D(false)} />
            </div>
            <Panel
              showRange={side === "range"}
              s={s}
              o={
                fragment
                  ? { ...o, from: fragment[0].i, to: fragment.at(-1)!.i }
                  : { ...o, ab: undefined }
              }
              edit={(v) => editSong(s, v)}
            />
          </aside>
        </>
      )}
    </main>
  );
}
function PrintView({ songs, back }: { songs: Song[]; back: () => void }) {
  const p = useStore(),
    t = useT(),
    [i, I] = useState(0),
    s = songs[i];
  const landscape =
    p.orientation === 2 ||
    (!p.orientation &&
      songs.every((s) => lines(s, options(s, p).width).length <= 3));
  const w = (landscape ? 297 : 210) * (p.paper === "A3" ? Math.SQRT2 : 1),
    h = (landscape ? 210 : 297) * (p.paper === "A3" ? Math.SQRT2 : 1);
  return (
    <main className="wrap printview">
      <style>
        {"@page {size:" +
          p.paper +
          (landscape ? " landscape" : " portrait") +
          "; margin:" +
          p.margin +
          "mm}"}
      </style>
      <div className="heading noPrint">
        <Icon title={t("back")} icon={ChevronLeft} action={back} />
        <h2>{t("preview")}</h2>
        <button className="primary" onClick={() => window.print()}>
          <Printer />
          {t("print")}
        </button>
      </div>
      <div className="printlayout">
        <div className="noPrint">
          <Choice
            title={t("change")}
            items={songs.map((a) => a.title)}
            value={i}
            change={I}
          />
          <Panel print s={s} o={options(s, p)} edit={(v) => editSong(s, v)} />
        </div>
        <div>
          {songs.map((a) => {
            const o = options(a, p);
            return (
              <section
                className="paper"
                key={a.id}
                style={{
                  aspectRatio: w + "/" + h,
                  padding: (100 * p.margin) / w + "%",
                  maxWidth: w + "mm",
                }}
              >
                <div className="printTitle">
                  {o.title && <h2>{a.title}</h2>}
                  {o.composer && a.composer}
                </div>
                <Score
                  song={a}
                  o={{ ...o, zoom: o.paperZoom }}
                  ratio={
                    (h - 2 * p.margin - (o.title || o.composer ? 19 : 4)) /
                    (w - 2 * p.margin)
                  }
                  print
                />
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
export default function App() {
  const p = useStore(),
    songs = useMemo(() => mergeSongs(built, p.songs), [p.songs]),
    { tab } = p.library,
    [s, S] = useState<Song | undefined>(() => {
      const saved = p.resume ? readSession() : undefined;
      return saved && songs.find((song) => song.id === saved.song);
    }),
    [batch, B] = useState<Song[]>([]),
    [auto, A] = useState(false);
  useEffect(() => {
    document.documentElement.lang = ["de-AT", "pl", "en"][p.language];
  }, [p.language]);
  function open(song: Song, play: boolean) {
    saveScroll(tab);
    saveSession(p.resume ? p.bookmarks[song.id] : undefined);
    set({
      recent: [song.id, ...p.recent.filter((x) => x !== song.id)].slice(0, 20),
    });
    S(song);
    A(play);
    window.scrollTo(0, 0);
  }
  function go(i: number) {
    if (!s && !batch.length) saveScroll(tab);
    B([]);
    const last = p.resume ? readSession() : undefined;
    if (last && last.song === s?.id)
      set({ bookmarks: { ...p.bookmarks, [last.song]: last } });
    saveSession();
    S(undefined);
    if (i !== tab) editLibrary({ tab: i });
  }
  function print(songs: Song[]) {
    if (!s) saveScroll(tab);
    A(false);
    B(songs);
    window.scrollTo(0, 0);
  }
  return (
    <>
      {(!s || batch.length > 0) && <Header tab={tab} go={go} />}
      {batch.length ? (
        <PrintView songs={batch} back={() => B([])} />
      ) : s ? (
        <Practice
          s={s}
          auto={auto}
          back={() => go(tab)}
          print={() => print([s])}
        />
      ) : (
        <Library songs={songs} tab={tab} open={open} print={print} />
      )}
    </>
  );
}
