import { seeded } from "./pixel";
import { BattleLayer } from "./battle-layer";

/**
 * The dusk title scene, drawn in a 480 × 160 pixel grid. Rendered on the
 * server with CSS motion; the hero and the bugs live in <BattleLayer> on top.
 */
const SKY: [string, number][] = [
  ["#3d1f5c", 34],
  ["#5e2a6e", 58],
  ["#8f3b78", 78],
  ["#c75a77", 94],
  ["#f08a6c", 108],
];

function ridge(base: number, amp: number, f: number, ph: number) {
  const cols: { x: number; y: number }[] = [];
  for (let x = 0; x < 480; x += 6) {
    const h = Math.round((amp * (0.6 + 0.4 * Math.sin(x * f + ph)) * (0.7 + 0.3 * Math.sin(x * f * 2.7))) / 3) * 3;
    cols.push({ x, y: base - h });
  }
  return cols;
}

export function Scene() {
  const rnd = seeded(5);
  const stars = Array.from({ length: 60 }, (_, i) => ({
    x: Math.floor(rnd() * 480),
    y: Math.floor(rnd() * 70),
    twinkle: i % 3 === 0,
    delay: (rnd() * 2.4).toFixed(1),
  }));
  const tufts = Array.from({ length: 40 }, (_, i) => i * 12 + Math.floor(rnd() * 8));
  const flies = Array.from({ length: 7 }, () => ({
    x: 200 + Math.floor(rnd() * 140),
    y: 100 + Math.floor(rnd() * 26),
    delay: (rnd() * 3).toFixed(1),
  }));
  const far = ridge(112, 46, 0.018, 1);
  const near = ridge(124, 34, 0.03, 3);
  const keep = "#241838";

  return (
    <div className="scene">
      <svg
        className="px"
        viewBox="0 0 480 160"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <rect width={480} height={160} fill="#2a1846" />
        {SKY.map(([c, y]) => (
          <rect key={c} y={y} width={480} height={160 - y} fill={c} />
        ))}
        {stars.map((s, i) => (
          <rect
            key={`s${i}`}
            x={s.x}
            y={s.y}
            width={1}
            height={1}
            fill="#fff"
            className={s.twinkle ? "tw" : undefined}
            style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
          />
        ))}
        <circle cx={130} cy={104} r={20} fill="#ffd9a0" />
        <circle cx={130} cy={104} r={14} fill="#ffe8c2" />
        {[0, 1, 2].map((c) => (
          <g key={`c${c}`} className="cloud" style={{ animationDelay: `-${c * 20}s` }}>
            <rect x={c * 150} y={20 + c * 16} width={34} height={4} fill="#c77ba8" opacity={0.55} />
            <rect x={c * 150 + 8} y={17 + c * 16} width={16} height={3} fill="#c77ba8" opacity={0.55} />
          </g>
        ))}
        {far.map((r) => (
          <rect key={`f${r.x}`} x={r.x} y={r.y} width={6} height={160 - r.y} fill="#6a3a7a" />
        ))}
        {near.map((r) => (
          <rect key={`n${r.x}`} x={r.x} y={r.y} width={6} height={160 - r.y} fill="#43285e" />
        ))}

        {/* The keep on the hill */}
        <g transform="translate(372 76)">
          <rect x={8} y={20} width={56} height={44} fill={keep} />
          <rect x={0} y={6} width={16} height={58} fill={keep} />
          <rect x={56} y={6} width={16} height={58} fill={keep} />
          <rect x={28} y={-4} width={16} height={30} fill={keep} />
          {[0, 6, 12, 56, 62, 68].map((x) => (
            <rect key={`m${x}`} x={x} y={2} width={4} height={4} fill={keep} />
          ))}
          <rect x={35} y={-16} width={2} height={12} fill={keep} />
          <rect className="flag" x={37} y={-16} width={9} height={5} fill="#ff6b4a" style={{ transformOrigin: "37px 0" }} />
          <rect x={5} y={16} width={5} height={7} fill="#ffd166" />
          <rect x={61} y={16} width={5} height={7} fill="#ffd166" />
          <rect x={33} y={8} width={6} height={8} fill="#ffd166" />
          <rect x={30} y={44} width={12} height={20} fill="#120c1e" />
        </g>

        {/* Ground */}
        <rect y={134} width={480} height={26} fill="#1f4a3a" />
        <rect y={132} width={480} height={4} fill="#3f8a5a" />
        {tufts.map((x) => (
          <rect key={`t${x}`} x={x} y={129} width={2} height={3} fill="#5bb36a" />
        ))}
        <rect y={146} width={480} height={2} fill="#183b2e" />

        {/* Campfire: two flame frames alternate */}
        <g transform="translate(276 120)">
          <rect y={12} width={18} height={3} fill="#6b3f2a" />
          <rect x={3} y={10} width={12} height={2} fill="#4a2f1f" />
          <g className="f1">
            <rect x={5} y={2} width={8} height={8} fill="#ff6b4a" />
            <rect x={7} y={0} width={4} height={10} fill="#ffd166" />
          </g>
          <g className="f2">
            <rect x={4} y={4} width={10} height={6} fill="#ff6b4a" />
            <rect x={6} y={2} width={5} height={8} fill="#ffd166" />
            <rect x={8} y={6} width={2} height={3} fill="#fff3c4" />
          </g>
        </g>
        <ellipse cx={285} cy={134} rx={22} ry={3} fill="#ffd166" opacity={0.25} />

        {flies.map((f, i) => (
          <rect key={`y${i}`} className="fly" x={f.x} y={f.y} width={2} height={2} fill="#fff3a0" style={{ animationDelay: `-${f.delay}s` }} />
        ))}
      </svg>
      <BattleLayer />
    </div>
  );
}
