"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Agent } from "@/components/planner/FloorPlan";
import type { LayoutCandidate, Point } from "./types";

const PLAYBACK_MS = 6500;

function segmentLengths(points: ReadonlyArray<Point>) {
  const lens: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1]!;
    const [x2, y2] = points[i]!;
    lens.push(Math.hypot(x2 - x1, y2 - y1));
  }
  return lens;
}

function pointAlong(points: ReadonlyArray<Point>, lens: number[], t: number): Point {
  const total = lens.reduce((a, b) => a + b, 0);
  let d = t * total;
  for (let i = 0; i < lens.length; i++) {
    const len = lens[i]!;
    if (d <= len || i === lens.length - 1) {
      const [x1, y1] = points[i]!;
      const [x2, y2] = points[i + 1]!;
      const f = len === 0 ? 1 : Math.min(1, d / len);
      return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f];
    }
    d -= len;
  }
  return points[points.length - 1]!;
}

/** Visual playback of evacuation along the mock routes. Purely illustrative. */
export function useEvacuation(layout: LayoutCandidate, exitIds: ReadonlyArray<string>, workers: number) {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = useRef<number | null>(null);

  const plan = useMemo(() => {
    const routes = layout.routes.filter((r) => exitIds.includes(r.exitId));
    const lengths = routes.map((r) => segmentLengths(r.points));
    const totals = lengths.map((l) => l.reduce((a, b) => a + b, 0));
    const maxLen = Math.max(1, ...totals);
    const perRoute = Math.max(3, Math.min(9, Math.round(workers / 80 / Math.max(1, routes.length)) + 3));
    return routes.flatMap((route, ri) => {
      const dur = 0.35 + 0.5 * (totals[ri]! / maxLen);
      return Array.from({ length: perRoute }, (_, i) => ({
        id: `${route.id}-${i}`,
        route,
        lens: lengths[ri]!,
        delay: (i / perRoute) * (1 - dur),
        dur,
        jitter: ((i * 37) % 7) / 7 - 0.5,
      }));
    });
  }, [layout, exitIds, workers]);

  const agents: Agent[] = useMemo(
    () =>
      plan.map((a) => {
        const t = Math.max(0, Math.min(1, (progress - a.delay) / a.dur));
        const [x, y] = pointAlong(a.route.points, a.lens, t);
        const spread = t === 0 ? a.jitter * 1.4 : 0;
        return { id: a.id, x: x + spread, y: y + spread, done: t >= 1 };
      }),
    [plan, progress],
  );

  const progressRef = useRef(0);
  const update = useCallback((p: number) => {
    progressRef.current = p;
    setProgress(p);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = (now: number) => {
      const prev = last.current ?? now;
      last.current = now;
      const next = Math.min(1, progressRef.current + (now - prev) / PLAYBACK_MS);
      update(next);
      if (next >= 1) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      last.current = null;
    };
  }, [playing, update]);

  const play = useCallback(() => {
    if (progressRef.current >= 1) update(0);
    setPlaying(true);
  }, [update]);
  const pause = useCallback(() => setPlaying(false), []);
  const reset = useCallback(() => {
    setPlaying(false);
    update(0);
  }, [update]);
  const seek = useCallback(
    (p: number) => {
      setPlaying(false);
      update(Math.max(0, Math.min(1, p)));
    },
    [update],
  );

  const evacuated = agents.filter((a) => a.done).length;
  return { progress, playing, agents, evacuated, total: agents.length, play, pause, reset, seek };
}
