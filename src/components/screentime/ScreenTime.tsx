"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const CLIP_HIDDEN = "inset(0 0 100% 0)";
const CLIP_VISIBLE = "inset(0 0 0% 0)";

function formatHourLabel(h: number) {
  return h === 1 ? "1 hour" : `${h} hours`;
}

function computeStats(c: number) {
  const saved = Math.round(c * 0.5 * 365);
  const days = Math.round(saved / 24);
  const books = Math.round(saved / 10);
  return { saved, days, books };
}

const AnswerContent = memo(function AnswerContent({ c }: { c: number }) {
  const { saved, days, books } = computeStats(c);
  const savedFormatted = saved.toLocaleString("en-US");

  return (
    <>
      <p className="whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(112px,14vw,240px)] font-normal leading-[0.9] tracking-[-0.03em] text-[#111] tabular-nums">
        {savedFormatted}
      </p>
      <p className="mt-5 font-[family-name:var(--font-sans)] text-[20px] font-normal leading-normal text-[#111] lg:text-[26px]">
        hours back every year.
      </p>
      <p className="mt-8 max-w-[34ch] font-[family-name:var(--font-sans)] text-[18px] font-normal leading-normal text-[#111]/72 lg:text-[22px]">
        That&rsquo;s {days.toLocaleString("en-US")} full days. Or about{" "}
        {books.toLocaleString("en-US")} books.
      </p>
    </>
  );
});

/** Widest saved figure (9h/day) — sizes the answer stack so the layout never jumps. */
const MEASURE_C = 9;

export function ScreenTime() {
  const sectionRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const ditherRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const refreshTlRef = useRef<gsap.core.Timeline | null>(null);
  const hRef = useRef(4);
  const cRef = useRef(4);
  const reducedMotionRef = useRef(false);

  const [h, setH] = useState(4);
  const [c, setC] = useState(4);

  useEffect(() => {
    cRef.current = c;
  }, [c]);

  const resetRefreshLayers = useCallback(() => {
    gsap.set([ditherRef.current, paperRef.current], { opacity: 0 });
    gsap.set(contentRef.current, { clipPath: CLIP_VISIBLE });
  }, []);

  const playEinkRefresh = useCallback(
    (onSwap: () => void) => {
      const dither = ditherRef.current;
      const paper = paperRef.current;
      const content = contentRef.current;

      if (!dither || !paper || !content) {
        onSwap();
        return;
      }

      refreshTlRef.current?.kill();
      refreshTlRef.current = null;
      resetRefreshLayers();

      gsap.set(content, { clipPath: CLIP_HIDDEN });

      const tl = gsap.timeline({
        onComplete: () => {
          refreshTlRef.current = null;
        },
      });
      refreshTlRef.current = tl;

      tl.set(dither, { opacity: 1 })
        .to({}, { duration: 0.08 })
        .set(dither, { opacity: 0 })
        .set(paper, { opacity: 1 })
        .call(onSwap)
        .to({}, { duration: 0.06 })
        .set(paper, { opacity: 0 })
        .fromTo(
          content,
          { clipPath: CLIP_HIDDEN },
          {
            clipPath: CLIP_VISIBLE,
            duration: 0.3,
            ease: "steps(8)",
          },
        );
    },
    [resetRefreshLayers],
  );

  const commit = useCallback(() => {
    const next = hRef.current;
    if (next === cRef.current) return;

    if (reducedMotionRef.current) {
      setC(next);
      return;
    }

    playEinkRefresh(() => {
      setC(next);
    });
  }, [playEinkRefresh]);

  const onSliderInput = useCallback((e: React.FormEvent<HTMLInputElement>) => {
    const value = Number(e.currentTarget.value);
    hRef.current = value;
    setH(value);
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const inner = innerRef.current;
      if (!section || !inner) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        reducedMotionRef.current = true;
        gsap.set(inner, { opacity: 1, y: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        reducedMotionRef.current = false;
        gsap.set(inner, { opacity: 0, y: 16 });

        const tween = gsap.to(inner, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 65%",
            once: true,
          },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      return () => {
        refreshTlRef.current?.kill();
        refreshTlRef.current = null;
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="screentime-heading"
      className="flex min-h-svh w-full items-center overflow-x-clip bg-[#f4f3ef] text-[#111]"
    >
      <style>{`
        .screentime-range {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 28px;
          background: transparent;
          cursor: grab;
        }
        .screentime-range:active {
          cursor: grabbing;
        }
        .screentime-range:focus {
          outline: none;
        }
        .screentime-range::-webkit-slider-runnable-track {
          height: 1px;
          background: transparent;
          border-top: 1px solid #111;
        }
        .screentime-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px;
          height: 18px;
          margin-top: -8.5px;
          background: #111;
          border: none;
          border-radius: 0;
          box-shadow: none;
        }
        .screentime-range:focus-visible::-webkit-slider-thumb {
          outline: 2px solid #111;
          outline-offset: 4px;
        }
        .screentime-range::-moz-range-track {
          height: 1px;
          background: transparent;
          border-top: 1px solid #111;
        }
        .screentime-range::-moz-range-thumb {
          width: 18px;
          height: 18px;
          background: #111;
          border: none;
          border-radius: 0;
          box-shadow: none;
        }
        .screentime-range:focus-visible::-moz-range-thumb {
          outline: 2px solid #111;
          outline-offset: 4px;
        }
      `}</style>

      <div
        ref={innerRef}
        className="mx-auto w-full max-w-[1360px] px-[5vw] py-[18svh] lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-[4vw]"
      >
        <div className="lg:col-span-5">
          <h2
            id="screentime-heading"
            className="max-w-[14ch] text-balance font-[family-name:var(--font-display)] text-[clamp(36px,4.4vw,72px)] font-normal leading-[1.05] tracking-[-0.02em] text-[#111]"
          >
            How long are you on your phone each day?
          </h2>

          <p className="mt-10 font-[family-name:var(--font-sans)] text-[20px] font-medium tabular-nums text-[#111]">
            {formatHourLabel(h)}
          </p>

          <input
            ref={sliderRef}
            type="range"
            className="screentime-range mt-5"
            min={1}
            max={9}
            step={1}
            value={h}
            aria-label="Daily phone time in hours"
            aria-valuetext={formatHourLabel(h)}
            onInput={onSliderInput}
            onPointerUp={commit}
            onPointerCancel={commit}
            onTouchEnd={commit}
            onKeyUp={commit}
            onBlur={commit}
          />

          <div
            className="mt-2 flex justify-between px-[9px]"
            aria-hidden
          >
            {Array.from({ length: 9 }, (_, i) => (
              <span
                key={i}
                className="h-[6px] w-px shrink-0 bg-[#111]/35"
              />
            ))}
          </div>

          <div className="mt-3 flex w-full justify-between font-[family-name:var(--font-sans)] text-[14px] text-[#111]/50">
            <span>1h</span>
            <span>9h</span>
          </div>
        </div>

        <div
          className="mt-16 min-w-0 lg:col-span-7 lg:mt-0"
          aria-live="polite"
        >
          <div className="relative grid">
            <div className="invisible col-start-1 row-start-1" aria-hidden>
              <AnswerContent c={MEASURE_C} />
            </div>

            <div ref={contentRef} className="col-start-1 row-start-1">
              <AnswerContent c={c} />
            </div>

            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden
            >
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
                className="absolute inset-0 bg-[#f4f3ef] opacity-0"
              />
            </div>
          </div>

          <p className="mt-10 max-w-[44ch] font-[family-name:var(--font-sans)] text-[14px] font-normal leading-normal text-[#111]/50">
            Assumes Margin halves your phone time, and a book takes about 10
            hours to read.
          </p>
        </div>
      </div>
    </section>
  );
}