import type { ReactNode } from "react";
import type { QuestArt as ArtKind } from "@/content/projects";
import { seeded } from "./pixel";

/** Banner artwork for a quest, drawn on a 300 × 100 pixel grid. */
export function QuestArt({ kind }: { kind: ArtKind }) {
  const rnd = seeded(kind.length * 7);
  let body: ReactNode = null;

  if (kind === "voice") {
    body = Array.from({ length: 60 }, (_, i) => {
      const h = 4 + Math.round((rnd() * 70 * Math.sin((Math.PI * i) / 60)) / 2) * 2;
      return <rect key={i} x={i * 5} y={50 - h / 2} width={3} height={h} fill={i % 9 ? "#7df9ff" : "#ffd166"} />;
    });
  }

  if (kind === "web") {
    const tiles: { x: number; y: number }[] = [];
    for (let x = 0; x < 300; x += 10) for (let y = 0; y < 100; y += 10) if (rnd() > 0.85) tiles.push({ x, y });
    body = (
      <>
        {tiles.map((t) => (
          <rect key={`${t.x}-${t.y}`} x={t.x} y={t.y} width={10} height={10} fill="#3d1f5c" />
        ))}
        <rect x={90} y={18} width={120} height={66} fill="#1a1226" />
        <rect x={90} y={18} width={120} height={8} fill="#ff6b4a" />
        <rect x={100} y={36} width={60} height={6} fill="#f4e9c9" />
        <rect x={100} y={48} width={40} height={6} fill="#c9bcdc" />
        <rect x={100} y={64} width={30} height={10} fill="#5be3b0" />
      </>
    );
  }

  if (kind === "graph") {
    const nodes = Array.from({ length: 14 }, () => [20 + Math.round(rnd() * 260), 12 + Math.round(rnd() * 76)] as const);
    body = (
      <>
        {nodes.flatMap((a, i) =>
          nodes.slice(i + 1).map((b, j) =>
            Math.hypot(a[0] - b[0], a[1] - b[1]) < 70 ? (
              <line key={`e${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#7dd3fc" strokeOpacity={0.5} />
            ) : null,
          ),
        )}
        {nodes.map((a, i) => (
          <rect key={`n${i}`} x={a[0] - 3} y={a[1] - 3} width={6} height={6} fill={i % 4 ? "#7dd3fc" : "#ffd166"} />
        ))}
      </>
    );
  }

  return (
    <svg className="px" viewBox="0 0 300 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width={300} height={100} fill="#2a1846" />
      {body}
    </svg>
  );
}
