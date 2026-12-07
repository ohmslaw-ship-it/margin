"use client";

import { useState } from "react";
import { MarginDevice } from "@/components/device/MarginDevice";
import { ScreenPlaceholder } from "@/components/device/ScreenPlaceholder";

const STATIC_VIEWS = [
  { finish: "white" as const, side: "front" as const, label: "White · front" },
  { finish: "white" as const, side: "back" as const, label: "White · back" },
  { finish: "black" as const, side: "front" as const, label: "Black · front" },
  { finish: "black" as const, side: "back" as const, label: "Black · back" },
];

const buttonClass =
  "font-[family-name:var(--font-sans)] text-sm text-ink border border-ink rounded-full bg-transparent px-[18px] py-[10px] cursor-pointer";

export function LabContent() {
  const [finish, setFinish] = useState<"white" | "black">("white");
  const [side, setSide] = useState<"front" | "back">("front");

  return (
    <main
      className="mx-auto flex w-full max-w-[1200px] flex-col gap-16 px-6 py-16 md:px-12 md:py-24"
      style={{ background: "#f4f3ef" }}
    >
      <section className="grid grid-cols-2 gap-10 md:grid-cols-4">
        {STATIC_VIEWS.map((view) => (
          <figure key={view.label} className="flex flex-col items-center gap-3">
            <MarginDevice
              finish={view.finish}
              side={view.side}
              className="w-[240px] max-w-full"
            />
            <figcaption className="font-[family-name:var(--font-sans)] text-sm text-ink">
              {view.label}
            </figcaption>
          </figure>
        ))}
      </section>

      <section className="flex flex-wrap justify-center gap-12">
        <MarginDevice
          finish="white"
          side="front"
          debugScreen
          className="w-[360px] max-w-full"
        >
          <ScreenPlaceholder />
        </MarginDevice>
        <MarginDevice
          finish="black"
          side="front"
          debugScreen
          className="w-[360px] max-w-full"
        >
          <ScreenPlaceholder />
        </MarginDevice>
      </section>

      <section className="flex flex-col items-center gap-6">
        <MarginDevice
          finish={finish}
          side={side}
          className="w-[380px] max-w-full"
        >
          <ScreenPlaceholder />
        </MarginDevice>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className={buttonClass}
            onClick={() =>
              setFinish((f) => (f === "white" ? "black" : "white"))
            }
          >
            Swap finish
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
          >
            Flip
          </button>
        </div>
      </section>
    </main>
  );
}