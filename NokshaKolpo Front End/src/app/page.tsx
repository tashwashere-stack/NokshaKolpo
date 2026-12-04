import { Hero } from "@/components/landing/Hero";
import { ProblemMarket } from "@/components/landing/ProblemMarket";
import { Solution } from "@/components/landing/Solution";
import { Architecture } from "@/components/landing/Architecture";
import { Business } from "@/components/landing/Business";
import { Metrics } from "@/components/landing/Metrics";
import { Glass } from "@/components/ui/Glass";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProblemMarket />
      <Solution />
      <Architecture />
      <Business />
      <Metrics />
      <section aria-labelledby="cta-title" className="mx-auto max-w-6xl px-6 py-16">
        <Glass tint="teal" strong className="flex flex-col items-center gap-5 px-6 py-12 text-center">
          <h2 id="cta-title" className="text-3xl font-semibold text-white">
            See a factory floor re-planned in under a minute.
          </h2>
          <p className="max-w-xl text-fg-muted">
            Enter a footprint and headcount, compare ranked candidate layouts, review the compliance checklist and watch the evacuation run.
          </p>
          <ButtonLink href="/planner/" size="lg">
            Launch the planner <Icon name="arrow" className="h-4 w-4" />
          </ButtonLink>
        </Glass>
      </section>
    </>
  );
}
