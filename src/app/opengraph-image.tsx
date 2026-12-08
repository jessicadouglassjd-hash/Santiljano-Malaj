import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/content/site";

/** Needed by `output: "export"`: render once at build time. */
export const dynamic = "force-static";

export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Dusk sky bands, matching the title scene.
const BANDS = ["#2a1846", "#3d1f5c", "#5e2a6e", "#8f3b78", "#c75a77", "#f08a6c"];

const portrait = `data:image/png;base64,${(await readFile(join(process.cwd(), "src/assets/portrait.png"))).toString("base64")}`;

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative" }}>
        {BANDS.map((c) => (
          <div key={c} style={{ flex: 1, background: c, display: "flex" }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: "#1f4a3a", borderTop: "12px solid #3f8a5a", display: "flex" }} />
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 120,
            display: "flex",
            flexDirection: "column",
            gap: 24,
            padding: "36px 44px",
            background: "#2a1f45",
            border: "8px solid #f4e9c9",
            boxShadow: "12px 12px 0 #0d0816",
            color: "#f4e9c9",
          }}
        >
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: 2, display: "flex" }}>{site.name}</div>
          <div style={{ fontSize: 34, color: "#ffd166", display: "flex" }}>{site.role}</div>
          <div style={{ fontSize: 28, color: "#c9bcdc", display: "flex" }}>▶ Press start</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img only */}
        <img
          src={portrait}
          alt=""
          width={380}
          height={380}
          style={{ position: "absolute", right: 90, top: 70, border: "8px solid #ffd166", boxShadow: "12px 12px 0 #0d0816", imageRendering: "pixelated" }}
        />
      </div>
    ),
    size,
  );
}
