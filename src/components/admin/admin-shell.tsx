import Link from "next/link";
import { ExternalLink, LogOut, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/app/actions/auth-actions";
import { BurgerOutlineIcon } from "@/components/icons";

export function AdminShell({
  username,
  children,
}: {
  username: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-[#09090b]">
      <header className="sticky top-0 z-40 border-b border-zinc-900 bg-[#0b0b0d]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <Link href="/admin" className="inline-flex items-center gap-2.5 text-white">
            <BurgerOutlineIcon className="h-8 w-8 text-orange-500" />
            <span className="text-xl font-extrabold tracking-tight">Griddle</span>
            <span className="rounded-md border border-orange-500/40 bg-orange-500/10 px-2 py-0.5 text-[11px] font-bold tracking-wider text-orange-400 uppercase">
              Admin
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener"
              className="hidden min-h-10 items-center gap-2 rounded-xl border border-zinc-800 px-3.5 text-sm font-semibold text-zinc-300 transition hover:border-zinc-700 hover:text-white sm:inline-flex"
            >
              View site
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <span className="hidden items-center gap-2 rounded-xl bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-zinc-200 md:inline-flex">
              <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              {username}
            </span>

            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-500/10 px-3.5 text-sm font-bold text-orange-400 transition hover:bg-orange-500/20"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
