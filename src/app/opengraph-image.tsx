import { ImageResponse } from "next/og";
import { loadGoogleFont } from "./_og/fonts";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Margin One — a phone designed to be put down";

const title = "Margin One";
const subtitle = "A phone designed to be put down.";

export default async function Image() {
  const instrumentText = `${title}${subtitle}`;
  const fontData = await loadGoogleFont("Instrument Serif", instrumentText);

  const pngSrc = await fetch(
    new URL("/device/margin-front-white.png", "https://margin-rho-virid.vercel.app"),
  )
    .then((r) => r.arrayBuffer())
    .then((b) => `data:image/png;base64,${Buffer.from(b).toString("base64")}`);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 96px",
          background: "#f4f3ef",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              fontFamily: "Instrument Serif",
              fontSize: 112,
              color: "#111",
              lineHeight: 1,
              letterSpacing: -3,
            }}
          >
            {title}
          </div>
          <div
            style={{
              marginTop: 24,
              fontFamily: "Instrument Serif",
              fontSize: 40,
              color: "rgba(17, 17, 17, 0.6)",
              lineHeight: 1,
            }}
          >
            {subtitle}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            marginTop: 15,
          }}
        >
          <img src={pngSrc} alt="" width={450} height={600} />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Instrument Serif",
          data: fontData,
          style: "normal",
          weight: 400,
        },
      ],
    },
  );
}