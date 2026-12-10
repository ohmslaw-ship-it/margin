"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import { MarginDevice } from "@/components/device/MarginDevice";
import { OsScreens } from "@/components/os/OsScreens";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const STEPS = [
  {
    id: "home",
    title: "A short list. That's the home screen.",
    body: "Phone, Messages, Maps, Music, Camera, Notes, Alarm. No icons, no badges, nothing to scroll.",
  },
  {
    id: "messages",
    title: "Messages, without the noise.",
    body: "Text and photos. No reactions, no typing dots, no read receipts.",
  },
  {
    id: "maps",
    title: "Directions, one turn at a time.",
    body: "Offline maps for your city. The next turn, and nothing else on the screen.",
  },
  {
    id: "music",
    title: "Music, then put it away.",
    body: "Your own library, played from the screen or the side button.",
  },
] as const;

const STEP_NAMES = ["Home", "Messages", "Maps", "Music"] as const;

const SCREEN_IDS = ["home", "messages", "maps", "music"] as const;

function formatMusicTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function OsDemo() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleMaskRef = useRef<HTMLDivElement>(null);
  const bodyMaskRef = useRef<HTMLDivElement>(null);
  const titleInnerRef = useRef<HTMLHeadingElement>(null);
  const bodyInnerRef = useRef<HTMLParagraphElement>(null);
  const stepIndexRef = useRef(0);
  const flashTweenRef = useRef<gsap.core.Timeline | null>(null);
  const switchToRef = useRef<(index: number) => void>(() => {});
  const [activeStep, setActiveStep] = useState(0);
  const skipCaptionMotion = useRef(true);

  const step = STEPS[activeStep];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const q = gsap.utils.selector(section);
      const screens = SCREEN_IDS.map((id) => q(`[data-os-screen="${id}"]`));
      const flashInk = q('[data-os="flash-ink"]')[0];
      const flashPaper = q('[data-os="flash-paper"]')[0];

      const showScreen = (index: number) => {
        screens.forEach((el, i) => {
          gsap.set(el, { opacity: i === index ? 1 : 0 });
        });
      };

      const switchTo = (index: number, withFlash: boolean) => {
        flashTweenRef.current?.kill();

        const applyScreen = () => {
          showScreen(index);
          setActiveStep(index);
        };

        if (!withFlash || !flashInk || !flashPaper) {
          applyScreen();
          return;
        }

        flashTweenRef.current = gsap
          .timeline()
          .set(flashInk, { opacity: 1 })
          .to({}, { duration: 0.07 })
          .set(flashInk, { opacity: 0 })
          .set(flashPaper, { opacity: 1 })
          .add(() => {
            showScreen(index);
            setActiveStep(index);
          })
          .to({}, { duration: 0.07 })
          .set(flashPaper, { opacity: 0 });
      };

      switchToRef.current = (index: number) => switchTo(index, true);

      const syncIndexFromProgress = (progress: number) => {
        const index = Math.min(3, Math.floor(progress * 4));
        if (index !== stepIndexRef.current) {
          stepIndexRef.current = index;
          switchToRef.current(index);
        }
      };

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const homeRows = q('[data-os="home-row"]');
        const homeBar = q('[data-os="home-bar"]')[0];
        const homeBarInner = q('[data-os="home-bar-inner"]')[0];
        const msgs = q('[data-os="msg"]');
        const mapRouteEl = section.querySelector('[data-os="map-route"]');
        const mapRoute =
          mapRouteEl instanceof SVGPathElement ? mapRouteEl : null;
        const mapDotEl = section.querySelector('[data-os="map-dot"]');
        const mapDot =
          mapDotEl instanceof SVGCircleElement ? mapDotEl : null;
        const mapDist = q('[data-os="map-dist"]')[0];
        const musicFill = q('[data-os="music-fill"]')[0];
        const musicTime = q('[data-os="music-time"]')[0];

        gsap.set(homeRows, { clipPath: "inset(0 0% 0 0)" });
        if (homeBar) {
          gsap.set(homeBar, { opacity: 1, y: "34.5cqh" });
        }
        if (homeBarInner) {
          gsap.set(homeBarInner, { y: "-34.5cqh" });
        }
        gsap.set(msgs, { opacity: 1, y: 0 });
        if (mapRoute) gsap.set(mapRoute, { strokeDashoffset: 0 });
        if (mapDot) {
          gsap.set(mapDot, {
            attr: { cx: 20, cy: 28 },
          });
        }
        if (mapDist) mapDist.textContent = "50";
        if (musicFill) gsap.set(musicFill, { scaleX: 0.61 });
        if (musicTime) musicTime.textContent = "3:05";
        showScreen(0);
        stepIndexRef.current = 0;

        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const index = Math.min(3, Math.floor(self.progress * 4));
            if (index !== stepIndexRef.current) {
              stepIndexRef.current = index;
              showScreen(index);
              setActiveStep(index);
            }
          },
        });

        return () => trigger.kill();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const homeRows = q('[data-os="home-row"]');
        const homeBar = q('[data-os="home-bar"]')[0];
        const homeBarInner = q('[data-os="home-bar-inner"]')[0];
        const msgs = q('[data-os="msg"]');
        const mapRouteEl = section.querySelector('[data-os="map-route"]');
        const mapRoute =
          mapRouteEl instanceof SVGPathElement ? mapRouteEl : null;
        const mapDot = q('[data-os="map-dot"]')[0];
        const mapDist = q('[data-os="map-dist"]')[0];
        const musicFill = q('[data-os="music-fill"]')[0];
        const musicTime = q('[data-os="music-time"]')[0];

        showScreen(0);
        stepIndexRef.current = 0;

        gsap.set(homeRows, { clipPath: "inset(0 100% 0 0)" });
        gsap.set(homeBar, { opacity: 0, y: 0 });
        gsap.set(homeBarInner, { y: 0 });
        gsap.set(msgs, { opacity: 0, y: "2cqh" });
        if (mapRoute) gsap.set(mapRoute, { strokeDashoffset: 1 });
        if (musicFill) gsap.set(musicFill, { scaleX: 0.24 });
        if (musicTime) musicTime.textContent = "1:12";

        const barTravel = "34.5cqh";

        const distObj = { v: 400 };
        let lastDistLabel = "";
        const musicObj = { sec: 72 };
        let lastMusicLabel = formatMusicTime(72);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
          },
          onUpdate: () => {
            syncIndexFromProgress(tl.progress());
          },
        });

        tl.fromTo(
          homeRows,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            ease: "steps(8)",
            duration: 0.07,
            stagger: 0.05,
          },
          0.05,
        );

        tl.set(homeBar, { opacity: 1 }, 0.5);
        tl.fromTo(
          homeBar,
          { y: 0 },
          { y: barTravel, ease: "steps(3)", duration: 0.3 },
          0.55,
        );
        tl.fromTo(
          homeBarInner,
          { y: 0 },
          { y: `-${barTravel}`, ease: "steps(3)", duration: 0.3 },
          0.55,
        );

        msgs.forEach((msg, i) => {
          tl.fromTo(
            msg,
            { opacity: 0, y: "2cqh" },
            { opacity: 1, y: 0, ease: "steps(3)", duration: 0.06 },
            1.1 + i * 0.2,
          );
        });

        if (mapRoute) {
          tl.fromTo(
            mapRoute,
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.8 },
            2.05,
          );
        }

        if (mapDot && mapRoute) {
          tl.to(
            mapDot,
            {
              duration: 0.8,
              motionPath: {
                path: mapRoute,
                align: mapRoute,
                alignOrigin: [0.5, 0.5],
              },
            },
            2.05,
          );
        }

        tl.fromTo(
          distObj,
          { v: 400 },
          {
            v: 50,
            duration: 0.8,
            onUpdate: () => {
              if (!mapDist) return;
              const rounded = Math.round(distObj.v / 50) * 50;
              const label = String(rounded);
              if (label !== lastDistLabel) {
                lastDistLabel = label;
                mapDist.textContent = label;
              }
            },
          },
          2.05,
        );

        tl.fromTo(
          musicFill,
          { scaleX: 0.24 },
          { scaleX: 0.61, duration: 0.85 },
          3.05,
        );

        tl.fromTo(
          musicObj,
          { sec: 72 },
          {
            sec: 185,
            duration: 0.85,
            onUpdate: () => {
              if (!musicTime) return;
              const label = formatMusicTime(Math.round(musicObj.sec));
              if (label !== lastMusicLabel) {
                lastMusicLabel = label;
                musicTime.textContent = label;
              }
            },
          },
          3.05,
        );

        tl.set({}, {}, 4);

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      return () => {
        flashTweenRef.current?.kill();
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      const titleMask = titleMaskRef.current;
      const bodyMask = bodyMaskRef.current;
      const titleInner = titleInnerRef.current;
      const bodyInner = bodyInnerRef.current;
      if (!titleMask || !bodyMask || !titleInner || !bodyInner) return;

      if (skipCaptionMotion.current) {
        skipCaptionMotion.current = false;
        gsap.set([titleInner, bodyInner], { yPercent: 0 });
        return;
      }

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        gsap.set([titleInner, bodyInner], { yPercent: 0 });
        return;
      }

      gsap.killTweensOf([titleInner, bodyInner]);
      gsap.set([titleInner, bodyInner], { yPercent: 105 });
      gsap
        .timeline()
        .to(titleInner, { yPercent: 0, duration: 0.4, ease: "power3.out" })
        .to(
          bodyInner,
          { yPercent: 0, duration: 0.4, ease: "power3.out" },
          "<0.06",
        );
    },
    { dependencies: [activeStep], scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="h-[500vh] overflow-x-clip bg-[#f4f3ef]"
      aria-label="Margin OS"
    >
      <div className="sticky top-0 h-svh">
        <div className="mx-auto flex h-full max-w-[1360px] flex-col items-center px-[5vw] pt-[7svh] lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-[4vw] lg:pt-0">
          <div
            className="h-[58svh] w-auto max-w-[86vw] justify-self-center lg:h-[84svh] lg:max-w-[46vw]"
            style={{ aspectRatio: "864 / 1152" }}
          >
            <MarginDevice
              finish="white"
              side="front"
              sizes="(max-width: 1024px) 80vw, 46vw"
              className="h-full w-auto"
            >
              <OsScreens />
            </MarginDevice>
          </div>

          <div className="mt-6 w-full lg:mt-0">
            <ol
              className="hidden list-none lg:block"
              aria-hidden
            >
              {STEP_NAMES.map((name, i) => (
                <li
                  key={name}
                  className="font-[family-name:var(--font-display)] leading-[1.02] tracking-[-0.02em] text-[#111]"
                  style={{
                    fontSize: "clamp(48px, 5vw, 84px)",
                    opacity: activeStep === i ? 1 : 0.16,
                  }}
                >
                  {name}
                </li>
              ))}
            </ol>

            <div
              className="flex justify-center gap-5 font-[family-name:var(--font-sans)] text-sm text-[#111] lg:hidden"
              aria-hidden
            >
              {STEP_NAMES.map((name, i) => (
                <span
                  key={name}
                  style={{ opacity: activeStep === i ? 1 : 0.35 }}
                >
                  {name}
                </span>
              ))}
            </div>

            <div
              className="mx-auto mt-4 max-w-[32ch] text-center lg:mx-0 lg:mt-10 lg:max-w-none lg:text-left"
              aria-live="polite"
            >
              <div className="min-h-[9rem]">
                <div
                  ref={titleMaskRef}
                  className="overflow-hidden font-[family-name:var(--font-display)] text-[clamp(28px,7vw,36px)] leading-[1.02] tracking-[-0.02em] text-[#111] lg:font-[family-name:var(--font-sans)] lg:text-xl lg:font-medium lg:tracking-normal"
                >
                  <h3 ref={titleInnerRef} className="block">
                    {step.title}
                  </h3>
                </div>
                <div ref={bodyMaskRef} className="mt-3 overflow-hidden lg:mt-3">
                  <p
                    ref={bodyInnerRef}
                    className="max-w-[32ch] font-[family-name:var(--font-sans)] text-base leading-[1.55] text-[#111]/65 lg:max-w-[34ch] lg:text-[17px]"
                  >
                    {step.body}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}