import { cn } from "@/lib/cn";

export type DataKind = "illustrative" | "projected" | "sourced";

const KINDS: Record<DataKind, { label: string; title: string; className: string }> = {
  illustrative: {
    label: "Illustrative",
    title: "Illustrative mock data for the Round 1 prototype — not real measurements.",
    className: "border-amber/35 bg-amber/10 text-amber",
  },
  projected: {
    label: "Projected estimate",
    title: "Forward-looking business estimate or target — not yet achieved results.",
    className: "border-lavender/35 bg-lavender/10 text-lavender",
  },
  sourced: {
    label: "Sourced",
    title: "Figure cited from a published source.",
    className: "border-success/30 bg-success/10 text-success",
  },
};

/** Small pill that states the nature of the numbers next to it. */
export function DataLabel({ kind, text, className }: { kind: DataKind; text?: string; className?: string }) {
  const k = KINDS[kind];
  return (
    <span
      title={k.title}
      className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em]", k.className, className)}
    >
      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </svg>
      {text ?? k.label}
      <span className="sr-only">: {k.title}</span>
    </span>
  );
}
