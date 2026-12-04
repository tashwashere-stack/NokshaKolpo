import { Glass } from "@/components/ui/Glass";
import { DataLabel } from "@/components/ui/DataLabel";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { FloorPlan } from "@/components/planner/FloorPlan";
import { MOCK_LAYOUTS } from "@/lib/planner/mockLayouts";
import { FLOW_STEPS, PROJECT, VALUE_PILLARS } from "@/lib/content";

export function Solution() {
  const preview = MOCK_LAYOUTS[0]!;
  return (
    <section id="solution" aria-labelledby="solution-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading id="solution-title" eyebrow="02 · Solution" title="Solution & 3-step user flow" description={PROJECT.summary} />
          <ol className="space-y-4">
            {FLOW_STEPS.map((s) => (
              <Glass as="li" key={s.n} interactive className="flex items-start gap-5 p-5">
                <span className="font-display text-4xl font-semibold leading-none text-white">{s.n}</span>
                <span className="border-l border-white/15 pl-5">
                  <span className="block font-display text-lg text-white">{s.title}</span>
                  <span className="mt-1 block text-sm text-fg-muted">{s.body}</span>
                </span>
              </Glass>
            ))}
          </ol>
        </div>

        <div>
          <SectionHeading eyebrow="03 · Value" title="Unique value proposition" />
          <p className="eyebrow text-sky">Our unique value</p>
          <p className="mt-2 font-display text-xl text-white">Optimize industrial space without compromising worker safety.</p>
          <p className="mt-2 text-sm text-fg-muted">
            An intelligent platform that transforms factory requirements into optimized layouts, automated safety evaluations, and
            predictive evacuation insights.
          </p>
          <ul className="mt-6 space-y-3">
            {VALUE_PILLARS.map((v) => (
              <Glass as="li" key={v.title} tint={v.tint} className="flex items-center gap-4 rounded-xl px-4 py-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white">
                  <Icon name={v.icon} className="h-4 w-4" />
                </span>
                <span className="eyebrow text-[0.8rem] text-white">{v.title}</span>
              </Glass>
            ))}
          </ul>

          <Glass tint="teal" className="mt-6 p-4">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="flex items-center gap-2">
                <span className="eyebrow text-teal">2D floor-plan engine preview</span>
                <DataLabel kind="illustrative" />
              </span>
              <span className="flex gap-4 text-fg-subtle">
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-teal" /> Exit path
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm border border-sky bg-sky/20" /> Zones
                </span>
              </span>
            </div>
            <FloorPlan
              layout={preview}
              inputs={{ width: 60, length: 40, exits: 4 }}
              layers={{ labels: false }}
              title="Preview of a generated floor plan with zones and evacuation paths"
            />
            <div className="mt-4 flex justify-end">
              <ButtonLink href="/planner/" size="sm" variant="glass">
                Open interactive planner <Icon name="arrow" className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          </Glass>
        </div>
      </div>
    </section>
  );
}
