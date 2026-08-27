export type DeskId = "desk-electric" | "desk-wooden";
export type ChairId = "chair-ergonomic" | "chair-furradec" | "chair-anya";
export type MonitorId = "monitor-24" | "monitor-27" | "monitor-34";
export type AccessoryId =
  | "acc-lamp"
  | "acc-laptop-stand"
  | "acc-keyboard"
  | "acc-mouse"
  | "acc-light-bar";

export type MonitorCount = 0 | 1 | 2;

/** Monis bills weekly or monthly. Monthly is four weeks at a lower effective rate. */
export type BillingCycle = "weekly" | "monthly";

export type Category = "desk" | "chair" | "display" | "extras";

export type Product<Id extends string> = {
  id: Id;
  name: string;
  /** One meaningful attribute. Never a spec sheet. */
  detail: string;
  /** Effective weekly price, after any sale currently running. */
  weeklyPrice: number;
  /** Undiscounted weekly price, present only while the item is on sale. */
  listWeeklyPrice?: number;
  monthlyPrice: number;
};

export type WorkspaceConfig = {
  deskId: DeskId;
  chairId: ChairId;
  monitorId: MonitorId;
  monitorCount: MonitorCount;
  accessories: AccessoryId[];
  billing: BillingCycle;
};

export type PresetId = "preset-essentials" | "preset-founder" | "preset-trading";

export type Preset = {
  id: PresetId;
  name: string;
  tagline: string;
  config: Omit<WorkspaceConfig, "billing">;
};

export type LineItem = {
  key: string;
  label: string;
  detail: string;
  quantity: number;
  weeklyPrice: number;
  monthlyPrice: number;
};
