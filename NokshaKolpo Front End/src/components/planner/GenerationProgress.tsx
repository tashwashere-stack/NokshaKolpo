import { Glass } from "@/components/ui/Glass";
import { Icon } from "@/components/ui/Icon";
import { STAGES } from "@/lib/planner/usePlanner";
import type { GenerationStage } from "@/lib/planner/types";
import { cn } from "@/lib/cn";

export function GenerationProgress({ stage }: { stage: GenerationStage }) {
  const currentIndex = stage === "done" ? STAGES.length : STAGES.findIndex((s) => s.id === stage);
  const current = STAGES[currentIndex];
  return (
    <Glass tint="violet" className="p-5">
      <p className="eyebrow text-lavender">Pipeline</p>
      <ol className="mt-4 space-y-3">
        {STAGES.map((s, i) => {
          const done = stage === "done" || (currentIndex > i && currentIndex !== -1);
          const active = i === currentIndex;
          return (
            <li key={s.id} className="flex items-center gap-3 text-sm">
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full border",
                  done && "border-success bg-success/20 text-success",
                  active && "border-teal",
                  !done && !active && "border-white/20",
                )}
              >
                {done ? (
                  <Icon name="check" className="h-3 w-3" />
                ) : active ? (
                  <span className="h-2 w-2 animate-ping rounded-full bg-teal" />
                ) : null}
              </span>
              <span className={cn(done || active ? "text-white" : "text-fg-subtle")}>{s.label}</span>
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="sr-only">
        {stage === "done" ? "Layouts generated." : current ? `${current.label}…` : ""}
      </p>
    </Glass>
  );
}
