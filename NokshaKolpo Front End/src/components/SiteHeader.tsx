"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ButtonLink } from "@/components/ui/Button";
import { TierSelect } from "@/components/tier/TierSwitcher";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/#problem", label: "Problem" },
  { href: "/#solution", label: "Solution" },
  { href: "/#architecture", label: "Architecture" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#metrics", label: "Metrics" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <nav
        aria-label="Primary"
        className={cn(
          "glass mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 py-2 transition-shadow [--glass-blur:20px]",
          scrolled && "glass-strong",
        )}
      >
        <Link href="/" className="flex items-center gap-2.5 rounded-full pr-2" aria-label="NokshaKolpo home">
          <BrandLogo size={32} decorative priority className="h-8 w-8" />
          <span className="font-display text-lg font-semibold text-white">NokshaKolpo</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="rounded-full px-3 py-1.5 text-sm text-fg-muted transition-colors hover:bg-white/5 hover:text-white">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <TierSelect className="hidden lg:flex" />
          <span className="hidden sm:block">
            <ButtonLink href="/planner/" size="sm" variant={pathname?.startsWith("/planner") ? "glass" : "primary"}>
              {pathname?.startsWith("/planner") ? "Planner open" : "Try the planner"}
            </ButtonLink>
          </span>
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-fg-muted hover:bg-white/5 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-nav" className="glass glass-strong mx-auto mt-2 max-w-6xl p-2 md:hidden">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-2.5 text-fg-muted hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 px-4 py-2.5 lg:hidden">
              <span className="text-sm text-fg-muted">Simulated account</span>
              <TierSelect />
            </li>
            <li className="p-2 sm:hidden">
              <ButtonLink href="/planner/" className="w-full">
                Try the planner
              </ButtonLink>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
