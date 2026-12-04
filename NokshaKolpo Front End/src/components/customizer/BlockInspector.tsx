"use client";

import { Glass } from "@/components/ui/Glass";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { BLOCK_SPECS } from "@/lib/customizer/blocks";
import type { Block } from "@/lib/customizer/types";

export function BlockInspector({
  block,
  onRotate,
  onDuplicate,
  onRemove,
}: {
  block: Block | null;
  onRotate: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  if (!block) {
    return (
      <Glass className="p-4 text-sm text-fg-muted">
        <p className="eyebrow mb-2 text-fg-subtle">Selection</p>
        <p>Click or tab to a block to inspect it.</p>
        <p className="mt-2 text-xs text-fg-subtle">
          Keys: <kbd className="font-mono text-fg">←↑→↓</kbd> move (Shift = 2 m) · <kbd className="font-mono text-fg">R</kbd> rotate ·{" "}
          <kbd className="font-mono text-fg">D</kbd> duplicate · <kbd className="font-mono text-fg">Del</kbd> remove
        </p>
      </Glass>
    );
  }
  const spec = BLOCK_SPECS[block.kind];
  return (
    <Glass className="p-4">
      <p className="eyebrow mb-1" style={{ color: spec.color }}>
        {spec.label}
      </p>
      <p className="font-display text-lg text-white">{block.label}</p>
      <dl className="mt-3 grid grid-cols-2 gap-1 text-xs">
        <dt className="text-fg-subtle">Position</dt>
        <dd className="text-right font-mono text-fg">
          {block.x.toFixed(1)}, {block.y.toFixed(1)} m
        </dd>
        <dt className="text-fg-subtle">Size</dt>
        <dd className="text-right font-mono text-fg">
          {block.w.toFixed(1)} × {block.h.toFixed(1)} m
        </dd>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        {block.kind !== "exit" && block.kind !== "extinguisher" && (
          <Button size="sm" variant="glass" onClick={onRotate}>
            <Icon name="reset" className="h-3.5 w-3.5" /> Rotate
          </Button>
        )}
        <Button size="sm" variant="glass" onClick={onDuplicate}>
          Duplicate
        </Button>
        <Button size="sm" variant="ghost" onClick={onRemove} className="text-rose hover:text-rose">
          <Icon name="x" className="h-3.5 w-3.5" /> Remove
        </Button>
      </div>
    </Glass>
  );
}
