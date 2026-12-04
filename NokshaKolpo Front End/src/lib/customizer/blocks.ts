import type { IconName } from "@/components/ui/Icon";
import type { LayoutCandidate } from "@/lib/planner/types";
import type { Block, BlockKind, Floor } from "./types";

export type BlockSpec = {
  label: string;
  description: string;
  w: number;
  h: number;
  color: string;
  /** Solid blocks obstruct movement; non-solid ones are markers people can walk over. */
  solid: boolean;
  icon: IconName;
};

export const BLOCK_SPECS: Record<BlockKind, BlockSpec> = {
  machinery: { label: "Machinery zone", description: "Production line or workstation cluster", w: 8, h: 5, color: "#38bdf8", solid: true, icon: "grid" },
  storage: { label: "Storage rack", description: "Fabric, stock or finished goods", w: 6, h: 2.5, color: "#a58bff", solid: true, icon: "layers" },
  electrical: { label: "Electrical panel", description: "Distribution board or switchgear", w: 1.5, h: 1, color: "#f6b844", solid: true, icon: "spark" },
  aisle: { label: "Assembly aisle", description: "Marked walkway that must stay clear", w: 10, h: 1.5, color: "#c4b5fd", solid: false, icon: "ruler" },
  extinguisher: { label: "Fire extinguisher", description: "Covers a 15 m radius", w: 0.8, h: 0.8, color: "#fb923c", solid: false, icon: "alert" },
  exit: { label: "Emergency exit", description: "Snaps to the nearest wall", w: 2.4, h: 0.6, color: "#4ee6a6", solid: false, icon: "door" },
};

export const PALETTE_ORDER: ReadonlyArray<BlockKind> = ["machinery", "exit", "aisle", "extinguisher", "storage", "electrical"];

export const EXIT_DEPTH = 0.6;

const round = (v: number, step: number) => Math.round(v / step) * step;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Keep a block on the floor, snapped to the grid; exits also snap flush to the nearest wall. */
export function normalizeBlock(block: Block, floor: Floor, snap: number): Block {
  if (block.kind === "exit") {
    const long = Math.max(block.w, block.h);
    const cx = block.x + block.w / 2;
    const cy = block.y + block.h / 2;
    const d = { N: cy, S: floor.length - cy, W: cx, E: floor.width - cx };
    const side = (Object.keys(d) as Array<keyof typeof d>).reduce((a, b) => (d[a] <= d[b] ? a : b));
    if (side === "N" || side === "S") {
      const x = clamp(round(cx - long / 2, snap), 0, floor.width - long);
      return { ...block, w: long, h: EXIT_DEPTH, x, y: side === "N" ? 0 : floor.length - EXIT_DEPTH };
    }
    const y = clamp(round(cy - long / 2, snap), 0, floor.length - long);
    return { ...block, w: EXIT_DEPTH, h: long, y, x: side === "W" ? 0 : floor.width - EXIT_DEPTH };
  }
  const w = Math.min(block.w, floor.width);
  const h = Math.min(block.h, floor.length);
  return {
    ...block,
    w,
    h,
    x: clamp(round(block.x, snap), 0, floor.width - w),
    y: clamp(round(block.y, snap), 0, floor.length - h),
  };
}

/** Seed the customizer from a generated candidate layout. */
export function blocksFromLayout(layout: LayoutCandidate, floor: Floor, exitCount: number): Block[] {
  const sx = floor.width / 60;
  const sy = floor.length / 40;
  const kindFor = { production: "machinery", office: "machinery", amenity: "machinery", storage: "storage", utility: "electrical" } as const;
  const zones: Block[] = layout.zones.map((z) => ({
    id: `z-${z.id}`,
    kind: kindFor[z.kind],
    label: z.label,
    x: z.x * sx,
    y: z.y * sy,
    w: z.w * sx,
    h: z.h * sy,
  }));
  const order = ["N", "S", "W", "E"];
  const exits: Block[] = [...layout.exits]
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
    .slice(0, exitCount)
    .map((e) => ({
      id: `x-${e.id}`,
      kind: "exit",
      label: e.label,
      x: e.x * sx - 1.2,
      y: e.y * sy - 1.2,
      w: 2.4,
      h: EXIT_DEPTH,
    }));
  const extinguishers: Block[] = [
    [0.3, 0.32],
    [0.72, 0.62],
  ].map(([fx, fy], i) => ({
    id: `f-${i}`,
    kind: "extinguisher",
    label: `Extinguisher ${i + 1}`,
    x: floor.width * fx!,
    y: floor.length * fy!,
    w: 0.8,
    h: 0.8,
  }));
  return [...zones, ...exits, ...extinguishers].map((b) => normalizeBlock(b, floor, 0.5));
}
