"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Thin top bar that runs while a client-side navigation is in flight.
 * The App Router has no navigation events, so it starts on clicks of internal links and
 * GET form submits, and finishes when the URL (path + query) changes.
 */
export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [progress, setProgress] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  // URL changed: the navigation finished.
  useEffect(() => {
    clear();
    document.documentElement.removeAttribute("data-nav-pending");
    setProgress((p) => {
      if (p === null) return null;
      timers.current.push(window.setTimeout(() => setProgress(null), 300));
      return 1;
    });
  }, [pathname, search]);

  useEffect(() => {
    const start = (target: URL) => {
      const here = new URL(window.location.href);
      if (target.origin !== here.origin) return;
      if (target.pathname === here.pathname && target.search === here.search) return;
      clear();
      document.documentElement.setAttribute("data-nav-pending", "");
      setProgress(0.08);
      // Creep towards 90% so long loads still look alive.
      let p = 0.08;
      const tick = () => {
        p += (0.9 - p) * 0.12;
        setProgress(p);
        timers.current.push(window.setTimeout(tick, 280));
      };
      timers.current.push(window.setTimeout(tick, 120));
      // Safety net: never leave the bar stuck (e.g. navigation cancelled).
      timers.current.push(
        window.setTimeout(() => {
          clear();
          document.documentElement.removeAttribute("data-nav-pending");
          setProgress(null);
        }, 8000),
      );
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      start(new URL(a.href));
    };

    const onSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      const action = form.getAttribute("action") ?? "";
      // Only plain GET forms (search, filters) navigate; server-action forms do not.
      if (form.method.toLowerCase() !== "get" || action.startsWith("javascript:")) return;
      const url = new URL(form.action || window.location.href);
      const params = new URLSearchParams();
      new FormData(form).forEach((v, k) => typeof v === "string" && params.append(k, v));
      url.search = params.toString();
      start(url);
    };

    // Back/forward and bfcache restores never pass through start(); make sure no bar lingers.
    const reset = () => {
      clear();
      document.documentElement.removeAttribute("data-nav-pending");
      setProgress(null);
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("popstate", reset);
    window.addEventListener("pageshow", reset);
    return () => {
      window.removeEventListener("popstate", reset);
      window.removeEventListener("pageshow", reset);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      clear();
    };
  }, []);

  if (progress === null) return null;
  return (
    <div
      aria-hidden
      className="nav-progress"
      style={{ transform: `scaleX(${progress})`, opacity: progress >= 1 ? 0 : 1 }}
    />
  );
}
