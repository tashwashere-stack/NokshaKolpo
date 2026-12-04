export type BlockKind = "machinery" | "exit" | "aisle" | "extinguisher" | "storage" | "electrical";

/** A placed block. Geometry is in metres; (x, y) is the top-left corner on the floor. */
export type Block = {
  id: string;
  kind: BlockKind;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type Floor = { width: number; length: number; workers: number };
