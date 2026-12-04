import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "glass" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background,border-color,color,box-shadow,transform] duration-200 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98] select-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary:
    "text-ink-950 bg-[linear-gradient(110deg,#ede9fe,#c4b5fd_45%,#38bdf8)] shadow-[0_10px_30px_-12px_rgba(124,58,237,0.8),inset_0_1px_0_rgba(255,255,255,0.6)] hover:shadow-[0_14px_36px_-10px_rgba(56,189,248,0.7),inset_0_1px_0_rgba(255,255,255,0.6)]",
  glass:
    "glass glass-hover text-fg [--glass-blur:12px] hover:text-white",
  ghost: "text-fg-muted hover:text-fg hover:bg-white/5",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3.5 text-sm",
  md: "h-10 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

type CommonProps = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...rest} />;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: CommonProps & { href: string }) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], className)}>
      {children}
    </Link>
  );
}
