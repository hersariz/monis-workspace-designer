"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/config";
import type { BillingCycle, Product } from "@/lib/types";

type OptionCardProps = {
  product: Product<string>;
  billing: BillingCycle;
  selected: boolean;
  onSelect: () => void;
  /** Radios pick one of a set; checkboxes add or remove independently. */
  role: "radio" | "checkbox";
  /** Shown as "x2" when more than one of this item is in the setup. */
  quantity?: number;
  disabled?: boolean;
  disabledReason?: string;
};

export function OptionCard({
  product,
  billing,
  selected,
  onSelect,
  role,
  quantity,
  disabled = false,
  disabledReason,
}: OptionCardProps) {
  const price = billing === "weekly" ? product.weeklyPrice : product.monthlyPrice;
  const unit = billing === "weekly" ? "/wk" : "/mo";
  const onSale = billing === "weekly" && product.listWeeklyPrice !== undefined;

  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "group flex w-full items-start gap-3 rounded-card border p-3 text-left transition-[border-color,background-color,box-shadow] duration-200",
        selected
          ? "border-accent bg-accent-soft shadow-lift"
          : "border-line bg-surface",
        !selected && !disabled && "hover:border-line-strong hover:bg-sunk",
        disabled && "cursor-not-allowed opacity-55",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate text-sm font-medium text-ink">{product.name}</span>
            {quantity && quantity > 1 ? (
              <span className="shrink-0 rounded bg-accent px-1 text-[10px] font-semibold leading-4 text-white">
                ×{quantity}
              </span>
            ) : null}
          </span>

          <span className="flex shrink-0 items-baseline gap-1.5 text-xs tabular-nums">
            {onSale ? (
              <span className="text-muted line-through">
                {formatPrice(product.listWeeklyPrice!)}
              </span>
            ) : null}
            <span className={selected ? "font-medium text-accent" : "text-ink"}>
              {formatPrice(price)}
              <span className="font-normal text-muted">{unit}</span>
            </span>
          </span>
        </span>

        <span className="mt-0.5 block text-xs leading-relaxed text-muted">
          {disabled && disabledReason ? disabledReason : product.detail}
        </span>
      </span>

      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center border transition-colors",
          role === "radio" ? "rounded-full" : "rounded",
          selected
            ? "border-accent bg-accent text-white"
            : "border-line-strong text-transparent",
        )}
      >
        <Check size={11} strokeWidth={3} />
      </span>
    </button>
  );
}
