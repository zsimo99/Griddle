"use client";

import { useId } from "react";

export const inputClass =
  "w-full rounded-xl border border-ink/12 bg-white px-4 text-[15px] text-ink placeholder-ink/35 outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="fade-up flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-brand-deep uppercase">
          <span aria-hidden="true" className="h-px w-6 bg-current" />
          {eyebrow}
        </p>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{title}</h1>
        {description ? <p className="mt-2 max-w-xl text-ink/55">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {hint ? <span className="text-xs text-ink/45">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white p-4">
      <div>
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {description ? <p className="mt-0.5 text-xs text-ink/50">{description}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-brand" : "bg-ink/15"}`}
      >
        <span
          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}

export const QUICK_DISCOUNTS = [0, 10, 15, 20, 25, 30, 50];

export function DiscountPicker({
  value,
  onChange,
  label = "Discount",
}: {
  value: number;
  onChange: (v: number) => void;
  label?: string;
}) {
  const id = useId();
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <span
          className={`font-display text-2xl font-extrabold tabular-nums ${
            value > 0 ? "text-brand-deep" : "text-ink/30"
          }`}
        >
          {value > 0 ? `−${value}%` : "None"}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={90}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-3 w-full"
      />
      <div className="mt-3 flex flex-wrap gap-1.5">
        {QUICK_DISCOUNTS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => onChange(d)}
            aria-pressed={value === d}
            className={`min-h-8 rounded-full px-3 font-mono text-xs transition ${
              value === d ? "bg-ink text-white" : "bg-ink/5 text-ink/70 hover:bg-ink/10"
            }`}
          >
            {d === 0 ? "Off" : `${d}%`}
          </button>
        ))}
      </div>
    </div>
  );
}
