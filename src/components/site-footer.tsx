import Link from "next/link";
import { BurgerOutlineIcon } from "./icons";

const SOCIALS = [
  {
    label: "Instagram",
    href: "#instagram",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="h-5 w-5">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "#x",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "#facebook",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V5c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.6v8h3.4z" />
      </svg>
    ),
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-20 pb-10 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <BurgerOutlineIcon className="h-9 w-9 text-brand" />
              <span className="font-display text-3xl font-extrabold tracking-tight">Griddle</span>
            </Link>
            <p className="mt-5 max-w-xs leading-relaxed text-zinc-400">
              Good food. Great mood. Smash burgers and more, seared fresh every day.
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">Explore</p>
            <ul className="mt-5 space-y-3 text-zinc-300">
              <li><Link href="/" className="transition hover:text-brand">Home</Link></li>
              <li><Link href="/menu" className="transition hover:text-brand">Menu</Link></li>
              <li><Link href="/#about" className="transition hover:text-brand">Our story</Link></li>
              <li><Link href="/#contact" className="transition hover:text-brand">Find us</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">Visit</p>
            <ul className="mt-5 space-y-3 text-zinc-300">
              <li>248 West Flame Ave, Downtown</li>
              <li>Every day · 11:00 – 23:30</li>
              <li>(555) 234-8890</li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">Follow</p>
            <ul className="mt-5 flex gap-3">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    aria-label={`Griddle on ${s.label}`}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-zinc-300 transition hover:border-brand hover:text-brand"
                  >
                    {s.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="mt-20 font-display text-[22vw] leading-[0.8] font-extrabold tracking-tighter text-white/[0.04] select-none lg:text-[16rem]"
        >
          Griddle
        </p>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-line pt-6 font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase sm:flex-row sm:text-[11px]">
          <span>© {new Date().getFullYear()} Griddle. All rights reserved.</span>
          <span>Good food · Great mood</span>
        </div>
      </div>
    </footer>
  );
}
