import type { MonitorId } from "@/lib/types";
import { DESK_TOP, MONITOR_WIDTH } from "./geometry";

type Spec = {
  /** Panel size in scene pixels. */
  width: number;
  height: number;
  /** Height of the stand column below the panel. */
  riser: number;
  curved: boolean;
};

const SPECS: Record<MonitorId, Spec> = {
  "monitor-24": { width: MONITOR_WIDTH["monitor-24"], height: 92, riser: 62, curved: false },
  "monitor-27": { width: MONITOR_WIDTH["monitor-27"], height: 104, riser: 66, curved: false },
  "monitor-34": { width: MONITOR_WIDTH["monitor-34"], height: 112, riser: 58, curved: true },
};

/** `x` is the centre of the footprint on the desk-top baseline. */
export function Monitor({
  monitorId,
  x,
  hasLightBar,
}: {
  monitorId: MonitorId;
  x: number;
  hasLightBar: boolean;
}) {
  const spec = SPECS[monitorId];
  const baseY = DESK_TOP.baselineY;
  const { x: dx, y: dy } = DESK_TOP.depth;

  const panelBottom = baseY - spec.riser;
  const panelTop = panelBottom - spec.height;
  const half = spec.width / 2;

  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx={8} cy={baseY + 4} rx={half * 0.55} ry={9} fill="var(--scene-shadow)" opacity={0.4} />

      {/* Foot: front plate plus the receding top face. */}
      <rect x={-half * 0.44} y={baseY - 6} width={half * 0.88} height={6} rx={3} fill="var(--screen)" />
      <path
        d={`M${-half * 0.44} ${baseY - 6}h${half * 0.88}l${dx} ${dy}h${-half * 0.88}z`}
        fill="var(--metal)"
      />
      <rect x={-8} y={panelBottom} width={16} height={spec.riser - 4} rx={6} fill="var(--metal)" />

      {/* Panel: the back shell is offset to give the screen thickness. */}
      <rect
        x={-half + dx}
        y={panelTop + dy}
        width={spec.width}
        height={spec.height}
        rx={8}
        fill="var(--screen-back)"
      />
      <rect
        x={-half}
        y={panelTop}
        width={spec.width}
        height={spec.height}
        rx={8}
        fill="var(--screen)"
      />
      {spec.curved ? (
        <path
          d={`M${-half + 8} ${panelTop + 8}q${half} 14 ${spec.width - 16} 0v${spec.height - 30}q${-half} 14 ${-(spec.width - 16)} 0z`}
          fill="var(--screen-glass)"
        />
      ) : (
        <rect
          x={-half + 8}
          y={panelTop + 8}
          width={spec.width - 16}
          height={spec.height - 22}
          rx={3}
          fill="var(--screen-glass)"
        />
      )}

      {/* A single diagonal highlight reads as glass without adding a gradient. */}
      <path
        d={`M${-half + 20} ${panelBottom - 14}l${spec.height * 0.5} ${-(spec.height - 26)}h${spec.width * 0.13}l${-spec.height * 0.5} ${spec.height - 26}z`}
        fill="var(--screen-shine)"
        opacity={0.5}
      />

      {hasLightBar ? (
        <g>
          <rect
            x={-spec.width * 0.3}
            y={panelTop - 9}
            width={spec.width * 0.6}
            height={9}
            rx={4}
            fill="var(--metal-dark)"
          />
          <ellipse
            cy={panelTop + 26}
            rx={spec.width * 0.42}
            ry={34}
            fill="var(--lamp)"
            opacity={0.16}
          />
        </g>
      ) : null}
    </g>
  );
}
