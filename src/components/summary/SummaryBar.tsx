"use client";

import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { cycleTotal, formatPrice, itemCount, monthlySaving } from "@/lib/config";
import type { WorkspaceConfig } from "@/lib/types";

/**
 * Always on screen, so the running cost and the way out are never more than a
 * glance away — on mobile it is the only persistent control.
 */
export function SummaryBar({
  config,
  onOpen,
}: {
  config: WorkspaceConfig;
  onOpen: () => void;
}) {
  const total = cycleTotal(config);
  const count = itemCount(config);
  const saving = monthlySaving(config);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1400px] items-center gap-3 px-4 py-3 md:px-6">
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline gap-1.5">
            <span className="text-lg font-semibold tabular-nums">
              {formatPrice(total)}
            </span>
            <span className="text-sm text-muted">
              /{config.billing === "weekly" ? "week" : "month"}
            </span>
          </p>
          <p className="truncate text-xs text-muted">
            {count} item{count === 1 ? "" : "s"}
            {saving !== null && config.billing === "monthly"
              ? ` · saves ${formatPrice(saving)} vs weekly`
              : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpen}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white",
            "transition-colors hover:bg-accent-hover",
          )}
        >
          Rent this setup
          <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
}
