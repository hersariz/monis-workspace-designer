"use client";

import { AnimatePresence, motion } from "framer-motion";
import { findChair, findDesk, findMonitor } from "@/data/products";
import type { WorkspaceConfig } from "@/lib/types";
import { DeskLamp, KeyboardAndMouse, LaptopStand } from "./scene/Accessories";
import { Chair } from "./scene/Chair";
import { Desk } from "./scene/Desk";
import { Monitor } from "./scene/Monitor";
import { Room } from "./scene/Room";
import { MONITOR_WIDTH, VIEW_BOX, deskSpan, monitorSlots } from "./scene/geometry";

/** Long enough to follow, short enough not to be in the way. */
const ENTER = { type: "spring", stiffness: 320, damping: 26, mass: 0.7 } as const;

export function WorkspaceStage({
  config,
  /** Crops the empty headroom so the summary's total stays above the fold. */
  compact = false,
}: {
  config: WorkspaceConfig;
  compact?: boolean;
}) {
  const { left, right } = deskSpan(config.deskId);
  const slots = monitorSlots(
    config.deskId,
    config.monitorCount,
    MONITOR_WIDTH[config.monitorId],
  );
  const hasLightBar = config.accessories.includes("acc-light-bar");

  return (
    <div className="relative w-full">
      <svg
        viewBox={
          compact ? `0 150 ${VIEW_BOX.width} 530` : `0 0 ${VIEW_BOX.width} ${VIEW_BOX.height}`
        }
        className="block h-auto w-full"
        role="img"
        aria-label={describeSetup(config)}
      >
        <Room />

        {/* Desk and chair cross-fade rather than pop, because they occupy the
            same footprint and a hard swap reads as a glitch. */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.g
            key={config.deskId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <Desk deskId={config.deskId} />
          </motion.g>
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {slots.map((x, index) => (
            <motion.g
              key={`${config.monitorId}-${index}`}
              initial={{ opacity: 0, scale: 0.9, originX: x, originY: 388 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={ENTER}
              style={{ transformOrigin: `${x}px 388px` }}
            >
              <Monitor
                monitorId={config.monitorId}
                x={x}
                hasLightBar={hasLightBar && index === 0}
              />
            </motion.g>
          ))}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {config.accessories.includes("acc-lamp") ? (
            <FadeIn key="lamp">
              <DeskLamp left={left} />
            </FadeIn>
          ) : null}
          {config.accessories.includes("acc-laptop-stand") ? (
            <FadeIn key="laptop">
              <LaptopStand left={left} />
            </FadeIn>
          ) : null}
          {config.accessories.includes("acc-keyboard") ||
          config.accessories.includes("acc-mouse") ? (
            <FadeIn key="keyboard">
              <KeyboardAndMouse centre={(left + right) / 2} />
            </FadeIn>
          ) : null}
        </AnimatePresence>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.g
            key={config.chairId}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            <Chair chairId={config.chairId} />
          </motion.g>
        </AnimatePresence>
      </svg>
    </div>
  );
}

function FadeIn({ children }: { children: React.ReactNode }) {
  return (
    <motion.g
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={ENTER}
    >
      {children}
    </motion.g>
  );
}

/**
 * The scene is the main output of this app, so it gets a real description rather
 * than being hidden from assistive technology.
 */
export function describeSetup(config: WorkspaceConfig): string {
  const parts = [findDesk(config.deskId).name, findChair(config.chairId).name];

  if (config.monitorCount > 0) {
    const monitor = findMonitor(config.monitorId).name;
    parts.push(config.monitorCount === 2 ? `two ${monitor} screens` : monitor);
  } else {
    parts.push("no screen");
  }

  const extras = config.accessories.length;
  if (extras > 0) parts.push(`${extras} accessor${extras === 1 ? "y" : "ies"}`);

  return `Workspace preview: ${parts.join(", ")}.`;
}
