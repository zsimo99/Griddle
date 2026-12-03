import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { BurgerOutlineIcon } from "@/components/icons";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin Sign In — Griddle",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin");

  return (
    <div className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-orange-500/15 blur-[140px]"
      />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/10">
            <BurgerOutlineIcon className="h-10 w-10 text-orange-500" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white">
            Griddle <span className="text-orange-500">Admin</span>
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Sign in to manage the menu, categories and deals.
          </p>
        </div>

        <div className="rounded-3xl border border-zinc-800/90 bg-[#131316]/90 p-6 shadow-2xl shadow-black/60 backdrop-blur sm:p-8">
          <LoginForm />
          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500/80" aria-hidden="true" />
            Secured with a signed JWT access token
          </p>
        </div>

        <Link
          href="/"
          className="mx-auto mt-6 flex w-fit items-center gap-1.5 text-sm font-medium text-zinc-400 transition hover:text-orange-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to website
        </Link>
      </div>
    </div>
  );
}
