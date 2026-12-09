"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MarginDevice } from "@/components/device/MarginDevice";

gsap.registerPlugin(ScrollTrigger);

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

type StepId = (typeof STEPS)[number]["id"];

const STEP_LABELS: Record<StepId, string> = {
  home: "Home",
  messages: "Messages",
  maps: "Maps",
  music: "Music",
};

function DemoScreen({ step }: { step: StepId }) {
  return (
    <div className="flex h-full w-full items-center justify-center text-inherit">
      <span
        className="font-[family-name:var(--font-screen)] font-normal"
        style={{ fontSize: "10cqw" }}
      >
        {STEP_LABELS[step]}
      </span>
    </div>
  );
}

export function OsDemo() {
  const sectionRef = useRef<HTMLElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const lastIndexRef = useRef(0);
  const skipCaptionAnimation = useRef(true);
  const [activeStep, setActiveStep] = useState(0);

  const step = STEPS[activeStep];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const syncStep = (progress: number) => {
        const index = Math.min(3, Math.floor(progress * 4));
        if (index !== lastIndexRef.current) {
          lastIndexRef.current = index;
          setActiveStep(index);
        }
      };

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => syncStep(self.progress),
        });
        return () => trigger.kill();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          snap: {
            snapTo: [0, 1 / 3, 2 / 3, 1],
            duration: { min: 0.2, max: 0.5 },
            delay: 0.05,
            ease: "power2.inOut",
          },
          onUpdate: (self) => syncStep(self.progress),
        });
        return () => trigger.kill();
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      const el = captionRef.current;
      if (!el) return;

      if (skipCaptionAnimation.current) {
        skipCaptionAnimation.current = false;
        gsap.set(el, { opacity: 1, y: 0 });
        return;
      }

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        gsap.set(el, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        el,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
      );
    },
    { dependencies: [activeStep], scope: captionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="h-[400vh] overflow-x-clip bg-[#f4f3ef]"
      aria-label="Margin OS"
    >
      <div className="sticky top-0 h-svh">
        <div className="mx-auto flex h-full max-w-[1280px] flex-col items-center px-[6vw] lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-[6vw]">
          <div className="mt-[9svh] w-[min(62vw,300px)] lg:mt-0 lg:w-[clamp(320px,30vw,440px)] lg:justify-self-center">
            <MarginDevice
              finish="white"
              side="front"
              sizes="(max-width: 1024px) 62vw, 440px"
            >
              <DemoScreen step={step.id} />
            </MarginDevice>
          </div>

          <div
            aria-live="polite"
            className="mt-7 max-w-[32ch] text-center lg:mt-0 lg:max-w-[30ch] lg:text-left"
          >
            <div ref={captionRef}>
              <h3 className="font-[family-name:var(--font-display)] text-[clamp(30px,7.5vw,40px)] font-normal leading-[1.04] tracking-[-0.015em] text-[#111] lg:text-[clamp(40px,3.6vw,64px)]">
                {step.title}
              </h3>
              <p className="mt-5 font-[family-name:var(--font-sans)] text-base leading-[1.55] text-[#111] opacity-70 lg:mt-5 lg:text-[18px]">
                {step.body}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}