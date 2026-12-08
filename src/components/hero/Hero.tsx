"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MarginDevice } from "@/components/device/MarginDevice";
import {
  HeroScreen,
  REFRESH_CONTENT_PRINT_START,
  type HeroScreenHandle,
} from "@/components/hero/HeroScreen";

gsap.registerPlugin(ScrollTrigger);

const CLIP_HIDDEN = "inset(0 0 100% 0)";
const CLIP_VISIBLE = "inset(0 0 0% 0)";

function clearHeroIntro(section: HTMLElement | null) {
  section?.classList.remove("hero-intro");
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const screenHandleRef = useRef<HeroScreenHandle>(null);
  const textColRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const sublineRef = useRef<HTMLParagraphElement>(null);
  const ctaRowRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        clearHeroIntro(section);
        screenHandleRef.current?.applyReducedMotion();
        gsap.set([line1Ref.current, line2Ref.current], {
          clipPath: CLIP_VISIBLE,
          clearProps: "clipPath",
        });
        gsap.set(sublineRef.current, { opacity: 0.7, y: 0, clearProps: "transform" });
        gsap.set(ctaRowRef.current, { opacity: 1, y: 0, clearProps: "transform" });
        gsap.set(phoneRef.current, { y: 0, clearProps: "transform" });
        gsap.set(textColRef.current, { y: 0, opacity: 1, clearProps: "all" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        screenHandleRef.current?.prepareBlank();

        gsap.set([line1Ref.current, line2Ref.current], {
          clipPath: CLIP_HIDDEN,
        });
        gsap.set(sublineRef.current, { opacity: 0, y: 8 });
        gsap.set(ctaRowRef.current, { opacity: 0, y: 8 });

        let loadStarted = false;

        const runLoadSequence = () => {
          if (loadStarted) return;
          loadStarted = true;
          clearHeroIntro(section);

          const refresh = screenHandleRef.current?.playRefresh("A");
          if (!refresh) return;

          const master = gsap.timeline();
          master.add(refresh, 0);

          const headlineStart = REFRESH_CONTENT_PRINT_START;

          master.fromTo(
            line1Ref.current,
            { clipPath: CLIP_HIDDEN },
            {
              clipPath: CLIP_VISIBLE,
              duration: 0.7,
              ease: "steps(14)",
            },
            headlineStart,
          );

          master.fromTo(
            line2Ref.current,
            { clipPath: CLIP_HIDDEN },
            {
              clipPath: CLIP_VISIBLE,
              duration: 0.7,
              ease: "steps(14)",
            },
            headlineStart + 0.2,
          );

          const afterHeadline = headlineStart + 0.2 + 0.7;

          master.to(
            sublineRef.current,
            {
              opacity: 0.7,
              y: 0,
              duration: 0.6,
              ease: "power2.out",
            },
            afterHeadline,
          );

          master.to(
            ctaRowRef.current,
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: "power2.out",
            },
            afterHeadline + 0.1,
          );
        };

        void document.fonts.ready.then(() => {
          gsap.delayedCall(0.35, runLoadSequence);
        });

        const scrollMm = gsap.matchMedia();
        let scrollTween: gsap.core.Tween | undefined;

        scrollMm.add("(min-width: 1024px)", () => {
          gsap.set(phoneRef.current, { y: "14%" });
          scrollTween = gsap.fromTo(
            phoneRef.current,
            { y: "14%" },
            {
              y: "2%",
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });

        scrollMm.add("(max-width: 1023px)", () => {
          gsap.set(phoneRef.current, { y: "3%" });
          scrollTween = gsap.fromTo(
            phoneRef.current,
            { y: "3%" },
            {
              y: "2%",
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });

        const textScrollTween = gsap.fromTo(
          textColRef.current,
          { y: 0, opacity: 1 },
          {
            y: -60,
            opacity: 0.25,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );

        const stateTrigger = ScrollTrigger.create({
          trigger: section,
          start: "top -25%",
          onEnter: () => {
            screenHandleRef.current?.requestSwap("B");
          },
          onLeaveBack: () => {
            screenHandleRef.current?.requestSwap("A");
          },
        });

        return () => {
          scrollMm.revert();
          scrollTween?.scrollTrigger?.kill();
          textScrollTween?.scrollTrigger?.kill();
          stateTrigger.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="hero-intro relative min-h-svh overflow-hidden bg-[#f4f3ef]"
    >
      <noscript>
        <style>{`
          .hero-line { clip-path: inset(0 0 0% 0) !important; }
          .hero-sub { opacity: 0.7 !important; }
          .hero-cta { opacity: 1 !important; }
          .hero-screen-state--a { clip-path: inset(0 0 0% 0) !important; }
          .hero-screen-state--b { clip-path: inset(0 0 100% 0) !important; }
        `}</style>
      </noscript>

      <header
        className="absolute top-7 z-20 flex w-full items-center justify-between"
        style={{ paddingInline: "clamp(20px, 5vw, 80px)" }}
      >
        <span
          className="font-[family-name:var(--font-display)] text-[#111]"
          style={{ fontSize: "26px", letterSpacing: "-0.01em" }}
        >
          Margin
        </span>
        <Link
          href="#preorder"
          className="font-[family-name:var(--font-sans)] text-sm text-[#111] underline underline-offset-4"
        >
          Pre-order
        </Link>
      </header>

      <div
        className="mx-auto grid min-h-svh grid-cols-1 items-start gap-[72px] pt-[120px] lg:grid-cols-12 lg:items-center lg:gap-6 lg:pt-0"
        style={{
          maxWidth: "1440px",
          paddingInline: "clamp(20px, 5vw, 80px)",
        }}
      >
        <div ref={textColRef} className="lg:col-span-7">
          <h1
            className="font-[family-name:var(--font-display)] text-[clamp(48px,13vw,76px)] font-normal text-[#111] lg:text-[clamp(56px,8.4vw,144px)]"
            style={{
              lineHeight: 0.92,
              letterSpacing: "-0.02em",
            }}
          >
            <span ref={line1Ref} className="hero-line block">
              Your life,
            </span>
            <span ref={line2Ref} className="hero-line block">
              in the <em className="italic">margins.</em>
            </span>
          </h1>

          <p
            ref={sublineRef}
            className="hero-sub mt-7 max-w-[32ch] font-[family-name:var(--font-sans)] text-[#111] opacity-70"
            style={{ fontSize: "19px", lineHeight: 1.5 }}
          >
            A phone designed to be put down.
          </p>

          <div
            ref={ctaRowRef}
            className="hero-cta mt-10 flex flex-wrap items-center gap-6"
          >
            <Link
              href="#preorder"
              className="font-[family-name:var(--font-sans)] rounded-full bg-[#111] px-[26px] py-[14px] text-[15px] text-[#f4f3ef] transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-black"
            >
              Pre-order · $349
            </Link>
            <span className="font-[family-name:var(--font-sans)] text-sm text-[#111] opacity-[0.55]">
              Ships spring 2027
            </span>
          </div>
        </div>

        <div className="flex justify-center max-lg:-mt-2 lg:col-span-5 lg:col-start-8 lg:mt-0 lg:justify-self-center lg:self-end">
          <div
            ref={phoneRef}
            className="w-[min(78vw,420px)] lg:w-[clamp(320px,34vw,560px)]"
          >
            <MarginDevice finish="white" priority sizes="(max-width: 1023px) 78vw, 34vw">
              <HeroScreen ref={screenHandleRef} />
            </MarginDevice>
          </div>
        </div>
      </div>
    </section>
  );
}