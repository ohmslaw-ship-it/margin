"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MarginDevice } from "@/components/device/MarginDevice";
import {
  HeroScreen,
  type HeroScreenHandle,
} from "@/components/hero/HeroScreen";

gsap.registerPlugin(ScrollTrigger);

function clearHeroIntro(section: HTMLElement | null) {
  section?.classList.remove("hero-intro");
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const screenHandleRef = useRef<HeroScreenHandle>(null);
  const textBlockRef = useRef<HTMLDivElement>(null);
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
          y: 0,
          clearProps: "transform",
        });
        gsap.set(sublineRef.current, { opacity: 0.7, y: 0, clearProps: "transform" });
        gsap.set(ctaRowRef.current, { opacity: 1, y: 0, clearProps: "transform" });
        gsap.set(phoneRef.current, { y: 0, clearProps: "transform" });
        gsap.set(textBlockRef.current, { opacity: 1, clearProps: "all" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        screenHandleRef.current?.prepareBlank();

        gsap.set([line1Ref.current, line2Ref.current], { y: "110%" });
        gsap.set(sublineRef.current, { opacity: 0, y: 8 });
        gsap.set(ctaRowRef.current, { opacity: 0, y: 8 });
        gsap.set(phoneRef.current, { y: 0 });

        let loadStarted = false;

        const runLoadSequence = () => {
          if (loadStarted) return;
          loadStarted = true;
          clearHeroIntro(section);

          const refresh = screenHandleRef.current?.playRefresh("A");
          const master = gsap.timeline();

          if (refresh) {
            master.add(refresh);
          }

          master.fromTo(
            line1Ref.current,
            { y: "110%" },
            {
              y: "0%",
              duration: 0.85,
              ease: "power3.out",
            },
            refresh ? ">" : 0,
          );

          master.fromTo(
            line2Ref.current,
            { y: "110%" },
            {
              y: "0%",
              duration: 0.85,
              ease: "power3.out",
            },
            "<0.12",
          );

          master.to(
            sublineRef.current,
            {
              opacity: 0.7,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
            },
            ">",
          );

          master.to(
            ctaRowRef.current,
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
            },
            "<0.47",
          );
        };

        void document.fonts.ready.then(() => {
          gsap.delayedCall(0.25, runLoadSequence);
        });

        const phoneScroll = gsap.fromTo(
          phoneRef.current,
          { y: 0 },
          {
            y: -24,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );

        const textScroll = gsap.fromTo(
          textBlockRef.current,
          { opacity: 1 },
          {
            opacity: 0.4,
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
          phoneScroll.scrollTrigger?.kill();
          textScroll.scrollTrigger?.kill();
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
          .hero-line { transform: none !important; }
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
        className="relative z-10 mx-auto text-center pt-[100px] lg:pt-[108px]"
        style={{
          maxWidth: "1440px",
          paddingInline: "clamp(20px, 5vw, 80px)",
        }}
      >
        <div ref={textBlockRef}>
          <h1
            className="font-[family-name:var(--font-display)] text-[clamp(42px,11vw,64px)] font-normal text-[#111] lg:text-[clamp(44px,5.2vw,80px)]"
            style={{
              lineHeight: 0.94,
              letterSpacing: "-0.02em",
            }}
          >
            <span className="hero-line-mask block overflow-hidden">
              <span ref={line1Ref} className="hero-line block">
                Your life,
              </span>
            </span>
            <span className="hero-line-mask block overflow-hidden">
              <span ref={line2Ref} className="hero-line block">
                in the <em className="italic">margins.</em>
              </span>
            </span>
          </h1>

          <p
            ref={sublineRef}
            className="hero-sub mx-auto mt-[18px] max-w-[32ch] font-[family-name:var(--font-sans)] text-[18px] leading-normal text-[#111] opacity-70"
          >
            A phone designed to be put down.
          </p>

          <div
            ref={ctaRowRef}
            className="hero-cta mt-[22px] flex flex-wrap items-center justify-center gap-5"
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

        <div
          ref={phoneRef}
          className="hero-phone mx-auto mt-7 mb-[calc(-1*min(74vw,340px)*1152/864*0.14)] w-[min(74vw,340px)] lg:mt-9 lg:mb-[calc(-1*clamp(360px,34vw,500px)*1152/864*0.14)] lg:w-[clamp(360px,34vw,500px)]"
        >
          <MarginDevice finish="white" priority sizes="(max-width: 1023px) 74vw, 34vw">
            <HeroScreen ref={screenHandleRef} />
          </MarginDevice>
        </div>
      </div>
    </section>
  );
}