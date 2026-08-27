import type { MonitorCount } from "@/lib/types";

/**
 * The scene is drawn in cabinet projection: every edge facing the viewer stays
 * horizontal, and depth recedes on a fixed diagonal. That is the whole reason
 * parts stay swappable — a wider desk changes two x values and nothing else has
 * to be redrawn, because no part is foreshortened.
 *
 * Every measurement lives here. A part that invents its own coordinates is a bug.
 */

export const VIEW_BOX = { width: 1000, height: 700 } as const;

/** 160 cm of desk is 500 px across, which sets the scale for everything else. */
export const PX_PER_CM = 3.125;

/** Where the wall stops and the floor starts. */
export const HORIZON_Y = 430;

export const DESK = {
  /** Front edge of the desk surface. */
  surfaceY: 400,
  /** Underside of the slab — where the legs begin. */
  slabBottomY: 413,
  /** How far back the surface recedes. */
  depth: { x: 34, y: -32 },
  frontFootY: 647,
  backFootY: 615,
} as const;

/**
 * Anything standing on the desk sits on this line, inset from the front edge so
 * it does not look like it is about to fall off.
 */
export const DESK_TOP = {
  baselineY: 388,
  depth: { x: 18, y: -16 },
} as const;

/**
 * The chair stands clear of the desk's left edge rather than in front of it, so
 * it never occludes the screens — the part of the scene the user is watching.
 */
export const CHAIR_ANCHOR = { x: 172, y: 650 } as const;
export const PLANT_ANCHOR = { x: 858, y: 598 } as const;

/** Widths in centimetres, converted once so the desks stay physically honest. */
export const DESK_WIDTH_CM = {
  "desk-electric": 160,
  "desk-wooden": 150,
} as const;

export type SceneDeskId = keyof typeof DESK_WIDTH_CM;

/** Desk edges for a given model, centred on the stage. */
export function deskSpan(deskId: SceneDeskId) {
  const width = DESK_WIDTH_CM[deskId] * PX_PER_CM;
  const centre = VIEW_BOX.width / 2;
  return { left: centre - width / 2, right: centre + width / 2, width };
}

/**
 * Where each screen stands. One screen sits centre; two sit either side of it,
 * spaced by the width of the model so they never overlap.
 */
export function monitorSlots(
  deskId: SceneDeskId,
  count: MonitorCount,
  slotWidth: number,
): number[] {
  if (count === 0) return [];
  const { left, right } = deskSpan(deskId);
  const centre = (left + right) / 2;
  if (count === 1) return [centre];

  const gap = Math.min(slotWidth + 12, (right - left - slotWidth) / 2);
  return [centre - gap / 2, centre + gap / 2];
}

/** Screen footprint, used both for spacing and for the light bar's width. */
export const MONITOR_WIDTH = {
  "monitor-24": 148,
  "monitor-27": 168,
  "monitor-34": 260,
} as const;

export type SceneMonitorId = keyof typeof MONITOR_WIDTH;
