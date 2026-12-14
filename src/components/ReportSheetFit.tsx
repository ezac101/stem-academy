"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const SHEET_MM = 210;
const MM = 96 / 25.4;

export default function ReportSheetFit({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef(1);
  const userZoomRef = useRef(1);
  const pinchRef = useRef<{ start: number; zoom: number } | null>(null);
  const [scale, setScale] = useState(1);

  const apply = useCallback((fit: number, zoom: number) => {
    const next = Math.min(4, Math.max(fit, fit * zoom));
    setScale(next);
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const measure = () => {
      const mobile = window.matchMedia("(max-width: 900px)").matches;
      const width = el.clientWidth;
      const fit = mobile ? Math.min(1, width / (SHEET_MM * MM)) : 1;
      fitRef.current = fit;
      if (!mobile) userZoomRef.current = 1;
      apply(fit, userZoomRef.current);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("orientationchange", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", measure);
    };
  }, [apply]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const distance = (touches: TouchList) => {
      const a = touches[0];
      const b = touches[1];
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    };

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 2) return;
      pinchRef.current = { start: distance(event.touches), zoom: userZoomRef.current };
    };

    const onMove = (event: TouchEvent) => {
      if (event.touches.length !== 2 || !pinchRef.current) return;
      event.preventDefault();
      const ratio = distance(event.touches) / pinchRef.current.start;
      userZoomRef.current = Math.min(4, Math.max(1, pinchRef.current.zoom * ratio));
      apply(fitRef.current, userZoomRef.current);
    };

    const onEnd = () => {
      pinchRef.current = null;
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [apply]);

  const width = SHEET_MM * MM * scale;
  const height = 297 * MM * scale;

  return (
    <div className="sheet-viewport" ref={viewportRef}>
      <div className="sheet-scale" style={{ width, height }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: `${SHEET_MM}mm` }}>
          {children}
        </div>
      </div>
    </div>
  );
}