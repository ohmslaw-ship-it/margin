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
  const lockScreenText =
    "7:12Tuesday, 8 December2 messages · 1 call";
  const [fontData, screenFontData] = await Promise.all([
    loadGoogleFont("Instrument Serif", instrumentText),
    loadGoogleFont("IBM Plex Sans", lockScreenText),
  ]);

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
            position: "relative",
            width: 450,
            height: 600,
            alignSelf: "flex-start",
            marginTop: 15,
          }}
        >
          <img src={pngSrc} alt="" width={450} height={600} />
          <div
            style={{
              position: "absolute",
              left: 116,
              top: 118,
              width: 217,
              height: 364,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              fontFamily: "IBM Plex Sans",
              color: "#161616",
            }}
          >
            <div
              style={{
                fontSize: 56,
                lineHeight: 1,
                marginTop: 36,
              }}
            >
              7:12
            </div>
            <div
              style={{
                fontSize: 11,
                marginTop: 7,
                letterSpacing: 0.2,
                opacity: 0.7,
              }}
            >
              Tuesday, 8 December
            </div>
            <div
              style={{
                position: "absolute",
                bottom: 29,
                left: 0,
                right: 0,
                textAlign: "center",
                display: "flex",
                justifyContent: "center",
                fontSize: 10,
                opacity: 0.75,
              }}
            >
              2 messages · 1 call
            </div>
          </div>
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
        {
          name: "IBM Plex Sans",
          data: screenFontData,
          style: "normal",
          weight: 400,
        },
      ],
    },
  );
}