"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, ShoppingCart } from "lucide-react";
import { useCart } from "./cart-provider";
import { BurgerOutlineIcon } from "./icons";
import { ModalDialog } from "./modal-dialog";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { totalCount, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.04] bg-[#0b0b0d]/80 backdrop-blur-md">
      <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:h-24 lg:px-12">
        {/* Brand Logo */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-white transition hover:opacity-95"
        >
          <BurgerOutlineIcon className="h-10 w-10 text-orange-500" />
          <span className="text-[1.7rem] font-extrabold tracking-tight">
            Griddle
          </span>
        </Link>

        {/* Primary Desktop Navigation */}
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-10 text-[15px] font-medium">
            {NAV_LINKS.map((link) => {
              const isCurrent =
                link.href === "/"
                  ? pathname === "/"
                  : link.href === "/menu"
                    ? pathname.startsWith("/menu")
                    : false;

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isCurrent ? "page" : undefined}
                    className="nav-link"
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Actions: Cart + Order Now + Mobile Trigger */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping cart (${totalCount} items)`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/70 text-zinc-200 transition hover:border-orange-500/60 hover:text-white"
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[11px] font-extrabold text-zinc-950">
              {totalCount}
            </span>
          </button>

          <Link
            href="/menu"
            className="hidden min-h-12 items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-extrabold text-zinc-950 transition hover:bg-orange-400 sm:inline-flex"
          >
            <span>Order Now</span>
            <ArrowRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/70 text-zinc-200 md:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Modal */}
      <ModalDialog
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Griddle Navigation"
        maxWidthClass="max-w-sm"
      >
        <nav aria-label="Mobile Primary">
          <ul className="space-y-2">
            {NAV_LINKS.map((link) => {
              const isCurrent =
                link.href === "/"
                  ? pathname === "/"
                  : link.href === "/menu"
                    ? pathname.startsWith("/menu")
                    : false;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`flex min-h-12 items-center rounded-xl px-4 text-base font-semibold transition ${
                      isCurrent
                        ? "bg-orange-500/15 text-orange-400"
                        : "text-zinc-200 hover:bg-zinc-800/60"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 border-t border-zinc-800 pt-5">
            <Link
              href="/menu"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-extrabold text-zinc-950"
            >
              <span>Order Now</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </ModalDialog>
    </header>
  );
}
