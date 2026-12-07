"use client";

import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScreenPlaceholder } from "@/components/device/ScreenPlaceholder";

export type HeroScreenState = "A" | "B";

export type HeroScreenHandle = {
  prepareBlank: () => void;
  playRefresh: (toState: HeroScreenState) => gsap.core.Timeline;
  applyReducedMotion: () => void;
};

const CLIP_HIDDEN = "inset(0 0 100% 0)";
const CLIP_VISIBLE = "inset(0 0 0% 0)";

function setWillChange(el: HTMLElement | null, on: boolean) {
  if (!el) return;
  if (on) {
    el.style.willChange = "opacity, clip-path";
  } else {
    el.style.willChange = "";
  }
}

export function buildEinkRefreshTimeline({
  ink,
  dither,
  paper,
  content,
  onSwap,
}: {
  ink: HTMLElement;
  dither: HTMLElement;
  paper: HTMLElement;
  content: HTMLElement;
  onSwap: () => void;
}) {
  const tl = gsap.timeline({
    onStart: () => {
      setWillChange(ink, true);
      setWillChange(dither, true);
      setWillChange(paper, true);
      setWillChange(content, true);
    },
    onComplete: () => {
      setWillChange(ink, false);
      setWillChange(dither, false);
      setWillChange(paper, false);
      setWillChange(content, false);
    },
  });

  gsap.set(content, { clipPath: CLIP_HIDDEN });

  tl.set(ink, { opacity: 1 })
    .to({}, { duration: 0.1 })
    .set(ink, { opacity: 0 })
    .set(dither, { opacity: 1 })
    .to({}, { duration: 0.08 })
    .set(dither, { opacity: 0 })
    .set(paper, { opacity: 1 })
    .call(onSwap)
    .to({}, { duration: 0.08 })
    .set(paper, { opacity: 0 })
    .fromTo(
      content,
      { clipPath: CLIP_HIDDEN },
      {
        clipPath: CLIP_VISIBLE,
        duration: 0.3,
        ease: "steps(6)",
      },
    );

  return tl;
}

export const HeroScreen = forwardRef<HeroScreenHandle>(function HeroScreen(
  _props,
  ref,
) {
  const [activeState, setActiveState] = useState<HeroScreenState>("A");
  const stateARef = useRef<HTMLDivElement>(null);
  const stateBRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const ditherRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  const prepareBlank = useCallback(() => {
    gsap.set([stateARef.current, stateBRef.current], {
      clipPath: CLIP_HIDDEN,
    });
    gsap.set([inkRef.current, ditherRef.current, paperRef.current], {
      opacity: 0,
    });
  }, []);

  const showStateOnly = useCallback((state: HeroScreenState) => {
    const a = stateARef.current;
    const b = stateBRef.current;
    if (!a || !b) return;
    gsap.set(a, {
      clipPath: state === "A" ? CLIP_VISIBLE : CLIP_HIDDEN,
      opacity: 1,
    });
    gsap.set(b, {
      clipPath: state === "B" ? CLIP_VISIBLE : CLIP_HIDDEN,
      opacity: 1,
    });
    setActiveState(state);
  }, []);

  const playRefresh = useCallback(
    (toState: HeroScreenState) => {
      const ink = inkRef.current;
      const dither = ditherRef.current;
      const paper = paperRef.current;
      const content =
        toState === "A" ? stateARef.current : stateBRef.current;

      if (!ink || !dither || !paper || !content) {
        return gsap.timeline();
      }

      const other =
        toState === "A" ? stateBRef.current : stateARef.current;
      if (other) {
        gsap.set(other, { clipPath: CLIP_HIDDEN });
      }

      return buildEinkRefreshTimeline({
        ink,
        dither,
        paper,
        content,
        onSwap: () => {
          setActiveState(toState);
          gsap.set(content, { clipPath: CLIP_HIDDEN });
        },
      });
    },
    [],
  );

  const applyReducedMotion = useCallback(() => {
    gsap.set([inkRef.current, ditherRef.current, paperRef.current], {
      opacity: 0,
    });
    showStateOnly("A");
  }, [showStateOnly]);

  useImperativeHandle(
    ref,
    () => ({
      prepareBlank,
      playRefresh,
      applyReducedMotion,
    }),
    [prepareBlank, playRefresh, applyReducedMotion],
  );

  return (
    <div className="relative h-full w-full">
      <div
        ref={stateARef}
        className="absolute inset-0"
        aria-hidden={activeState !== "A"}
      >
        <ScreenPlaceholder />
      </div>

      <div
        ref={stateBRef}
        className="absolute inset-0 flex items-center justify-center"
        aria-hidden={activeState !== "B"}
      >
        <p
          className="font-[family-name:var(--font-display)] italic text-[#111]"
          style={{
            fontSize: "14cqw",
            lineHeight: 1,
          }}
        >
          Put it down.
        </p>
      </div>

      <div className="pointer-events-none absolute inset-0 z-10" aria-hidden>
        <div ref={inkRef} className="absolute inset-0 bg-[#111] opacity-0" />
        <div
          ref={ditherRef}
          className="absolute inset-0 opacity-0"
          style={{
            backgroundImage:
              "repeating-conic-gradient(#111 0 25%, transparent 0 50%)",
            backgroundSize: "3px 3px",
          }}
        />
        <div
          ref={paperRef}
          className="absolute inset-0 bg-[#e9e7e1] opacity-0"
        />
      </div>
    </div>
  );
});