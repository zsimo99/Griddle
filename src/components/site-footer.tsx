import Link from "next/link";
import { BurgerOutlineIcon } from "./icons";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-900 bg-[#09090b] py-10">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-6 px-4 sm:px-8 lg:flex-row lg:px-12">
        {/* Left Brand + Links */}
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <Link href="/" className="inline-flex items-center gap-2.5 text-white">
            <BurgerOutlineIcon className="h-8 w-8 text-orange-500" />
            <span className="text-xl font-extrabold tracking-tight">
              Griddle
            </span>
          </Link>

          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-zinc-800 sm:inline-block"
          />

          <nav aria-label="Footer">
            <ul className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-zinc-300">
              <li>
                <Link href="/" className="transition hover:text-orange-400">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="transition hover:text-orange-400">
                  Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="transition hover:text-orange-400"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="transition hover:text-orange-400"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Social Icons + Copyright */}
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
          <div className="flex items-center gap-4 text-zinc-300">
            <a
              href="#instagram"
              aria-label="Griddle on Instagram"
              className="transition hover:text-orange-400"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
                className="h-5 w-5"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
            </a>
            <a
              href="#x"
              aria-label="Griddle on X"
              className="transition hover:text-orange-400"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="h-5 w-5"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="#facebook"
              aria-label="Griddle on Facebook"
              className="transition hover:text-orange-400"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="h-5 w-5"
              >
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V5c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.5v3h2.6v8h3.4z" />
              </svg>
            </a>
            <a
              href="#youtube"
              aria-label="Griddle on YouTube"
              className="transition hover:text-orange-400"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="h-5 w-5"
              >
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
              </svg>
            </a>
          </div>

          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} Griddle. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
