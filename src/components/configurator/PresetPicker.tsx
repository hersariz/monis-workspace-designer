"use client";

import { PRESETS } from "@/data/presets";
import { cn } from "@/lib/cn";
import type { Preset, PresetId } from "@/lib/types";

export function PresetPicker({
  activeId,
  onApply,
}: {
  activeId: PresetId | null;
  onApply: (preset: Preset) => void;
}) {
  return (
    <section aria-labelledby="presets-heading">
      <h2 id="presets-heading" className="mb-1 text-sm font-semibold">
        Start from a setup
      </h2>
      <p className="mb-3 text-xs text-muted">
        Or skip straight to picking your own below.
      </p>

      <div className="grid grid-cols-3 gap-2">
        {PRESETS.map((preset) => {
          const selected = preset.id === activeId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApply(preset)}
              aria-pressed={selected}
              className={cn(
                "rounded-card border px-3 py-2.5 text-left transition-colors",
                selected
                  ? "border-accent bg-accent-soft"
                  : "border-line bg-surface hover:border-line-strong hover:bg-sunk",
              )}
            >
              <span
                className={cn(
                  "block text-sm font-medium",
                  selected ? "text-accent" : "text-ink",
                )}
              >
                {preset.name}
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                {preset.tagline}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
