"use client";

import type { ReactNode } from "react";
import { Glass } from "@/components/ui/Glass";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getTier, type TierId } from "@/lib/tiers";
import { useTier } from "@/lib/useTier";

/**
 * Renders children read-only behind a tinted-glass lock when the simulated account lacks access.
 * The locked content is marked inert so it can't be focused or operated.
 */
export function TierLock({
  locked,
  title,
  description,
  upgradeTo,
  children,
}: {
  locked: boolean;
  title: string;
  description: ReactNode;
  upgradeTo: ReadonlyArray<TierId>;
  children: ReactNode;
}) {
  const [current, setTier] = useTier();
  if (!locked) return <>{children}</>;
  const options = upgradeTo.map(getTier);

  return (
    <div className="relative min-h-[36rem]">
      <div inert aria-hidden="true" className="pointer-events-none select-none opacity-60 blur-[1.5px] saturate-50">
        {children}
      </div>
      <div className="absolute inset-0 p-4 pt-10 sm:pt-16">
        <Glass strong tint="violet" role="region" aria-labelledby="lock-title" className="sticky top-28 mx-auto w-full max-w-md p-6 text-center sm:p-8">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-line)] bg-white/5 text-lavender">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 118 0v3" />
            </svg>
          </span>
          <h3 id="lock-title" className="mt-4 text-xl text-white">
            {title}
          </h3>
          <p className="mt-2 text-sm text-fg-muted">{description}</p>
          <p className="mt-3 text-xs text-fg-subtle">
            Current plan: <span className="text-fg">{getTier(current).name}</span>
          </p>
          <ul className="mt-5 space-y-2">
            {options.map((t, i) => (
              <li key={t.id}>
                <Button className="w-full" variant={i === 0 ? "primary" : "glass"} onClick={() => setTier(t.id)}>
                  Upgrade to {t.name}
                  <span className="hidden sm:inline">· {`${t.price} ${t.priceNote}`}</span>
                  <Icon name="arrow" className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-center gap-3 text-xs text-fg-subtle">
            <span>Demo upgrade: switches the simulated account, no payment.</span>
          </div>
          <ButtonLink href="/#pricing" variant="ghost" size="sm" className="mt-2">
            Compare plans
          </ButtonLink>
        </Glass>
      </div>
    </div>
  );
}
