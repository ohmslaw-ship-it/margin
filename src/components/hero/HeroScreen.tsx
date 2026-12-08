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
  requestSwap: (toState: HeroScreenState) => void;
  getActiveState: () => HeroScreenState;
  applyReducedMotion: () => void;
};

const CLIP_HIDDEN = "inset(0 0 100% 0)";
const CLIP_VISIBLE = "inset(0 0 0% 0)";

const SWAP_COOLDOWN_MS = 1500;

function setWillChange(el: HTMLElement | null, on: boolean) {
  if (!el) return;
  el.style.willChange = on ? "opacity, clip-path" : "";
}

export function buildEinkRefreshTimeline({
  dither,
  paper,
  content,
  onSwap,
}: {
  dither: HTMLElement;
  paper: HTMLElement;
  content: HTMLElement;
  onSwap: () => void;
}) {
  const tl = gsap.timeline({
    onStart: () => {
      setWillChange(dither, true);
      setWillChange(paper, true);
      setWillChange(content, true);
    },
    onComplete: () => {
      setWillChange(dither, false);
      setWillChange(paper, false);
      setWillChange(content, false);
    },
  });

  gsap.set(content, { clipPath: CLIP_HIDDEN });

  tl.set(dither, { opacity: 1 })
    .to({}, { duration: 0.14 })
    .set(dither, { opacity: 0 })
    .set(paper, { opacity: 1 })
    .call(onSwap)
    .to({}, { duration: 0.1 })
    .set(paper, { opacity: 0 })
    .fromTo(
      content,
      { clipPath: CLIP_HIDDEN },
      {
        clipPath: CLIP_VISIBLE,
        duration: 0.6,
        ease: "steps(12)",
      },
    );

  return tl;
}

/** Time from refresh start until content begins printing (for headline sync). */
export const REFRESH_CONTENT_PRINT_START = 0.24;

export const HeroScreen = forwardRef<HeroScreenHandle>(function HeroScreen(
  _props,
  ref,
) {
  const [activeState, setActiveState] = useState<HeroScreenState>("A");
  const visibleStateRef = useRef<HeroScreenState>("A");
  const stateARef = useRef<HTMLDivElement>(null);
  const stateBRef = useRef<HTMLDivElement>(null);
  const ditherRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  const swapPlayingRef = useRef(false);
  const swapCooldownRef = useRef(false);
  const pendingSwapRef = useRef<HeroScreenState | null>(null);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const prepareBlank = useCallback(() => {
    gsap.set([stateARef.current, stateBRef.current], {
      clipPath: CLIP_HIDDEN,
    });
    gsap.set([ditherRef.current, paperRef.current], { opacity: 0 });
    visibleStateRef.current = "A";
  }, []);

  const showStateOnly = useCallback((state: HeroScreenState) => {
    const a = stateARef.current;
    const b = stateBRef.current;
    if (!a || !b) return;
    gsap.set(a, {
      clipPath: state === "A" ? CLIP_VISIBLE : CLIP_HIDDEN,
    });
    gsap.set(b, {
      clipPath: state === "B" ? CLIP_VISIBLE : CLIP_HIDDEN,
    });
    visibleStateRef.current = state;
    setActiveState(state);
  }, []);

  const playRefresh = useCallback(
    (toState: HeroScreenState) => {
      const dither = ditherRef.current;
      const paper = paperRef.current;
      const content =
        toState === "A" ? stateARef.current : stateBRef.current;

      if (!dither || !paper || !content) {
        return gsap.timeline();
      }

      const other = toState === "A" ? stateBRef.current : stateARef.current;
      if (other) {
        gsap.set(other, { clipPath: CLIP_HIDDEN });
      }

      return buildEinkRefreshTimeline({
        dither,
        paper,
        content,
        onSwap: () => {
          visibleStateRef.current = toState;
          setActiveState(toState);
          gsap.set(content, { clipPath: CLIP_HIDDEN });
        },
      });
    },
    [],
  );

  const drainSwapQueue = useCallback(() => {
    if (swapPlayingRef.current || swapCooldownRef.current) return;

    const pending = pendingSwapRef.current;
    if (!pending) return;

    if (pending === visibleStateRef.current) {
      pendingSwapRef.current = null;
      return;
    }

    pendingSwapRef.current = null;
    swapPlayingRef.current = true;
    swapCooldownRef.current = true;

    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    cooldownTimerRef.current = setTimeout(() => {
      swapCooldownRef.current = false;
      drainSwapQueue();
    }, SWAP_COOLDOWN_MS);

    const tl = playRefresh(pending);
    tl.eventCallback("onComplete", () => {
      swapPlayingRef.current = false;
      drainSwapQueue();
    });
  }, [playRefresh]);

  const requestSwap = useCallback(
    (toState: HeroScreenState) => {
      pendingSwapRef.current = toState;
      drainSwapQueue();
    },
    [drainSwapQueue],
  );

  const applyReducedMotion = useCallback(() => {
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    swapPlayingRef.current = false;
    swapCooldownRef.current = false;
    pendingSwapRef.current = null;
    gsap.set([ditherRef.current, paperRef.current], { opacity: 0 });
    showStateOnly("A");
  }, [showStateOnly]);

  useImperativeHandle(
    ref,
    () => ({
      prepareBlank,
      playRefresh,
      requestSwap,
      getActiveState: () => visibleStateRef.current,
      applyReducedMotion,
    }),
    [prepareBlank, playRefresh, requestSwap, applyReducedMotion],
  );

  return (
    <div className="relative h-full w-full">
      <div
        ref={stateARef}
        className="hero-screen-state hero-screen-state--a absolute inset-0"
        style={{ clipPath: CLIP_HIDDEN }}
        aria-hidden={activeState !== "A"}
      >
        <ScreenPlaceholder />
      </div>

      <div
        ref={stateBRef}
        className="hero-screen-state hero-screen-state--b absolute inset-0 flex items-center justify-center"
        style={{ clipPath: CLIP_HIDDEN }}
        aria-hidden={activeState !== "B"}
      >
        <p
          className="font-[family-name:var(--font-screen)] font-normal text-[#111]"
          style={{
            fontSize: "14cqw",
            lineHeight: 1,
          }}
        >
          Put it down.
        </p>
      </div>

      <div className="pointer-events-none absolute inset-0 z-10" aria-hidden>
        <div
          ref={ditherRef}
          className="absolute inset-0 opacity-0"
          style={{
            backgroundImage:
              "repeating-conic-gradient(#9a9893 0 25%, transparent 0 50%)",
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