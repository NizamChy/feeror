"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Wishlist lives in this browser only (localStorage), keyed by product slug. */
const KEY = "feeror:wishlist";
const EVENT = "feeror:wishlist";
const EMPTY: string[] = [];

let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.list;
  let list: string[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) list = parsed.filter((s): s is string => typeof s === "string");
  } catch {
    list = EMPTY;
  }
  cache = { raw, list };
  return list;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function write(next: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage unavailable (private mode); nothing to persist
  }
  window.dispatchEvent(new Event(EVENT));
}

const noopSubscribe = () => () => {};

/** False during SSR and hydration, true once the browser's saved list can be read. */
export function useWishlistReady() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function useWishlist() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((slug: string) => {
    const current = read();
    write(current.includes(slug) ? current.filter((s) => s !== slug) : [slug, ...current]);
  }, []);
  /** Forget saved slugs that no longer match a product (renamed or archived). */
  const prune = useCallback((valid: Set<string>) => {
    const current = read();
    const next = current.filter((s) => valid.has(s));
    if (next.length !== current.length) write(next);
  }, []);
  return { list, has: (slug: string) => list.includes(slug), toggle, prune };
}
