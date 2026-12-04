import { BrandLogo } from "@/components/ui/BrandLogo";
import { DataLabel } from "@/components/ui/DataLabel";

export function SiteFooter() {
  return (
    <footer className="relative mx-auto mt-24 max-w-6xl px-6 pb-12">
      <div className="hairline mb-8" />
      <div className="flex flex-col gap-4 text-sm text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
        <p className="flex flex-wrap items-center gap-x-2">
          <BrandLogo size={24} decorative className="h-6 w-6" />
          <span className="font-display text-fg">NokshaKolpo</span> by <em className="text-fg-muted">The Dependants</em> · Aethermind 2026 ·
          Category 2.5 · SDG 8.8
        </p>
        <p>
          Open source under the{" "}
          <a className="underline decoration-white/30 underline-offset-4 hover:text-fg" href="https://opensource.org/license/mit">
            MIT License
          </a>
          .
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 text-xs text-fg-subtle sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-2xl leading-relaxed">
          <span className="text-fg-muted">About the numbers:</span> this is a Round 1 static frontend mockup. Layouts, safety scores, egress
          times and planner results are <DataLabel kind="illustrative" className="mx-0.5 align-middle" /> mock data. Pricing, unit economics,
          SOM and benchmarks are <DataLabel kind="projected" className="mx-0.5 align-middle" /> figures, not achieved results. Market figures
          marked <DataLabel kind="sourced" className="mx-0.5 align-middle" /> cite BBS and RSC (2025).
        </p>
        <p className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[var(--color-line)] bg-white/[0.03] px-3 py-1.5">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#d97757]" fill="currentColor" aria-hidden="true">
            <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
          </svg>
          <span>
            Frontend built with the help of{" "}
            <a href="https://claude.com/claude-code" className="text-fg underline decoration-white/30 underline-offset-4 hover:text-white">
              Anthropic&apos;s Claude Code
            </a>
          </span>
        </p>
      </div>
    </footer>
  );
}
