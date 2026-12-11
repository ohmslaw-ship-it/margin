"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const header = headerRef.current;
      if (!header) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = ScrollTrigger.create({
          trigger: "#preorder",
          start: "top 60%",
          end: "max",
          refreshPriority: -1,
          onToggle: (self) => {
            gsap.to(header, {
              autoAlpha: self.isActive ? 0 : 1,
              duration: 0.3,
              ease: "power2.out",
              overwrite: true,
            });
          },
        });

        return () => {
          trigger.kill();
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const trigger = ScrollTrigger.create({
          trigger: "#preorder",
          start: "top 60%",
          end: "max",
          refreshPriority: -1,
          onToggle: (self) => {
            gsap.set(header, {
              autoAlpha: self.isActive ? 0 : 1,
            });
          },
        });

        return () => {
          trigger.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: headerRef },
  );

  return (
    <header
      ref={headerRef}
      className="pointer-events-none fixed top-7 left-0 z-50 flex w-full items-center justify-between"
      style={{
        paddingInline: "clamp(20px, 5vw, 80px)",
        color: "#ffffff",
        mixBlendMode: "difference",
      }}
    >
      <Link
        href="#top"
        aria-label="Margin, back to top"
        className="pointer-events-auto font-[family-name:var(--font-display-bold)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4"
        style={{
          fontSize: "34px",
          letterSpacing: "-0.02em",
          lineHeight: 1,
        }}
      >
        m.
      </Link>
      <Link
        href="#preorder"
        className="pointer-events-auto font-[family-name:var(--font-sans)] text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4"
      >
        Pre-order
      </Link>
    </header>
  );
}