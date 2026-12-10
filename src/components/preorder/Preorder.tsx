"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { LockScreen, SCREEN_TEXT_SHADOW } from "@/components/device/LockScreen";
import { MarginDevice } from "@/components/device/MarginDevice";

gsap.registerPlugin(ScrollTrigger);

const CLIP_HIDDEN = "inset(0 0 100% 0)";
const CLIP_VISIBLE = "inset(0 0 0% 0)";

const FINISH_OPTIONS = [
  { value: "white" as const, label: "Paper White", swatch: "#f4f3ef", ring: true },
  { value: "black" as const, label: "Ink Black", swatch: "#1a1a1a", ring: false },
] as const;

type Finish = (typeof FINISH_OPTIONS)[number]["value"];

function ReservedScreen({ finish }: { finish: Finish }) {
  const finishLabel = finish === "white" ? "Paper White" : "Ink Black";

  return (
    <div className="flex h-full w-full flex-col items-center justify-center text-center text-[#161616]">
      <p
        className="font-[family-name:var(--font-screen)] font-normal leading-none"
        style={{ fontSize: "9cqw", textShadow: SCREEN_TEXT_SHADOW }}
      >
        Reserved.
      </p>
      <p
        className="mt-[2cqh] font-[family-name:var(--font-screen)] font-normal opacity-70"
        style={{ fontSize: "4.4cqw", textShadow: SCREEN_TEXT_SHADOW }}
      >
        Margin One · {finishLabel}
      </p>
    </div>
  );
}

export function Preorder() {
  const sectionRef = useRef<HTMLElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const ditherRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const refreshTlRef = useRef<gsap.core.Timeline | null>(null);
  const reducedMotionRef = useRef(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [finish, setFinish] = useState<Finish>("white");
  const [stage, setStage] = useState<"idle" | "email" | "done">("idle");
  const [email, setEmail] = useState("");

  const resetRefreshLayers = useCallback(() => {
    gsap.set([ditherRef.current, paperRef.current], { opacity: 0 });
    gsap.set(contentRef.current, { clipPath: CLIP_VISIBLE });
  }, []);

  const refresh = useCallback(
    (onSwap?: () => void) => {
      const dither = ditherRef.current;
      const paper = paperRef.current;
      const content = contentRef.current;

      if (!dither || !paper || !content) {
        onSwap?.();
        return;
      }

      if (reducedMotionRef.current) {
        onSwap?.();
        return;
      }

      refreshTlRef.current?.kill();
      refreshTlRef.current = null;
      resetRefreshLayers();
      gsap.set(content, { clipPath: CLIP_HIDDEN });

      const tl = gsap.timeline({
        onComplete: () => {
          refreshTlRef.current = null;
        },
      });
      refreshTlRef.current = tl;

      tl.set(dither, { opacity: 1 })
        .to({}, { duration: 0.08 })
        .set(dither, { opacity: 0 })
        .set(paper, { opacity: 1 })
        .to({}, { duration: 0.06 })
        .add(() => {
          onSwap?.();
        })
        .set(paper, { opacity: 0 })
        .fromTo(
          content,
          { clipPath: CLIP_HIDDEN },
          {
            clipPath: CLIP_VISIBLE,
            duration: 0.3,
            ease: "steps(8)",
          },
        );
    },
    [resetRefreshLayers],
  );

  const onFinishChange = (next: Finish) => {
    if (next === finish) return;
    setFinish(next);
    refresh();
  };

  const onPreOrderClick = () => {
    setStage("email");
  };

  const onEmailSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setStage("done");
    refresh();
  };

  useEffect(() => {
    if (stage === "email") {
      emailInputRef.current?.focus();
    }
  }, [stage]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const rightCol = rightColRef.current;
      const deviceEl = deviceRef.current;
      if (!section || !rightCol || !deviceEl) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        reducedMotionRef.current = true;
        gsap.set([rightCol, deviceEl], { opacity: 1, y: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        reducedMotionRef.current = false;
        gsap.set([rightCol, deviceEl], { opacity: 0, y: 16 });

        const tweenRight = gsap.to(rightCol, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 70%",
            once: true,
          },
        });

        const tweenDevice = gsap.to(deviceEl, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          delay: 0.1,
          scrollTrigger: {
            trigger: section,
            start: "top 70%",
            once: true,
          },
        });

        return () => {
          tweenRight.scrollTrigger?.kill();
          tweenRight.kill();
          tweenDevice.scrollTrigger?.kill();
          tweenDevice.kill();
        };
      });

      return () => {
        refreshTlRef.current?.kill();
        refreshTlRef.current = null;
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  const actionOpacity = (active: boolean) =>
    `transition-opacity duration-200 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`;

  return (
    <section
      ref={sectionRef}
      id="preorder"
      aria-labelledby="preorder-heading"
      className="min-h-svh overflow-x-clip bg-[#f4f3ef] px-[5vw] py-[14svh] text-[#111]"
    >
      <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-[4vw]">
        <div className="flex justify-center lg:col-span-7">
          <div
            ref={deviceRef}
            className="w-[min(100%,calc(78svh*0.75),720px)] max-lg:w-[min(78vw,420px)]"
          >
            <MarginDevice
              finish={finish}
              side="front"
              sizes="(min-width:1024px) 45vw, 80vw"
            >
              <div className="relative h-full w-full">
                <div ref={contentRef} className="h-full w-full">
                  {stage === "done" ? (
                    <ReservedScreen finish={finish} />
                  ) : (
                    <LockScreen />
                  )}
                </div>
                <div
                  ref={ditherRef}
                  className="pointer-events-none absolute inset-0 opacity-0"
                  style={{
                    background:
                      "repeating-conic-gradient(#9a9893 0 25%, transparent 0 50%)",
                    backgroundSize: "3px 3px",
                  }}
                />
                <div
                  ref={paperRef}
                  className="pointer-events-none absolute inset-0 bg-[#f4f3ef] opacity-0"
                />
              </div>
            </MarginDevice>
          </div>
        </div>

        <div
          ref={rightColRef}
          className="mt-14 w-full lg:col-span-5 lg:mt-0 lg:max-w-[440px]"
        >
          <h2
            id="preorder-heading"
            className="font-[family-name:var(--font-display)] text-[clamp(40px,4.6vw,80px)] font-normal leading-none tracking-[-0.02em]"
          >
            Make it yours.
          </h2>

          <fieldset className="mt-12 border-0 p-0">
            <legend className="sr-only">Finish</legend>
            {FINISH_OPTIONS.map((option, index) => {
              const selected = finish === option.value;
              const swatchShadow = [
                option.ring ? "inset 0 0 0 1px rgba(17,17,17,0.35)" : null,
                selected ? "0 0 0 3px #f4f3ef, 0 0 0 4px #111" : null,
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center gap-4 border-b border-[#111]/15 py-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-[#111] has-[:focus-visible]:outline-offset-4${index === 0 ? " border-t border-[#111]/15" : ""}`}
                >
                  <input
                    type="radio"
                    name="finish"
                    value={option.value}
                    checked={selected}
                    onChange={() => onFinishChange(option.value)}
                    className="sr-only"
                  />
                  <span
                    className="size-[18px] shrink-0 rounded-full"
                    style={{
                      backgroundColor: option.swatch,
                      boxShadow: swatchShadow || undefined,
                      transition: "box-shadow 200ms ease",
                    }}
                    aria-hidden
                  />
                  <span
                    className={`font-[family-name:var(--font-sans)] text-[18px] transition-opacity hover:opacity-100 ${selected ? "underline decoration-1 underline-offset-[6px] opacity-100" : "opacity-[0.55]"}`}
                  >
                    {option.label}
                  </span>
                </label>
              );
            })}
          </fieldset>

          <p className="mt-12 font-[family-name:var(--font-display)] text-[clamp(48px,5vw,88px)] leading-none">
            $449
          </p>
          <p className="mt-3 text-[15px] opacity-[0.65]">
            Ships March 2027. One price, no subscription.
          </p>

          <div className="mt-10 grid [&>*]:col-start-1 [&>*]:row-start-1">
            <div className={actionOpacity(stage === "idle")}>
              <button
                type="button"
                className="h-14 w-full bg-[#111] font-[family-name:var(--font-sans)] text-[16px] text-[#f4f3ef] transition-colors hover:bg-[#2a2a2a]"
                onClick={onPreOrderClick}
              >
                Pre-order Margin One
              </button>
            </div>

            <div className={actionOpacity(stage === "email")}>
              <form
                className="flex h-14 border border-[#111]"
                onSubmit={onEmailSubmit}
              >
                <input
                  ref={emailInputRef}
                  type="email"
                  name="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  aria-label="Email"
                  className="min-w-0 flex-1 bg-transparent px-4 font-[family-name:var(--font-sans)] text-[16px] outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 bg-[#111] px-6 font-[family-name:var(--font-sans)] text-[16px] text-[#f4f3ef]"
                >
                  Reserve
                </button>
              </form>
            </div>

            <div className={actionOpacity(stage === "done")}>
              <p className="font-[family-name:var(--font-display)] text-[32px] leading-none">
                You&rsquo;re on the list.
              </p>
              <p className="mt-2 text-[15px] opacity-[0.65]">
                We&rsquo;ll email you once before it ships. Nothing else.
              </p>
            </div>
          </div>

          <p className="mt-6 text-[13px] opacity-50">
            Free returns within 30 days. Margin is a design concept, so nothing
            is charged or stored.
          </p>
        </div>
      </div>
    </section>
  );
}