"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { Glass } from "@/components/ui/Glass";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Toggle } from "@/components/ui/Toggle";
import { Badge } from "@/components/ui/Badge";
import { TierLock } from "@/components/tier/TierLock";
import { TierSwitcher } from "@/components/tier/TierSwitcher";
import { BLOCK_SPECS, blocksFromLayout, normalizeBlock } from "@/lib/customizer/blocks";
import { evaluateLayout } from "@/lib/customizer/evaluate";
import type { Block, BlockKind, Floor } from "@/lib/customizer/types";
import { SNAP, useCustomizer } from "@/lib/customizer/useCustomizer";
import type { LayoutCandidate } from "@/lib/planner/types";
import type { PlannerApi } from "@/lib/planner/usePlanner";
import { hasFeature } from "@/lib/tiers";
import { useTier } from "@/lib/useTier";
import { BlockPalette } from "./BlockPalette";
import { BlockInspector } from "./BlockInspector";
import { CustomizerCanvas, clientToFloor } from "./CustomizerCanvas";
import { ScorePanel } from "./ScorePanel";

type Placing = { kind: BlockKind; startX: number; startY: number; x: number; y: number; preview: Block | null };

const DRAG_THRESHOLD = 4;

export function CustomizerPanel({ planner }: { planner: PlannerApi }) {
  const { layout, params } = planner;
  const [tier] = useTier();
  const unlocked = hasFeature(tier, "customizer") && hasFeature(tier, "predictiveScore");
  const floor = useMemo<Floor>(() => ({ width: params.width, length: params.length, workers: params.workers }), [params]);

  return (
    <div className="space-y-6">
      <Glass className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div>
          <h2 className="text-xl text-white">Floor-plan customizer</h2>
          <p className="mt-0.5 text-sm text-fg-muted">
            Starting from Layout {layout.id} · {layout.name}. Rearrange blocks and watch the predicted score update live.
          </p>
        </div>
        <TierSwitcher />
      </Glass>

      <TierLock
        locked={!unlocked}
        title="Customization is a Consultant & Enterprise feature"
        description={
          <>
            Custom block rearrangement and predictive layout scoring need <strong className="text-white">Consultant Suite (৳55k/mo)</strong> or{" "}
            <strong className="text-white">Estate Enterprise (৳12–18L/yr)</strong>. Your plan shows this floor plan read-only.
          </>
        }
        upgradeTo={["consultant", "enterprise"]}
      >
        <Workspace key={`${layout.id}-${floor.width}-${floor.length}-${params.exits}`} layout={layout} floor={floor} exits={params.exits} readOnly={!unlocked} />
      </TierLock>
    </div>
  );
}

function Workspace({ layout, floor, exits, readOnly }: { layout: LayoutCandidate; floor: Floor; exits: number; readOnly: boolean }) {
  const seed = useMemo(() => blocksFromLayout(layout, floor, exits), [layout, floor, exits]);
  const { state, actions, canUndo, canRedo } = useCustomizer(seed, floor);
  const [showPaths, setShowPaths] = useState(true);
  const [placing, setPlacing] = useState<Placing | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const placingRef = useRef<Placing | null>(null);

  // Scoring is a paid feature: don't run the engine for locked tiers.
  const evaluation = useMemo(() => (readOnly ? null : evaluateLayout(state.blocks, floor)), [readOnly, state.blocks, floor]);
  const selected = state.blocks.find((b) => b.id === state.selectedId) ?? null;

  const previewAt = (kind: BlockKind, clientX: number, clientY: number): Block | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
    const p = clientToFloor(svg, clientX, clientY);
    if (!p || p.x < -1 || p.y < -1 || p.x > floor.width + 1 || p.y > floor.length + 1) return null;
    const spec = BLOCK_SPECS[kind];
    return normalizeBlock({ id: "preview", kind, label: spec.label, x: p.x - spec.w / 2, y: p.y - spec.h / 2, w: spec.w, h: spec.h }, floor, SNAP);
  };

  const startPaletteDrag = (kind: BlockKind, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (readOnly || e.button > 0) return;
    e.preventDefault();
    const next = { kind, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, preview: null };
    placingRef.current = next;
    setPlacing(next);
  };

  // Track the palette drag on window so it works across the page (mouse, touch and pen).
  const isPlacing = placing !== null;
  useEffect(() => {
    if (!isPlacing) return;
    const onMove = (e: PointerEvent) => {
      const cur = placingRef.current;
      if (!cur) return;
      const next = { ...cur, x: e.clientX, y: e.clientY, preview: previewAt(cur.kind, e.clientX, e.clientY) };
      placingRef.current = next;
      setPlacing(next);
    };
    const onUp = (e: PointerEvent) => {
      const cur = placingRef.current;
      placingRef.current = null;
      setPlacing(null);
      if (!cur) return;
      const moved = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY) > DRAG_THRESHOLD;
      const drop = previewAt(cur.kind, e.clientX, e.clientY);
      if (drop) actions.add(cur.kind, drop.x + drop.w / 2, drop.y + drop.h / 2);
      else if (!moved) actions.add(cur.kind);
    };
    const onCancel = () => {
      placingRef.current = null;
      setPlacing(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
    // previewAt reads refs and floor only; re-binding per render is unnecessary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlacing, floor, actions]);

  // Undo / redo shortcuts.
  useEffect(() => {
    if (readOnly) return;
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod || e.key.toLowerCase() !== "z") return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      e.preventDefault();
      if (e.shiftKey) actions.redo();
      else actions.undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [readOnly, actions]);

  // Keyboard users: Enter/Space on a palette button drops the block at the centre.
  const onPaletteKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-kind]");
    if (!btn || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    actions.add(btn.dataset.kind as BlockKind);
  };

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)_288px]">
      <div className="space-y-4" onKeyDown={onPaletteKey}>
        <BlockPalette onStartDrag={startPaletteDrag} disabled={readOnly} />
        {!readOnly && (
          <BlockInspector
            block={selected}
            onRotate={() => selected && actions.rotate(selected.id)}
            onDuplicate={() => selected && actions.duplicate(selected.id)}
            onRemove={() => selected && actions.remove(selected.id)}
          />
        )}
      </div>

      <Glass className="p-3 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Editor actions">
            <Button size="sm" variant="glass" onClick={actions.undo} disabled={!canUndo || readOnly} aria-keyshortcuts="Control+Z Meta+Z">
              Undo
            </Button>
            <Button size="sm" variant="glass" onClick={actions.redo} disabled={!canRedo || readOnly} aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z">
              Redo
            </Button>
            <Button size="sm" variant="ghost" onClick={actions.reset} disabled={readOnly}>
              <Icon name="reset" className="h-3.5 w-3.5" /> Reset to Layout {layout.id}
            </Button>
            <Button size="sm" variant="ghost" onClick={actions.clear} disabled={readOnly || state.blocks.length === 0}>
              Clear
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <Badge tint="indigo">{state.blocks.length} blocks</Badge>
            {!readOnly && <Toggle label="Routes" checked={showPaths} onChange={setShowPaths} tint="sky" />}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--color-line)] bg-ink-950/40 p-2">
          <CustomizerCanvas
            svgRef={svgRef}
            floor={floor}
            blocks={state.blocks}
            selectedId={state.selectedId}
            evaluation={evaluation}
            showPaths={showPaths}
            preview={placing?.preview ?? null}
            readOnly={readOnly}
            handlers={{
              onSelect: actions.select,
              onBeginDrag: actions.beginDrag,
              onMove: actions.moveTo,
              onEndDrag: actions.endDrag,
              onNudge: actions.nudge,
              onRotate: actions.rotate,
              onRemove: actions.remove,
              onDuplicate: actions.duplicate,
            }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-fg-subtle">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-cyan" /> Worst-case route to exit
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose" /> Bottleneck (&lt; 1.2 m)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-rose" /> Block with a problem
          </span>
          <span className="ml-auto font-mono">
            {floor.width} × {floor.length} m · grid 1 m
          </span>
        </div>
      </Glass>

      <div>
        {evaluation ? (
          <ScorePanel evaluation={evaluation} dragging={state.dragging || placing !== null} />
        ) : (
          <Glass className="flex h-full min-h-64 flex-col items-center justify-center p-6 text-center">
            <p className="eyebrow text-fg-subtle">Predicted score</p>
            <p className="mt-3 font-mono text-5xl font-bold text-white/20">--</p>
            <p className="mt-3 text-sm text-fg-subtle">Locked on this plan</p>
          </Glass>
        )}
      </div>

      {placing &&
        !placing.preview &&
        Math.hypot(placing.x - placing.startX, placing.y - placing.startY) > DRAG_THRESHOLD &&
        createPortal(
          <div
            aria-hidden="true"
            className="glass pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-xl px-3 py-1.5 text-xs text-white [--glass-blur:10px]"
            style={{ left: placing.x, top: placing.y, borderColor: BLOCK_SPECS[placing.kind].color }}
          >
            {BLOCK_SPECS[placing.kind].label}
          </div>,
          document.body,
        )}
    </div>
  );
}
