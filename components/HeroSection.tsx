"use client";

import React, { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import {
  motion,
  useAnimate,
  useScroll,
  useTransform,
  type AnimationPlaybackControls,
} from "framer-motion";
import ScrollSection from "./ScrollSection";
import MiroStickyNote, {
  STICKY_DRAG_SHADOW,
  STICKY_REST_SHADOW,
} from "./MiroStickyNote";

interface HeroSectionProps {
  hideCursor?: boolean;
}

const SNAPPY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const CURSOR_COLOR = "#ef4444";
const RESTING_ROTATIONS = [-6, 0, 6];
const RESTING_Z_INDICES = ["10", "0", "10"];

const HANDLE_STYLE: React.CSSProperties = {
  width: "clamp(8px, 0.7vw, 13px)",
  height: "clamp(8px, 0.7vw, 13px)",
};

export default function HeroSection({ hideCursor = false }: HeroSectionProps) {
  const [scope, animate] = useAnimate();

  const selectionBoxRef = useRef<HTMLDivElement>(null);
  const topRightHandleRef = useRef<HTMLDivElement>(null);

  const stackCardRef = useRef<HTMLDivElement>(null);
  const stackCenterRef = useRef<HTMLSpanElement>(null);

  const slot0Ref = useRef<HTMLDivElement>(null);
  const slot1Ref = useRef<HTMLDivElement>(null);
  const slot2Ref = useRef<HTMLDivElement>(null);

  const note0MotionRef = useRef<HTMLDivElement>(null);
  const note1MotionRef = useRef<HTMLDivElement>(null);
  const note2MotionRef = useRef<HTMLDivElement>(null);

  const note0SurfaceRef = useRef<HTMLDivElement>(null);
  const note1SurfaceRef = useRef<HTMLDivElement>(null);
  const note2SurfaceRef = useRef<HTMLDivElement>(null);

  const cursorRef = useRef<HTMLDivElement>(null);

  const stickerStartRef = useRef<HTMLDivElement>(null);
  const stickerHurrayRef = useRef<HTMLDivElement>(null);
  const stickerPointRef = useRef<HTMLDivElement>(null);

  const arrowStemRef = useRef<SVGPathElement>(null);
  const arrowHeadRef = useRef<SVGPathElement>(null);

  const hasPlayedRef = useRef(false);

  const { scrollY } = useScroll();
  const scrollCueOpacity = useTransform(scrollY, [0, 120, 320], [1, 1, 0]);

  const handleScrollToAbout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("about");
    if (!target) return;
    e.preventDefault();
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
  };

  useLayoutEffect(() => {
    const container = scope.current as HTMLDivElement | null;
    const selectionBox = selectionBoxRef.current;
    const topRightHandle = topRightHandleRef.current;
    const stackCard = stackCardRef.current;
    const stackCenter = stackCenterRef.current;
    const cursor = cursorRef.current;

    const slots = [slot0Ref.current, slot1Ref.current, slot2Ref.current];
    const noteMotions = [
      note0MotionRef.current,
      note1MotionRef.current,
      note2MotionRef.current,
    ];
    const noteSurfaces = [
      note0SurfaceRef.current,
      note1SurfaceRef.current,
      note2SurfaceRef.current,
    ];
    const stickers = [
      stickerStartRef.current,
      stickerHurrayRef.current,
      stickerPointRef.current,
    ];
    const arrowStem = arrowStemRef.current;
    const arrowHead = arrowHeadRef.current;

    if (
      !container ||
      !selectionBox ||
      !topRightHandle ||
      !stackCard ||
      !stackCenter ||
      !cursor ||
      slots.some((el) => !el) ||
      noteMotions.some((el) => !el) ||
      noteSurfaces.some((el) => !el) ||
      stickers.some((el) => !el) ||
      !arrowStem ||
      !arrowHead
    ) {
      return;
    }

    let runId = 0;
    let activeControls: AnimationPlaybackControls[] = [];
    let timeouts: number[] = [];
    let resizeDebounceId: number | null = null;
    let lastViewportWidth = window.innerWidth;
    let lastViewportHeight = window.innerHeight;

    const clearPending = () => {
      timeouts.forEach((id) => window.clearTimeout(id));
      timeouts = [];
      activeControls.forEach((ctrl) => ctrl.stop());
      activeControls = [];
    };

    const setImmediateRestingState = () => {
      clearPending();
      noteMotions.forEach((el, i) => {
        if (!el) return;
        el.classList.remove("motion-safe:md:opacity-0");
        el.style.opacity = "1";
        el.style.transform = `translate3d(0px, 0px, 0px) scale(1) rotate(${RESTING_ROTATIONS[i]}deg)`;
      });
      noteSurfaces.forEach((surface) => {
        if (surface) surface.style.boxShadow = STICKY_REST_SHADOW;
      });
      slots.forEach((slot, i) => {
        if (slot) slot.style.zIndex = RESTING_Z_INDICES[i];
      });
      stickers.forEach((el) => {
        if (!el) return;
        el.classList.remove("motion-safe:md:opacity-0");
        el.style.opacity = "1";
        el.style.transform = "translate3d(0px, 0px, 0px) scale(1)";
      });
      selectionBox.style.transform = "rotate(0deg)";
      cursor.style.opacity = "0";
      arrowStem.style.strokeDasharray = "none";
      arrowStem.style.strokeDashoffset = "0";
      arrowHead.style.strokeDasharray = "none";
      arrowHead.style.strokeDashoffset = "0";
    };

    const startChoreography = () => {
      runId += 1;
      const currentRun = runId;
      clearPending();

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isDesktop = window.innerWidth >= 768;

      if (prefersReducedMotion || !isDesktop || hasPlayedRef.current) {
        setImmediateRestingState();
        return;
      }

      const isCancelled = () => currentRun !== runId;

      const wait = (ms: number) =>
        new Promise<void>((resolve) => {
          const id = window.setTimeout(resolve, ms);
          timeouts.push(id);
        });

      const track = (control: AnimationPlaybackControls) => {
        activeControls.push(control);
        return control;
      };

      // Prepare SVG paths before first paint so arrow starts undrawn on desktop
      const stemLength = arrowStem.getTotalLength();
      const headLength = arrowHead.getTotalLength();
      arrowStem.style.strokeDasharray = `${stemLength}`;
      arrowStem.style.strokeDashoffset = `${stemLength}`;
      arrowHead.style.strokeDasharray = `${headLength}`;
      arrowHead.style.strokeDashoffset = `${headLength}`;

      const run = async () => {
        // Wait for web fonts & layout stabilization before measuring fluid coordinates
        if (document.fonts && document.fonts.ready) {
          await Promise.race([document.fonts.ready, wait(250)]);
        }
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        );
        if (isCancelled()) return;

        // Re-check viewport in case it shrank below md while awaiting fonts
        if (window.innerWidth < 768) {
          setImmediateRestingState();
          return;
        }

        // Ensure neutral selectionBox rotation before measuring handle coordinates
        selectionBox.style.transform = "rotate(0deg)";

        const containerRect = container.getBoundingClientRect();
        const scaleX =
          container.offsetWidth > 0
            ? containerRect.width / container.offsetWidth
            : 1;
        const scaleY =
          container.offsetHeight > 0
            ? containerRect.height / container.offsetHeight
            : 1;

        const measureLocalCenter = (el: HTMLElement) => {
          const r = el.getBoundingClientRect();
          return {
            x: (r.left + r.width / 2 - containerRect.left) / scaleX,
            y: (r.top + r.height / 2 - containerRect.top) / scaleY,
            width: r.width / scaleX,
            height: r.height / scaleY,
          };
        };

        const selectionBoxMetrics = measureLocalCenter(selectionBox);
        const handlePos = measureLocalCenter(topRightHandle);
        const stackPos = measureLocalCenter(stackCenter);
        const stackCardBox = measureLocalCenter(stackCard);
        const slotCenters = slots.map((slot) => measureLocalCenter(slot!));

        // Exact 2D rotation arc for the top-right handle when selectionBox tilts -2deg
        const theta = (-2 * Math.PI) / 180;
        const rx = selectionBoxMetrics.width / 2;
        const ry = selectionBoxMetrics.height / 2;
        const nudgeDx = rx * Math.cos(theta) + ry * Math.sin(theta) - rx;
        const nudgeDy = rx * Math.sin(theta) - ry * Math.cos(theta) + ry;

        // Yellow sticky square occupies ~79% of the Sticky stack card width
        const stackYellowWidth = stackCardBox.width * 0.79;

        const noteStarts = slotCenters.map((slotCenter) => ({
          x: stackPos.x - slotCenter.x,
          y: stackPos.y - slotCenter.y,
          scale:
            slotCenter.width > 0 ? stackYellowWidth / slotCenter.width : 0.52,
        }));

        // 0.00s: Initial State — hide notes at stack coordinates, hide stickers, stage cursor
        noteMotions.forEach((el, i) => {
          if (!el) return;
          el.classList.remove("motion-safe:md:opacity-0");
          track(
            animate(
              el,
              {
                x: noteStarts[i].x,
                y: noteStarts[i].y,
                scale: noteStarts[i].scale,
                rotate: 0,
                opacity: 0,
              },
              { duration: 0 }
            )
          );
        });

        stickers.forEach((el) => {
          if (!el) return;
          el.classList.remove("motion-safe:md:opacity-0");
          track(
            animate(
              el,
              { opacity: 0, scale: 0.72, x: 0, y: 0 },
              { duration: 0 }
            )
          );
        });

        track(
          animate(
            cursor,
            {
              x: handlePos.x + Math.max(64, stackCardBox.width * 0.65),
              y: handlePos.y - Math.max(36, stackCardBox.height * 0.25),
              opacity: 0,
            },
            { duration: 0 }
          )
        );

        // Pause 0.00s -> 0.25s so initial crisp state registers
        await wait(250);
        if (isCancelled()) return;

        // 0.25s -> 1.05s: The Perfectionist Nudge
        // Glide cursor onto top-right #36C5F0 corner handle (0.30s -> 0.55s)
        await track(
          animate(
            cursor,
            {
              x: handlePos.x,
              y: handlePos.y,
              opacity: 1,
            },
            { duration: 0.3, ease: SNAPPY_EASE }
          )
        );
        if (isCancelled()) return;

        // Rotate Figma selection box -2deg with cursor tracking exact corner arc (0.20s -> 0.75s)
        await Promise.all([
          track(
            animate(
              selectionBox,
              { rotate: -2 },
              { duration: 0.2, ease: SNAPPY_EASE }
            )
          ),
          track(
            animate(
              cursor,
              { x: handlePos.x + nudgeDx, y: handlePos.y + nudgeDy },
              { duration: 0.2, ease: SNAPPY_EASE }
            )
          ),
        ]);
        if (isCancelled()) return;

        // Brief cheeky pause (~150ms -> 0.90s)
        await wait(150);
        if (isCancelled()) return;

        // Snap cleanly back to 0deg (0.15s -> 1.05s)
        await Promise.all([
          track(
            animate(
              selectionBox,
              { rotate: 0 },
              { duration: 0.15, ease: SNAPPY_EASE }
            )
          ),
          track(
            animate(
              cursor,
              { x: handlePos.x, y: handlePos.y },
              { duration: 0.15, ease: SNAPPY_EASE }
            )
          ),
        ]);
        if (isCancelled()) return;

        // Helper for each sticky note drag (~0.55s per note)
        const dragNoteFromStack = async (index: number) => {
          const slotEl = slots[index]!;
          const motionEl = noteMotions[index]!;
          const surfaceEl = noteSurfaces[index]!;
          const targetCenter = slotCenters[index];
          const targetRotate = RESTING_ROTATIONS[index];

          // 0.20s: Cursor glides directly to center of Sticky stack
          await track(
            animate(
              cursor,
              { x: stackPos.x, y: stackPos.y },
              { duration: 0.2, ease: SNAPPY_EASE }
            )
          );
          if (isCancelled()) return;

          // Elevate dragged note above stack and peers while moving
          slotEl.style.zIndex = "30";
          surfaceEl.style.boxShadow = STICKY_DRAG_SHADOW;
          track(animate(motionEl, { opacity: 1 }, { duration: 0.04 }));

          // 0.30s: Drag sticky note smoothly in lockstep with cursor to its resting slot
          await Promise.all([
            track(
              animate(
                cursor,
                { x: targetCenter.x, y: targetCenter.y },
                { duration: 0.3, ease: SNAPPY_EASE }
              )
            ),
            track(
              animate(
                motionEl,
                {
                  x: 0,
                  y: 0,
                  scale: [noteStarts[index].scale, 1.04, 1],
                  rotate: targetRotate,
                },
                {
                  duration: 0.3,
                  ease: SNAPPY_EASE,
                  times: [0, 0.82, 1],
                }
              )
            ),
          ]);
          if (isCancelled()) return;

          // 0.05s: Drop onto canvas and settle paper-lift shadow & resting z-index
          surfaceEl.style.boxShadow = STICKY_REST_SHADOW;
          slotEl.style.zIndex = RESTING_Z_INDICES[index];
          await wait(50);
        };

        // 1.05s -> 1.60s: Drag Note 1 (Lead Product Designer, -6deg)
        await dragNoteFromStack(0);
        if (isCancelled()) return;

        // 1.60s -> 2.15s: Drag Note 2 (&, 0deg)
        await dragNoteFromStack(1);
        if (isCancelled()) return;

        // 2.15s -> 2.70s: Drag Note 3 (CRO Specialist, +6deg)
        await dragNoteFromStack(2);
        if (isCancelled()) return;

        // 2.70s -> 3.15s: Finish & Settle
        const lastSlot = slotCenters[2];

        const cursorDrift = track(
          animate(
            cursor,
            {
              x: lastSlot.x + Math.max(64, stackCardBox.width * 0.55),
              y: lastSlot.y + Math.max(28, stackCardBox.height * 0.2),
              opacity: 0,
            },
            { duration: 0.42, ease: "easeOut" }
          )
        );

        const startFlagPop = track(
          animate(
            stickers[0]!,
            { opacity: 1, scale: 1 },
            { type: "spring", stiffness: 360, damping: 22, mass: 0.7 }
          )
        );

        const hurrayPop = track(
          animate(
            stickers[1]!,
            { opacity: 1, scale: 1 },
            {
              type: "spring",
              stiffness: 360,
              damping: 22,
              mass: 0.7,
              delay: 0.05,
            }
          )
        );

        const pointPopAndNudge = (async () => {
          await track(
            animate(
              stickers[2]!,
              { opacity: 1, scale: 1 },
              {
                type: "spring",
                stiffness: 380,
                damping: 24,
                mass: 0.7,
                delay: 0.08,
              }
            )
          );
          if (isCancelled()) return;
          await track(
            animate(
              stickers[2]!,
              { x: [0, 8, 0, 6, 0] },
              { duration: 0.36, ease: "easeInOut" }
            )
          );
        })();

        const drawArrow = (async () => {
          await track(
            animate(
              arrowStem,
              { strokeDashoffset: [stemLength, 0] },
              { duration: 0.28, ease: "easeOut" }
            )
          );
          if (isCancelled()) return;
          await track(
            animate(
              arrowHead,
              { strokeDashoffset: [headLength, 0] },
              { duration: 0.16, ease: "easeOut" }
            )
          );
        })();

        await Promise.all([
          cursorDrift,
          startFlagPop,
          hurrayPop,
          pointPopAndNudge,
          drawArrow,
        ]);

        if (!isCancelled()) {
          hasPlayedRef.current = true;
        }
      };

      void run();
    };

    const handleResize = () => {
      if (
        window.innerWidth === lastViewportWidth &&
        window.innerHeight === lastViewportHeight
      ) {
        return;
      }
      lastViewportWidth = window.innerWidth;
      lastViewportHeight = window.innerHeight;

      if (resizeDebounceId !== null) {
        window.clearTimeout(resizeDebounceId);
      }

      resizeDebounceId = window.setTimeout(() => {
        resizeDebounceId = null;
        if (hasPlayedRef.current || window.innerWidth < 768) {
          setImmediateRestingState();
        } else {
          // Re-measure and replay cleanly from new fluid coordinates if resized mid-animation
          startChoreography();
        }
      }, 150);
    };

    startChoreography();
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      runId += 1;
      clearPending();
      if (resizeDebounceId !== null) {
        window.clearTimeout(resizeDebounceId);
      }
      window.removeEventListener("resize", handleResize);
    };
  }, [animate, scope]);

  return (
    <ScrollSection
      id="home"
      className="scroll-mt-28 relative min-h-[100svh] w-full flex flex-col overflow-x-clip pb-5 md:pb-7"
    >
      <div ref={scope} className="relative flex-1 w-full flex flex-col">
        {/* Optically Centered Main Hero Stage */}
        <div className="flex-1 w-full flex items-center justify-center px-6 pt-20 pb-8">
          <div className="relative w-full max-w-[1550px] mx-auto flex items-center justify-center">
            {/* Inner Scaled Centerpiece Wrapper (stickers & sticky stack anchored relative to this) */}
            <div className="relative inline-flex flex-col items-center text-center max-w-full">
              {/* Top-Left Floating Sticker: startflag.png */}
              <div
                ref={stickerStartRef}
                aria-hidden="true"
                style={{ width: "clamp(64px, min(6.2vw, 9.6vh), 116px)" }}
                className="hidden md:block motion-safe:md:opacity-0 absolute right-[105%] -top-[14%] z-10 will-change-transform"
              >
                <div className="transition-transform duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
                  <Image
                    src="/images/startflag.png"
                    alt=""
                    aria-hidden="true"
                    width={914}
                    height={914}
                    priority
                    className="w-full h-auto max-w-none select-none pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.08)]"
                  />
                </div>
              </div>

              {/* Top-Right Floating Sticker: hurrayfists.png */}
              <div
                ref={stickerHurrayRef}
                aria-hidden="true"
                style={{ width: "clamp(66px, min(6.6vw, 10.2vh), 120px)" }}
                className="hidden md:block motion-safe:md:opacity-0 absolute left-[105%] -top-[16%] z-10 will-change-transform"
              >
                <div className="transition-transform duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
                  <Image
                    src="/images/hurrayfists.png"
                    alt=""
                    aria-hidden="true"
                    width={854}
                    height={852}
                    priority
                    className="w-full h-auto max-w-none select-none pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.08)]"
                  />
                </div>
              </div>

              {/* Mid-Left Floating Sticker: point.png */}
              <div
                ref={stickerPointRef}
                aria-hidden="true"
                style={{ width: "clamp(58px, min(5.6vw, 8.8vh), 106px)" }}
                className="hidden md:block motion-safe:md:opacity-0 absolute right-[98%] top-[68%] -translate-y-1/2 z-10 will-change-transform"
              >
                <div className="transition-transform duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
                  <Image
                    src="/images/point.png"
                    alt=""
                    aria-hidden="true"
                    width={856}
                    height={858}
                    priority
                    className="w-full h-auto max-w-none select-none pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.08)]"
                  />
                </div>
              </div>

              {/* Lower-Right Sticky Stack Card (Desktop >= 768px) */}
              <div
                ref={stackCardRef}
                style={{ width: "clamp(96px, min(9.5vw, 14.5vh), 175px)" }}
                className="hidden md:block absolute left-[101%] top-[74%] -translate-y-1/2 z-10"
              >
                <div className="relative rounded-xl drop-shadow-[0_10px_20px_rgba(0,0,0,0.1)]">
                  <Image
                    src="/images/stickystack_yellow.png"
                    alt=""
                    aria-hidden="true"
                    width={1060}
                    height={1402}
                    priority
                    className="w-full h-auto max-w-none rounded-xl select-none pointer-events-none"
                  />
                  {/* Exact yellow stack center coordinate reference */}
                  <span
                    ref={stackCenterRef}
                    aria-hidden="true"
                    className="absolute left-1/2 top-[58%] w-1 h-1 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  />
                </div>
              </div>

              {/* Top Eyebrow */}
              <p
                style={{ fontSize: "clamp(0.95rem, min(1.3vw, 2.2vh), 1.6rem)" }}
                className="font-handwriting leading-none text-[#6B7280] mb-[0.35em] select-none"
              >
                Portfolio of
              </p>

              {/* Main Name in Figma Selection Box */}
              <div
                ref={selectionBoxRef}
                style={{
                  fontSize: "clamp(2.4rem, min(6.2vw, 9.8vh), 7.25rem)",
                }}
                className="relative inline-block max-w-full border-[1.5px] border-[#36C5F0] px-[0.22em] py-[0.06em] origin-center will-change-transform"
              >
                {/* Four #36C5F0 corner handles with thin dark outline */}
                <div
                  aria-hidden="true"
                  style={HANDLE_STYLE}
                  className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 bg-[#36C5F0] border border-[#111827]"
                />
                <div
                  ref={topRightHandleRef}
                  aria-hidden="true"
                  style={HANDLE_STYLE}
                  className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 bg-[#36C5F0] border border-[#111827]"
                />
                <div
                  aria-hidden="true"
                  style={HANDLE_STYLE}
                  className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 bg-[#36C5F0] border border-[#111827]"
                />
                <div
                  aria-hidden="true"
                  style={HANDLE_STYLE}
                  className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 bg-[#36C5F0] border border-[#111827]"
                />

                <h1 className="font-[family-name:var(--font-archivo-black)] text-[1em] leading-[0.95] tracking-tight whitespace-nowrap uppercase text-[#111827]">
                  ANDY LEEVEY
                </h1>
              </div>

              {/* Three Coded Miro Sticky Notes Row */}
              <div
                style={{ marginTop: "clamp(10px, min(1.1vw, 1.8vh), 20px)" }}
                className="flex items-center justify-center"
              >
                {/* Left Note (-6deg, z-10) */}
                <div
                  ref={slot0Ref}
                  style={{ width: "clamp(104px, min(14.5vw, 22vh), 260px)" }}
                  className="relative z-10 shrink-0"
                >
                  <div
                    ref={note0MotionRef}
                    className="w-full h-full [transform:rotate(-6deg)] motion-safe:md:opacity-0 will-change-transform"
                  >
                    <MiroStickyNote
                      surfaceRef={note0SurfaceRef}
                      contentClassName="px-[12%] text-left"
                      reactionEmoji="👍"
                      reactionLabel="React to Lead Product Designer note"
                    >
                      <span
                        style={{
                          fontSize: "clamp(0.8rem, min(1.45vw, 2.2vh), 1.8rem)",
                        }}
                        className="font-sans font-bold text-[#111827] leading-[1.15] tracking-tight"
                      >
                        Lead
                        <br />
                        Product
                        <br />
                        Designer
                      </span>
                    </MiroStickyNote>
                  </div>
                </div>

                {/* Center Note (0deg, z-0, tucked behind outer edges via -mx-2) */}
                <div
                  ref={slot1Ref}
                  style={{ width: "clamp(104px, min(14.5vw, 22vh), 260px)" }}
                  className="relative z-0 -mx-1.5 sm:-mx-2 shrink-0"
                >
                  <div
                    ref={note1MotionRef}
                    className="w-full h-full motion-safe:md:opacity-0 will-change-transform"
                  >
                    <MiroStickyNote
                      surfaceRef={note1SurfaceRef}
                      contentClassName="items-center text-center"
                      reactionEmoji="✨"
                      reactionLabel="React to ampersand note"
                    >
                      <span
                        style={{
                          fontSize: "clamp(2.2rem, min(4.4vw, 6.8vh), 5.2rem)",
                        }}
                        className="font-sans font-bold text-[#111827] leading-none"
                      >
                        &amp;
                      </span>
                    </MiroStickyNote>
                  </div>
                </div>

                {/* Right Note (+6deg, z-10) */}
                <div
                  ref={slot2Ref}
                  style={{ width: "clamp(104px, min(14.5vw, 22vh), 260px)" }}
                  className="relative z-10 shrink-0"
                >
                  <div
                    ref={note2MotionRef}
                    className="w-full h-full [transform:rotate(6deg)] motion-safe:md:opacity-0 will-change-transform"
                  >
                    <MiroStickyNote
                      surfaceRef={note2SurfaceRef}
                      contentClassName="px-[12%] text-left"
                      reactionEmoji="🔥"
                      reactionLabel="React to CRO Specialist note"
                    >
                      <span
                        style={{
                          fontSize: "clamp(0.8rem, min(1.45vw, 2.2vh), 1.8rem)",
                        }}
                        className="font-sans font-bold text-[#111827] leading-[1.15] tracking-tight"
                      >
                        CRO
                        <br />
                        Specialist
                      </span>
                    </MiroStickyNote>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-Pinned Scroll Cue */}
        <motion.a
          href="#about"
          onClick={handleScrollToAbout}
          style={{ opacity: scrollCueOpacity }}
          className="sticky bottom-5 md:bottom-7 z-20 mx-auto pb-2 flex flex-col items-center gap-1 text-[#6B7280] hover:text-[#374151] transition-colors group rounded-lg px-3 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#36C5F0]"
        >
          <span
            style={{ fontSize: "clamp(0.95rem, min(1.25vw, 2vh), 1.45rem)" }}
            className="font-handwriting leading-none select-none"
          >
            Let&apos;s get started
          </span>
          <svg
            viewBox="0 0 44 54"
            style={{ height: "clamp(22px, 2.5vh, 36px)" }}
            className="w-auto text-[#6B7280] transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:group-hover:translate-y-0 overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={arrowStemRef}
              d="M19 4 C 15 17, 17 31, 25 45"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={arrowHeadRef}
              d="M17.5 39.5 L 25.5 46.5 L 30.5 37.5"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.a>

        {/* Choreographed Andrew (Lead) Collaborative Cursor (Desktop >= 768px) */}
        <div
          ref={cursorRef}
          aria-hidden="true"
          className={`hidden md:block absolute top-0 left-0 z-50 pointer-events-none opacity-0 will-change-transform ${
            hideCursor ? "invisible" : ""
          }`}
        >
          <div className="relative -ml-[5px] -mt-[3px]">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              style={{ transform: "rotate(-15deg)" }}
            >
              <path
                d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86c.15-.15.35-.22.56-.22h7.66c.45 0 .67-.54.35-.85L5.5 3.21z"
                fill={CURSOR_COLOR}
                stroke="white"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <div
              className="absolute top-6 left-5 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm whitespace-nowrap"
              style={{ backgroundColor: CURSOR_COLOR }}
            >
              Andrew (Lead)
            </div>
          </div>
        </div>
      </div>
    </ScrollSection>
  );
}
