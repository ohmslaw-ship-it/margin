"use client";

import Image from "next/image";
import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

const DEVICE_LAYERS = [
  {
    finish: "white" as const,
    side: "front" as const,
    src: "/device/margin-front-white.png",
  },
  {
    finish: "white" as const,
    side: "back" as const,
    src: "/device/margin-back-white.png",
  },
  {
    finish: "black" as const,
    side: "front" as const,
    src: "/device/margin-front-black.png",
  },
  {
    finish: "black" as const,
    side: "back" as const,
    src: "/device/margin-back-black.png",
  },
] as const;

type Finish = "white" | "black";
type Side = "front" | "back";

export type MarginDeviceProps = {
  finish?: Finish;
  side?: Side;
  priority?: boolean;
  sizes?: string;
  className?: string;
  debugScreen?: boolean;
  children?: ReactNode;
};

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function MarginDevice({
  finish = "white",
  side = "front",
  priority = false,
  sizes = "(max-width: 768px) 72vw, 420px",
  className = "",
  debugScreen = false,
  children,
}: MarginDeviceProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const transitionDuration = reducedMotion ? "0ms" : "450ms";
  const transitionTiming = "cubic-bezier(0.4, 0, 0.2, 1)";
  const opacityTransition = `opacity ${transitionDuration} ${transitionTiming}`;

  const isFront = side === "front";

  const screenSlotStyle: CSSProperties = {
    position: "absolute",
    zIndex: 2,
    left: "25.88%",
    top: "19.74%",
    width: "48.24%",
    height: "60.63%",
    borderRadius: "2.61% / 1.96%",
    overflow: "hidden",
    containerType: "size",
    background: "transparent",
    color: "#161616",
    mixBlendMode: "multiply",
    opacity: isFront ? 1 : 0,
    transition: opacityTransition,
    pointerEvents: isFront ? "auto" : "none",
    outline: debugScreen ? "1px solid red" : undefined,
  };

  return (
    <div
      className={`relative isolate w-full ${className}`.trim()}
      style={{ aspectRatio: "864 / 1152" }}
    >
      <div
        aria-hidden
        className="absolute z-0 blur-[10px]"
        style={{
          left: "23%",
          width: "54%",
          top: "83.5%",
          height: "4%",
          borderRadius: "50%",
          background:
            "radial-gradient(closest-side, rgba(0,0,0,0.28), rgba(0,0,0,0))",
        }}
      />

      {DEVICE_LAYERS.map((layer) => {
        const active = layer.finish === finish && layer.side === side;
        const alt = `Margin One, ${finish}, ${side === "front" ? "front" : "back"} view`;

        return (
          <Image
            key={layer.src}
            src={layer.src}
            alt={active ? alt : ""}
            fill
            sizes={sizes}
            priority={priority && active}
            aria-hidden={!active}
            className="object-contain"
            style={{
              zIndex: 1,
              opacity: active ? 1 : 0,
              transition: opacityTransition,
            }}
          />
        );
      })}

      <div style={screenSlotStyle}>{children}</div>
    </div>
  );
}