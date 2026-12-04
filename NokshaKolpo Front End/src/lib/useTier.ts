"use client";

import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_TIER, isTierId, type TierId } from "./tiers";

/** Simulated account tier, persisted in localStorage and shared across the app (no backend). */
const KEY = "nokshakolpo:tier";
const EVENT = "nokshakolpo:tier-change";
let memoryFallback: TierId = DEFAULT_TIER;

function read(): TierId {
  try {
    const v = window.localStorage.getItem(KEY);
    return isTierId(v) ? v : memoryFallback;
  } catch {
    return memoryFallback;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function setTier(tier: TierId) {
  memoryFallback = tier;
  try {
    window.localStorage.setItem(KEY, tier);
  } catch {
    /* private mode: keep in memory only */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useTier(): [TierId, (tier: TierId) => void] {
  const tier = useSyncExternalStore(subscribe, read, () => DEFAULT_TIER);
  const set = useCallback((t: TierId) => setTier(t), []);
  return [tier, set];
}
