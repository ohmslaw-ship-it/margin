"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const LINES = [
  "No browser.",
  "No feed.",
  "No app store.",
  "No notifications you didn\u2019t ask for.",
] as const;

const BODY_COPY =
  "Every tool on Margin has a job, and it ends when the job is done. Everything else stays on your laptop, where it takes a little effort to reach.";

export function WhatItDoesntDo() {
  const sectionRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const inner = innerRef.current;
      if (!section || !inner) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(inner, { opacity: 1, y: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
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

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="without-heading"
      className="flex min-h-svh w-full items-center overflow-x-clip bg-[#111] text-[#f4f3ef]"
    >
      <div
        ref={innerRef}
        className="mx-auto w-full max-w-[1360px] px-[5vw] py-[18svh] lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-[4vw]"
      >
        <h2
          id="without-heading"
          className="absolute size-px overflow-hidden whitespace-nowrap border-0 p-0 clip-path-[inset(50%)] [-webkit-clip-path:inset(50%)]"
        >
          What Margin doesn’t do
        </h2>

        <ul
          role="list"
          className="col-span-8 list-none flex flex-col gap-[0.12em] font-[family-name:var(--font-display)] text-[clamp(44px,6.8vw,124px)] font-normal leading-[1.02] tracking-[-0.02em] text-[#f4f3ef]"
        >
          {LINES.map((line, i) => (
            <li
              key={line}
              className={i === 3 ? "max-w-[14ch] text-balance" : undefined}
            >
              {line}
            </li>
          ))}
        </ul>

        <p className="mt-12 max-w-[34ch] text-pretty font-[family-name:var(--font-sans)] text-[18px] font-normal leading-[1.5] text-[#f4f3ef]/72 lg:col-span-4 lg:mt-0 lg:text-[24px]">
          {BODY_COPY}
        </p>
      </div>
    </section>
  );
}