import type { Metadata } from "next";
import {
  DM_Serif_Display,
  IBM_Plex_Sans,
  Instrument_Serif,
  Inter_Tight,
} from "next/font/google";
import "./globals.css";

const dmSerifDisplay = DM_Serif_Display({
  weight: "400",
  variable: "--font-display-bold",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  weight: "400",
  variable: "--font-display",
  subsets: ["latin"],
});

const interTight = Inter_Tight({
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  subsets: ["latin"],
});

const ibmPlexSans = IBM_Plex_Sans({
  weight: ["400", "500"],
  variable: "--font-screen",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Margin One — a phone designed to be put down",
  description: "Margin One is an e-ink phone with tools, not apps.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSerifDisplay.variable} ${instrumentSerif.variable} ${interTight.variable} ${ibmPlexSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}