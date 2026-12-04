import { Glass } from "@/components/ui/Glass";
import { DataLabel } from "@/components/ui/DataLabel";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { GO_TO_MARKET, MARKET, PROBLEMS } from "@/lib/content";

export function ProblemMarket() {
  const gapPct = Math.round((MARKET.gap.completed / MARKET.gap.total) * 100);
  return (
    <section id="problem" aria-labelledby="problem-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
      <SectionHeading id="problem-title" eyebrow="01 · Context" title="Problem, market research & channels" />

      <div className="grid gap-6 lg:grid-cols-3">
        <Glass as="article" tint="violet" className="p-6" aria-labelledby="p-h">
          <h3 id="p-h" className="text-center text-xl text-white">The problem</h3>
          <div className="hairline my-5" />
          <ul className="space-y-6">
            {PROBLEMS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-lavender">
                  <Icon name={p.icon} className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-medium text-white">{p.title}</p>
                  <p className="mt-1 text-sm text-fg-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Glass>

        <Glass as="article" tint="sky" className="p-6" aria-labelledby="m-h">
          <h3 id="m-h" className="text-center text-xl text-white">Market research</h3>
          <div className="hairline my-5" />
          <p className="text-sm font-semibold text-white">Target</p>
          <p className="mt-1 text-sm text-fg-muted">{MARKET.target}</p>

          <dl className="mt-5 grid grid-cols-3 gap-2">
            {MARKET.sizing.map((s) => (
              <Glass key={s.key} tint={s.tint} className="rounded-xl p-3 [--glass-blur:8px]">
                <dt className="font-display text-sm" style={{ color: `var(--color-${s.tint === "sky" ? "sky" : s.tint})` }}>
                  {s.key}
                </dt>
                <dd className="mt-2 font-mono text-base font-bold text-white tabular-nums">{s.display}</dd>
                <dd className="mt-1 text-[11px] leading-tight text-fg-subtle">{s.label}</dd>
              </Glass>
            ))}
          </dl>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <DataLabel kind="sourced" text="TAM · SAM sourced" />
            <DataLabel kind="projected" text="SOM projected" />
          </div>

          <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-2 flex items-baseline justify-between text-xs">
              <span className="flex items-center gap-2 text-fg-muted">
                RSC remediation completed <DataLabel kind="sourced" text="RSC 2025" />
              </span>
              <span className="font-mono text-amber">
                {MARKET.gap.completed}/{MARKET.gap.total} · {gapPct}%
              </span>
            </div>
            <ProgressBar value={gapPct} tint="amber" label="Share of RSC factories with completed safety remediation" />
            <p className="mt-3 text-xs leading-relaxed text-fg-muted">
              <span className="font-semibold text-white">Market gap:</span> {MARKET.gap.note}
            </p>
          </div>
        </Glass>

        <Glass as="article" tint="teal" className="p-6" aria-labelledby="g-h">
          <h3 id="g-h" className="text-center text-xl text-white">Go-to-market</h3>
          <div className="hairline my-5" />
          <ol className="space-y-5">
            {GO_TO_MARKET.map((g, i) => (
              <li key={g.title} className="flex gap-3">
                <span className="font-mono text-sm text-teal">0{i + 1}</span>
                <div>
                  <p className="font-medium text-white">{g.title}</p>
                  <p className="mt-1 text-sm text-fg-muted">{g.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Glass>
      </div>
    </section>
  );
}
