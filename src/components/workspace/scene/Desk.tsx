import type { DeskId } from "@/lib/types";
import { DESK, deskSpan } from "./geometry";

/**
 * Both desks share one slab and differ only in their legs — which is exactly the
 * difference in the real products: a powered column versus a wooden crank frame.
 */
export function Desk({ deskId }: { deskId: DeskId }) {
  const { left, right } = deskSpan(deskId);
  const { surfaceY, depth, frontFootY, backFootY } = DESK;
  const backLeft = left + depth.x;
  const backRight = right + depth.x;
  const backY = surfaceY + depth.y;

  return (
    <g id="desk">
      <ellipse
        cx={(left + right) / 2 + 16}
        cy={frontFootY - 4}
        rx={(right - left) / 2 + 26}
        ry={24}
        fill="var(--scene-shadow)"
        opacity={0.32}
      />

      {deskId === "desk-electric" ? (
        <ElectricLegs left={left} right={right} frontFootY={frontFootY} backFootY={backFootY} />
      ) : (
        <WoodenLegs left={left} right={right} frontFootY={frontFootY} backFootY={backFootY} />
      )}

      {/* Slab: top face, then the front edge that gives it thickness. */}
      <path
        d={`M${left} ${surfaceY}H${right}L${backRight} ${backY}H${backLeft}Z`}
        fill="var(--wood)"
      />
      <path
        d={`M${left} ${surfaceY}H${right}v13H${left}z`}
        fill="var(--wood-mid)"
      />
      <path
        d={`M${right} ${surfaceY}l${depth.x} ${depth.y}v13l-${depth.x} ${-depth.y}z`}
        fill="var(--wood-dark)"
      />
    </g>
  );
}

type LegProps = { left: number; right: number; frontFootY: number; backFootY: number };

/**
 * A powered sit-stand frame: one steel column per side on a T foot that runs
 * front to back, which is why the foot is drawn as a parallelogram.
 */
function ElectricLegs({ left, right, frontFootY }: LegProps) {
  const inset = 34;
  const { slabBottomY, depth } = DESK;

  return (
    <g>
      {[left + inset, right - inset].map((x) => {
        const columnTop = slabBottomY + depth.y / 2;
        return (
          <g key={x}>
            {/* Foot: top face receding, then the front edge. */}
            <path
              d={`M${x - 40} ${frontFootY}h80l${depth.x} ${depth.y / 2}h-80z`}
              fill="var(--metal)"
            />
            <path
              d={`M${x - 40} ${frontFootY}h80v11h-80z`}
              fill="var(--metal-dark)"
            />
            {/* Column: outer shell, inner sleeve, and a highlight down one edge. */}
            <rect
              x={x - 16}
              y={columnTop}
              width={32}
              height={frontFootY - columnTop}
              fill="var(--metal-dark)"
            />
            <rect
              x={x - 12}
              y={columnTop + 4}
              width={24}
              height={frontFootY - columnTop - 4}
              fill="var(--metal)"
            />
            <rect
              x={x - 10}
              y={columnTop + 6}
              width={6}
              height={frontFootY - columnTop - 8}
              fill="var(--metal-light)"
            />
          </g>
        );
      })}
    </g>
  );
}

/** A wooden frame: four tapered legs braced by a stretcher near the floor. */
function WoodenLegs({ left, right, frontFootY, backFootY }: LegProps) {
  const inset = 26;
  const { slabBottomY, depth } = DESK;
  const front = [left + inset, right - inset];

  return (
    <g>
      {/* Back pair and their stretcher, drawn first so the front pair overlaps. */}
      {front.map((x) => (
        <path
          key={`back-${x}`}
          d={`M${x + depth.x - 9} ${slabBottomY + depth.y}h18l4 ${backFootY - slabBottomY - depth.y}h-26z`}
          fill="var(--wood-dark)"
        />
      ))}
      <rect
        x={front[0] + depth.x}
        y={backFootY - 74}
        width={front[1] - front[0]}
        height={9}
        fill="var(--wood-dark)"
      />

      {front.map((x, index) => (
        <path
          key={`front-${x}`}
          // Legs splay outward: the left one leans left, the right one right.
          d={
            index === 0
              ? `M${x - 10} ${slabBottomY}h20l-6 ${frontFootY - slabBottomY}h-20z`
              : `M${x - 10} ${slabBottomY}h20l6 ${frontFootY - slabBottomY}h-20z`
          }
          fill="var(--wood-mid)"
        />
      ))}
      <rect
        x={front[0] - 2}
        y={frontFootY - 84}
        width={front[1] - front[0] + 4}
        height={11}
        fill="var(--wood-mid)"
      />
    </g>
  );
}
