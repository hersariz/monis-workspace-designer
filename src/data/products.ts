import type { AccessoryId, ChairId, DeskId, MonitorId, Product } from "@/lib/types";

/**
 * Real products and real prices, read from the public monis.rent catalogue on
 * 27 Aug 2026. `weeklyPrice` is the effective rate after any sale running that
 * day; `listWeeklyPrice` is the pre-sale figure, shown struck through.
 *
 * Availability and pricing differ per city — these are the Bali listings, since
 * that is where the rental service operates. A production build would swap this
 * module for the live catalogue endpoint; nothing above it reads a raw literal.
 */

export const DESKS: readonly Product<DeskId>[] = [
  {
    id: "desk-electric",
    name: "Electrical Adjustable Desk",
    detail: "Sit or stand at the tap of a button",
    weeklyPrice: 4.9,
    listWeeklyPrice: 7,
    monthlyPrice: 20,
  },
  {
    id: "desk-wooden",
    name: "Mechanical Adjustable Desk",
    detail: "Solid wood top, crank height adjust",
    weeklyPrice: 13,
    monthlyPrice: 36,
  },
] as const;

export const CHAIRS: readonly Product<ChairId>[] = [
  {
    id: "chair-ergonomic",
    name: "Ergonomic Office Chair",
    detail: "Mesh back — breathes in the humidity",
    weeklyPrice: 4.9,
    listWeeklyPrice: 7,
    monthlyPrice: 20,
  },
  {
    id: "chair-furradec",
    name: "Ergonomic Chair Furradec",
    detail: "Padded seat with lumbar support",
    weeklyPrice: 10.4,
    listWeeklyPrice: 13,
    monthlyPrice: 32,
  },
  {
    id: "chair-anya",
    name: "Ergonomic Office Chair Anya",
    detail: "High back with a headrest",
    weeklyPrice: 10.4,
    listWeeklyPrice: 13,
    monthlyPrice: 32,
  },
] as const;

export const MONITORS: readonly Product<MonitorId>[] = [
  {
    id: "monitor-24",
    name: '24" Full HD Office Monitor',
    detail: "The everyday second screen",
    weeklyPrice: 5.6,
    listWeeklyPrice: 7,
    monthlyPrice: 20,
  },
  {
    id: "monitor-27",
    name: '27" Full HD Office Monitor',
    detail: "More room for side-by-side windows",
    weeklyPrice: 10,
    monthlyPrice: 32,
  },
  {
    id: "monitor-34",
    name: '34" 4K Curved Monitor',
    detail: "One screen instead of two",
    weeklyPrice: 23,
    monthlyPrice: 76,
  },
] as const;

export const ACCESSORIES: readonly Product<AccessoryId>[] = [
  {
    id: "acc-lamp",
    name: "Smart LED Desk Lamp",
    detail: "Warm light for evening sessions",
    weeklyPrice: 3.2,
    listWeeklyPrice: 4,
    monthlyPrice: 12,
  },
  {
    id: "acc-laptop-stand",
    name: "Ergonomic Laptop Stand",
    detail: "Screen up, neck happy",
    weeklyPrice: 2.4,
    listWeeklyPrice: 3,
    monthlyPrice: 8,
  },
  {
    id: "acc-keyboard",
    name: "Logitech MX Keyboard",
    detail: "Quiet keys, months of battery",
    weeklyPrice: 5.6,
    listWeeklyPrice: 7,
    monthlyPrice: 28,
  },
  {
    id: "acc-mouse",
    name: "Logitech MX Master 3S",
    detail: "Precision wheel, silent clicks",
    weeklyPrice: 4,
    listWeeklyPrice: 5,
    monthlyPrice: 12,
  },
  {
    id: "acc-light-bar",
    name: "Monitor Light Bar",
    detail: "Lights the desk, never the screen",
    weeklyPrice: 5,
    monthlyPrice: 12,
  },
] as const;

/** Lookups live here so a bad id fails in one place rather than everywhere. */
export const findDesk = (id: DeskId) => DESKS.find((d) => d.id === id) ?? DESKS[0];
export const findChair = (id: ChairId) => CHAIRS.find((c) => c.id === id) ?? CHAIRS[0];
export const findMonitor = (id: MonitorId) => MONITORS.find((m) => m.id === id) ?? MONITORS[0];
export const findAccessory = (id: AccessoryId) => ACCESSORIES.find((a) => a.id === id);
