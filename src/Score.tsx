import { chordLabel } from "./chords";
import { useLayoutEffect, useRef, memo, useState } from "react";
import {
  Renderer,
  Stave,
  StaveNote,
  TickContext,
  Accidental,
  Dot,
  Beam,
  Tuplet,
  StaveTie,
  BarlineType,
} from "vexflow";
import {
  transpose,
  letters,
  mod,
  keyAt,
  signature,
  midi,
  label,
  type Song,
  Q,
} from "./music";
import { useStore, type Options } from "./settings";
import { staffRows, spacing, measureWidths } from "./layout";
import { useZoom } from "./zoom";
type Props = {
  song: Song;
  o: Options;
  active?: string;
  loopStart?: string;
  loopEnd?: string;
  onNote?: (id: string) => void;
  print?: boolean;
  zoomChange?: (value: number) => void;
  ratio?: number;
};
const ns = "http://www.w3.org/2000/svg";
function draw(
  root: HTMLDivElement,
  song: Song,
  o: Options,
  print: boolean,
  ratio: number,
  screen: number,
) {
  const { bars, en, highlight, chords } = useStore.getState();
  const harmony =
    chords && song.measures.some((m) => m.notes.some((n) => n.chord));
  const key = keyAt(song.key, o.shift),
    sig = signature(key);
  const visible = staffRows(song, o.width, o.breaks, screen, print);
  const slots: number[][] = [];
  const symbols = new Map<string, string>();
  const captions = new Map<string, string[]>(),
    seen = new Set<number>();
  visible.forEach((row) =>
    row.forEach((i) => {
      const b = song.measures[i],
        axis = (slots[i] = [] as number[]);

      const phrase = song.phrases.findLastIndex((f) => f.from <= i);
      b.notes.forEach((n) => {
        const names = [...n.pitches]
          .sort((a, b) => a.step - b.step)
          .map((p) => {
            const q = transpose(p, song.key, o.shift),
              v = midi(q);
            const visible = [
              true,
              !seen.has(v),
              phrase === 0,
              o.selected.includes(v),
              q.alter !== 0,
              b.notes.indexOf(n) %
                (1 +
                  song.phrases
                    .slice(0, phrase)
                    .filter((f) => f.motif === song.phrases[phrase].motif)
                    .length) ===
                0,
            ][o.show];
            seen.add(v);
            return visible ? label(q, o.mode, key, bars, en) : "";
          });
        // The higher pitch belongs above the lower one on either side of the staff.
        if (!o.above) names.reverse();
        captions.set(n.id, n.percussion ? ["×"] : names);
        const symbol =
          harmony && n.chord ? chordLabel(n.chord, song.key, o.shift, en) : "";
        if (symbol) symbols.set(n.id, symbol);
        axis.push(
          Math.max(
            symbol.length * 10 + 8,
            Math.max(0, ...names.map((a) => a.length)) * o.size * 0.68 + 14,
            n.den < 8 ? 42 : 36,
            n.pitches.some((p) => {
              const q = transpose(p, song.key, o.shift);
              return q.alter !== sig[mod(q.step, 7)];
            })
              ? 58
              : 0,
          ),
        );
      });
    }),
  );
  const lead = print
    ? 88 + sig.filter(Boolean).length * 13
    : 80 + sig.filter(Boolean).length * 13;
  const { widths, total, indent } = measureWidths(song, visible, slots);
  const width = lead + total;
  const pitches = song.measures.flatMap((b) =>
    b.notes.flatMap((n) =>
      n.pitches.map((p) => transpose(p, song.key, o.shift).step),
    ),
  );
  const extra =
    (Math.max(1, ...Array.from(captions.values(), (v) => v.length)) - 1) *
    (o.size + 2);
  const top =
    (harmony ? 16 : 0) +
    Math.max(0, Math.max(...pitches) - 12) * 5 +
    (o.above ? o.size + 8 + extra : 0);
  const below = Math.max(0, -Math.min(...pitches)) * 5;
  const h =
    156 + (o.above ? 0 : extra) + top + below + (o.mode ? o.size - 12 : 0);
  root.replaceChildren();
  const crop =
    harmony ||
    print ||
    o.above ||
    o.numbers ||
    o.motif ||
    song.daCapoAlFine ||
    song.phrases.some((f) => f.section) ||
    song.measures.some((b) => b.ending)
      ? 0
      : 16;
  root.dataset.ratio = String((width + 4) / (h - crop));
  root.dataset.width = String(width + 4);
  const ended = new Set<string>();
  song.measures
    .flatMap((b) => b.notes)
    .forEach((n, j, a) => {
      if (j && a[j - 1].tie) ended.add(n.id);
    });
  for (const row of visible) {
    const el = document.createElement("div");
    el.className = "staff";
    root.append(el);
    const r = new Renderer(el, Renderer.Backends.SVG);
    r.resize(width + 4, h);
    const ctx = r.getContext(),
      svg = el.querySelector("svg")!;
    svg.setAttribute(
      "viewBox",
      "0 " + crop + " " + (width + 4) + " " + (h - crop),
    );
    svg.removeAttribute("height");
    svg.removeAttribute("width");
    svg.removeAttribute("style");
    svg.removeAttribute("pointer-events");
    el.style.height = "auto";
    el.style.removeProperty("width");
    const fit =
      visible.length <= 6
        ? Math.min(1, (ratio * width) / (visible.length * h))
        : 1;
    el.dataset.measures = row.join(",");
    if (print) el.style.width = o.zoom * fit + "%";
    function text(x: number, y: number, value: string, size: number) {
      const a = document.createElementNS(ns, "text");
      a.setAttribute("x", String(x));
      a.setAttribute("y", String(y));
      a.setAttribute("text-anchor", "middle");
      a.style.font = "800 " + size + 'px "Nunito Variable", sans-serif';
      a.textContent = value;
      svg.append(a);
      return a;
    }

    let x = 2 + indent[row[0]],
      prev: StaveNote | undefined;
    row.forEach((i, j) => {
      const b = song.measures[i],
        w = widths[i] + (j ? 0 : lead);
      const stave = new Stave(x, top + 14, w).setContext(ctx);
      if (!j) stave.addClef("treble").addKeySignature(key);
      if (i === 0 || song.measures[i - 1]?.meter !== b.meter || (print && !j))
        stave.addTimeSignature(b.meter);
      if (b.start) stave.setBegBarType(BarlineType.REPEAT_BEGIN);
      if (b.repeat) stave.setEndBarType(BarlineType.REPEAT_END);
      else if (song.daCapoAlFine === i + 1)
        stave.setEndBarType(BarlineType.DOUBLE);
      else if (i === song.measures.length - 1)
        stave.setEndBarType(BarlineType.END);
      stave.draw();
      const start = x + (j ? 0 : lead);
      const ph = song.phrases.find((f) => f.from === i);
      const info = [
        o.numbers ? i + 1 : "",
        o.motif && ph ? ph.motif : "",
        b.ending ? b.ending + "." : "",
      ]
        .filter(Boolean)
        .join(" · ");
      if (info) text(start + 17, 15, info, 14);
      if (
        song.daCapoAlFine &&
        (i + 1 === song.daCapoAlFine || i + 1 === song.measures.length)
      ) {
        const direction = i + 1 === song.daCapoAlFine ? "Fine" : "D.C. al Fine";
        const mark = text(x + w - 4, 15, direction, 15);
        mark.setAttribute("text-anchor", "end");
        mark.style.fontStyle = "italic";
      }
      if (
        !print &&
        ph?.section &&
        song.phrases[song.phrases.indexOf(ph) - 1]?.section !== ph.section
      )
        text(52, 15, ph.section, 14);
      const acc = new Map<number, number>();
      const positions = spacing(
        b.notes.map((n) => n.ticks),
        slots[i],
        widths[i],
      );
      let tick = 0;
      const notes = b.notes.map((n, index) => {
        const pitches = n.pitches
          .map((p) => transpose(p, song.key, o.shift))
          .sort((a, b) => a.step - b.step);
        const keys = pitches.map(
          (p) => letters[mod(p.step, 7)] + "/" + (4 + Math.floor(p.step / 7)),
        );
        const sn = new StaveNote({
          keys: keys.length ? keys : [n.den === 1 ? "D/5" : "B/4"],
          duration: String(n.den) + (keys.length ? "" : "r"),
          autoStem: true,
          dots: n.dots,
        })
          .setStave(stave)
          .setContext(ctx);
        pitches.forEach((p, k) => {
          if (
            (acc.get(p.step) ?? sig[mod(p.step, 7)]) !== p.alter &&
            !ended.has(n.id)
          )
            sn.addModifier(
              new Accidental(["bb", "b", "n", "#", "##"][p.alter + 2]),
              k,
            );
          acc.set(p.step, p.alter);
        });
        for (let a = 0; a < n.dots; a++)
          Dot.buildAndAttach([sn], { all: true });
        const left =
          start +
          (!n.pitches.length && !n.percussion && b.notes.length === 1
            ? widths[i] / 2 - 6
            : positions[index]);
        const tc = new TickContext().addTickable(sn).preFormat().setX(0);
        tc.setX(left - sn.getAbsoluteX());
        const rec = { sn, n, left, tick };
        tick += n.ticks;
        return rec;
      });
      const beams: Beam[] = [],
        tuples: Tuplet[] = [];
      for (let a = 0; a < notes.length;) {
        const { n, tick } = notes[a];
        if (n.tuple) {
          const group = notes.slice(a, a + n.tuple[0]).map((e) => e.sn);
          if (group.length === n.tuple[0]) {
            tuples.push(
              new Tuplet(group, {
                numNotes: n.tuple[0],
                notesOccupied: n.tuple[1],
              }),
            );
            if (group.every((g) => !g.isRest() && Number(g.getDuration()) >= 8))
              beams.push(new Beam(group, true));
          }
          a += group.length;
          continue;
        }
        const beat = b.meter === "6/8" || b.meter === "3/8" ? Q * 1.5 : Q;
        let k = a;
        while (
          k < notes.length &&
          notes[k].n.den >= 8 &&
          notes[k].n.pitches.length &&
          !notes[k].n.tuple &&
          Math.floor(notes[k].tick / beat) === Math.floor(tick / beat)
        )
          k++;
        if (k - a > 1)
          beams.push(
            new Beam(
              notes.slice(a, k).map((e) => e.sn),
              true,
            ),
          );
        a = Math.max(k, a + 1);
      }
      notes.forEach(({ sn, n, left }, k) => {
        const symbol = symbols.get(n.id);
        if (symbol) {
          // Anchor the root to the note head even for longer extensions.
          const base = symbol.match(/^\D+/)![0];
          const extension = symbol.slice(base.length);
          const mark = text(left, 37, base, 21);
          mark.setAttribute("text-anchor", "start");
          if (extension) {
            const suffix = document.createElementNS(ns, "tspan");
            suffix.setAttribute("font-size", "15");
            suffix.setAttribute("dy", "-6");
            suffix.textContent = extension;
            mark.append(suffix);
          }
          mark.dataset.note = n.id;
          mark.classList.add("chord");
        }
        sn.draw();
        const g = sn.getSVGElement()!;
        g.dataset.note = n.id;
        if (n.percussion) {
          g.style.visibility = "hidden";
          text(left + 6, top + 96, "×", 26);
        }
        if (ended.has(n.id))
          new StaveTie({ firstNote: prev, lastNote: sn })
            .setContext(ctx)
            .draw();
        if (n.tie && j === row.length - 1 && k === notes.length - 1)
          new StaveTie({ firstNote: sn }).setContext(ctx).draw();
        prev = sn;
        // A tie continues the same strike unless practice starts on this note.
        const attack =
          !ended.has(n.id) ||
          (!print && (o.ab ? n.id === o.ab[0] : i === o.from && k === 0));
        const words = attack ? captions.get(n.id)!.filter(Boolean) : [];
        words.forEach((v, a) => {
          const word = text(
            left + 6,
            o.above
              ? top + 20 - a * o.size
              : top + 139 + below + a * (o.size + 2),
            v,
            o.size,
          );
          word.dataset.note = n.id;
          if (print && o.color) word.style.fill = "#007f72";
        });
        const hit = document.createElementNS(ns, "rect");
        hit.setAttribute("x", String(left - 11));
        hit.setAttribute("y", "19");
        hit.setAttribute("width", "34");
        hit.setAttribute("height", String(h - 20));
        hit.setAttribute("rx", "10");
        hit.dataset.note = n.id;
        hit.classList.add("hit");
        if (!print && (i < o.from || i > o.to)) g.style.opacity = ".32";
        svg.append(hit);
      });
      beams.forEach((a) => a.setContext(ctx).draw());
      tuples.forEach((a) => a.setContext(ctx).draw());
      if (highlight && !print) el.classList.add("phrase");
      x += w;
    });
  }
}
export const Score = memo(function Score({
  song,
  o,
  active,
  loopStart,
  loopEnd,
  onNote,
  zoomChange,
  print = false,
  ratio = 1,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const { bars, en, highlight, chords, follow } = useStore();
  const [screen, W] = useState(innerWidth);
  useLayoutEffect(() => {
    const resize = () => W(innerWidth);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const config = JSON.stringify({ ...o, tempo: 0, zoom: print ? o.zoom : 100 });
  useLayoutEffect(() => {
    draw(root.current!, song, JSON.parse(config), print, ratio, screen);
  }, [song, config, print, bars, en, highlight, chords, ratio, screen]);
  // Keep the band behind the notation. It can span several systems and must
  // follow reflow without replacing the SVG when the first note is picked.
  useLayoutEffect(() => {
    const el = root.current!;
    el.querySelectorAll(".loop-band").forEach((band) => band.remove());
    if (!loopStart || !loopEnd || print) return;
    let inside = false;
    for (const svg of el.querySelectorAll<SVGSVGElement>(".staff svg")) {
      let left: SVGRectElement | undefined, right: SVGRectElement | undefined;
      for (const hit of svg.querySelectorAll<SVGRectElement>(".hit")) {
        if (hit.dataset.note === loopStart) inside = true;
        if (inside) {
          left ??= hit;
          right = hit;
        }
        if (hit.dataset.note === loopEnd) inside = false;
      }
      if (!left || !right) continue;
      const band = document.createElementNS(ns, "rect");
      const box = svg.viewBox.baseVal;
      const x = left.x.baseVal.value - 2;
      band.setAttribute("x", String(x));
      band.setAttribute(
        "width",
        String(right.x.baseVal.value + right.width.baseVal.value + 2 - x),
      );
      band.setAttribute("y", String(box.y + 2));
      band.setAttribute("height", String(box.height - 4));
      band.setAttribute("rx", "8");
      band.classList.add("loop-band");
      svg.prepend(band);
    }
  }, [
    loopStart,
    loopEnd,
    song,
    config,
    print,
    bars,
    en,
    highlight,
    chords,
    ratio,
    screen,
  ]);
  useZoom(
    root,
    zoomChange,
    o.zoom,
    config + JSON.stringify([bars, en, highlight, chords, song.id]),
    screen,
  );
  useLayoutEffect(() => {
    const el = root.current!;
    el.querySelectorAll(".current").forEach((e) =>
      e.classList.remove("current"),
    );
    if (active && follow) {
      const items = el.querySelectorAll(
        '[data-note="' + CSS.escape(active) + '"]',
      );
      items.forEach((a) => a.classList.add("current"));
      const item = items[items.length - 1];
      if (item) {
        const note = item.getBoundingClientRect(),
          box = el.getBoundingClientRect();
        if (note.top < box.top || note.bottom > box.bottom)
          el.scrollTop += note.top - box.top - (box.height - note.height) / 2;
        if (note.left < box.left || note.right > box.right)
          el.scrollLeft += note.left - box.left - box.width * 0.25;
      }
    }
  }, [active, follow, config, bars, en, highlight, chords, screen]);
  return (
    <div
      ref={root}
      className="score"
      onClick={(e) => {
        const id = (e.target as Element)
          .closest("[data-note]")
          ?.getAttribute("data-note");
        if (id) onNote?.(id);
      }}
    />
  );
});
