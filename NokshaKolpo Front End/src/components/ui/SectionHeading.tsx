import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SectionHeading({
  eyebrow,
  title,
  aside,
  description,
  id,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  aside?: ReactNode;
  description?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <header className={cn("mb-10", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="eyebrow mb-3 text-cyan">{eyebrow}</p>}
          <h2 id={id} className="text-3xl font-semibold text-white sm:text-4xl">
            {title}
          </h2>
        </div>
        {aside && <div className="text-sm text-fg-muted">{aside}</div>}
      </div>
      <div className="hairline mt-5" />
      {description && <p className="mt-5 max-w-2xl text-fg-muted">{description}</p>}
    </header>
  );
}
