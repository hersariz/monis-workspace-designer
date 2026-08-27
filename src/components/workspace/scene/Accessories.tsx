import { DESK_TOP } from "./geometry";

/**
 * Desk-top extras. Each one is positioned relative to the desk edges it is given
 * rather than to fixed coordinates, so a narrower desk pulls them inward instead
 * of leaving them floating.
 */

const BASE = DESK_TOP.baselineY;
const DX = DESK_TOP.depth.x;
const DY = DESK_TOP.depth.y;

export function DeskLamp({ left }: { left: number }) {
  const x = left + 40;
  return (
    <g transform={`translate(${x} ${BASE})`}>
      <ellipse cx={6} cy={4} rx={26} ry={7} fill="var(--scene-shadow)" opacity={0.35} />
      <path d={`M-22 0h44l${DX} ${DY}h-44z`} fill="var(--metal)" />
      <rect x={-22} y={-6} width={44} height={7} rx={3} fill="var(--metal-dark)" />
      <path
        d="M0 -6C0 -74 6 -100 34 -108"
        fill="none"
        stroke="var(--metal)"
        strokeWidth={7}
        strokeLinecap="round"
      />
      {/* Shade: a tapered dome with a lit underside and the light it throws. */}
      <path d="M20 -118h40l10 26h-60z" fill="var(--metal-dark)" />
      <path d="M20 -118h40l4 6h-48z" fill="var(--metal-light)" />
      <ellipse cx={40} cy={-92} rx={30} ry={5} fill="var(--lamp)" />
      {/* The pool of light it throws, not a visible cone. */}
      <ellipse cx={46} cy={-2} rx={62} ry={11} fill="var(--lamp)" opacity={0.22} />
    </g>
  );
}

export function LaptopStand({ left }: { left: number }) {
  const x = left + 116;
  const deck = -40; // Height of the stand's top plate above the desk.
  return (
    <g transform={`translate(${x} ${BASE}) scale(0.86)`}>
      <ellipse cx={8} cy={3} rx={48} ry={9} fill="var(--scene-shadow)" opacity={0.32} />

      {/* Angled riser: two struts and the plate they carry. */}
      <path d={`M-34 0l16 ${deck}h9l-16 ${-deck}z`} fill="var(--metal-dark)" />
      <path d={`M30 0l16 ${deck}h9l-16 ${-deck}z`} fill="var(--metal-dark)" />
      <path d={`M-20 ${deck}h66l${DX} ${DY}h-66z`} fill="var(--metal)" />
      <rect x={-20} y={deck} width={66} height={5} fill="var(--metal-light)" />

      {/* Laptop: base on the plate, lid raised behind it. */}
      <path d={`M-14 ${deck - 5}h58l${DX} ${DY}h-58z`} fill="var(--metal-light)" />
      <path
        d={`M4 ${deck - 7}h56l-10 -46h-56z`}
        fill="var(--screen)"
      />
      <path d={`M9 ${deck - 12}h46l-8 -36h-46z`} fill="var(--screen-glass)" />
    </g>
  );
}

export function KeyboardAndMouse({ centre }: { centre: number }) {
  // Sits nearer the front edge than the screens do, so the two read as being at
  // different depths rather than stacked on one line.
  return (
    <g transform={`translate(${centre} ${BASE + 12})`}>
      <ellipse cx={6} cy={2} rx={98} ry={9} fill="var(--scene-shadow)" opacity={0.28} />
      {/* Keyboard */}
      <path d={`M-84 0h132l${DX} ${DY}h-132z`} fill="var(--screen)" />
      <rect x={-84} y={-5} width={132} height={6} rx={2} fill="var(--screen-back)" />
      <g fill="var(--screen-glass)" opacity={0.7}>
        {[0, 1, 2].map((row) =>
          Array.from({ length: 12 }).map((_, col) => (
            <rect
              key={`${row}-${col}`}
              x={-76 + col * 10 + row * 5}
              y={-4 + row * -5}
              width={7}
              height={3}
              rx={1}
            />
          )),
        )}
      </g>
      {/* Mouse */}
      <ellipse cx={82} cy={-12} rx={15} ry={11} fill="var(--screen)" />
      <ellipse cx={82} cy={-15} rx={13} ry={9} fill="var(--screen-back)" />
      <rect x={81} y={-22} width={2} height={7} rx={1} fill="var(--screen-glass)" />
    </g>
  );
}
