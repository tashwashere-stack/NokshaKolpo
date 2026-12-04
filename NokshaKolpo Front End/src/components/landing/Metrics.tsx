import { Glass } from "@/components/ui/Glass";
import { DataLabel } from "@/components/ui/DataLabel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { ADVANTAGES, METRICS, SCALABILITY } from "@/lib/content";

function MetricGroup({ title, items }: { title: string; items: ReadonlyArray<{ value: string; label: string }> }) {
  return (
    <div>
      <h3 className="mb-4 flex flex-wrap items-center gap-2 text-lg text-white">
        {title} <DataLabel kind="projected" text="Target benchmarks" />
      </h3>
      <Glass className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((m) => (
          <div key={m.value} className="rounded-xl border border-white/15 bg-white/[0.03] p-4">
            <p className="font-display text-2xl font-semibold text-white">{m.value}</p>
            <p className="mt-1 text-sm text-fg-muted">{m.label}</p>
          </div>
        ))}
      </Glass>
    </div>
  );
}

export function Metrics() {
  return (
    <>
      <section id="metrics" aria-labelledby="metrics-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
        <SectionHeading id="metrics-title" eyebrow="06 · Validation" title="Key metrics" />
        <div className="space-y-8">
          <MetricGroup title="Pre-launch benchmarks" items={METRICS.pre} />
          <MetricGroup title="Post-launch benchmarks" items={METRICS.post} />
        </div>
      </section>

      <section id="scale" aria-labelledby="scale-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
        <SectionHeading id="scale-title" eyebrow="07 · Growth" title="Market scalability & unfair advantage" />

        <h3 className="mb-4 text-lg text-white">Scalability</h3>
        <Glass as="ol" className="flex flex-col items-stretch gap-3 p-4 sm:flex-row sm:items-center">
          {SCALABILITY.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-3">
              <div className="flex-1 rounded-xl border border-white/20 bg-white/[0.04] px-5 py-5">
                <span className="font-mono text-xs text-teal">Phase {i + 1}</span>
                <p className="mt-1 font-display text-lg text-white">{s}</p>
              </div>
              {i < SCALABILITY.length - 1 && <Icon name="arrow" className="hidden h-6 w-6 shrink-0 text-fg-subtle sm:block" />}
            </li>
          ))}
        </Glass>

        <h3 className="mb-4 mt-10 text-lg text-white">Unfair advantage</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {ADVANTAGES.map((a) => (
            <Glass key={a.title} tint="violet" interactive className="p-5">
              <p className="font-display text-lg text-white">{a.title}</p>
              <p className="mt-1 text-sm text-fg-muted">{a.body}</p>
              {"children" in a && (
                <ul className="mt-4 space-y-2 border-l border-white/15 pl-4">
                  {a.children.map((c) => (
                    <li key={c} className="text-sm text-fg">
                      {c}
                    </li>
                  ))}
                </ul>
              )}
            </Glass>
          ))}
        </div>
      </section>
    </>
  );
}
