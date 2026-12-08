import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import sprites from "./sprites.json";

/**
 * Pixel-art primitives. Sprites are string maps: one character per pixel,
 * "." is transparent, any other letter is looked up in PALETTE.
 * Safe to import from both server and client components (no hooks).
 */
const PALETTE: Record<string, string> = {
  y: "#ffd166",
  ...sprites.palette, // A / a read --a / --a2, set per icon
};

/** Deterministic PRNG, so server and client render identical art. */
export function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function PixelMap({ rows, classes = {} }: { rows: readonly string[]; classes?: Record<string, string> }) {
  return (
    <>
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          ch === "." ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={PALETTE[ch]} className={classes[ch]} />
          ),
        ),
      )}
    </>
  );
}

/** One <path> per colour, so a sprite costs a handful of DOM nodes. */
export function PixelPaths({ rows, ox = 0, oy = 0 }: { rows: readonly string[]; ox?: number; oy?: number }) {
  const byColor: Record<string, string[]> = {};
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== ".") (byColor[ch] ??= []).push(`M${x + ox} ${y + oy}h1v1h-1z`);
    }),
  );
  return (
    <>
      {Object.entries(byColor).map(([ch, d]) => (
        <path key={ch} d={d.join("")} fill={PALETTE[ch]} />
      ))}
    </>
  );
}

const HERO = sprites.hero;
export const HERO_VIEWBOX = `0 0 ${HERO.width} ${HERO.height}`;

/**
 * The senior archmage-engineer, standing, facing right (24 × 30 units).
 * Shares its pixels with the battle engine and scripts/render-avatar.py.
 */
export function HeroSprite() {
  return (
    <>
      <PixelPaths rows={HERO.body} />
      <PixelPaths rows={HERO.legs.stand} oy={HERO.body.length} />
      <PixelPaths rows={HERO.staff} ox={HERO.staffX} />
      <circle className="orb" cx={HERO.staffX + 2.5} cy={3.5} r={3.5} fill="#7df9ff" opacity={0.3} />
    </>
  );
}

const RAVEN = [
  "............",
  "....kkk.....",
  "...kkkkk....",
  "..kkwkkkkk..",
  ".ggkkkkkkkk.",
  "...kkkkkkkkk",
  "....kkkkkk..",
  "....kk.kk...",
  "...gg..gg...",
];

export function Raven({ className }: { className?: string }) {
  return (
    <svg className={`px ${className ?? ""}`} viewBox="0 0 12 12" aria-hidden="true">
      <PixelMap rows={RAVEN} />
    </svg>
  );
}

export type IconKind = "tome" | "tool" | "relic" | "rune" | "chest";

const ICONS: Record<IconKind, string[]> = {
  tome: ["kkkkkkk.", "kAAAAAwk", "kAyyAAwk", "kAAAAAwk", "kAAAAAwk", "kAAAAAwk", "kaaaaawk", ".kkkkkkk"],
  tool: ["..k..k..", ".kAkkAk.", "kAAAAAAk", ".kAwwAk.", ".kAwwAk.", "kAAAAAAk", ".kAkkAk.", "..k..k.."],
  relic: ["...kk...", "..kwAk..", ".kwAAAk.", "kwAAAAak", "kAAAAaak", ".kAAaak.", "..kAak..", "...kk..."],
  rune: ["..kkkk..", ".kAAAAk.", "kAAwwAak", "kAwAAwak", "kAAwwAak", "kAAwAAak", ".kaaaak.", "..kkkk.."],
  chest: [".kkkkkk.", "kAAAAAAk", "kaaaaaak", "kkkyykkk", "kAAyyAAk", "kAAAAAak", "kaaaaaak", ".kkkkkk."],
};

export function PixelIcon({ kind, color, shade }: { kind: IconKind; color: string; shade: string }) {
  return (
    <svg
      className="px"
      viewBox="0 0 8 8"
      style={{ "--a": color, "--a2": shade } as CSSProperties}
      aria-hidden="true"
    >
      <PixelMap rows={ICONS[kind]} />
    </svg>
  );
}

export function Heart() {
  return (
    <svg className="px" viewBox="0 0 11 10" aria-hidden="true">
      <path fill="#ff6b4a" d="M1 1h3v1h1v1h1V2h1V1h3v1h1v4h-1v1H9v1H8v1H7v1H4V9H3V8H2V7H1V6H0V2h1z" />
      <path fill="#ff9f85" d="M2 2h1v1H2z" />
    </svg>
  );
}

export function Trophy() {
  return (
    <svg className="px cup" viewBox="0 0 8 8" aria-hidden="true">
      <path fill="#ffd166" d="M1 0h6v1h1v2H7v1H6v1H5v1h1v2H2V6h1V5H2V4H1V3H0V1h1z" />
      <path fill="#fff3c4" d="M2 1h1v2H2z" />
    </svg>
  );
}

/** Cream-framed game window with an optional coral title tab. */
export function Win({
  title,
  className = "",
  children,
  ...rest
}: { title?: string; className?: string; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`win ${className}`} {...rest}>
      {title ? <span className="win-title">{title}</span> : null}
      {children}
    </div>
  );
}
