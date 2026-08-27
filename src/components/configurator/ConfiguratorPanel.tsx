"use client";

import { useState, type Dispatch } from "react";
import { Info } from "lucide-react";
import { ACCESSORIES, CHAIRS, DESKS, MONITORS } from "@/data/products";
import { MONITOR_MAX_COUNT, isAccessoryAvailable, matchingPresetId } from "@/lib/config";
import type { ConfigAction } from "@/lib/config";
import { cn } from "@/lib/cn";
import type { Category, MonitorCount, WorkspaceConfig } from "@/lib/types";
import { BillingToggle } from "./BillingToggle";
import { CategoryTabs } from "./CategoryTabs";
import { OptionCard } from "./OptionCard";
import { PresetPicker } from "./PresetPicker";

export function ConfiguratorPanel({
  config,
  dispatch,
}: {
  config: WorkspaceConfig;
  dispatch: Dispatch<ConfigAction>;
}) {
  const [category, setCategory] = useState<Category>("desk");
  const maxForModel = MONITOR_MAX_COUNT[config.monitorId];

  return (
    <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-4 shadow-lift sm:p-5">
      <section aria-labelledby="billing-heading">
        <h2 id="billing-heading" className="mb-1 text-sm font-semibold">
          How long do you need it?
        </h2>
        <p className="mb-3 text-xs text-muted">
          Every price below follows this choice.
        </p>
        <BillingToggle
          value={config.billing}
          onChange={(billing) => dispatch({ type: "setBilling", billing })}
        />
      </section>

      <div className="h-px bg-line" />

      <PresetPicker
        activeId={matchingPresetId(config)}
        onApply={(preset) => dispatch({ type: "applyPreset", preset })}
      />

      <div className="h-px bg-line" />

      <div className="flex flex-col gap-4">
        <CategoryTabs
          active={category}
          onChange={setCategory}
          counts={{
            display: config.monitorCount,
            extras: config.accessories.length,
          }}
        />

        <div
          role="tabpanel"
          id={`panel-${category}`}
          aria-labelledby={`tab-${category}`}
          className="flex flex-col gap-2"
        >
          {category === "desk" ? (
            <div role="radiogroup" aria-label="Desk" className="flex flex-col gap-2">
              {DESKS.map((desk) => (
                <OptionCard
                  key={desk.id}
                  product={desk}
                  billing={config.billing}
                  role="radio"
                  selected={config.deskId === desk.id}
                  onSelect={() => dispatch({ type: "selectDesk", deskId: desk.id })}
                />
              ))}
            </div>
          ) : null}

          {category === "chair" ? (
            <div role="radiogroup" aria-label="Chair" className="flex flex-col gap-2">
              {CHAIRS.map((chair) => (
                <OptionCard
                  key={chair.id}
                  product={chair}
                  billing={config.billing}
                  role="radio"
                  selected={config.chairId === chair.id}
                  onSelect={() => dispatch({ type: "selectChair", chairId: chair.id })}
                />
              ))}
            </div>
          ) : null}

          {category === "display" ? (
            <>
              <ScreenCount
                value={config.monitorCount}
                max={maxForModel}
                onChange={(count) => dispatch({ type: "setMonitorCount", count })}
              />
              {maxForModel === 1 ? (
                <p className="flex items-start gap-1.5 rounded-card bg-sunk px-3 py-2 text-xs text-muted">
                  <Info size={13} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  An ultrawide replaces a dual setup, so it comes as a single screen.
                </p>
              ) : null}

              <div
                role="radiogroup"
                aria-label="Screen model"
                className={cn(
                  "flex flex-col gap-2 transition-opacity",
                  config.monitorCount === 0 && "opacity-55",
                )}
              >
                {MONITORS.map((monitor) => (
                  <OptionCard
                    key={monitor.id}
                    product={monitor}
                    billing={config.billing}
                    role="radio"
                    quantity={
                      config.monitorId === monitor.id ? config.monitorCount : undefined
                    }
                    selected={
                      config.monitorId === monitor.id && config.monitorCount > 0
                    }
                    onSelect={() =>
                      dispatch({ type: "selectMonitor", monitorId: monitor.id })
                    }
                  />
                ))}
              </div>
            </>
          ) : null}

          {category === "extras" ? (
            <div className="flex flex-col gap-2">
              {ACCESSORIES.map((accessory) => {
                const available = isAccessoryAvailable(accessory.id, config);
                return (
                  <OptionCard
                    key={accessory.id}
                    product={accessory}
                    billing={config.billing}
                    role="checkbox"
                    disabled={!available}
                    disabledReason="Needs a screen to clamp onto"
                    selected={config.accessories.includes(accessory.id)}
                    onSelect={() =>
                      dispatch({ type: "toggleAccessory", accessoryId: accessory.id })
                    }
                  />
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const COUNTS: { value: MonitorCount; label: string }[] = [
  { value: 0, label: "None" },
  { value: 1, label: "One" },
  { value: 2, label: "Two" },
];

function ScreenCount({
  value,
  max,
  onChange,
}: {
  value: MonitorCount;
  max: MonitorCount;
  onChange: (count: MonitorCount) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Number of screens" className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted">How many screens?</span>
      <div className="flex gap-1 rounded-full border border-line bg-sunk p-1">
        {COUNTS.map((option) => {
          const unavailable = option.value > max;
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={unavailable}
              onClick={() => onChange(option.value)}
              className={cn(
                "flex-1 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                selected && "bg-surface text-ink shadow-card",
                !selected && !unavailable && "text-muted hover:text-ink",
                unavailable && "cursor-not-allowed text-muted/40",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
