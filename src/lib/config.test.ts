import { describe, expect, it } from "vitest";
import {
  DEFAULT_CONFIG,
  MONITOR_MAX_COUNT,
  buildLineItems,
  clampMonitorCount,
  configReducer,
  effectiveWeeklyRate,
  isAccessoryAvailable,
  itemCount,
  matchingPresetId,
  monthlySaving,
  monthlyTotal,
  parseStoredConfig,
  weeklyTotal,
} from "./config";
import { PRESETS } from "@/data/presets";
import { ACCESSORIES, CHAIRS, DESKS, MONITORS, findMonitor } from "@/data/products";
import type { WorkspaceConfig } from "./types";

const base: WorkspaceConfig = {
  deskId: "desk-electric",
  chairId: "chair-ergonomic",
  monitorId: "monitor-24",
  monitorCount: 1,
  accessories: [],
  billing: "weekly",
};

describe("challenge requirements", () => {
  it("offers at least two desks and two chairs", () => {
    expect(DESKS.length).toBeGreaterThanOrEqual(2);
    expect(CHAIRS.length).toBeGreaterThanOrEqual(2);
  });

  it("offers screens and accessories to add", () => {
    expect(MONITORS.length).toBeGreaterThan(0);
    expect(ACCESSORIES.length).toBeGreaterThan(0);
  });

  it("prices every catalogue item", () => {
    for (const item of [...DESKS, ...CHAIRS, ...MONITORS, ...ACCESSORIES]) {
      expect(item.weeklyPrice).toBeGreaterThan(0);
      expect(item.monthlyPrice).toBeGreaterThan(0);
    }
  });

  it("only marks an item as on sale when the sale price is lower", () => {
    for (const item of [...DESKS, ...CHAIRS, ...MONITORS, ...ACCESSORIES]) {
      if (item.listWeeklyPrice !== undefined) {
        expect(item.listWeeklyPrice).toBeGreaterThan(item.weeklyPrice);
      }
    }
  });
});

describe("accessories", () => {
  it("adds one that is not selected", () => {
    const next = configReducer(base, { type: "toggleAccessory", accessoryId: "acc-lamp" });
    expect(next.accessories).toEqual(["acc-lamp"]);
  });

  it("removes one that is already selected", () => {
    const withLamp = { ...base, accessories: ["acc-lamp" as const] };
    const next = configReducer(withLamp, {
      type: "toggleAccessory",
      accessoryId: "acc-lamp",
    });
    expect(next.accessories).toEqual([]);
  });

  it("never records the same accessory twice", () => {
    let state = base;
    for (let i = 0; i < 5; i++) {
      state = configReducer(state, { type: "toggleAccessory", accessoryId: "acc-lamp" });
    }
    expect(state.accessories.filter((id) => id === "acc-lamp")).toHaveLength(1);
  });
});

describe("the light bar needs something to clamp to", () => {
  it("is unavailable with no screen on the desk", () => {
    expect(isAccessoryAvailable("acc-light-bar", { ...base, monitorCount: 0 })).toBe(false);
    expect(isAccessoryAvailable("acc-light-bar", base)).toBe(true);
  });

  it("refuses to be added when there is no screen", () => {
    const screenless: WorkspaceConfig = { ...base, monitorCount: 0 };
    const next = configReducer(screenless, {
      type: "toggleAccessory",
      accessoryId: "acc-light-bar",
    });
    expect(next.accessories).toEqual([]);
  });

  it("comes off the summary when the last screen is removed", () => {
    const lit: WorkspaceConfig = { ...base, accessories: ["acc-light-bar", "acc-lamp"] };
    const next = configReducer(lit, { type: "setMonitorCount", count: 0 });
    expect(next.accessories).toEqual(["acc-lamp"]);
  });

  it("leaves other accessories alone when screens are removed", () => {
    const next = configReducer(
      { ...base, accessories: ["acc-keyboard", "acc-mouse"] },
      { type: "setMonitorCount", count: 0 },
    );
    expect(next.accessories).toEqual(["acc-keyboard", "acc-mouse"]);
  });
});

describe("screens", () => {
  it("clamps the count to the 0-2 range", () => {
    expect(clampMonitorCount(-3)).toBe(0);
    expect(clampMonitorCount(1)).toBe(1);
    expect(clampMonitorCount(7)).toBe(2);
  });

  it("puts a screen on the desk when one is picked from an empty setup", () => {
    const next = configReducer(
      { ...base, monitorCount: 0 },
      { type: "selectMonitor", monitorId: "monitor-27" },
    );
    expect(next.monitorCount).toBe(1);
    expect(next.monitorId).toBe("monitor-27");
  });

  it("keeps a dual setup dual when swapping between pairable screens", () => {
    const next = configReducer(
      { ...base, monitorCount: 2 },
      { type: "selectMonitor", monitorId: "monitor-27" },
    );
    expect(next.monitorCount).toBe(2);
  });

  it("drops to a single screen when switching to the ultrawide", () => {
    // The 34" replaces a dual setup rather than joining one.
    const next = configReducer(
      { ...base, monitorCount: 2 },
      { type: "selectMonitor", monitorId: "monitor-34" },
    );
    expect(MONITOR_MAX_COUNT["monitor-34"]).toBe(1);
    expect(next.monitorCount).toBe(1);
  });

  it("cannot be pushed past the limit of the selected screen", () => {
    const ultrawide: WorkspaceConfig = { ...base, monitorId: "monitor-34", monitorCount: 1 };
    const next = configReducer(ultrawide, { type: "setMonitorCount", count: 2 });
    expect(next.monitorCount).toBe(1);
  });

  it("leaves screens off the summary when the count is zero", () => {
    const items = buildLineItems({ ...base, monitorCount: 0 });
    expect(items.some((item) => item.key.startsWith("monitor"))).toBe(false);
  });
});

describe("pricing", () => {
  it("charges per screen in a dual setup", () => {
    const single = weeklyTotal({ ...base, monitorCount: 1 });
    const dual = weeklyTotal({ ...base, monitorCount: 2 });
    expect(dual - single).toBeCloseTo(findMonitor("monitor-24").weeklyPrice, 2);
  });

  it("adds fractional sale prices up exactly", () => {
    // $3.20 lamp + $2.40 laptop stand must land on $5.60, not 5.6000000000001.
    const bare = weeklyTotal(base);
    const withExtras = weeklyTotal({
      ...base,
      accessories: ["acc-lamp", "acc-laptop-stand"],
    });
    expect(withExtras - bare).toBe(5.6);
  });

  it("prices the monthly plan from the monthly rates, not weekly times four", () => {
    const config: WorkspaceConfig = { ...base, billing: "monthly" };
    const expected = buildLineItems(config).reduce(
      (total, item) => total + item.monthlyPrice * item.quantity,
      0,
    );
    expect(monthlyTotal(config)).toBeCloseTo(expected, 2);
  });

  it("reports the monthly plan as a per-week rate over four weeks", () => {
    const config: WorkspaceConfig = { ...base, billing: "monthly" };
    expect(effectiveWeeklyRate(config)).toBeCloseTo(monthlyTotal(config) / 4, 2);
  });

  it("claims a monthly saving only when monthly is genuinely cheaper", () => {
    for (const billing of ["weekly", "monthly"] as const) {
      const config: WorkspaceConfig = { ...base, billing };
      const saving = monthlySaving(config);
      if (saving !== null) {
        expect(saving).toBeGreaterThan(0);
        expect(monthlyTotal(config)).toBeLessThan(weeklyTotal(config) * 4);
      }
    }
  });

  it("counts every rented unit, including the second screen", () => {
    expect(itemCount({ ...base, monitorCount: 2, accessories: ["acc-lamp"] })).toBe(5);
  });
});

describe("presets", () => {
  it.each(PRESETS)("$name applies its full setup", (preset) => {
    const next = configReducer(base, { type: "applyPreset", preset });
    expect(next.deskId).toBe(preset.config.deskId);
    expect(next.chairId).toBe(preset.config.chairId);
    expect(next.monitorId).toBe(preset.config.monitorId);
    expect(next.monitorCount).toBe(preset.config.monitorCount);
    expect(next.accessories).toEqual(preset.config.accessories);
  });

  it.each(PRESETS)("$name is internally valid", (preset) => {
    const config: WorkspaceConfig = { ...preset.config, billing: "monthly" };
    expect(config.monitorCount).toBeLessThanOrEqual(MONITOR_MAX_COUNT[config.monitorId]);
    for (const accessory of config.accessories) {
      expect(isAccessoryAvailable(accessory, config)).toBe(true);
    }
  });

  it("keeps the billing plan the user already chose", () => {
    const next = configReducer(
      { ...base, billing: "monthly" },
      { type: "applyPreset", preset: PRESETS[0] },
    );
    expect(next.billing).toBe("monthly");
  });

  it("recognises an applied preset, and stops once it is edited", () => {
    const applied = configReducer(base, { type: "applyPreset", preset: PRESETS[0] });
    expect(matchingPresetId(applied)).toBe(PRESETS[0].id);

    const edited = configReducer(applied, {
      type: "toggleAccessory",
      accessoryId: "acc-mouse",
    });
    expect(matchingPresetId(edited)).toBeNull();
  });

  it("ships a default setup that is itself valid", () => {
    expect(DEFAULT_CONFIG.monitorCount).toBeLessThanOrEqual(
      MONITOR_MAX_COUNT[DEFAULT_CONFIG.monitorId],
    );
    expect(itemCount(DEFAULT_CONFIG)).toBeGreaterThan(0);
  });
});

describe("stored config", () => {
  it("restores a round-tripped config", () => {
    expect(parseStoredConfig(JSON.stringify(DEFAULT_CONFIG))).toEqual(DEFAULT_CONFIG);
  });

  it.each([
    ["null", null],
    ["not json", "{{{"],
    ["a bare string", '"hello"'],
    ["an unknown desk", '{"deskId":"desk-gold","chairId":"chair-anya","monitorId":"monitor-24"}'],
    ["a missing field", '{"deskId":"desk-electric"}'],
  ])("rejects %s", (_label, raw) => {
    expect(parseStoredConfig(raw)).toBeNull();
  });

  it("drops accessories that are no longer in the catalogue", () => {
    const raw = JSON.stringify({
      ...DEFAULT_CONFIG,
      accessories: ["acc-lamp", "acc-hoverboard"],
    });
    expect(parseStoredConfig(raw)?.accessories).toEqual(["acc-lamp"]);
  });

  it("drops a light bar that was stored without a screen", () => {
    const raw = JSON.stringify({
      ...DEFAULT_CONFIG,
      monitorCount: 0,
      accessories: ["acc-light-bar", "acc-lamp"],
    });
    expect(parseStoredConfig(raw)?.accessories).toEqual(["acc-lamp"]);
  });

  it("repairs an impossible screen count rather than failing", () => {
    const raw = JSON.stringify({
      ...DEFAULT_CONFIG,
      monitorId: "monitor-34",
      monitorCount: 99,
    });
    expect(parseStoredConfig(raw)?.monitorCount).toBe(1);
  });
});
