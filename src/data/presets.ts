import type { Preset } from "@/lib/types";

/**
 * Named after the bundles Monis actually sells, so the shortcuts match what a
 * returning customer already recognises. A preset is a starting point, never a
 * lock-in: every item stays editable afterwards.
 */
export const PRESETS: readonly Preset[] = [
  {
    id: "preset-essentials",
    name: "Essentials",
    tagline: "Desk, chair, one screen. Working by this afternoon.",
    config: {
      deskId: "desk-electric",
      chairId: "chair-ergonomic",
      monitorId: "monitor-24",
      monitorCount: 1,
      accessories: ["acc-lamp"],
    },
  },
  {
    id: "preset-founder",
    name: "Founder",
    tagline: "Calls all morning, deep work all afternoon.",
    config: {
      deskId: "desk-wooden",
      chairId: "chair-furradec",
      monitorId: "monitor-27",
      monitorCount: 1,
      accessories: ["acc-laptop-stand", "acc-keyboard", "acc-mouse", "acc-light-bar"],
    },
  },
  {
    id: "preset-trading",
    name: "Trading",
    tagline: "Two screens and somewhere to sit for twelve hours.",
    config: {
      deskId: "desk-electric",
      chairId: "chair-anya",
      monitorId: "monitor-27",
      monitorCount: 2,
      accessories: ["acc-keyboard", "acc-mouse", "acc-lamp"],
    },
  },
] as const;
