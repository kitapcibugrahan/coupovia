import { ImageResponse } from "next/og";
import { siteConfig } from "./lib/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 45%, #5b21b6 100%)",
          color: "white",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "16px",
              background: "rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            C
          </div>
          <span style={{ fontSize: "48px", fontWeight: 700 }}>{siteConfig.name}</span>
        </div>
        <p style={{ fontSize: "40px", fontWeight: 600, lineHeight: 1.2, maxWidth: "900px", margin: 0 }}>
          Verified coupon codes from Turkiye&apos;s top stores
        </p>
        <p style={{ fontSize: "24px", opacity: 0.85, marginTop: "24px", maxWidth: "800px" }}>
          Trendyol · Hepsiburada · Amazon · 200+ partner stores
        </p>
      </div>
    ),
    { ...size },
  );
}
