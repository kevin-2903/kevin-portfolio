import { ImageResponse } from "next/og";

export const alt = "Kevin B — AI Engineer";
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
          padding: 64,
          background: "#0b0b0a",
          color: "#efeee9",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#8a8984", letterSpacing: 4 }}>
          <span>SAMPLING · STEP 50/50</span>
          <span>CHENNAI, INDIA</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 30, color: "#ff4f1f", letterSpacing: 6 }}>AI ENGINEER</span>
          <span style={{ fontSize: 210, fontWeight: 900, lineHeight: 0.9, letterSpacing: -6 }}>KEVIN B</span>
          <span style={{ fontSize: 30, color: "#efeee9cc", marginTop: 24 }}>
            Generative-AI pipelines, agent workflows and full-stack products.
          </span>
        </div>
      </div>
    ),
    size,
  );
}
