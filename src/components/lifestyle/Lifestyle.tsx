"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

export function Lifestyle() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const imageWrap = imageWrapRef.current;
      const heading = headingRef.current;
      if (!section || !imageWrap || !heading) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(imageWrap, { scale: 1 });
        gsap.set(heading, { opacity: 1, y: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(imageWrap, { scale: 1.06 });
        gsap.set(heading, { opacity: 0, y: 24 });

        const scaleTween = gsap.to(imageWrap, {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top top",
            scrub: 0.6,
          },
        });

        const fadeTween = gsap.to(heading, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 55%",
            toggleActions: "play none none none",
            once: true,
          },
        });

        return () => {
          scaleTween.scrollTrigger?.kill();
          scaleTween.kill();
          fadeTween.scrollTrigger?.kill();
          fadeTween.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative h-svh min-h-[600px] w-full overflow-hidden bg-[#f4f3ef]"
    >
      <div
        ref={imageWrapRef}
        className="absolute inset-0 will-change-transform"
      >
        <Image
          src="/lifestyle/cafe.png"
          alt="A hand holding a white Margin One phone at a cafe table, showing 7:12 and a short list of tools."
          fill
          sizes="100vw"
          quality={85}
          className="object-cover object-[48%_45%] md:object-[50%_45%]"
        />
      </div>
      <h2
        ref={headingRef}
        className="absolute top-[9svh] left-0 right-0 text-center font-[family-name:var(--font-display-bold)] text-[clamp(2.25rem,9vw,3rem)] font-normal leading-none tracking-[-0.01em] text-[#111] md:bottom-[10svh] md:right-[6vw] md:left-auto md:top-auto md:text-right md:text-[clamp(2.75rem,5.2vw,6rem)] md:leading-[1.02] md:tracking-[-0.015em] md:text-[#f4f3ef]"
      >
        A quick look.
        <br />
        {"That\u2019s all it asks."}
      </h2>
    </section>
  );
}