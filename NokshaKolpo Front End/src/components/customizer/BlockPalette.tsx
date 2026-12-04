"use client";

import type { PointerEvent } from "react";
import { Glass } from "@/components/ui/Glass";
import { Icon } from "@/components/ui/Icon";
import { BLOCK_SPECS, PALETTE_ORDER } from "@/lib/customizer/blocks";
import type { BlockKind } from "@/lib/customizer/types";

export function BlockPalette({
  onStartDrag,
  disabled,
}: {
  onStartDrag: (kind: BlockKind, e: PointerEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
}) {
  return (
    <Glass className="p-4">
      <p className="eyebrow mb-1 text-fg-subtle">Blocks</p>
      <p className="mb-4 text-xs text-fg-subtle">Drag onto the floor, or press Enter to drop at the centre.</p>
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        {PALETTE_ORDER.map((kind) => {
          const spec = BLOCK_SPECS[kind];
          return (
            <li key={kind}>
              <button
                type="button"
                disabled={disabled}
                onPointerDown={(e) => onStartDrag(kind, e)}
                aria-label={`Add ${spec.label}: ${spec.description}`}
                className="group flex w-full touch-none items-center gap-3 rounded-2xl border border-[var(--color-line)] bg-white/[0.03] px-3 py-2.5 text-left transition-colors hover:border-violet hover:bg-white/[0.06] disabled:pointer-events-none disabled:opacity-40"
                style={{ cursor: "grab" }}
                data-kind={kind}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                  style={{ color: spec.color, borderColor: `${spec.color}66`, background: `${spec.color}1f` }}
                >
                  <Icon name={spec.icon} className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm text-white">{spec.label}</span>
                  <span className="block truncate font-mono text-[11px] text-fg-subtle">
                    {spec.w} × {spec.h} m
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Glass>
  );
}
