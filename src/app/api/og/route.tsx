import { ImageResponse } from "next/og";

export const runtime = "edge";

const WIDTH = 1200;
const HEIGHT = 630;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const title = (searchParams.get("title") ?? "오늘의 미국 주식 브리핑").slice(0, 80);
  const subtitle = (searchParams.get("subtitle") ?? "").slice(0, 120);
  const category = (searchParams.get("category") ?? "").slice(0, 24);
  const date = (searchParams.get("date") ?? "").slice(0, 24);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px",
        background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)",
        color: "white",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div
          style={{
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: "0.25em",
            color: "#0066FF",
          }}
        >
          WALLBRIEF
        </div>
        {category && (
          <div
            style={{
              fontSize: 18,
              padding: "8px 18px",
              border: "1px solid #333",
              borderRadius: 6,
              color: "#cccccc",
              letterSpacing: "0.05em",
            }}
          >
            {category}
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            fontSize: 60,
            fontWeight: 700,
            lineHeight: 1.15,
            color: "white",
            display: "flex",
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.45,
              color: "#a3a3a3",
              display: "flex",
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 20,
          color: "#737373",
        }}
      >
        <div style={{ display: "flex" }}>{date || "매일 오전 7시 (KST)"}</div>
        <div style={{ display: "flex" }}>wallbrief.com</div>
      </div>
    </div>,
    { width: WIDTH, height: HEIGHT },
  );
}
