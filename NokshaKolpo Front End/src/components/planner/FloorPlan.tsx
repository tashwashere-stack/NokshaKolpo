"use client";

import { memo, type KeyboardEvent } from "react";
import type { LayoutCandidate, PlannerInputs, ZoneKind } from "@/lib/planner/types";
import { scaleFactor, visibleExits } from "@/lib/planner/derive";
import { cn } from "@/lib/cn";

export const ZONE_STYLE: Record<ZoneKind, { color: string; label: string }> = {
  production: { color: "#5aa8ff", label: "Production" },
  storage: { color: "#a58bff", label: "Storage" },
  office: { color: "#3fe0d0", label: "Office" },
  utility: { color: "#f6b844", label: "Utility" },
  amenity: { color: "#ff7a9a", label: "Amenity" },
};

export type FloorPlanLayers = { zones: boolean; routes: boolean; grid: boolean; labels: boolean; bottleneck: boolean };

export type Agent = { id: string; x: number; y: number; done: boolean };

type Props = {
  layout: LayoutCandidate;
  inputs: Pick<PlannerInputs, "width" | "length" | "exits">;
  layers?: Partial<FloorPlanLayers>;
  selectedZoneId?: string | null;
  highlightZoneIds?: ReadonlyArray<string>;
  onSelectZone?: (id: string | null) => void;
  agents?: ReadonlyArray<Agent>;
  className?: string;
  title?: string;
};

const DEFAULT_LAYERS: FloorPlanLayers = { zones: true, routes: true, grid: true, labels: true, bottleneck: false };

const CHAR_WIDTH_EM = 0.56;

/** Fit a zone label inside its rectangle, wrapping to two lines when that reads larger. */
function fitLabel(label: string, w: number, h: number, unit: number): { lines: string[]; fontSize: number } {
  const max = 1.5 * unit;
  const single = Math.min(max, (w * 0.88) / (label.length * CHAR_WIDTH_EM), h / 2.2);
  const words = label.split(" ");
  if (words.length < 2) return { lines: [label], fontSize: single };
  let best = { lines: [label], fontSize: single };
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const longest = Math.max(...lines.map((l) => l.length));
    const size = Math.min(max, (w * 0.88) / (longest * CHAR_WIDTH_EM), h / 3.6);
    if (size > best.fontSize * 1.15) best = { lines, fontSize: size };
  }
  return best;
}

function FloorPlanImpl({
  layout,
  inputs,
  layers: layerOverrides,
  selectedZoneId,
  highlightZoneIds = [],
  onSelectZone,
  agents,
  className,
  title,
}: Props) {
  const layers = { ...DEFAULT_LAYERS, ...layerOverrides };
  const { sx, sy } = scaleFactor({ ...inputs, facilityName: "", facilityType: "rmg", workers: 0, priority: 0 });
  const W = inputs.width;
  const L = inputs.length;
  const pad = Math.max(W, L) * 0.1;
  const unit = Math.max(W, L) / 60; // stroke/text scale relative to reference floor
  const exits = visibleExits(layout, { ...inputs, facilityName: "", facilityType: "rmg", workers: 0, priority: 0 });
  const exitIds = new Set(exits.map((e) => e.id));
  const routes = layout.routes.filter((r) => exitIds.has(r.exitId));
  const interactive = Boolean(onSelectZone);

  const onZoneKey = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelectZone?.(selectedZoneId === id ? null : id);
    }
  };

  const gridStep = W > 70 ? 10 : 5;

  return (
    <svg
      viewBox={`${-pad} ${-pad} ${W + pad * 2} ${L + pad * 2}`}
      className={cn("h-auto w-full select-none", className)}
      role="group"
      aria-label={title ?? `Floor plan for layout ${layout.id}, ${layout.name}, ${W} by ${L} metres`}
    >
      <defs>
        <pattern id={`grid-${layout.id}`} width={gridStep} height={gridStep} patternUnits="userSpaceOnUse">
          <path d={`M ${gridStep} 0 L 0 0 0 ${gridStep}`} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={0.08 * unit} />
        </pattern>
        <marker id={`arrow-${layout.id}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#3fe0d0" />
        </marker>
      </defs>

      {/* Floor slab */}
      <rect x={0} y={0} width={W} height={L} rx={0.6 * unit} fill="rgba(10,14,70,0.55)" stroke="rgba(196,168,255,0.55)" strokeWidth={0.25 * unit} />
      {layers.grid && <rect x={0} y={0} width={W} height={L} fill={`url(#grid-${layout.id})`} />}

      {/* Zones */}
      {layers.zones &&
        layout.zones.map((z) => {
          const style = ZONE_STYLE[z.kind];
          const selected = selectedZoneId === z.id;
          const flagged = highlightZoneIds.includes(z.id);
          const x = z.x * sx;
          const y = z.y * sy;
          const w = z.w * sx;
          const h = z.h * sy;
          const { lines, fontSize } = fitLabel(z.label, w, h, unit);
          return (
            <g
              key={z.id}
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-pressed={interactive ? selected : undefined}
              aria-label={interactive ? `${z.label}, ${style.label}, ${(z.w * sx).toFixed(1)} by ${(z.h * sy).toFixed(1)} metres` : undefined}
              onClick={interactive ? () => onSelectZone?.(selected ? null : z.id) : undefined}
              onKeyDown={interactive ? (e) => onZoneKey(e, z.id) : undefined}
              className={cn(interactive && "cursor-pointer outline-none [&:focus-visible>rect]:stroke-white")}
            >
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx={0.5 * unit}
                fill={style.color}
                fillOpacity={selected ? 0.38 : 0.16}
                stroke={flagged ? "#ff7a9a" : style.color}
                strokeOpacity={selected || flagged ? 1 : 0.75}
                strokeWidth={(selected || flagged ? 0.3 : 0.15) * unit}
                strokeDasharray={flagged ? `${0.8 * unit} ${0.5 * unit}` : undefined}
                className="transition-[fill-opacity] duration-200 hover:fill-opacity-30"
              />
              {layers.labels && fontSize > 0.55 * unit && (
                <text
                  x={x + w / 2}
                  y={y + h / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={fontSize}
                  fill="rgba(244,245,255,0.92)"
                  className="pointer-events-none font-sans"
                >
                  {lines.map((line, i) => (
                    <tspan key={`${i}-${line}`} x={x + w / 2} dy={i === 0 ? `${-(lines.length - 1) * 0.6}em` : "1.2em"}>
                      {line}
                    </tspan>
                  ))}
                </text>
              )}
            </g>
          );
        })}

      {/* Evacuation routes */}
      {layers.routes &&
        routes.map((r) => (
          <polyline
            key={r.id}
            points={r.points.map(([px, py]) => `${px * sx},${py * sy}`).join(" ")}
            fill="none"
            stroke="#3fe0d0"
            strokeWidth={0.3 * unit}
            strokeDasharray={`${0.9 * unit} ${0.7 * unit}`}
            strokeLinecap="round"
            strokeLinejoin="round"
            markerEnd={`url(#arrow-${layout.id})`}
            className="motion-safe:animate-dash"
          />
        ))}

      {/* Bottleneck */}
      {layers.bottleneck && (
        <g aria-label={`Bottleneck: ${layout.bottleneck.label}`} role="img">
          <circle cx={layout.bottleneck.x * sx} cy={layout.bottleneck.y * sy} r={2.4 * unit} fill="rgba(255,122,154,0.18)" className="motion-safe:animate-pulse" />
          <circle cx={layout.bottleneck.x * sx} cy={layout.bottleneck.y * sy} r={0.7 * unit} fill="#ff7a9a" />
        </g>
      )}

      {/* Agents */}
      {agents?.map((a) => (
        <circle key={a.id} cx={a.x * sx} cy={a.y * sy} r={0.45 * unit} fill={a.done ? "#4ee6a6" : "#ffffff"} fillOpacity={a.done ? 0.5 : 0.95} />
      ))}

      {/* Exits */}
      {exits.map((e) => {
        const ex = e.x * sx;
        const ey = e.y * sy;
        const horizontal = e.side === "N" || e.side === "S";
        const len = 3.2 * unit;
        return (
          <g key={e.id} role="img" aria-label={`Exit: ${e.label}`}>
            <line
              x1={horizontal ? ex - len / 2 : ex}
              y1={horizontal ? ey : ey - len / 2}
              x2={horizontal ? ex + len / 2 : ex}
              y2={horizontal ? ey : ey + len / 2}
              stroke="#4ee6a6"
              strokeWidth={0.8 * unit}
              strokeLinecap="round"
            />
            {layers.labels && (
              <text
                x={ex + (e.side === "E" ? 1.2 * unit : e.side === "W" ? -1.2 * unit : 0)}
                y={ey + (e.side === "N" ? -1.3 * unit : e.side === "S" ? 1.3 * unit : 0)}
                textAnchor={e.side === "E" ? "start" : e.side === "W" ? "end" : "middle"}
                dominantBaseline="central"
                fontSize={1.1 * unit}
                fill="#4ee6a6"
                className="font-mono"
              >
                EXIT {e.id}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export const FloorPlan = memo(FloorPlanImpl);
