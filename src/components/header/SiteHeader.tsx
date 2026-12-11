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
      const preorder = document.getElementById("preorder");
      if (!header || !preorder) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.create({
          trigger: preorder,
          start: "top 60%",
          refreshPriority: -1,
          onEnter: () => {
            gsap.to(header, {
              autoAlpha: 0,
              duration: 0.3,
              ease: "power2.out",
              overwrite: true,
            });
          },
          onLeaveBack: () => {
            gsap.to(header, {
              autoAlpha: 1,
              duration: 0.3,
              ease: "power2.out",
              overwrite: true,
            });
          },
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        ScrollTrigger.create({
          trigger: preorder,
          start: "top 60%",
          refreshPriority: -1,
          onEnter: () => {
            gsap.set(header, { autoAlpha: 0 });
          },
          onLeaveBack: () => {
            gsap.set(header, { autoAlpha: 1 });
          },
        });
      });

      mm.add("(max-width: 1023px)", () => {
        let scrollHidden = false;

        const hiddenY = () => -(header.offsetTop + header.offsetHeight + 16);

        const applyScrollHidden = (hidden: boolean) => {
          if (hidden === scrollHidden) return;
          scrollHidden = hidden;
          const y = hidden ? hiddenY() : 0;
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          if (reduced) {
            gsap.set(header, { y });
          } else {
            gsap.to(header, {
              y,
              duration: 0.35,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
        };

        const scrollSt = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            if (window.scrollY < 80) {
              applyScrollHidden(false);
            } else if (self.direction === 1) {
              applyScrollHidden(true);
            } else if (self.direction === -1) {
              applyScrollHidden(false);
            }
          },
        });

        return () => {
          scrollSt.kill();
          gsap.set(header, { y: 0 });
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