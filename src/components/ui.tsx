import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Small mono label with a leading dash: "—— THE MENU" */
export function Eyebrow({
  children,
  tone = "brand",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "brand" | "light" | "dark";
  className?: string;
}) {
  const color =
    tone === "brand" ? "text-brand" : tone === "light" ? "text-white/80" : "text-ink/70";
  return (
    <p
      className={`flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.22em] uppercase sm:text-xs ${color} ${className}`}
    >
      <span aria-hidden="true" className="h-px w-8 bg-current" />
      {children}
    </p>
  );
}

/** Thin caption strip that closes a section: "GRIDDLE · REAL FOOD ........ WHY GRIDDLE" */
export function SectionStrip({
  left,
  right,
  tone = "dark",
}: {
  left: string;
  right: string;
  tone?: "dark" | "light";
}) {
  return (
    <div
      className={`mt-20 flex items-center justify-between gap-4 border-t pt-5 font-mono text-[10px] tracking-[0.2em] uppercase sm:text-[11px] ${
        tone === "dark" ? "border-line text-zinc-500" : "border-ink/15 text-ink/50"
      }`}
    >
      <span>{left}</span>
      <span>{right}</span>
    </div>
  );
}

type ButtonVariant = "primary" | "ghost" | "dark" | "outline-dark";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-brand text-ink hover:bg-brand-bright",
  ghost: "border border-white/25 text-white hover:border-white/60 hover:bg-white/5",
  dark: "bg-ink text-white hover:bg-black",
  "outline-dark": "border border-ink/25 text-ink hover:border-ink hover:bg-ink/5",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-12 items-center gap-2.5 rounded-full px-6 text-sm font-semibold transition ${VARIANTS[variant]} ${className}`}
    >
      {children}
      <ArrowRight
        className="h-4 w-4 transition group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}
