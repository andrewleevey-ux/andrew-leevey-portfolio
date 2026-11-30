"use client";

import React, { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { useAnimate, type AnimationPlaybackControls } from "framer-motion";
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

    const restingRotations = [-6, 0, 6];
    const restingZIndices = ["10", "0", "10"];

    const setImmediateRestingState = () => {
      noteMotions.forEach((el, i) => {
        if (!el) return;
        el.classList.remove("motion-safe:md:opacity-0");
        el.style.opacity = "1";
        el.style.transform = `translate3d(0px, 0px, 0px) scale(1) rotate(${restingRotations[i]}deg)`;
      });
      noteSurfaces.forEach((surface) => {
        if (surface) surface.style.boxShadow = STICKY_REST_SHADOW;
      });
      slots.forEach((slot, i) => {
        if (slot) slot.style.zIndex = restingZIndices[i];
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

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isDesktop = window.innerWidth >= 768;

    if (prefersReducedMotion || !isDesktop || hasPlayedRef.current) {
      setImmediateRestingState();
      return;
    }

    let cancelled = false;
    const activeControls: AnimationPlaybackControls[] = [];
    const timeouts: number[] = [];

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

    const runChoreography = async () => {
      // Wait briefly for web fonts & layout stabilization
      if (document.fonts && document.fonts.ready) {
        await Promise.race([document.fonts.ready, wait(180)]);
      }
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      if (cancelled) return;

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

      const handlePos = measureLocalCenter(topRightHandle);
      const stackPos = measureLocalCenter(stackCenter);
      const stackCardBox = measureLocalCenter(stackCard);
      const slotCenters = slots.map((slot) => measureLocalCenter(slot!));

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
            x: handlePos.x + 84,
            y: handlePos.y - 44,
            opacity: 0,
          },
          { duration: 0 }
        )
      );

      // Pause 0.00s -> 0.25s so initial crisp state registers
      await wait(250);
      if (cancelled) return;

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
      if (cancelled) return;

      // Rotate Figma selection box -2deg with cursor following top-right handle arc (0.20s -> 0.75s)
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
            { x: handlePos.x - 3, y: handlePos.y - 12 },
            { duration: 0.2, ease: SNAPPY_EASE }
          )
        ),
      ]);
      if (cancelled) return;

      // Brief cheeky pause (~150ms -> 0.90s)
      await wait(150);
      if (cancelled) return;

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
      if (cancelled) return;

      // Helper for each sticky note drag (~0.55s per note)
      const dragNoteFromStack = async (index: number) => {
        const slotEl = slots[index]!;
        const motionEl = noteMotions[index]!;
        const surfaceEl = noteSurfaces[index]!;
        const targetCenter = slotCenters[index];
        const targetRotate = restingRotations[index];

        // 0.20s: Cursor glides directly to center of Sticky stack
        await track(
          animate(
            cursor,
            { x: stackPos.x, y: stackPos.y },
            { duration: 0.2, ease: SNAPPY_EASE }
          )
        );
        if (cancelled) return;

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
        if (cancelled) return;

        // 0.05s: Drop onto canvas and settle paper-lift shadow & resting z-index
        surfaceEl.style.boxShadow = STICKY_REST_SHADOW;
        slotEl.style.zIndex = restingZIndices[index];
        await wait(50);
      };

      // 1.05s -> 1.60s: Drag Note 1 (Lead Product Designer, -6deg)
      await dragNoteFromStack(0);
      if (cancelled) return;

      // 1.60s -> 2.15s: Drag Note 2 (&, 0deg)
      await dragNoteFromStack(1);
      if (cancelled) return;

      // 2.15s -> 2.70s: Drag Note 3 (CRO Specialist, +6deg)
      await dragNoteFromStack(2);
      if (cancelled) return;

      // 2.70s -> 3.15s: Finish & Settle
      const lastSlot = slotCenters[2];

      const cursorDrift = track(
        animate(
          cursor,
          {
            x: lastSlot.x + 76,
            y: lastSlot.y + 34,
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
        if (cancelled) return;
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
        if (cancelled) return;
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

      if (!cancelled) {
        hasPlayedRef.current = true;
      }
    };

    void runChoreography();

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
      activeControls.forEach((ctrl) => ctrl.stop());
    };
  }, [animate, scope]);

  return (
    <ScrollSection
      id="home"
      className="scroll-mt-28 relative w-full min-h-[85vh] flex flex-col justify-center items-center py-10 md:py-16"
    >
      <div
        ref={scope}
        className="relative w-full max-w-[1100px] lg:w-[min(1100px,calc(100vw-3rem))] mx-auto flex flex-col items-center justify-center py-6 md:py-12"
      >
        {/* Top-Left Floating Sticker: startflag.png */}
        <div
          ref={stickerStartRef}
          aria-hidden="true"
          className="hidden md:block motion-safe:md:opacity-0 absolute top-2 left-2 md:top-1 md:left-4 lg:top-2 lg:left-8 xl:left-12 z-10 will-change-transform"
        >
          <div className="transition-transform duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
            <Image
              src="/images/startflag.png"
              alt=""
              aria-hidden="true"
              width={914}
              height={914}
              priority
              className="w-[62px] lg:w-[70px] xl:w-[80px] h-auto select-none pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.08)]"
            />
          </div>
        </div>

        {/* Top-Right Floating Sticker: hurrayfists.png */}
        <div
          ref={stickerHurrayRef}
          aria-hidden="true"
          className="hidden md:block motion-safe:md:opacity-0 absolute top-1 right-2 md:top-0 md:right-4 lg:top-1 lg:right-8 xl:right-10 z-10 will-change-transform"
        >
          <div className="transition-transform duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
            <Image
              src="/images/hurrayfists.png"
              alt=""
              aria-hidden="true"
              width={854}
              height={852}
              priority
              className="w-[66px] lg:w-[74px] xl:w-[84px] h-auto select-none pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.08)]"
            />
          </div>
        </div>

        {/* Mid-Left Floating Sticker: point.png */}
        <div
          ref={stickerPointRef}
          aria-hidden="true"
          className="hidden md:block motion-safe:md:opacity-0 absolute top-[55%] -translate-y-1/2 md:left-3 lg:left-[88px] xl:left-[136px] z-10 will-change-transform"
        >
          <div className="transition-transform duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
            <Image
              src="/images/point.png"
              alt=""
              aria-hidden="true"
              width={856}
              height={858}
              priority
              className="w-[56px] lg:w-[64px] xl:w-[72px] h-auto select-none pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.08)]"
            />
          </div>
        </div>

        {/* Bottom-Right Sticky Stack Card (Desktop >= 768px) */}
        <div
          ref={stackCardRef}
          className="hidden md:block absolute bottom-[44px] md:right-2 lg:right-6 xl:right-[68px] z-10"
        >
          <div className="relative rounded-xl drop-shadow-[0_10px_20px_rgba(0,0,0,0.1)]">
            <Image
              src="/images/stickystack_yellow.png"
              alt=""
              aria-hidden="true"
              width={1060}
              height={1402}
              priority
              className="w-[92px] lg:w-[106px] xl:w-[122px] h-auto rounded-xl select-none pointer-events-none"
            />
            {/* Exact yellow stack center coordinate reference */}
            <span
              ref={stackCenterRef}
              aria-hidden="true"
              className="absolute left-1/2 top-[58%] w-1 h-1 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            />
          </div>
        </div>

        {/* Centerpiece Stack */}
        <div className="relative z-20 flex flex-col items-center text-center max-w-full">
          {/* Top Eyebrow */}
          <p className="font-handwriting text-[26px] md:text-[32px] leading-none text-[#6B7280] mb-2 md:mb-3 select-none">
            Portfolio of
          </p>

          {/* Main Name in Figma Selection Box */}
          <div
            ref={selectionBoxRef}
            className="relative inline-block max-w-full border-[1.5px] border-[#36C5F0] px-3.5 py-2 sm:px-6 sm:py-3 md:px-7 md:py-3.5 origin-center will-change-transform"
          >
            {/* Four #36C5F0 corner handles with thin dark outline */}
            <div
              aria-hidden="true"
              className="absolute -top-1.5 -left-1.5 w-2.5 h-2.5 md:w-3 md:h-3 bg-[#36C5F0] border border-[#111827]"
            />
            <div
              ref={topRightHandleRef}
              aria-hidden="true"
              className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 md:w-3 md:h-3 bg-[#36C5F0] border border-[#111827]"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 md:w-3 md:h-3 bg-[#36C5F0] border border-[#111827]"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 md:w-3 md:h-3 bg-[#36C5F0] border border-[#111827]"
            />

            <h1 className="font-[family-name:var(--font-archivo-black)] text-[clamp(1.9rem,6.8vw,5.75rem)] leading-[0.95] tracking-tight whitespace-nowrap uppercase text-[#111827]">
              ANDY LEEVEY
            </h1>
          </div>

          {/* Three Coded Miro Sticky Notes Row */}
          <div className="mt-3 md:mt-4 flex items-center justify-center">
            {/* Left Note (-6deg, z-10) */}
            <div
              ref={slot0Ref}
              className="relative z-10 w-[96px] min-[360px]:w-[106px] min-[400px]:w-[114px] sm:w-[138px] md:w-[168px] lg:w-[186px] shrink-0"
            >
              <div
                ref={note0MotionRef}
                className="w-full h-full [transform:rotate(-6deg)] motion-safe:md:opacity-0 will-change-transform"
              >
                <MiroStickyNote
                  surfaceRef={note0SurfaceRef}
                  contentClassName="px-2.5 sm:px-4 md:px-5 text-left"
                  reactionEmoji="👍"
                  reactionLabel="React to Lead Product Designer note"
                >
                  <span className="font-sans font-bold text-[#111827] text-[13px] min-[360px]:text-[15px] sm:text-[18px] md:text-[22px] lg:text-[24px] leading-[1.15] tracking-tight">
                    Lead
                    <br />
                    Product
                    <br />
                    Designer
                  </span>
                </MiroStickyNote>
              </div>
            </div>

            {/* Center Note (0deg, z-0, tucked via -mx-2) */}
            <div
              ref={slot1Ref}
              className="relative z-0 -mx-1.5 sm:-mx-2 w-[96px] min-[360px]:w-[106px] min-[400px]:w-[114px] sm:w-[138px] md:w-[168px] lg:w-[186px] shrink-0"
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
                  <span className="font-sans font-bold text-[#111827] text-[44px] min-[360px]:text-[50px] sm:text-[62px] md:text-[74px] lg:text-[84px] leading-none">
                    &amp;
                  </span>
                </MiroStickyNote>
              </div>
            </div>

            {/* Right Note (+6deg, z-10) */}
            <div
              ref={slot2Ref}
              className="relative z-10 w-[96px] min-[360px]:w-[106px] min-[400px]:w-[114px] sm:w-[138px] md:w-[168px] lg:w-[186px] shrink-0"
            >
              <div
                ref={note2MotionRef}
                className="w-full h-full [transform:rotate(6deg)] motion-safe:md:opacity-0 will-change-transform"
              >
                <MiroStickyNote
                  surfaceRef={note2SurfaceRef}
                  contentClassName="px-2.5 sm:px-4 md:px-5 text-left"
                  reactionEmoji="🔥"
                  reactionLabel="React to CRO Specialist note"
                >
                  <span className="font-sans font-bold text-[#111827] text-[13px] min-[360px]:text-[15px] sm:text-[18px] md:text-[22px] lg:text-[24px] leading-[1.15] tracking-tight">
                    CRO
                    <br />
                    Specialist
                  </span>
                </MiroStickyNote>
              </div>
            </div>
          </div>

          {/* Bottom Scroll Cue */}
          <a
            href="#about"
            onClick={handleScrollToAbout}
            className="mt-14 inline-flex flex-col items-center gap-1.5 text-[#6B7280] hover:text-[#374151] transition-colors group rounded-lg px-3 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#36C5F0]"
          >
            <span className="font-handwriting text-[26px] md:text-[30px] leading-none select-none">
              Let&apos;s get started
            </span>
            <svg
              viewBox="0 0 44 54"
              className="w-9 h-11 text-[#6B7280] transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:group-hover:translate-y-0 overflow-visible"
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
          </a>
        </div>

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
