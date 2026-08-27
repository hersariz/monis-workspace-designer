import { HORIZON_Y, PLANT_ANCHOR, VIEW_BOX } from "./geometry";

/**
 * Wall, floor and the plant in the corner. None of it is rentable — it is the
 * room the setup is being delivered into, and it never changes.
 */
export function Room() {
  return (
    <g id="scene-room">
      <rect width={VIEW_BOX.width} height={VIEW_BOX.height} fill="var(--scene-wall)" />
      <circle cx={510} cy={330} r={286} fill="var(--scene-glow)" />
      <rect
        y={HORIZON_Y}
        width={VIEW_BOX.width}
        height={VIEW_BOX.height - HORIZON_Y}
        fill="var(--scene-floor)"
      />
      <ellipse cx={510} cy={604} rx={430} ry={84} fill="var(--scene-rug)" />
      <Plant />
    </g>
  );
}

function Plant() {
  const { x, y } = PLANT_ANCHOR;
  return (
    <g transform={`translate(${x} ${y}) scale(0.88)`}>
      <ellipse cy={0} rx={56} ry={12} fill="var(--scene-shadow)" opacity={0.45} />
      {/* Stems start at the soil line, just inside the rim. */}
      <g transform="translate(0 -8)">
        <g
          fill="none"
          stroke="var(--leaf-dark)"
          strokeWidth={3}
          strokeLinecap="round"
        >
          <path d="M0 0C0 -34 -2 -54 0 -70" />
          <path d="M0 0C-6 -32 -20 -44 -29 -52" />
          <path d="M0 0C8 -32 22 -42 31 -50" />
          <path d="M0 0C-6 -20 -14 -28 -21 -33" />
          <path d="M0 0C6 -20 14 -28 21 -31" />
        </g>
        {LEAVES.map((leaf, index) => (
          <path
            key={index}
            d="M0 0C13 -13 15 -38 0 -58C-15 -38 -13 -13 0 0Z"
            transform={leaf.transform}
            fill={leaf.dark ? "var(--leaf-dark)" : "var(--leaf)"}
          />
        ))}
      </g>
      <path
        d="M-30 2h60l-8 62a10 10 0 0 1-10 9h-24a10 10 0 0 1-10-9z"
        fill="var(--pot)"
      />
      <path d="M14 2h16l-8 62a10 10 0 0 1-10 9h-6z" fill="var(--pot-dark)" opacity={0.4} />
      <rect x={-36} y={-10} width={72} height={15} rx={7} fill="var(--pot)" />
      <ellipse cy={-7} rx={29} ry={5} fill="var(--pot-dark)" />
    </g>
  );
}

const LEAVES = [
  { transform: "translate(-21 -33) rotate(-52) scale(0.85)", dark: true },
  { transform: "translate(21 -31) rotate(50) scale(0.85)", dark: false },
  { transform: "translate(-29 -52) rotate(-30)", dark: true },
  { transform: "translate(31 -50) rotate(30) scale(1.05)", dark: false },
  { transform: "translate(0 -70) scale(1.15)", dark: false },
] as const;
