"use client";

import { useRef, useState, type MutableRefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MarginDevice } from "@/components/device/MarginDevice";

gsap.registerPlugin(ScrollTrigger);

const SCREEN_TEXT_SHADOW = "0 0 0.5px rgba(17,17,17,0.6)";

type CalloutDef = {
  id: string;
  lines: readonly [string, string];
  dotLeft: string;
  dotTop: string;
  lineLeft: string;
  lineWidth: string;
  lineOrigin: "left center" | "right center";
  textLeft?: string;
  textRight?: string;
  textTop: string;
};

const FRONT_CALLOUTS: CalloutDef[] = [
  {
    id: "display",
    lines: [
      "4.3-inch e-ink display.",
      "Reads like paper, even in direct sun.",
    ],
    dotLeft: "74.1%",
    dotTop: "40%",
    lineLeft: "74.1%",
    lineWidth: "calc(88% - 74.1%)",
    lineOrigin: "left center",
    textLeft: "90%",
    textTop: "40%",
  },
  {
    id: "front-light",
    lines: ["Warm front light.", "Easy on your eyes at night."],
    dotLeft: "25.9%",
    dotTop: "62%",
    lineLeft: "12%",
    lineWidth: "calc(25.9% - 12%)",
    lineOrigin: "right center",
    textRight: "90%",
    textTop: "62%",
  },
];

const BACK_CALLOUTS: CalloutDef[] = [
  {
    id: "camera",
    lines: ["12 MP rear camera.", "For photos, not posts."],
    dotLeft: "57.8%",
    dotTop: "27.3%",
    lineLeft: "57.8%",
    lineWidth: "calc(88% - 57.8%)",
    lineOrigin: "left center",
    textLeft: "90%",
    textTop: "27.3%",
  },
  {
    id: "buttons",
    lines: [
      "Two physical buttons.",
      "Volume, and one you can set to anything.",
    ],
    dotLeft: "22.8%",
    dotTop: "33%",
    lineLeft: "12%",
    lineWidth: "calc(22.8% - 12%)",
    lineOrigin: "right center",
    textRight: "90%",
    textTop: "33%",
  },
  {
    id: "battery",
    lines: [
      "Replaceable battery.",
      "Slide the back off and swap it yourself.",
    ],
    dotLeft: "72.7%",
    dotTop: "67%",
    lineLeft: "72.7%",
    lineWidth: "calc(88% - 72.7%)",
    lineOrigin: "left center",
    textLeft: "90%",
    textTop: "67%",
  },
];

const DESKTOP_CALLOUTS = [...FRONT_CALLOUTS, ...BACK_CALLOUTS];
const MOBILE_CALLOUTS = DESKTOP_CALLOUTS;

const SPECS = [
  {
    term: "Display",
    value: "4.3-inch e-ink, 300 ppi, warm front light",
  },
  {
    term: "Battery",
    value: "2,800 mAh, replaceable. Up to a week per charge.",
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

const CALLOUT_COUNT = DESKTOP_CALLOUTS.length;

function progressToStep(progress: number): number {
  if (progress < 0.06) return 0;
  if (progress < 0.18) return 1;
  if (progress < 0.32) return 2;
  if (progress < 0.44) return 3;
  if (progress < 0.56) return 4;
  if (progress < 0.68) return 5;
  return 6;
}

function frontCalloutVisible(calloutIndex: number, step: number): boolean {
  return step >= calloutIndex + 1 && step < 3;
}

function backCalloutVisible(backIndex: number, step: number): boolean {
  return step >= backIndex + 4;
}

function calloutShouldShow(index: number, step: number): boolean {
  if (index < 2) return frontCalloutVisible(index, step);
  return backCalloutVisible(index - 2, step);
}

function stepIsBack(step: number): boolean {
  return step >= 3;
}

function HardwareLockScreen() {
  return (
    <div className="relative h-full w-full text-[#161616]">
      <div
        className="flex items-center justify-between px-[6cqw] py-[5cqw] font-[family-name:var(--font-screen)] font-medium tabular-nums"
        style={{ fontSize: "3.6cqw", textShadow: SCREEN_TEXT_SHADOW }}
      >
        <span>7:12</span>
        <span>82%</span>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p
          className="font-[family-name:var(--font-screen)] font-normal leading-none"
          style={{ fontSize: "22cqw", textShadow: SCREEN_TEXT_SHADOW }}
        >
          7:12
        </p>
        <p
          className="mt-[2cqh] font-[family-name:var(--font-screen)] font-normal"
          style={{ fontSize: "4.6cqw", textShadow: SCREEN_TEXT_SHADOW }}
        >
          Thursday, 10 December
        </p>
      </div>

      <p
        className="absolute right-0 bottom-[8cqh] left-0 text-center font-[family-name:var(--font-screen)] font-normal opacity-70"
        style={{ fontSize: "4cqw", textShadow: SCREEN_TEXT_SHADOW }}
      >
        Put it down.
      </p>
    </div>
  );
}

function CalloutMark({
  callout,
  dotRef,
  lineRef,
  textRef,
}: {
  callout: CalloutDef;
  dotRef: (el: HTMLSpanElement | null) => void;
  lineRef: (el: HTMLSpanElement | null) => void;
  textRef: (el: HTMLDivElement | null) => void;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-visible"
      aria-hidden
    >
      <span
        ref={dotRef}
        className="absolute z-10 block size-1.5 rounded-full bg-[#111]"
        style={{
          left: callout.dotLeft,
          top: callout.dotTop,
          transform: "translate(-50%, -50%)",
          boxShadow: "0 0 0 1.5px #f4f3ef",
        }}
      />
      <span
        ref={lineRef}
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
        ref={textRef}
        className="absolute w-[22ch] font-[family-name:var(--font-sans)] text-[18px] leading-[1.4]"
        style={{
          left: callout.textLeft,
          right: callout.textRight,
          top: callout.textTop,
          transform: "translateY(-50%)",
        }}
      >
        <p className="font-medium text-[#f4f3ef]">{callout.lines[0]}</p>
        <p className="font-normal text-[#f4f3ef]/62">{callout.lines[1]}</p>
      </div>
    </div>
  );
}

function MobileCalloutList({ items }: { items: CalloutDef[] }) {
  return (
    <ul className="flex flex-col gap-5 font-[family-name:var(--font-sans)] text-[16px] leading-[1.4]">
      {items.map((callout) => (
        <li key={callout.id}>
          <p className="font-medium text-[#f4f3ef]">{callout.lines[0]}</p>
          <p className="font-normal text-[#f4f3ef]/62">{callout.lines[1]}</p>
        </li>
      ))}
    </ul>
  );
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
  const sideDesktopRef = useRef<"front" | "back">("front");
  const calloutShownRef = useRef<boolean[]>(
    Array.from({ length: CALLOUT_COUNT }, () => false),
  );
  const flipTlDesktopRef = useRef<gsap.core.Timeline | null>(null);
  const flipTlMobileRef = useRef<gsap.core.Timeline | null>(null);
  const hideFrontTlRef = useRef<gsap.core.Timeline | null>(null);
  const calloutTlRefs = useRef<(gsap.core.Timeline | null)[]>(
    Array.from({ length: CALLOUT_COUNT }, () => null),
  );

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

      const setDesktopSide = (side: "front" | "back") => {
        sideDesktopRef.current = side;
        setSideDesktop(side);
      };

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
        for (let i = 0; i < CALLOUT_COUNT; i += 1) {
          const shouldShow = calloutShouldShow(i, step);
          if (shouldShow === calloutShownRef.current[i]) continue;
          calloutShownRef.current[i] = shouldShow;
          if (shouldShow) showCallout(i, instant);
          else hideCallout(i, instant);
        }
      };

      const killDesktopMotion = () => {
        hideFrontTlRef.current?.kill();
        hideFrontTlRef.current = null;
        flipTlDesktopRef.current?.kill();
        flipTlDesktopRef.current = null;
        for (let i = 0; i < CALLOUT_COUNT; i += 1) {
          calloutTlRefs.current[i]?.kill();
          calloutTlRefs.current[i] = null;
        }
      };

      const playFlip = (
        flipEl: HTMLDivElement | null,
        toBack: boolean,
        onSide: (side: "front" | "back") => void,
        tlRef: MutableRefObject<gsap.core.Timeline | null>,
        instant: boolean,
        onComplete?: () => void,
      ) => {
        tlRef.current?.kill();
        tlRef.current = null;

        if (!flipEl) {
          onSide(toBack ? "back" : "front");
          onComplete?.();
          return;
        }

        if (instant) {
          gsap.set(flipEl, { scaleX: 1 });
          onSide(toBack ? "back" : "front");
          onComplete?.();
          return;
        }

        const tl = gsap.timeline({
          onComplete: () => {
            tlRef.current = null;
            onComplete?.();
          },
        });
        tlRef.current = tl;

        tl.to(flipEl, {
          scaleX: 0,
          duration: 0.18,
          ease: "power2.in",
        })
          .add(() => {
            onSide(toBack ? "back" : "front");
          })
          .to(flipEl, {
            scaleX: 1,
            duration: 0.22,
            ease: "power2.out",
          });
      };

      const hideFrontCalloutsThen = (
        instant: boolean,
        onDone: () => void,
      ) => {
        hideFrontTlRef.current?.kill();
        hideFrontTlRef.current = null;

        const frontEls: (HTMLElement | null)[] = [];
        for (let i = 0; i < 2; i += 1) {
          calloutTlRefs.current[i]?.kill();
          calloutTlRefs.current[i] = null;
          if (calloutShownRef.current[i]) {
            frontEls.push(dots[i], lines[i], texts[i]);
          }
          calloutShownRef.current[i] = false;
        }

        if (instant || frontEls.length === 0) {
          for (let i = 0; i < 2; i += 1) resetCalloutLayers(i);
          onDone();
          return;
        }

        hideFrontTlRef.current = gsap.timeline({
          onComplete: () => {
            hideFrontTlRef.current = null;
            for (let i = 0; i < 2; i += 1) resetCalloutLayers(i);
            onDone();
          },
        });
        hideFrontTlRef.current.to(frontEls.filter(Boolean), {
          opacity: 0,
          duration: 0.15,
          ease: "power1.out",
        });
      };

      const applyDesktopStep = (step: number, instant: boolean) => {
        const prev = stepRef.current;
        if (step === prev) return;

        killDesktopMotion();

        const enteringBackZone = prev < 3 && step >= 3;
        const leavingBackZone = prev >= 3 && step < 3;
        const targetBack = stepIsBack(step);

        if (
          targetBack &&
          sideDesktopRef.current === "front" &&
          !enteringBackZone
        ) {
          gsap.set(deviceFlipDesktop, { scaleX: 1 });
          setDesktopSide("back");
        }

        if (instant) {
          stepRef.current = step;
          for (let i = 0; i < CALLOUT_COUNT; i += 1) {
            const shouldShow = calloutShouldShow(i, step);
            calloutShownRef.current[i] = shouldShow;
            if (shouldShow) showCallout(i, true);
            else resetCalloutLayers(i);
          }
          gsap.set(deviceFlipDesktop, { scaleX: 1 });
          setDesktopSide(targetBack ? "back" : "front");
          return;
        }

        if (enteringBackZone) {
          stepRef.current = step;
          hideFrontCalloutsThen(false, () => {
            if (stepRef.current < 3) return;
            playFlip(
              deviceFlipDesktop,
              true,
              setDesktopSide,
              flipTlDesktopRef,
              false,
              () => syncCallouts(stepRef.current, false),
            );
          });
          return;
        }

        if (leavingBackZone) {
          stepRef.current = step;
          for (let i = 2; i < CALLOUT_COUNT; i += 1) {
            if (calloutShownRef.current[i]) {
              calloutShownRef.current[i] = false;
              hideCallout(i, false);
            }
          }
          playFlip(
            deviceFlipDesktop,
            false,
            setDesktopSide,
            flipTlDesktopRef,
            false,
            () => syncCallouts(stepRef.current, false),
          );
          return;
        }

        stepRef.current = step;

        const wasBack = stepIsBack(prev);
        if (wasBack !== targetBack) {
          playFlip(
            deviceFlipDesktop,
            targetBack,
            setDesktopSide,
            flipTlDesktopRef,
            false,
            () => syncCallouts(step, false),
          );
        } else {
          syncCallouts(step, false);
        }
      };

      for (let i = 0; i < CALLOUT_COUNT; i += 1) {
        resetCalloutLayers(i);
      }

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: reduce)",
        () => {
          stepRef.current = 0;
          calloutShownRef.current = Array.from(
            { length: CALLOUT_COUNT },
            () => false,
          );
          gsap.set(deviceFlipDesktop, { scaleX: 1 });
          setDesktopSide("front");

          const trigger = ScrollTrigger.create({
            trigger: scrollWrap,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              applyDesktopStep(progressToStep(self.progress), true);
            },
          });

          return () => trigger.kill();
        },
      );

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          stepRef.current = 0;
          calloutShownRef.current = Array.from(
            { length: CALLOUT_COUNT },
            () => false,
          );
          gsap.set(deviceFlipDesktop, { scaleX: 1 });
          setDesktopSide("front");

          const trigger = ScrollTrigger.create({
            trigger: scrollWrap,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              applyDesktopStep(progressToStep(self.progress), false);
            },
          });

          return () => {
            trigger.kill();
            killDesktopMotion();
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
            start: "top 40%",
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
        killDesktopMotion();
        flipTlMobileRef.current?.kill();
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
        style={{ height: "360vh" }}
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
                >
                  <HardwareLockScreen />
                </MarginDevice>
              </div>

              {DESKTOP_CALLOUTS.map((callout, index) => (
                <CalloutMark
                  key={callout.id}
                  callout={callout}
                  dotRef={(el) => {
                    calloutDotRefs.current[index] = el;
                  }}
                  lineRef={(el) => {
                    calloutLineRefs.current[index] = el;
                  }}
                  textRef={(el) => {
                    calloutTextRefs.current[index] = el;
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <ul className="sr-only">
        {MOBILE_CALLOUTS.map((callout) => (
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
              <MarginDevice finish="white" side={sideMobile} sizes="80vw">
                <HardwareLockScreen />
              </MarginDevice>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-10 px-[5vw]">
          <MobileCalloutList items={FRONT_CALLOUTS} />
          <MobileCalloutList items={BACK_CALLOUTS} />
        </div>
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
                <dt className="font-[family-name:var(--font-sans)] text-[16px] font-normal text-[#f4f3ef]/55">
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