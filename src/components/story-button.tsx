"use client";

import { useState } from "react";
import { Flame, Play, Sparkles, UtensilsCrossed } from "lucide-react";
import { ModalDialog } from "./modal-dialog";

export function StoryButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex min-h-12 items-center gap-3 rounded-full pr-3 text-sm font-semibold text-white transition hover:text-[#ff8533]"
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/[0.04] transition group-hover:border-[#f2741f] group-hover:bg-[#f2741f]/15">
          <Play
            className="h-3.5 w-3.5 translate-x-0.5 fill-current"
            aria-hidden="true"
          />
        </span>
        <span>Watch Our Story</span>
      </button>

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Born on a Cast-Iron Griddle"
        subtitle="How a neighborhood smash-burger stand became the city's favorite late-night kitchen"
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-5">
          <div className="relative overflow-hidden rounded-xl border border-[#292932]">
            <img
              src="/images/hero-burger.jpg"
              alt="Freshly seared double cheeseburger on a dark wood board"
              width={640}
              height={400}
              loading="lazy"
              className="h-56 w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <p className="absolute bottom-3 left-4 text-xs font-bold tracking-widest uppercase text-[#ff8533]">
              Est. 2019 • 450°F Cast-Iron Sear
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[#c4c4ce]">
            Every burger at <strong className="text-white">Griddle</strong>{" "}
            starts with freshly ground prime chuck pressed thin onto seasoned
            steel so the edges caramelize into lacy, crispy perfection while
            locking every drop of juice inside.
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#25252e] bg-[#101013] p-3.5">
              <Flame className="h-5 w-5 text-[#f2741f]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-white">Seared to Order</p>
              <p className="mt-1 text-xs text-[#9595a1]">
                Never heat-lamped. Pressed the moment your ticket hits the rail.
              </p>
            </div>
            <div className="rounded-xl border border-[#25252e] bg-[#101013] p-3.5">
              <UtensilsCrossed
                className="h-5 w-5 text-[#f2741f]"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-bold text-white">Daily Brioche</p>
              <p className="mt-1 text-xs text-[#9595a1]">
                Artisan sesame potato-brioche buns delivered warm every morning.
              </p>
            </div>
            <div className="rounded-xl border border-[#25252e] bg-[#101013] p-3.5">
              <Sparkles className="h-5 w-5 text-[#f2741f]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-white">House Sauces</p>
              <p className="mt-1 text-xs text-[#9595a1]">
                Smoky secret burger relish, roasted garlic aioli & hot honey.
              </p>
            </div>
          </div>
        </div>
      </ModalDialog>
    </>
  );
}
