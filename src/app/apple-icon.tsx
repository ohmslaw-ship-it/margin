import { ImageResponse } from "next/og";
import { loadGoogleFont } from "./_og/fonts";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const fontData = await loadGoogleFont("DM Serif Display", "m.");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#111",
          borderRadius: 0,
        }}
      >
        <div
          style={{
            fontFamily: "DM Serif Display",
            fontSize: 124,
            color: "#f4f3ef",
            lineHeight: 1,
            marginTop: -4,
          }}
        >
          m.
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "DM Serif Display",
          data: fontData,
          style: "normal",
          weight: 400,
        },
      ],
    },
  );
}