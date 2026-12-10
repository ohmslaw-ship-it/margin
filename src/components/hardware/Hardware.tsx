"use client";

import { useRef, useState, type MutableRefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MarginDevice } from "@/components/device/MarginDevice";

gsap.registerPlugin(ScrollTrigger);

const CALLOUTS = [
  {
    id: "camera",
    lines: ["12 MP camera.", "For photos, not posts."],
    dotLeft: "57.8%",
    dotTop: "27.3%",
    lineLeft: "57.8%",
    lineWidth: "calc(88% - 57.8%)",
    lineOrigin: "left center" as const,
    textLeft: "90%",
    textRight: undefined,
    textTop: "27.3%",
  },
  {
    id: "side-button",
    lines: ["One side button.", "Press for music, hold to call."],
    dotLeft: "22.8%",
    dotTop: "33%",
    lineLeft: "12%",
    lineWidth: "calc(22.8% - 12%)",
    lineOrigin: "right center" as const,
    textLeft: undefined,
    textRight: "90%",
    textTop: "33%",
  },
  {
    id: "back-panel",
    lines: ["The back comes off.", "The battery comes out."],
    dotLeft: "72.7%",
    dotTop: "67%",
    lineLeft: "72.7%",
    lineWidth: "calc(88% - 72.7%)",
    lineOrigin: "left center" as const,
    textLeft: "90%",
    textRight: undefined,
    textTop: "67%",
  },
] as const;

const SPECS = [
  {
    term: "Display",
    value: "4.3-inch e-ink, 300 ppi, warm front light",
  },
  {
    term: "Battery",
    value: "2,800 mAh, replaceable by you. Up to a week per charge.",
  },
  { term: "Storage", value: "128 GB" },
  {
    term: "Connectivity",
    value: "5G, Wi-Fi 6, Bluetooth 5.3, USB-C",
  },
  { term: "Camera", value: "12 MP rear" },
  { term: "Weight", value: "128 g" },
  { term: "Finishes", value: "Paper White, Ink Black" },
] as const;

function progressToStep(progress: number): number {
  if (progress < 0.1) return 0;
  if (progress < 0.3) return 1;
  if (progress < 0.45) return 2;
  if (progress < 0.6) return 3;
  return 4;
}

function calloutVisibleAtStep(calloutIndex: number, step: number): boolean {
  return step >= calloutIndex + 2;
}

export function Hardware() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const deviceFlipDesktopRef = useRef<HTMLDivElement>(null);
  const deviceFlipMobileRef = useRef<HTMLDivElement>(null);
  const mobileDeviceWrapRef = useRef<HTMLDivElement>(null);
  const specInnerRef = useRef<HTMLDivElement>(null);

  const calloutDotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const calloutLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const calloutTextRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [sideDesktop, setSideDesktop] = useState<"front" | "back">("front");
  const [sideMobile, setSideMobile] = useState<"front" | "back">("front");

  const stepRef = useRef(0);
  const calloutShownRef = useRef([false, false, false]);
  const flipTlDesktopRef = useRef<gsap.core.Timeline | null>(null);
  const flipTlMobileRef = useRef<gsap.core.Timeline | null>(null);
  const calloutTlRefs = useRef<(gsap.core.Timeline | null)[]>([
    null,
    null,
    null,
  ]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const scrollWrap = scrollWrapRef.current;
      const deviceFlipDesktop = deviceFlipDesktopRef.current;
      const deviceFlipMobile = deviceFlipMobileRef.current;
      const mobileDeviceWrap = mobileDeviceWrapRef.current;
      const specInner = specInnerRef.current;

      const dots = calloutDotRefs.current;
      const lines = calloutLineRefs.current;
      const texts = calloutTextRefs.current;

      const resetCalloutLayers = (index: number) => {
        const dot = dots[index];
        const line = lines[index];
        const text = texts[index];
        if (!dot || !line || !text) return;
        gsap.set(dot, { opacity: 0 });
        gsap.set(line, { scaleX: 0, opacity: 1 });
        gsap.set(text, { opacity: 0, y: 6 });
      };

      const hideCallout = (index: number, instant: boolean) => {
        calloutTlRefs.current[index]?.kill();
        calloutTlRefs.current[index] = null;

        const dot = dots[index];
        const line = lines[index];
        const text = texts[index];
        if (!dot || !line || !text) return;

        if (instant) {
          resetCalloutLayers(index);
          return;
        }

        calloutTlRefs.current[index] = gsap.timeline({
          onComplete: () => {
            calloutTlRefs.current[index] = null;
            resetCalloutLayers(index);
          },
        });
        calloutTlRefs.current[index].to([dot, line, text], {
          opacity: 0,
          duration: 0.15,
          ease: "power1.out",
        });
      };

      const showCallout = (index: number, instant: boolean) => {
        calloutTlRefs.current[index]?.kill();
        calloutTlRefs.current[index] = null;

        const dot = dots[index];
        const line = lines[index];
        const text = texts[index];
        if (!dot || !line || !text) return;

        resetCalloutLayers(index);

        if (instant) {
          gsap.set(dot, { opacity: 1 });
          gsap.set(line, { scaleX: 1, opacity: 1 });
          gsap.set(text, { opacity: 1, y: 0 });
          return;
        }

        calloutTlRefs.current[index] = gsap.timeline({
          onComplete: () => {
            calloutTlRefs.current[index] = null;
          },
        });
        calloutTlRefs.current[index]
          .to(dot, { opacity: 1, duration: 0.15, ease: "power1.out" })
          .to(
            line,
            { scaleX: 1, duration: 0.35, ease: "power2.out" },
            "<",
          )
          .to(
            text,
            { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
            "-=0.05",
          );
      };

      const syncCallouts = (step: number, instant: boolean) => {
        for (let i = 0; i < 3; i += 1) {
          const shouldShow = calloutVisibleAtStep(i, step);
          if (shouldShow === calloutShownRef.current[i]) continue;
          calloutShownRef.current[i] = shouldShow;
          if (shouldShow) showCallout(i, instant);
          else hideCallout(i, instant);
        }
      };

      const playFlip = (
        flipEl: HTMLDivElement | null,
        toBack: boolean,
        onSide: (side: "front" | "back") => void,
        tlRef: MutableRefObject<gsap.core.Timeline | null>,
        instant: boolean,
      ) => {
        tlRef.current?.kill();
        tlRef.current = null;

        if (!flipEl) {
          onSide(toBack ? "back" : "front");
          return;
        }

        if (instant) {
          gsap.set(flipEl, { scaleX: 1 });
          onSide(toBack ? "back" : "front");
          return;
        }

        const tl = gsap.timeline({
          onComplete: () => {
            tlRef.current = null;
          },
        });
        tlRef.current = tl;

        tl.to(flipEl, {
          scaleX: 0,
          duration: 0.18,
          ease: "power2.in",
        }).add(() => {
          onSide(toBack ? "back" : "front");
        }).to(flipEl, {
          scaleX: 1,
          duration: 0.22,
          ease: "power2.out",
        });
      };

      const applyStep = (
        step: number,
        flipEl: HTMLDivElement | null,
        setSide: (side: "front" | "back") => void,
        flipTlRef: MutableRefObject<gsap.core.Timeline | null>,
        instantFlip: boolean,
        instantCallouts: boolean,
      ) => {
        const prev = stepRef.current;
        if (step === prev) return;

        const wasBack = prev >= 1;
        const isBack = step >= 1;
        if (wasBack !== isBack) {
          playFlip(flipEl, isBack, setSide, flipTlRef, instantFlip);
        }

        stepRef.current = step;
        syncCallouts(step, instantCallouts);
      };

      for (let i = 0; i < 3; i += 1) {
        resetCalloutLayers(i);
      }

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: reduce)",
        () => {
          stepRef.current = 0;
          calloutShownRef.current = [false, false, false];
          gsap.set(deviceFlipDesktop, { scaleX: 1 });
          setSideDesktop("front");

          const trigger = ScrollTrigger.create({
            trigger: scrollWrap,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              const step = progressToStep(self.progress);
              const prev = stepRef.current;
              if (step === prev) return;

              const isBack = step >= 1;
              if ((prev >= 1) !== isBack) {
                setSideDesktop(isBack ? "back" : "front");
              }

              stepRef.current = step;
              syncCallouts(step, true);
            },
          });

          return () => {
            trigger.kill();
          };
        },
      );

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          stepRef.current = 0;
          calloutShownRef.current = [false, false, false];
          gsap.set(deviceFlipDesktop, { scaleX: 1 });
          setSideDesktop("front");

          const trigger = ScrollTrigger.create({
            trigger: scrollWrap,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              const step = progressToStep(self.progress);
              applyStep(
                step,
                deviceFlipDesktop,
                setSideDesktop,
                flipTlDesktopRef,
                false,
                false,
              );
            },
          });

          return () => {
            trigger.kill();
            flipTlDesktopRef.current?.kill();
            flipTlDesktopRef.current = null;
          };
        },
      );

      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: reduce)",
        () => {
          gsap.set(deviceFlipMobile, { scaleX: 1 });
          setSideMobile("back");
        },
      );

      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.set(deviceFlipMobile, { scaleX: 1 });
          setSideMobile("front");

          const trigger = ScrollTrigger.create({
            trigger: mobileDeviceWrap,
            start: "top 70%",
            once: true,
            onEnter: () => {
              playFlip(
                deviceFlipMobile,
                true,
                setSideMobile,
                flipTlMobileRef,
                false,
              );
            },
          });

          return () => {
            trigger.kill();
            flipTlMobileRef.current?.kill();
            flipTlMobileRef.current = null;
          };
        },
      );

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(specInner, { opacity: 1, y: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(specInner, { opacity: 0, y: 16 });

        const tween = gsap.to(specInner, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: {
            trigger: specInner,
            start: "top 75%",
            once: true,
          },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      return () => {
        flipTlDesktopRef.current?.kill();
        flipTlMobileRef.current?.kill();
        for (let i = 0; i < 3; i += 1) {
          calloutTlRefs.current[i]?.kill();
          calloutTlRefs.current[i] = null;
        }
        mm.revert();
        ScrollTrigger.getAll().forEach((st) => {
          if (st.trigger && section?.contains(st.trigger as Node)) {
            st.kill();
          }
        });
        gsap.killTweensOf([
          deviceFlipDesktop,
          deviceFlipMobile,
          specInner,
          ...dots,
          ...lines,
          ...texts,
        ]);
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hardware-heading"
      className="overflow-x-clip bg-[#111] text-[#f4f3ef]"
    >
      {/* Part A — desktop */}
      <div
        ref={scrollWrapRef}
        className="relative hidden lg:block"
        style={{ height: "260vh" }}
      >
        <div className="sticky top-0 h-svh w-full">
          <h2
            id="hardware-heading"
            className="absolute top-[12svh] left-[5vw] max-w-[16ch] font-[family-name:var(--font-display)] text-[clamp(40px,4.6vw,80px)] font-normal leading-none tracking-[-0.02em] text-[#f4f3ef]"
          >
            Made to be kept.
          </h2>

          <div className="flex h-full w-full items-center justify-center">
            <div
              className="relative h-[86svh] max-h-[1100px] w-auto overflow-visible"
              style={{ aspectRatio: "864 / 1152" }}
            >
              <div
                ref={deviceFlipDesktopRef}
                className="h-full w-full will-change-transform"
              >
                <MarginDevice
                  finish="white"
                  side={sideDesktop}
                  sizes="(max-width: 1024px) 80vw, 900px"
                />
              </div>

              {CALLOUTS.map((callout, index) => (
                <div
                  key={callout.id}
                  className="pointer-events-none absolute inset-0 overflow-visible"
                  aria-hidden
                >
                  <span
                    ref={(el) => {
                      calloutDotRefs.current[index] = el;
                    }}
                    className="absolute z-10 block size-1 rounded-full bg-[#f4f3ef]"
                    style={{
                      left: callout.dotLeft,
                      top: callout.dotTop,
                      transform: "translate(-50%, -50%)",
                    }}
                  />
                  <span
                    ref={(el) => {
                      calloutLineRefs.current[index] = el;
                    }}
                    className="absolute block h-px bg-[rgba(244,243,239,0.5)]"
                    style={{
                      left: callout.lineLeft,
                      top: callout.dotTop,
                      width: callout.lineWidth,
                      transform: "translateY(-50%)",
                      transformOrigin: callout.lineOrigin,
                    }}
                  />
                  <div
                    ref={(el) => {
                      calloutTextRefs.current[index] = el;
                    }}
                    className="absolute w-[22ch] font-[family-name:var(--font-sans)] text-[18px] leading-[1.4]"
                    style={{
                      left: callout.textLeft,
                      right: callout.textRight,
                      top: callout.textTop,
                      transform: "translateY(-50%)",
                    }}
                  >
                    <p className="font-medium text-[#f4f3ef]">
                      {callout.lines[0]}
                    </p>
                    <p className="font-normal text-[#f4f3ef]/62">
                      {callout.lines[1]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ul className="sr-only">
        {CALLOUTS.map((callout) => (
          <li key={callout.id}>
            {callout.lines[0]} {callout.lines[1]}
          </li>
        ))}
      </ul>

      {/* Part A — mobile */}
      <div className="lg:hidden">
        <h2 className="px-[5vw] pt-[16svh] font-[family-name:var(--font-display)] text-[clamp(40px,4.6vw,80px)] font-normal leading-none tracking-[-0.02em] text-[#f4f3ef]">
          Made to be kept.
        </h2>

        <div
          ref={mobileDeviceWrapRef}
          className="mx-auto mt-10 flex h-[64svh] w-full justify-center px-[5vw]"
        >
          <div className="h-full w-auto" style={{ aspectRatio: "864 / 1152" }}>
            <div
              ref={deviceFlipMobileRef}
              className="h-full w-full will-change-transform"
            >
              <MarginDevice
                finish="white"
                side={sideMobile}
                sizes="80vw"
              />
            </div>
          </div>
        </div>

        <ul className="mt-10 flex flex-col gap-5 px-[5vw] font-[family-name:var(--font-sans)] text-[16px] leading-[1.4]">
          {CALLOUTS.map((callout) => (
            <li key={callout.id}>
              <p className="font-medium text-[#f4f3ef]">{callout.lines[0]}</p>
              <p className="font-normal text-[#f4f3ef]/62">
                {callout.lines[1]}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Part B — spec sheet */}
      <div
        ref={specInnerRef}
        className="mx-auto max-w-[1360px] px-[5vw] pt-[14svh] pb-[18svh]"
      >
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-[4vw]">
          <h3 className="font-[family-name:var(--font-display)] text-[clamp(32px,3.2vw,52px)] font-normal leading-none tracking-[-0.02em] text-[#f4f3ef] lg:col-span-4">
            The details.
          </h3>

          <dl className="mt-10 lg:col-span-8 lg:mt-0">
            {SPECS.map((row, index) => (
              <div
                key={row.term}
                className={`grid gap-1 border-t border-[rgba(244,243,239,0.14)] py-5 lg:grid-cols-[1fr_2fr] lg:gap-x-6 lg:gap-y-0${
                  index === SPECS.length - 1
                    ? " border-b border-[rgba(244,243,239,0.14)]"
                    : ""
                }`}
              >
                <dt className="font-[family-name:var(--font-sans)] text-[15px] font-normal text-[#f4f3ef]/50">
                  {row.term}
                </dt>
                <dd className="font-[family-name:var(--font-sans)] text-[18px] font-normal text-[#f4f3ef] lg:text-[20px]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}