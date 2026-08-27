"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";
import type { Category } from "@/lib/types";

const TABS: { id: Category; label: string }[] = [
  { id: "desk", label: "Desk" },
  { id: "chair", label: "Chair" },
  { id: "display", label: "Screens" },
  { id: "extras", label: "Extras" },
];

export function CategoryTabs({
  active,
  onChange,
  counts,
}: {
  active: Category;
  onChange: (category: Category) => void;
  /** Shown per tab so the bar reflects what is already in the setup. */
  counts: Partial<Record<Category, number>>;
}) {
  const tabRefs = useRef<Partial<Record<Category, HTMLButtonElement | null>>>({});

  function moveFocus(next: Category) {
    onChange(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Workspace categories"
      className="flex gap-0.5 rounded-full border border-line bg-sunk p-1 sm:gap-1"
    >
      {TABS.map((tab) => {
        const selected = tab.id === active;
        const count = counts[tab.id];
        return (
          <button
            key={tab.id}
            ref={(element) => {
              tabRefs.current[tab.id] = element;
            }}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => {
              const index = TABS.findIndex((t) => t.id === active);
              if (event.key === "ArrowRight") {
                event.preventDefault();
                moveFocus(TABS[(index + 1) % TABS.length].id);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                moveFocus(TABS[(index - 1 + TABS.length) % TABS.length].id);
              } else if (event.key === "Home") {
                event.preventDefault();
                moveFocus(TABS[0].id);
              } else if (event.key === "End") {
                event.preventDefault();
                moveFocus(TABS[TABS.length - 1].id);
              }
            }}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-full px-1.5 py-2 text-[13px] font-medium transition-colors sm:px-2 sm:text-sm",
              selected ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink",
            )}
          >
            <span className="whitespace-nowrap">{tab.label}</span>
            {count ? (
              <span className="grid size-4 shrink-0 place-items-center rounded-full bg-accent text-[10px] font-semibold text-white">
                {count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
