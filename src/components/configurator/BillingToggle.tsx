"use client";

import { cn } from "@/lib/cn";
import type { BillingCycle } from "@/lib/types";

const OPTIONS: { value: BillingCycle; label: string; hint: string }[] = [
  { value: "weekly", label: "Weekly", hint: "Good for a short project" },
  { value: "monthly", label: "Monthly", hint: "Better rate for a longer stay" },
];

export function BillingToggle({
  value,
  onChange,
}: {
  value: BillingCycle;
  onChange: (billing: BillingCycle) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Billing cycle" className="flex gap-1 rounded-full border border-line bg-sunk p-1">
      {OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            title={option.hint}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              selected ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
