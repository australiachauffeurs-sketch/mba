import { ImageResponse } from "next/og";

// Default social preview image for every page that doesn't define its own.
export const alt = "UniConnect AI – the AI networking platform for MBA communities";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #4f46e5 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#6366f1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              fontWeight: 800,
            }}
          >
            U
          </div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>UniConnect AI</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.1, maxWidth: 1000 }}>
            The AI networking platform for MBA communities
          </div>
          <div style={{ fontSize: 30, color: "#c7d2fe" }}>
            Career roadmaps · Mentor matching · Warm introductions · Jobs and events
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 24, color: "#e0e7ff" }}>
          {["Students", "Alumni", "Faculty", "Investors", "Employers"].map((r) => (
            <div key={r} style={{ padding: "8px 20px", borderRadius: 999, background: "rgba(255,255,255,0.12)" }}>
              {r}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
