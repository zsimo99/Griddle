import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth-actions";
import { BurgerOutlineIcon } from "@/components/icons";
import { MobileNav, SidebarNav } from "./sidebar-nav";
import { ToastProvider } from "./toast";

function Brand() {
  return (
    <Link href="/admin" className="inline-flex items-center gap-2.5 text-white">
      <BurgerOutlineIcon className="h-8 w-8 text-brand" />
      <span className="font-display text-xl font-extrabold tracking-tight">Griddle</span>
      <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-zinc-300 uppercase">
        Admin
      </span>
    </Link>
  );
}

function SignOutButton({ compact = false }: { compact?: boolean }) {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        aria-label="Sign out"
        className={`inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium text-zinc-400 transition hover:bg-white/10 hover:text-white ${
          compact ? "h-10 w-10" : "h-9 w-9"
        }`}
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}

export function AdminShell({
  username,
  counts,
  children,
}: {
  username: string;
  counts: Record<string, number>;
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-1 bg-ink">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col p-5 lg:flex">
          <div className="px-2 pt-1 pb-8">
            <Brand />
          </div>

          <p className="mb-2 px-3 font-mono text-[10px] tracking-[0.2em] text-zinc-600 uppercase">Manage</p>
          <SidebarNav counts={counts} />

          <p className="mt-8 mb-2 px-3 font-mono text-[10px] tracking-[0.2em] text-zinc-600 uppercase">Website</p>
          <Link
            href="/"
            target="_blank"
            rel="noopener"
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </span>
            View live site
          </Link>

          <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-display text-lg font-extrabold text-ink uppercase">
              {username.slice(0, 1)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{username}</p>
              <p className="text-xs text-zinc-500">Administrator</p>
            </div>
            <SignOutButton />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col lg:py-3 lg:pr-3">
          {/* Mobile top bar */}
          <header className="sticky top-0 z-30 bg-ink lg:hidden">
            <div className="flex h-16 items-center justify-between px-4">
              <Brand />
              <SignOutButton compact />
            </div>
            <MobileNav />
          </header>

          <main className="flex-1 bg-paper text-ink lg:rounded-[28px]">
            <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
              {children}
            </div>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
