import {
  ACCESSORIES,
  findAccessory,
  findChair,
  findDesk,
  findMonitor,
} from "@/data/products";
import { PRESETS } from "@/data/presets";
import type {
  AccessoryId,
  BillingCycle,
  ChairId,
  DeskId,
  LineItem,
  MonitorCount,
  MonitorId,
  Preset,
  WorkspaceConfig,
} from "@/lib/types";

export const DEFAULT_CONFIG: WorkspaceConfig = {
  ...PRESETS[1].config, // Founder — the setup most visitors are actually here for.
  billing: "monthly",
};

/**
 * How many of each screen make sense on one desk. The 34" curved is sold as the
 * one that replaces a dual setup, and two of them do not fit a rental desk — so
 * the app says so instead of rendering something that could not be delivered.
 */
export const MONITOR_MAX_COUNT: Record<MonitorId, MonitorCount> = {
  "monitor-24": 2,
  "monitor-27": 2,
  "monitor-34": 1,
};

/** The light bar clamps onto a monitor, so it needs one to clamp to. */
export const ACCESSORY_REQUIRES_MONITOR: readonly AccessoryId[] = ["acc-light-bar"];

export type ConfigAction =
  | { type: "selectDesk"; deskId: DeskId }
  | { type: "selectChair"; chairId: ChairId }
  | { type: "selectMonitor"; monitorId: MonitorId }
  | { type: "setMonitorCount"; count: MonitorCount }
  | { type: "toggleAccessory"; accessoryId: AccessoryId }
  | { type: "setBilling"; billing: BillingCycle }
  | { type: "applyPreset"; preset: Preset }
  /** Rehydrating a previously saved setup after mount. */
  | { type: "restore"; config: WorkspaceConfig }
  | { type: "reset" };

export function configReducer(
  state: WorkspaceConfig,
  action: ConfigAction,
): WorkspaceConfig {
  switch (action.type) {
    case "selectDesk":
      return { ...state, deskId: action.deskId };

    case "selectChair":
      return { ...state, chairId: action.chairId };

    case "selectMonitor": {
      // Picking a screen means you want one, and a screen that only comes as a
      // single takes the count down with it rather than leaving an invalid pair.
      const max = MONITOR_MAX_COUNT[action.monitorId];
      const count = state.monitorCount === 0 ? 1 : Math.min(state.monitorCount, max);
      return {
        ...state,
        monitorId: action.monitorId,
        monitorCount: clampMonitorCount(count),
      };
    }

    case "setMonitorCount": {
      const capped = Math.min(action.count, MONITOR_MAX_COUNT[state.monitorId]);
      const monitorCount = clampMonitorCount(capped);
      return {
        ...state,
        monitorCount,
        // Nothing can clamp to a monitor that is no longer there.
        accessories:
          monitorCount === 0
            ? state.accessories.filter((id) => !ACCESSORY_REQUIRES_MONITOR.includes(id))
            : state.accessories,
      };
    }

    case "toggleAccessory": {
      const has = state.accessories.includes(action.accessoryId);
      if (has) {
        return {
          ...state,
          accessories: state.accessories.filter((id) => id !== action.accessoryId),
        };
      }
      if (
        ACCESSORY_REQUIRES_MONITOR.includes(action.accessoryId) &&
        state.monitorCount === 0
      ) {
        return state; // Unreachable from the UI, which disables the control.
      }
      return { ...state, accessories: [...state.accessories, action.accessoryId] };
    }

    case "setBilling":
      return { ...state, billing: action.billing };

    case "applyPreset":
      return { ...action.preset.config, billing: state.billing };

    case "restore":
      return action.config;

    case "reset":
      return DEFAULT_CONFIG;
  }
}

export function clampMonitorCount(value: number): MonitorCount {
  if (value <= 0) return 0;
  if (value >= 2) return 2;
  return 1;
}

export function isAccessoryAvailable(
  accessoryId: AccessoryId,
  config: WorkspaceConfig,
): boolean {
  if (!ACCESSORY_REQUIRES_MONITOR.includes(accessoryId)) return true;
  return config.monitorCount > 0;
}

export function buildLineItems(config: WorkspaceConfig): LineItem[] {
  const desk = findDesk(config.deskId);
  const chair = findChair(config.chairId);
  const monitor = findMonitor(config.monitorId);

  const items: LineItem[] = [
    {
      key: desk.id,
      label: desk.name,
      detail: desk.detail,
      quantity: 1,
      weeklyPrice: desk.weeklyPrice,
      monthlyPrice: desk.monthlyPrice,
    },
    {
      key: chair.id,
      label: chair.name,
      detail: chair.detail,
      quantity: 1,
      weeklyPrice: chair.weeklyPrice,
      monthlyPrice: chair.monthlyPrice,
    },
  ];

  if (config.monitorCount > 0) {
    items.push({
      key: monitor.id,
      label: monitor.name,
      detail: monitor.detail,
      quantity: config.monitorCount,
      weeklyPrice: monitor.weeklyPrice,
      monthlyPrice: monitor.monthlyPrice,
    });
  }

  // Walk the catalogue rather than the selection, so summary order stays stable
  // however the user clicked their way there.
  for (const accessory of ACCESSORIES) {
    if (config.accessories.includes(accessory.id)) {
      items.push({
        key: accessory.id,
        label: accessory.name,
        detail: accessory.detail,
        quantity: 1,
        weeklyPrice: accessory.weeklyPrice,
        monthlyPrice: accessory.monthlyPrice,
      });
    }
  }

  return items;
}

/** Sums in cents, so $3.20 + $2.40 lands on $5.60 and not 5.6000000000000005. */
function sumCents(items: LineItem[], pick: (item: LineItem) => number): number {
  const cents = items.reduce(
    (total, item) => total + Math.round(pick(item) * 100) * item.quantity,
    0,
  );
  return cents / 100;
}

export function weeklyTotal(config: WorkspaceConfig): number {
  return sumCents(buildLineItems(config), (item) => item.weeklyPrice);
}

export function monthlyTotal(config: WorkspaceConfig): number {
  return sumCents(buildLineItems(config), (item) => item.monthlyPrice);
}

/** What the chosen plan costs per billing period. */
export function cycleTotal(config: WorkspaceConfig): number {
  return config.billing === "weekly" ? weeklyTotal(config) : monthlyTotal(config);
}

/** Monis bills a month as four weeks, which is what makes the plans comparable. */
export const WEEKS_PER_MONTH = 4;

export function effectiveWeeklyRate(config: WorkspaceConfig): number {
  return config.billing === "weekly"
    ? weeklyTotal(config)
    : Math.round((monthlyTotal(config) / WEEKS_PER_MONTH) * 100) / 100;
}

/**
 * What switching to monthly saves over four weekly payments. Null when weekly is
 * the cheaper option — which happens while a weekly sale is running, and the app
 * should not pretend otherwise.
 */
export function monthlySaving(config: WorkspaceConfig): number | null {
  const fourWeeks = Math.round(weeklyTotal(config) * WEEKS_PER_MONTH * 100);
  const monthly = Math.round(monthlyTotal(config) * 100);
  return monthly < fourWeeks ? (fourWeeks - monthly) / 100 : null;
}

export function itemCount(config: WorkspaceConfig): number {
  return buildLineItems(config).reduce((total, item) => total + item.quantity, 0);
}

export function matchingPresetId(config: WorkspaceConfig): Preset["id"] | null {
  const found = PRESETS.find(
    (preset) =>
      preset.config.deskId === config.deskId &&
      preset.config.chairId === config.chairId &&
      preset.config.monitorId === config.monitorId &&
      preset.config.monitorCount === config.monitorCount &&
      sameAccessories(preset.config.accessories, config.accessories),
  );
  return found?.id ?? null;
}

function sameAccessories(a: readonly AccessoryId[], b: readonly AccessoryId[]) {
  return a.length === b.length && a.every((id) => b.includes(id));
}

export function formatPrice(value: number): string {
  // Whole dollars read cleaner on a price chip; cents only when they exist.
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

const STORAGE_KEY = "monis-workspace-config";

/** Trusts nothing from storage: a hand-edited value must not break the page. */
export function parseStoredConfig(raw: string | null): WorkspaceConfig | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const candidate = parsed as Partial<WorkspaceConfig>;

    const { deskId, chairId, monitorId } = candidate;
    if (!deskId || !chairId || !monitorId) return null;
    if (findDesk(deskId).id !== deskId) return null;
    if (findChair(chairId).id !== chairId) return null;
    if (findMonitor(monitorId).id !== monitorId) return null;

    const monitorCount = clampMonitorCount(
      Math.min(Number(candidate.monitorCount ?? 1), MONITOR_MAX_COUNT[monitorId]),
    );

    const accessories = (
      Array.isArray(candidate.accessories) ? candidate.accessories : []
    ).filter(
      (id): id is AccessoryId =>
        Boolean(findAccessory(id)) &&
        (monitorCount > 0 || !ACCESSORY_REQUIRES_MONITOR.includes(id)),
    );

    return {
      deskId,
      chairId,
      monitorId,
      monitorCount,
      accessories,
      billing: candidate.billing === "weekly" ? "weekly" : "monthly",
    };
  } catch {
    return null;
  }
}

export function readStoredConfig(): WorkspaceConfig | null {
  if (typeof window === "undefined") return null;
  try {
    return parseStoredConfig(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null; // Private mode and blocked storage must not break the page.
  }
}

export function writeStoredConfig(config: WorkspaceConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Persistence is a convenience, never a requirement.
  }
}
