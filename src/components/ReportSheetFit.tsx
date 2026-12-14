"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const SHEET_MM = 210;
const MM = 96 / 25.4;
const MOBILE_MQ = "(max-width: 900px)";

export default function ReportSheetFit({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef(1);
  const userZoomRef = useRef(1);
  const pinchRef = useRef<{ start: number; zoom: number } | null>(null);
  const [mobile, setMobile] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [scale, setScale] = useState(1);

  const apply = useCallback((fit: number, zoom: number) => {
    const next = Math.min(4, Math.max(fit, fit * zoom));
    setScale(next);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MQ);
    const printMq = window.matchMedia("print");
    const updateMode = () => setMobile(mq.matches);
    const updatePrint = () => setPrinting(printMq.matches);
    const onBeforePrint = () => setPrinting(true);
    const onAfterPrint = () => setPrinting(false);
    updateMode();
    updatePrint();
    mq.addEventListener("change", updateMode);
    printMq.addEventListener("change", updatePrint);
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      mq.removeEventListener("change", updateMode);
      printMq.removeEventListener("change", updatePrint);
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, []);

  useEffect(() => {
    if (!mobile) return;
    const el = viewportRef.current;
    if (!el) return;

    const measure = () => {
      const width = el.clientWidth;
      const fit = Math.min(1, width / (SHEET_MM * MM));
      fitRef.current = fit;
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
  }, [mobile, apply]);

  useEffect(() => {
    if (!mobile) return;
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
  }, [mobile, apply]);

  if (!mobile || printing) {
    return <div className="sheet-viewport sheet-viewport--desktop">{children}</div>;
  }

  const width = SHEET_MM * MM * scale;
  const height = 297 * MM * scale;

  return (
    <div className="sheet-viewport sheet-viewport--mobile" ref={viewportRef}>
      <div className="sheet-scale" style={{ width, height }}>
        <div
          className="sheet-scale-inner"
          style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: `${SHEET_MM}mm` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}