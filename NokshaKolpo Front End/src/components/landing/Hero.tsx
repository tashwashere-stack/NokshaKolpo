import { Glass } from "@/components/ui/Glass";
import { ButtonLink } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Icon } from "@/components/ui/Icon";
import { PROJECT } from "@/lib/content";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
      <div className="text-center">
        <h1 id="hero-title" className="animate-fade-up text-5xl font-semibold text-white sm:text-7xl">
          {PROJECT.name}
        </h1>
        <p className="mx-auto mt-5 max-w-xl animate-fade-up text-lg text-fg-muted [animation-delay:80ms]">{PROJECT.tagline}</p>
      </div>

      <div className="mt-12 grid items-center gap-8 md:grid-cols-[1fr_auto_1fr]">
        <Glass tint="teal" className="order-2 p-5 text-center md:order-1 md:text-right">
          <p className="eyebrow text-teal">Category {PROJECT.category.code}</p>
          <p className="mt-2 font-display text-lg text-white">{PROJECT.category.name}</p>
        </Glass>

        <div className="order-1 mx-auto md:order-2">
          <BrandLogo size={320} priority className="h-64 w-64 sm:h-80 sm:w-80" />
        </div>

        <Glass tint="violet" className="order-3 p-5 text-center md:text-left">
          <p className="eyebrow text-lavender">SDG {PROJECT.sdg.code}</p>
          <p className="mt-2 font-display text-lg text-white">{PROJECT.sdg.name}</p>
        </Glass>
      </div>

      <div className="mt-12 flex flex-col items-center gap-6">
        <p className="font-display text-xl text-white">
          The <em className="font-medium italic">Dependants</em>
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/planner/" size="lg">
            Generate a safe layout <Icon name="arrow" className="h-4 w-4" />
          </ButtonLink>
          <ButtonLink href="/#solution" size="lg" variant="glass">
            See how it works
          </ButtonLink>
        </div>
      </div>
      <div className="hairline mt-16" />
    </section>
  );
}
