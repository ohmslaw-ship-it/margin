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

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const screenHandleRef = useRef<HeroScreenHandle>(null);
  const textColRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const line1TextRef = useRef<HTMLSpanElement>(null);
  const line2TextRef = useRef<HTMLSpanElement>(null);
  const line1FlashRef = useRef<HTMLSpanElement>(null);
  const line2FlashRef = useRef<HTMLSpanElement>(null);
  const sublineRef = useRef<HTMLParagraphElement>(null);
  const ctaRowRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        screenHandleRef.current?.applyReducedMotion();
        gsap.set(
          [
            line1TextRef.current,
            line2TextRef.current,
            sublineRef.current,
            ctaRowRef.current,
          ],
          { opacity: 1, y: 0, clearProps: "transform" },
        );
        gsap.set([line1FlashRef.current, line2FlashRef.current], {
          opacity: 0,
        });
        gsap.set(phoneRef.current, { y: 0, clearProps: "transform" });
        gsap.set(textColRef.current, { y: 0, opacity: 1, clearProps: "all" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        screenHandleRef.current?.prepareBlank();

        gsap.set(
          [
            line1TextRef.current,
            line2TextRef.current,
            sublineRef.current,
            ctaRowRef.current,
          ],
          { opacity: 0 },
        );
        gsap.set([line1FlashRef.current, line2FlashRef.current], { opacity: 0 });
        gsap.set(sublineRef.current, { y: 8 });
        gsap.set(ctaRowRef.current, { y: 8 });

        let loadStarted = false;

        const runLoadSequence = () => {
          if (loadStarted) return;
          loadStarted = true;

          const refresh = screenHandleRef.current?.playRefresh("A");
          if (!refresh) return;

          const master = gsap.timeline({ delay: 0.5 });
          master.add(refresh, 0);

          const lineFlash = (
            text: HTMLElement | null,
            flash: HTMLElement | null,
          ) => {
            const lineTl = gsap.timeline();
            if (!text || !flash) return lineTl;
            lineTl
              .set(flash, { opacity: 1, willChange: "opacity" })
              .to(flash, { opacity: 1, duration: 0.08 })
              .set(flash, { opacity: 0 })
              .set(text, { opacity: 1 })
              .set(flash, { willChange: "" });
            return lineTl;
          };

          master.add(lineFlash(line1TextRef.current, line1FlashRef.current), 0.62);
          master.add(
            lineFlash(line2TextRef.current, line2FlashRef.current),
            0.74,
          );
          master.to(
            [sublineRef.current, ctaRowRef.current],
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: "power2.out",
              stagger: 0.08,
              onStart: () => {
                if (sublineRef.current) {
                  sublineRef.current.style.willChange = "opacity, transform";
                }
                if (ctaRowRef.current) {
                  ctaRowRef.current.style.willChange = "opacity, transform";
                }
              },
              onComplete: () => {
                if (sublineRef.current) sublineRef.current.style.willChange = "";
                if (ctaRowRef.current) ctaRowRef.current.style.willChange = "";
              },
            },
            0.9,
          );
        };

        void document.fonts.ready.then(() => runLoadSequence());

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
          gsap.set(phoneRef.current, { y: "10%" });
          scrollTween = gsap.fromTo(
            phoneRef.current,
            { y: "10%" },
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
            screenHandleRef.current?.playRefresh("B");
          },
          onLeaveBack: () => {
            screenHandleRef.current?.playRefresh("A");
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
      className="relative min-h-svh overflow-hidden bg-[#f4f3ef]"
    >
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
        className="mx-auto grid min-h-svh grid-cols-1 items-center gap-6 pt-[120px] lg:grid-cols-12 lg:gap-6 lg:pt-0"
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
            <span className="relative block">
              <span ref={line1TextRef} className="block">
                Your life,
              </span>
              <span
                ref={line1FlashRef}
                className="pointer-events-none absolute inset-0 bg-[#111]"
                aria-hidden
              />
            </span>
            <span className="relative block">
              <span ref={line2TextRef} className="block">
                in the <em className="italic">margins.</em>
              </span>
              <span
                ref={line2FlashRef}
                className="pointer-events-none absolute inset-0 bg-[#111]"
                aria-hidden
              />
            </span>
          </h1>

          <p
            ref={sublineRef}
            className="mt-7 max-w-[32ch] font-[family-name:var(--font-sans)] text-[#111] opacity-70"
            style={{ fontSize: "19px", lineHeight: 1.5 }}
          >
            A phone designed to be put down.
          </p>

          <div
            ref={ctaRowRef}
            className="mt-10 flex flex-wrap items-center gap-6"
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

        <div className="flex justify-center lg:col-span-5 lg:col-start-8 lg:justify-self-center lg:self-end">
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