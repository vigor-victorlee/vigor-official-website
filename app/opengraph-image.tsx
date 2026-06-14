import { ImageResponse } from "next/og";

// Real PNG OG card (1200x630). Replaces the previous SVG og:image, which
// 404'd on the old domain and doesn't render in most social cards anyway.
// Next applies this to og:image and twitter:image across all routes.

export const alt = "VIGOR — Engineered, not pitched.";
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
          background: "#0a0a12",
          backgroundImage:
            "radial-gradient(900px 520px at 80% 16%, rgba(124,92,255,0.30), transparent 62%)",
          padding: "84px 96px",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 30,
            letterSpacing: 14,
            color: "#b9b3d6",
          }}
        >
          VIGOR DIGITAL
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>
            Engineered,
          </div>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>
            not pitched.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 27,
            color: "#9a93b8",
          }}
        >
          <div style={{ display: "flex", maxWidth: 760 }}>
            Operator-built deeptech — IIoT, AI agents, ESG, firmware.
          </div>
          <div style={{ display: "flex" }}>Penang, MY</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
