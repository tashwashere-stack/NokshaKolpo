import { TINTS, type Tint } from "./Glass";

export function ProgressBar({ value, tint = "sky", label }: { value: number; tint?: Tint; label: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${TINTS[tint]}aa, ${TINTS[tint]})` }}
      />
    </div>
  );
}
