"use client";

import { useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_COPY =
  "Most phones are built to keep you looking. Margin One is built for the opposite. No feeds, no store, nothing asking for another minute. Just the few things a phone is for, and then it waits.";

const UNREVEALED = "#cfcbc3";
const REVEALED = "#111111";

export function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);

  const words = useMemo(() => MANIFESTO_COPY.split(/\s+/), []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const paragraph = paragraphRef.current;
      if (!section || !paragraph) return;

      const wordEls = paragraph.querySelectorAll<HTMLElement>(".manifesto-word");
      if (!wordEls.length) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(wordEls, { color: REVEALED, clearProps: "color" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(wordEls, { color: UNREVEALED });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });

        wordEls.forEach((word, index) => {
          tl.to(
            word,
            { color: REVEALED, ease: "none", duration: 1 },
            index,
          );
        });

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [words.length] },
  );

  return (
    <section
      ref={sectionRef}
      className="motion-reduce:h-auto motion-reduce:py-[clamp(96px,16vh,180px)] h-[200vh] overflow-x-clip bg-[#f4f3ef] lg:h-[220vh]"
    >
      <div className="sticky top-0 flex h-svh items-center justify-center">
        <p
          ref={paragraphRef}
          className="mx-auto max-w-[920px] text-center font-[family-name:var(--font-display)] text-[clamp(36px,9.2vw,48px)] font-normal leading-[1.08] tracking-[-0.02em] text-[#111111] lg:text-[clamp(52px,5.2vw,76px)]"
          style={{ paddingInline: "clamp(20px, 5vw, 80px)" }}
        >
          {words.map((word, index) => (
            <span key={index}>
              {index > 0 ? " " : null}
              <span className="manifesto-word">{word}</span>
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}