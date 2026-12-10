"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const CLIP_HIDDEN = "inset(0 0 100% 0)";
const CLIP_VISIBLE = "inset(0 0 0% 0)";

const DITHER_STYLE: CSSProperties = {
  background:
    "repeating-conic-gradient(#3a3a38 0 25%, transparent 0 50%)",
  backgroundSize: "3px 3px",
};

function formatTimeLabel(minutes: number): string {
  if (minutes > 60) return "over an hour";
  if (minutes < 1) return "less than a minute";
  if (minutes === 1) return "1 minute";
  return `${minutes} minutes`;
}

const linkClassName =
  "opacity-70 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#f4f3ef] focus-visible:outline-offset-4";

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const timeLineRef = useRef<HTMLDivElement>(null);
  const timeTextRef = useRef<HTMLSpanElement>(null);
  const timeDitherRef = useRef<HTMLDivElement>(null);
  const timePaperRef = useRef<HTMLDivElement>(null);
  const h2Ref = useRef<HTMLHeadingElement>(null);
  const h2GhostRef = useRef<HTMLParagraphElement>(null);
  const bottomRowRef = useRef<HTMLDivElement>(null);

  const startRef = useRef(0);
  const labelRef = useRef(formatTimeLabel(0));
  const timerRefreshTlRef = useRef<gsap.core.Timeline | null>(null);
  const reducedMotionRef = useRef(false);

  const [timeLabel, setTimeLabel] = useState(() => formatTimeLabel(0));

  const resetTimeRefreshLayers = useCallback(() => {
    gsap.set([timeDitherRef.current, timePaperRef.current], { opacity: 0 });
    gsap.set(timeTextRef.current, { clipPath: CLIP_VISIBLE });
  }, []);

  const playTimeLineRefresh = useCallback(
    (onSwap?: () => void) => {
      const dither = timeDitherRef.current;
      const paper = timePaperRef.current;
      const content = timeTextRef.current;

      if (!dither || !paper || !content) {
        onSwap?.();
        return;
      }

      if (reducedMotionRef.current) {
        onSwap?.();
        return;
      }

      timerRefreshTlRef.current?.kill();
      timerRefreshTlRef.current = null;
      resetTimeRefreshLayers();
      gsap.set(content, { clipPath: CLIP_HIDDEN });

      const tl = gsap.timeline({
        onComplete: () => {
          timerRefreshTlRef.current = null;
        },
      });
      timerRefreshTlRef.current = tl;

      tl.set(dither, { opacity: 1 })
        .to({}, { duration: 0.08 })
        .set(dither, { opacity: 0 })
        .set(paper, { opacity: 1 })
        .to({}, { duration: 0.06 })
        .add(() => {
          onSwap?.();
        })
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
    [resetTimeRefreshLayers],
  );

  useEffect(() => {
    startRef.current = performance.now();

    const tick = () => {
      const minutes = Math.floor(
        (performance.now() - startRef.current) / 60000,
      );
      const nextLabel = formatTimeLabel(minutes);
      if (nextLabel === labelRef.current) return;

      playTimeLineRefresh(() => {
        labelRef.current = nextLabel;
        setTimeLabel(nextLabel);
      });
    };

    const id = window.setInterval(tick, 5000);
    return () => window.clearInterval(id);
  }, [playTimeLineRefresh]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotionRef.current ? "auto" : "smooth",
    });
  }, []);

  useGSAP(
    () => {
      const footer = footerRef.current;
      const h2 = h2Ref.current;
      const h2Ghost = h2GhostRef.current;
      const timeLine = timeLineRef.current;
      const bottomRow = bottomRowRef.current;
      if (!footer || !h2 || !h2Ghost || !timeLine || !bottomRow) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        reducedMotionRef.current = true;
        gsap.set(h2, { opacity: 1 });
        gsap.set(h2Ghost, { opacity: 0 });
        gsap.set(timeLine, { opacity: 0.7 });
        gsap.set(bottomRow, { opacity: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        reducedMotionRef.current = false;
        gsap.set(h2, { opacity: 0 });
        gsap.set(h2Ghost, { opacity: 0 });
        gsap.set(timeLine, { opacity: 0 });
        gsap.set(bottomRow, { opacity: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: footer,
            start: "top 75%",
            once: true,
          },
        });

        tl.set(h2Ghost, { opacity: 1 })
          .to({}, { duration: 0.12 })
          .set(h2Ghost, { opacity: 0 })
          .to({}, { duration: 0.07 })
          .set(h2, { opacity: 1 })
          .to(
            timeLine,
            { opacity: 0.7, duration: 0.5, ease: "power2.out" },
            "+=0.25",
          )
          .to(
            bottomRow,
            { opacity: 1, duration: 0.5, ease: "power2.out" },
            "<",
          );

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      return () => {
        timerRefreshTlRef.current?.kill();
        timerRefreshTlRef.current = null;
        mm.revert();
      };
    },
    { scope: footerRef },
  );

  return (
    <footer
      ref={footerRef}
      className="overflow-x-clip bg-[#111] px-[5vw] pb-10 pt-[18svh] text-[#f4f3ef]"
    >
      <div
        ref={timeLineRef}
        className="font-[family-name:var(--font-screen)] text-[clamp(16px,1.3vw,20px)] tabular-nums"
      >
        <span className="relative inline-block">
          <span ref={timeTextRef}>
            You&rsquo;ve been on this page for {timeLabel}.
          </span>
          <div
            ref={timeDitherRef}
            className="pointer-events-none absolute inset-0 opacity-0"
            style={DITHER_STYLE}
            aria-hidden
          />
          <div
            ref={timePaperRef}
            className="pointer-events-none absolute inset-0 bg-[#111] opacity-0"
            aria-hidden
          />
        </span>
      </div>

      <div className="relative mt-8 max-w-[14ch]">
        <h2
          ref={h2Ref}
          className="pb-[0.14em] text-balance font-[family-name:var(--font-display)] text-[clamp(56px,9vw,168px)] font-normal leading-[0.95] tracking-[-0.03em]"
        >
          That&rsquo;s enough screen for today.
        </h2>
        <p
          ref={h2GhostRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 pb-[0.14em] text-balance font-[family-name:var(--font-display)] text-[clamp(56px,9vw,168px)] font-normal leading-[0.95] tracking-[-0.03em] text-transparent opacity-0"
          style={{
            backgroundImage:
              "repeating-conic-gradient(#8a8883 0 25%, transparent 0 50%)",
            backgroundSize: "3px 3px",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
          }}
        >
          That&rsquo;s enough screen for today.
        </p>
      </div>

      <div
        ref={bottomRowRef}
        className="mt-[14svh] flex flex-col gap-4 border-t border-[rgba(244,243,239,0.15)] pt-6 lg:flex-row lg:items-center lg:justify-between"
      >
        <p className="font-[family-name:var(--font-sans)] text-[14px] opacity-[0.55]">
          Margin is a design concept by Om Raje. Not a real product.
        </p>
        <nav
          className="flex flex-wrap items-center gap-6 font-[family-name:var(--font-sans)] text-[14px]"
          aria-label="Footer"
        >
          <a
            href="https://omraje-portfolio-tau.vercel.app/"
            className={linkClassName}
          >
            Portfolio
          </a>
          <a
            href="https://www.linkedin.com/in/om-raje-design"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/ohmslaw-ship-it/margin"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            GitHub
          </a>
          <button type="button" onClick={scrollToTop} className={linkClassName}>
            Back to top
          </button>
        </nav>
      </div>
    </footer>
  );
}