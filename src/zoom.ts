import { useLayoutEffect, useRef, type RefObject } from "react";

type Point = { x: number; y: number };
export function useZoom(
  ref: RefObject<HTMLDivElement | null>,
  change: ((v: number) => void) | undefined,
  value: number,
  config: string,
  screen: number,
) {
  const update = useRef(change);
  update.current = change;
  const zoom = useRef(value);
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!update.current) return;
    zoom.current = value;
    el.style.setProperty("--magnification", String(value / 100));
  }, [ref, value]);
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!update.current) return;
    function fit() {
      const w = el.clientWidth,
        h = el.clientHeight;
      const natural = Number(el.dataset.width);
      const rows = el.childElementCount;
      if (!w || !h || !rows) return;
      // Fit the complete score when legible, otherwise fit the available width.
      const full = ((h - 3) * Number(el.dataset.ratio)) / rows;
      const base = full >= Math.min(w, natural * 0.79) ? Math.min(w, full) : w;
      el.style.setProperty("--fit", base + "px");
    }
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    fit();
    return () => observer.disconnect();
  }, [config, screen, ref]);
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!update.current) return;
    let timer = 0,
      drag: Point | undefined,
      moved = false,
      previous = 0;
    function zoomAt(factor: number, x: number, y: number) {
      const score = el.firstElementChild;
      if (!score) return;
      const before = score.getBoundingClientRect();
      const target = Math.min(300, Math.max(50, zoom.current * factor));
      zoom.current = target;
      el.style.setProperty("--magnification", String(target / 100));
      const after = score.getBoundingClientRect();
      el.scrollLeft +=
        after.left - x + ((x - before.left) * after.width) / before.width;
      el.scrollTop +=
        after.top - y + ((y - before.top) * after.height) / before.height;
      clearTimeout(timer);
      timer = window.setTimeout(
        () => update.current?.(Math.round(target)),
        130,
      );
    }
    function wheel(e: WheelEvent) {
      if (e.shiftKey || !e.deltaY) return;
      e.preventDefault();
      const delta = e.deltaMode ? e.deltaY * 24 : e.deltaY;
      zoomAt(
        Math.exp(
          -Math.max(-200, Math.min(200, delta)) * (e.ctrlKey ? 0.009 : 0.0016),
        ),
        e.clientX,
        e.clientY,
      );
    }
    const distance = (t: TouchList) =>
      Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    function start(e: TouchEvent) {
      previous = e.touches.length === 2 ? distance(e.touches) : 0;
    }
    function pinch(e: TouchEvent) {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      const [a, b] = Array.from(e.touches),
        d = distance(e.touches);
      if (previous && d)
        zoomAt(
          d / previous,
          (a.clientX + b.clientX) / 2,
          (a.clientY + b.clientY) / 2,
        );
      previous = d;
    }
    function down(e: PointerEvent) {
      moved = false;
      if (e.pointerType === "mouse" && e.button === 0)
        drag = { x: e.clientX, y: e.clientY };
    }
    function move(e: PointerEvent) {
      if (!drag || !e.buttons) return;
      const dx = drag.x - e.clientX,
        dy = drag.y - e.clientY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      el.setPointerCapture(e.pointerId);
      el.scrollBy(dx, dy);
      drag = { x: e.clientX, y: e.clientY };
    }
    function up() {
      drag = undefined;
    }
    function click(e: MouseEvent) {
      if (moved) e.stopPropagation();
      moved = false;
    }
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", pinch, { passive: false });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", pinch);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, [ref]);
}
