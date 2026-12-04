import { Glass } from "@/components/ui/Glass";
import { DataLabel } from "@/components/ui/DataLabel";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Evaluation } from "@/lib/customizer/evaluate";
import type { CheckStatus } from "@/lib/planner/types";
import { cn } from "@/lib/cn";

const STATUS: Record<CheckStatus, { icon: IconName; className: string; label: string }> = {
  pass: { icon: "check", className: "text-success", label: "Pass" },
  warn: { icon: "warn", className: "text-amber", label: "Warning" },
  fail: { icon: "x", className: "text-rose", label: "Fail" },
};

function grade(score: number) {
  if (score >= 85) return { label: "Strong", color: "#4ee6a6" };
  if (score >= 70) return { label: "Acceptable", color: "#38bdf8" };
  if (score >= 50) return { label: "At risk", color: "#f6b844" };
  return { label: "Unsafe", color: "#ff7a9a" };
}

function Gauge({ value, color }: { value: number; color: string }) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90" aria-hidden="true">
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - value / 100)}
        className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
      />
    </svg>
  );
}

export function ScorePanel({ evaluation, dragging }: { evaluation: Evaluation; dragging: boolean }) {
  const g = grade(evaluation.overall);
  const subs = [
    { label: "Emergency exit accessibility", value: evaluation.exitAccess, tint: "sky" as const },
    { label: "Evacuation flow / bottlenecks", value: evaluation.flow, tint: "violet" as const },
    { label: "BNBC/DIFE compliance", value: evaluation.compliance, tint: "teal" as const },
  ];

  return (
    <Glass tint="sky" className="p-5">
      <p className="eyebrow text-cyan">Predicted safety &amp; compliance</p>
      <DataLabel kind="illustrative" text="Heuristic estimate" className="mt-2" />
      {!evaluation.ready ? (
        <p className="mt-4 text-sm text-fg-muted">Add at least one machinery zone to start scoring.</p>
      ) : (
        <>
          <div className="mt-3 flex items-center gap-4">
            <div className="relative">
              <Gauge value={evaluation.overall} color={g.color} />
              <span className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-3xl font-bold text-white tabular-nums">{evaluation.overall}</span>
                <span className="text-[10px] uppercase tracking-wider text-fg-subtle">/ 100</span>
              </span>
            </div>
            <div>
              <p className="font-display text-lg" style={{ color: g.color }}>
                {g.label}
              </p>
              <dl className="mt-1 space-y-0.5 text-xs text-fg-muted">
                <div className="flex gap-2">
                  <dt>Max travel</dt>
                  <dd className="font-mono text-fg">{evaluation.maxTravel !== null ? `${evaluation.maxTravel.toFixed(1)} m` : "—"}</dd>
                </div>
                <div className="flex gap-2">
                  <dt>Exits</dt>
                  <dd className="font-mono text-fg">
                    {evaluation.usableExits}/{evaluation.requiredExits}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt>Bottlenecks</dt>
                  <dd className="font-mono text-fg">{evaluation.bottlenecks.length}</dd>
                </div>
              </dl>
            </div>
          </div>

          <ul className="mt-5 space-y-3">
            {subs.map((s) => (
              <li key={s.label}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-fg-muted">{s.label}</span>
                  <span className="font-mono text-fg">{s.value}</span>
                </div>
                <ProgressBar value={s.value} tint={s.tint} label={s.label} />
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="hairline my-5" />
      <ul className="space-y-2.5" aria-label="Rule checks">
        {evaluation.checks.map((c) => {
          const s = STATUS[c.status];
          return (
            <li key={c.id} className="flex gap-2.5 text-sm">
              <Icon name={s.icon} className={cn("mt-0.5 h-4 w-4 shrink-0", s.className)} />
              <span className="sr-only">{s.label}:</span>
              <span className="min-w-0">
                <span className="block text-fg">{c.label}</span>
                <span className="block text-xs text-fg-subtle">{c.detail}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-[11px] leading-relaxed text-fg-subtle">
        Any failed rule caps the score at 69. In-browser heuristic preview with reference thresholds. The production solver and ML ranking arrive in the build phase.
      </p>
      <p aria-live="polite" className="sr-only">
        {dragging || !evaluation.ready ? "" : `Predicted safety score ${evaluation.overall} out of 100, ${g.label}.`}
      </p>
    </Glass>
  );
}
