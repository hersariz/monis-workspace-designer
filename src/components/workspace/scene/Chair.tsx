import type { ChairId } from "@/lib/types";
import { CHAIR_ANCHOR } from "./geometry";

/**
 * Drawn from the floor contact point up, so every model shares one base, column
 * and seat height and differs only above the seat — which is what actually
 * differs between the three real chairs.
 */
export function Chair({ chairId }: { chairId: ChairId }) {
  return (
    <g id="chair" transform={`translate(${CHAIR_ANCHOR.x} ${CHAIR_ANCHOR.y})`}>
      <ellipse rx={104} ry={18} fill="var(--scene-shadow)" opacity={0.4} />
      <Base />
      <rect x={-9} y={-146} width={18} height={122} rx={7} fill="var(--metal)" />
      <Seat />
      {chairId === "chair-ergonomic" ? (
        <MeshBack />
      ) : chairId === "chair-furradec" ? (
        <PaddedBack />
      ) : (
        <HighBack />
      )}
    </g>
  );
}

function Base() {
  const spokes = [
    { x: -92, y: -6 },
    { x: -44, y: 12 },
    { x: 44, y: 12 },
    { x: 92, y: -6 },
    { x: 2, y: -30 },
  ];
  return (
    <g>
      <g stroke="var(--metal-dark)" strokeWidth={10} strokeLinecap="round" fill="none">
        {spokes.map((s) => (
          <path key={`${s.x}-${s.y}`} d={`M0 -24L${s.x} ${s.y}`} />
        ))}
      </g>
      <g fill="var(--screen)">
        {spokes.map((s) => (
          <ellipse key={`c-${s.x}`} cx={s.x} cy={s.y + 4} rx={9} ry={6} />
        ))}
      </g>
    </g>
  );
}

/** Seat and armrests, shared by all three models. */
function Seat() {
  return (
    <g>
      {/* Seat pan: the receding half sits behind and above the front half. */}
      <rect x={-58} y={-198} width={140} height={28} rx={12} fill="var(--fabric-dark)" />
      <rect x={-72} y={-186} width={140} height={30} rx={13} fill="var(--fabric)" />
      <rect x={-68} y={-160} width={132} height={10} rx={5} fill="var(--fabric-dark)" />

      {/* Armrest uprights, then the pads they carry. */}
      <rect x={-70} y={-232} width={10} height={44} rx={4} fill="var(--metal-dark)" />
      <rect x={58} y={-232} width={10} height={44} rx={4} fill="var(--metal-dark)" />
      <rect x={-80} y={-240} width={44} height={11} rx={5} fill="var(--screen)" />
      <rect x={44} y={-240} width={44} height={11} rx={5} fill="var(--screen)" />
    </g>
  );
}

/** Open mesh: a rounded frame with the weave suggested by thin lines. */
function MeshBack() {
  return (
    <g>
      <rect x={-52} y={-286} width={110} height={112} rx={38} fill="var(--fabric-dark)" />
      <rect x={-62} y={-296} width={110} height={112} rx={38} fill="var(--fabric)" />
      <g stroke="var(--fabric-dark)" strokeWidth={2} opacity={0.45}>
        {[-268, -252, -236, -220, -204].map((y) => (
          <path key={y} d={`M-52 ${y}h90`} />
        ))}
      </g>
      <rect x={-58} y={-200} width={102} height={14} rx={7} fill="var(--fabric-dark)" />
    </g>
  );
}

/** A thicker cushioned back with a lumbar seam. */
function PaddedBack() {
  return (
    <g>
      <rect x={-50} y={-300} width={112} height={126} rx={30} fill="var(--fabric-dark)" />
      <rect x={-62} y={-312} width={112} height={126} rx={30} fill="var(--fabric)" />
      <rect x={-50} y={-256} width={88} height={7} rx={3} fill="var(--fabric-dark)" opacity={0.4} />
      <rect x={-50} y={-232} width={88} height={7} rx={3} fill="var(--fabric-dark)" opacity={0.4} />
    </g>
  );
}

/** Tall back with a separate headrest above the shoulder line. */
function HighBack() {
  return (
    <g>
      <rect x={-48} y={-318} width={108} height={144} rx={26} fill="var(--fabric-dark)" />
      <rect x={-60} y={-330} width={108} height={144} rx={26} fill="var(--fabric)" />
      <rect x={-48} y={-274} width={84} height={7} rx={3} fill="var(--fabric-dark)" opacity={0.4} />
      <rect x={-14} y={-360} width={14} height={36} fill="var(--metal)" />
      <rect x={-46} y={-398} width={84} height={44} rx={20} fill="var(--fabric-dark)" />
      <rect x={-54} y={-406} width={84} height={44} rx={20} fill="var(--fabric)" />
    </g>
  );
}
