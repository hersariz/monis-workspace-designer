"use client";

import { useEffect, useReducer, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ConfiguratorPanel } from "@/components/configurator/ConfiguratorPanel";
import { RentDrawer } from "@/components/summary/RentDrawer";
import { SummaryBar } from "@/components/summary/SummaryBar";
import { SiteHeader } from "@/components/SiteHeader";
import { WorkspaceStage, describeSetup } from "@/components/workspace/WorkspaceStage";
import {
  DEFAULT_CONFIG,
  configReducer,
  readStoredConfig,
  writeStoredConfig,
} from "@/lib/config";

export function WorkspaceDesigner() {
  const [config, dispatch] = useReducer(configReducer, DEFAULT_CONFIG);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Restoring after mount rather than during render keeps the server and the
  // first client paint identical, so there is no hydration mismatch.
  useEffect(() => {
    const stored = readStoredConfig();
    if (stored) dispatch({ type: "restore", config: stored });
  }, []);

  useEffect(() => {
    writeStoredConfig(config);
  }, [config]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-40 md:px-6 lg:pb-28">
          {/* grid-cols-1 matters: an implicit auto track sizes to the SVG's
              intrinsic width and blows the layout out sideways on phones. */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
            {/* Sticky on every size: watching the setup change is the whole
                point, so it must not scroll away while options are picked. */}
            <div className="sticky top-0 z-20 self-start bg-canvas pb-3 pt-4 lg:top-6 lg:pt-0">
              <div className="overflow-hidden rounded-card border border-line bg-surface shadow-lift">
                <WorkspaceStage config={config} />
              </div>
              <p className="sr-only" aria-live="polite">
                {describeSetup(config)}
              </p>
            </div>

            <ConfiguratorPanel config={config} dispatch={dispatch} />
          </div>
        </main>

        <SummaryBar config={config} onOpen={() => setDrawerOpen(true)} />
        <RentDrawer
          config={config}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          onBillingChange={(billing) => dispatch({ type: "setBilling", billing })}
        />
      </div>
    </MotionConfig>
  );
}
