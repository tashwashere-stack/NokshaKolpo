"use client";

import { useMemo, useReducer } from "react";
import { BLOCK_SPECS, normalizeBlock } from "./blocks";
import type { Block, BlockKind, Floor } from "./types";

export const SNAP = 0.5;
const HISTORY_LIMIT = 50;

type State = {
  floor: Floor;
  seed: Block[];
  blocks: Block[];
  selectedId: string | null;
  past: Block[][];
  future: Block[][];
  dragging: boolean;
  nextId: number;
};

type Action =
  | { type: "add"; kind: BlockKind; cx?: number; cy?: number }
  | { type: "beginDrag"; id: string }
  | { type: "moveTo"; id: string; x: number; y: number }
  | { type: "endDrag" }
  | { type: "nudge"; id: string; dx: number; dy: number }
  | { type: "rotate"; id: string }
  | { type: "duplicate"; id: string }
  | { type: "remove"; id: string }
  | { type: "select"; id: string | null }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset" }
  | { type: "clear" };

function commit(state: State, blocks: Block[], extra: Partial<State> = {}): State {
  return { ...state, ...extra, blocks, past: [...state.past, state.blocks].slice(-HISTORY_LIMIT), future: [] };
}

function reducer(state: State, action: Action): State {
  const { floor } = state;
  const update = (id: string, fn: (b: Block) => Block) => state.blocks.map((b) => (b.id === id ? normalizeBlock(fn(b), floor, SNAP) : b));

  switch (action.type) {
    case "add": {
      const spec = BLOCK_SPECS[action.kind];
      const count = state.blocks.filter((b) => b.kind === action.kind).length + 1;
      const cx = action.cx ?? floor.width / 2;
      const cy = action.cy ?? floor.length / 2;
      const block = normalizeBlock(
        { id: `b${state.nextId}`, kind: action.kind, label: `${spec.label} ${count}`, x: cx - spec.w / 2, y: cy - spec.h / 2, w: spec.w, h: spec.h },
        floor,
        SNAP,
      );
      return commit(state, [...state.blocks, block], { selectedId: block.id, nextId: state.nextId + 1 });
    }
    case "beginDrag":
      return { ...state, selectedId: action.id, dragging: true, past: [...state.past, state.blocks].slice(-HISTORY_LIMIT), future: [] };
    case "moveTo":
      return { ...state, blocks: update(action.id, (b) => ({ ...b, x: action.x, y: action.y })) };
    case "endDrag": {
      // Drop the history entry if the block didn't actually move.
      const prev = state.past[state.past.length - 1];
      const unchanged = prev && prev.every((b, i) => b === state.blocks[i]) && prev.length === state.blocks.length;
      return { ...state, dragging: false, past: unchanged ? state.past.slice(0, -1) : state.past };
    }
    case "nudge":
      return commit(state, update(action.id, (b) => ({ ...b, x: b.x + action.dx, y: b.y + action.dy })));
    case "rotate":
      return commit(state, update(action.id, (b) => ({ ...b, w: b.h, h: b.w, x: b.x + (b.w - b.h) / 2, y: b.y + (b.h - b.w) / 2 })));
    case "duplicate": {
      const src = state.blocks.find((b) => b.id === action.id);
      if (!src) return state;
      const copy = normalizeBlock({ ...src, id: `b${state.nextId}`, label: `${src.label} copy`, x: src.x + 1.5, y: src.y + 1.5 }, floor, SNAP);
      return commit(state, [...state.blocks, copy], { selectedId: copy.id, nextId: state.nextId + 1 });
    }
    case "remove":
      return commit(
        state,
        state.blocks.filter((b) => b.id !== action.id),
        { selectedId: state.selectedId === action.id ? null : state.selectedId },
      );
    case "select":
      return { ...state, selectedId: action.id };
    case "undo": {
      const prev = state.past[state.past.length - 1];
      if (!prev) return state;
      return { ...state, blocks: prev, past: state.past.slice(0, -1), future: [state.blocks, ...state.future], selectedId: null };
    }
    case "redo": {
      const [next, ...rest] = state.future;
      if (!next) return state;
      return { ...state, blocks: next, past: [...state.past, state.blocks], future: rest, selectedId: null };
    }
    case "reset":
      return commit(state, state.seed, { selectedId: null });
    case "clear":
      return commit(state, [], { selectedId: null });
  }
}

export function useCustomizer(seed: Block[], floor: Floor) {
  const [state, dispatch] = useReducer(reducer, null, () => ({
    floor,
    seed,
    blocks: seed,
    selectedId: null,
    past: [],
    future: [],
    dragging: false,
    nextId: 1,
  }));

  const actions = useMemo(
    () => ({
      add: (kind: BlockKind, cx?: number, cy?: number) => dispatch({ type: "add", kind, cx, cy }),
      beginDrag: (id: string) => dispatch({ type: "beginDrag", id }),
      moveTo: (id: string, x: number, y: number) => dispatch({ type: "moveTo", id, x, y }),
      endDrag: () => dispatch({ type: "endDrag" }),
      nudge: (id: string, dx: number, dy: number) => dispatch({ type: "nudge", id, dx, dy }),
      rotate: (id: string) => dispatch({ type: "rotate", id }),
      duplicate: (id: string) => dispatch({ type: "duplicate", id }),
      remove: (id: string) => dispatch({ type: "remove", id }),
      select: (id: string | null) => dispatch({ type: "select", id }),
      undo: () => dispatch({ type: "undo" }),
      redo: () => dispatch({ type: "redo" }),
      reset: () => dispatch({ type: "reset" }),
      clear: () => dispatch({ type: "clear" }),
    }),
    [],
  );

  return { state, actions, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}

export type CustomizerApi = ReturnType<typeof useCustomizer>;
