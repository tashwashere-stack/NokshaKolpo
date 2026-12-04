"use client";

import { useRef, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { BLOCK_SPECS } from "@/lib/customizer/blocks";
import type { Evaluation } from "@/lib/customizer/evaluate";
import type { Block, Floor } from "@/lib/customizer/types";
import { SNAP } from "@/lib/customizer/useCustomizer";
import { cn } from "@/lib/cn";

/** Convert a pointer position to floor metres using the SVG's current screen transform. */
export function clientToFloor(svg: SVGSVGElement, clientX: number, clientY: number) {
  const ctm = svg.getScreenCTM();
  if (!ctm) return null;
  const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}

export type CanvasHandlers = {
  onSelect: (id: string | null) => void;
  onBeginDrag: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onEndDrag: () => void;
  onNudge: (id: string, dx: number, dy: number) => void;
  onRotate: (id: string) => void;
  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
};

type Props = {
  floor: Floor;
  blocks: ReadonlyArray<Block>;
  selectedId: string | null;
  evaluation?: Evaluation | null;
  showPaths?: boolean;
  preview?: Block | null;
  readOnly?: boolean;
  handlers?: CanvasHandlers;
  svgRef?: Ref<SVGSVGElement>;
  className?: string;
};

export function CustomizerCanvas({ floor, blocks, selectedId, evaluation, showPaths = true, preview, readOnly, handlers, svgRef, className }: Props) {
  const drag = useRef<{ id: string; dx: number; dy: number; pointerId: number } | null>(null);
  const W = floor.width;
  const L = floor.length;
  const unit = Math.max(W, L) / 60;
  const pad = Math.max(W, L) * 0.04;
  const problems = new Set(evaluation?.problemBlockIds ?? []);
  const interactive = !readOnly && handlers;

  const onPointerDown = (e: PointerEvent<SVGGElement>, b: Block) => {
    if (!interactive || e.button > 0) return;
    const svg = e.currentTarget.ownerSVGElement;
    const p = svg && clientToFloor(svg, e.clientX, e.clientY);
    if (!p) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    (e.currentTarget as SVGGElement).focus({ preventScroll: true });
    drag.current = { id: b.id, dx: p.x - b.x, dy: p.y - b.y, pointerId: e.pointerId };
    handlers.onBeginDrag(b.id);
  };

  const onPointerMove = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!interactive || !d || d.pointerId !== e.pointerId) return;
    const svg = e.currentTarget.ownerSVGElement;
    const p = svg && clientToFloor(svg, e.clientX, e.clientY);
    if (p) handlers.onMove(d.id, p.x - d.dx, p.y - d.dy);
  };

  const onPointerUp = (e: PointerEvent<SVGGElement>) => {
    if (!interactive || !drag.current || drag.current.pointerId !== e.pointerId) return;
    drag.current = null;
    handlers.onEndDrag();
  };

  const onKeyDown = (e: KeyboardEvent<SVGGElement>, b: Block) => {
    if (!interactive) return;
    const step = e.shiftKey ? 2 : SNAP;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const mv = moves[e.key];
    if (mv) {
      e.preventDefault();
      handlers.onNudge(b.id, mv[0], mv[1]);
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      handlers.onRotate(b.id);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      handlers.onRemove(b.id);
    } else if (e.key === "d" || e.key === "D") {
      e.preventDefault();
      handlers.onDuplicate(b.id);
    } else if (e.key === "Escape") {
      handlers.onSelect(null);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handlers.onSelect(b.id);
    }
  };

  // Draw markers (aisles) under solids, point markers on top.
  const order: Record<Block["kind"], number> = { aisle: 0, machinery: 1, storage: 1, electrical: 2, exit: 3, extinguisher: 4 };
  const sorted = [...blocks].sort((a, b) => order[a.kind] - order[b.kind]);

  return (
    <svg
      ref={svgRef}
      viewBox={`${-pad} ${-pad} ${W + pad * 2} ${L + pad * 2}`}
      className={cn("h-auto w-full select-none", interactive && "touch-none", className)}
      role="application"
      aria-roledescription="floor-plan editor"
      aria-label={
        readOnly
          ? `Read-only floor plan, ${W} by ${L} metres, ${blocks.length} blocks`
          : `Floor-plan editor, ${W} by ${L} metres. Tab to a block, use arrow keys to move, R to rotate, D to duplicate, Delete to remove.`
      }
      onPointerDown={(e) => {
        if (interactive && e.target === e.currentTarget) handlers.onSelect(null);
      }}
    >
      <defs>
        <pattern id="cz-grid" width={1} height={1} patternUnits="userSpaceOnUse">
          <path d="M 1 0 L 0 0 0 1" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth={0.04} />
        </pattern>
        <pattern id="cz-grid5" width={5} height={5} patternUnits="userSpaceOnUse">
          <path d="M 5 0 L 0 0 0 5" fill="none" stroke="rgba(139,92,246,0.18)" strokeWidth={0.06} />
        </pattern>
        <pattern id="cz-aisle" width={1} height={1} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="1" stroke="rgba(196,181,253,0.35)" strokeWidth={0.25} />
        </pattern>
      </defs>

      <rect
        x={0}
        y={0}
        width={W}
        height={L}
        rx={0.4 * unit}
        fill="rgba(18,10,58,0.6)"
        stroke="rgba(139,92,246,0.6)"
        strokeWidth={0.2 * unit}
        onPointerDown={() => interactive && handlers.onSelect(null)}
      />
      <rect x={0} y={0} width={W} height={L} fill="url(#cz-grid)" pointerEvents="none" />
      <rect x={0} y={0} width={W} height={L} fill="url(#cz-grid5)" pointerEvents="none" />

      {sorted.map((b) => {
        const spec = BLOCK_SPECS[b.kind];
        const selected = b.id === selectedId;
        const bad = problems.has(b.id);
        const isPoint = b.kind === "extinguisher";
        const fontSize = Math.min(1.3 * unit, (b.w * 0.9) / Math.max(4, b.label.length * 0.56), b.h / 2.2);
        return (
          <g
            key={b.id}
            role={interactive ? "button" : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-pressed={interactive ? selected : undefined}
            aria-roledescription={interactive ? "draggable block" : undefined}
            aria-label={`${b.label}, ${spec.label}, at ${b.x.toFixed(1)}, ${b.y.toFixed(1)} metres, ${b.w.toFixed(1)} by ${b.h.toFixed(1)} metres${bad ? ", has a problem" : ""}`}
            onPointerDown={(e) => onPointerDown(e, b)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={(e) => onKeyDown(e, b)}
            onFocus={() => interactive && !selected && handlers.onSelect(b.id)}
            className={cn("outline-none", interactive && "cursor-grab active:cursor-grabbing")}
          >
            {isPoint ? (
              <>
                {selected && evaluation && (
                  <circle cx={b.x + b.w / 2} cy={b.y + b.h / 2} r={15} fill="rgba(251,146,60,0.06)" stroke="rgba(251,146,60,0.4)" strokeWidth={0.1} strokeDasharray="0.6 0.4" pointerEvents="none" />
                )}
                <circle cx={b.x + b.w / 2} cy={b.y + b.h / 2} r={Math.max(b.w, 0.9 * unit) / 2 + 0.25} fill="transparent" />
                <circle cx={b.x + b.w / 2} cy={b.y + b.h / 2} r={b.w / 2} fill={spec.color} stroke={selected ? "#fff" : "rgba(0,0,0,0.3)"} strokeWidth={selected ? 0.18 : 0.08} />
              </>
            ) : (
              <>
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx={b.kind === "exit" ? 0.2 : 0.35 * unit}
                  fill={b.kind === "aisle" ? "url(#cz-aisle)" : spec.color}
                  fillOpacity={b.kind === "aisle" ? 1 : b.kind === "exit" ? 0.9 : selected ? 0.34 : 0.18}
                  stroke={bad ? "#ff7a9a" : selected ? "#ffffff" : spec.color}
                  strokeOpacity={bad || selected ? 1 : 0.8}
                  strokeWidth={(selected || bad ? 0.22 : 0.12) * unit}
                  strokeDasharray={bad ? `${0.6 * unit} ${0.4 * unit}` : b.kind === "aisle" ? `${0.5 * unit} ${0.3 * unit}` : undefined}
                />
                {b.kind !== "exit" && fontSize > 0.5 * unit && (
                  <text
                    x={b.x + b.w / 2}
                    y={b.y + b.h / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSize}
                    fill="rgba(244,245,255,0.92)"
                    className="pointer-events-none font-sans"
                  >
                    {b.label}
                  </text>
                )}
              </>
            )}
            {selected && interactive && (
              <rect
                x={b.x - 0.4}
                y={b.y - 0.4}
                width={b.w + 0.8}
                height={b.h + 0.8}
                rx={0.5 * unit}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={0.1 * unit}
                strokeDasharray={`${0.4 * unit} ${0.3 * unit}`}
                pointerEvents="none"
              />
            )}
          </g>
        );
      })}

      {/* Evaluation overlays */}
      {evaluation && showPaths && (
        <g pointerEvents="none">
          {evaluation.paths.map((pts, i) => (
            <polyline
              key={i}
              points={pts.map(([x, y]) => `${x},${y}`).join(" ")}
              fill="none"
              stroke="#38bdf8"
              strokeOpacity={0.85}
              strokeWidth={0.22 * unit}
              strokeDasharray={`${0.7 * unit} ${0.5 * unit}`}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="motion-safe:animate-dash"
            />
          ))}
          {evaluation.bottlenecks.map(([x, y], i) => (
            <g key={`bn-${i}`}>
              <circle cx={x} cy={y} r={1.4 * unit} fill="rgba(255,122,154,0.16)" />
              <circle cx={x} cy={y} r={0.45 * unit} fill="#ff7a9a" />
            </g>
          ))}
        </g>
      )}

      {preview && (
        <rect
          x={preview.x}
          y={preview.y}
          width={preview.w}
          height={preview.h}
          rx={0.3 * unit}
          fill={BLOCK_SPECS[preview.kind].color}
          fillOpacity={0.25}
          stroke={BLOCK_SPECS[preview.kind].color}
          strokeWidth={0.15 * unit}
          strokeDasharray={`${0.5 * unit} ${0.3 * unit}`}
          pointerEvents="none"
        />
      )}
    </svg>
  );
}
