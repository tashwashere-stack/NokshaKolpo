import { Glass } from "@/components/ui/Glass";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ARCHITECTURE } from "@/lib/content";

function Card({ item }: { item: (typeof ARCHITECTURE)[number] }) {
  return (
    <div className="flex flex-col">
      <Glass tint="violet" interactive className="flex-1 rounded-[1.75rem] rounded-br-[3rem] p-6">
        <h3 className="text-center text-lg text-lavender">{item.title}</h3>
        <ul className="mx-auto mt-4 w-fit list-disc space-y-1.5 pl-5 text-fg marker:text-lavender">
          {item.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </Glass>
      <p className="mt-3 text-center font-medium text-cyan">{item.stack}</p>
    </div>
  );
}

export function Architecture() {
  const [geometry, frontend, ai] = ARCHITECTURE;
  return (
    <section id="architecture" aria-labelledby="arch-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
      <SectionHeading id="arch-title" eyebrow="04 · Technology" title="Technical architecture" />
      <div className="grid items-center gap-8 md:grid-cols-[1fr_auto_1fr]">
        <Card item={geometry!} />
        <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-full border border-cyan/40 bg-[radial-gradient(circle_at_30%_25%,rgba(63,224,208,0.55),rgba(20,90,140,0.55)_60%,rgba(10,30,90,0.7))] text-center shadow-[0_0_60px_-10px_rgba(63,224,208,0.6),inset_0_1px_0_rgba(255,255,255,0.3)]">
          <p className="font-display text-xl leading-tight text-white">
            Python
            <br />
            <span className="text-base">&amp;</span>
            <br />
            FastAPI
          </p>
        </div>
        <Card item={frontend!} />
      </div>
      <div className="mx-auto mt-8 max-w-sm">
        <Card item={ai!} />
      </div>
      <p className="mt-8 text-center text-xs text-fg-subtle">
        Round 1 ships the interactive frontend only. The FastAPI geometry engine and ML services are built in the Dec 11–20 build window.
      </p>
    </section>
  );
}
