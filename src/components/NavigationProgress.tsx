"use client";

import { LinearProgress } from "@mui/material";
import { usePathname, useSearchParams } from "next/navigation";
import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";

type NavApi = {
  active: boolean;
  start: () => void;
  finish: () => void;
  finishSoon: () => void;
};

const NavContext = createContext<NavApi | null>(null);

export function NavigationLoadingRoot({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const start = useCallback(() => {
    clearTimer();
    setActive(true);
  }, [clearTimer]);

  const finish = useCallback(() => {
    clearTimer();
    setActive(false);
  }, [clearTimer]);

  const finishSoon = useCallback(() => {
    clearTimer();
    timer.current = setTimeout(() => setActive(false), 150);
  }, [clearTimer]);

  const value = useMemo(
    () => ({ active, start, finish, finishSoon }),
    [active, start, finish, finishSoon]
  );

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNavigationLoading() {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("NavigationLoadingRoot is missing");
  return ctx;
}

function useNav() {
  return useNavigationLoading();
}

function NavigationBar() {
  const { active, start, finishSoon } = useNav();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      let next: URL;
      try {
        next = new URL(anchor.href);
      } catch {
        return;
      }
      if (next.origin !== window.location.origin) return;
      if (next.pathname === pathname && next.search === window.location.search) return;
      start();
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname, start]);

  useEffect(() => {
    finishSoon();
  }, [pathname, searchParams, finishSoon]);

  if (!active) return null;

  return (
    <LinearProgress
      aria-label="Loading page"
      sx={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 3,
        borderRadius: 0,
        bgcolor: "transparent",
        "& .MuiLinearProgress-bar": { borderRadius: 0 }
      }}
    />
  );
}

export default function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationBar />
    </Suspense>
  );
}

export function PageLoadIndicator() {
  const { start, finish } = useNav();
  useEffect(() => {
    start();
    return () => finish();
  }, [start, finish]);
  return null;
}