import { ImageResponse } from "next/og";

export const alt = "Pryon Technologies — Technology That Moves Business Forward";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b1f3a",
          padding: 72,
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "linear-gradient(100deg,#0757b8,#0799a5,#55d6a6)",
            }}
          />
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 4 }}>PRYON TECHNOLOGIES</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>Technology that moves business forward.</div>
          <div style={{ fontSize: 34, color: "#55d6a6" }}>Build smarter. Market better. Scale faster.</div>
        </div>
        <div style={{ fontSize: 26, color: "rgba(255,255,255,0.7)" }}>
          Websites · Shopify · SEO &amp; AEO · Custom software · AI automation
        </div>
      </div>
    ),
    size,
  );
}
