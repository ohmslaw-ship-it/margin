import { ImageResponse } from "next/og";
import { loadGoogleFont } from "./_og/fonts";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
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
          borderRadius: 14,
        }}
      >
        <div
          style={{
            fontFamily: "DM Serif Display",
            fontSize: 44,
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