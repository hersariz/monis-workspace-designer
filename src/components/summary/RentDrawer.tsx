"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Truck, X } from "lucide-react";
import { BillingToggle } from "@/components/configurator/BillingToggle";
import { WorkspaceStage } from "@/components/workspace/WorkspaceStage";
import {
  buildLineItems,
  cycleTotal,
  effectiveWeeklyRate,
  formatPrice,
  monthlySaving,
} from "@/lib/config";
import type { BillingCycle, WorkspaceConfig } from "@/lib/types";

export function RentDrawer({
  config,
  open,
  onClose,
  onBillingChange,
}: {
  config: WorkspaceConfig;
  open: boolean;
  onClose: () => void;
  onBillingChange: (billing: BillingCycle) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    restoreFocusTo.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      // Keep Tab inside the dialog: the page behind it is inert while open.
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreFocusTo.current?.focus();
    };
  }, [open, onClose]);

  const items = buildLineItems(config);
  const total = cycleTotal(config);
  const saving = monthlySaving(config);
  const perWeek = effectiveWeeklyRate(config);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rent-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-surface shadow-panel sm:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <h2 id="rent-title" className="font-display text-xl">
                  Your workspace
                </h2>
                <p className="text-xs text-muted">
                  {items.length} line{items.length === 1 ? "" : "s"} · delivered and set up
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close summary"
                className="-m-1 rounded-full p-1 text-muted transition-colors hover:text-ink"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="border-b border-line bg-canvas">
                <WorkspaceStage config={config} compact />
              </div>

              <div className="px-5 py-4">
                <BillingToggle value={config.billing} onChange={onBillingChange} />

                <ul className="mt-4 flex flex-col divide-y divide-line">
                  {items.map((item) => (
                    <li key={item.key} className="flex items-baseline gap-3 py-2.5">
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-1.5">
                          <span className="truncate text-sm text-ink">{item.label}</span>
                          {item.quantity > 1 ? (
                            <span className="shrink-0 text-xs text-muted">
                              ×{item.quantity}
                            </span>
                          ) : null}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {item.detail}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm tabular-nums text-ink">
                        {formatPrice(
                          (config.billing === "weekly"
                            ? item.weeklyPrice
                            : item.monthlyPrice) * item.quantity,
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex items-baseline justify-between border-t border-line-strong pt-3">
                  <span className="text-sm font-medium">
                    Total per {config.billing === "weekly" ? "week" : "month"}
                  </span>
                  <span className="text-xl font-semibold tabular-nums">
                    {formatPrice(total)}
                  </span>
                </div>

                <p className="mt-1 text-right text-xs text-muted">
                  {config.billing === "monthly"
                    ? `≈ ${formatPrice(perWeek)}/week` +
                      (saving !== null ? ` · saves ${formatPrice(saving)} a month` : "")
                    : "Billed weekly, cancel or extend any time"}
                </p>

                <p className="mt-4 flex items-start gap-2 rounded-card bg-accent-soft px-3 py-2.5 text-xs leading-relaxed text-ink">
                  <Truck size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <span>
                    Delivery, setup and pickup are included. Monis delivers across Bali the
                    next day.
                  </span>
                </p>
              </div>
            </div>

            <div className="border-t border-line px-5 py-4">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                onClick={onClose}
              >
                <Check size={16} aria-hidden />
                Continue to checkout
              </button>
              <p className="mt-2 text-center text-[11px] leading-relaxed text-muted">
                Demo build — this is where the setup would be handed to the Monis rental
                checkout. Nothing is charged.
              </p>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
