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
const BROWSE_TIMES = [0, 0.2, 0.25, 0.45, 0.5, 0.7, 0.75, 1];

const HANDLE_STYLE: React.CSSProperties = {
  width: "clamp(8px, 0.7vw, 13px)",
  height: "clamp(8px, 0.7vw, 13px)",
};

const clampNum = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

export default function HeroSection({ hideCursor = false }: HeroSectionProps) {
  const [scope, animate] = useAnimate();

  const centerpieceRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const selectionBoxRef = useRef<HTMLDivElement>(null);
  const topRightHandleRef = useRef<HTMLDivElement>(null);
  const stickyRowRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLAnchorElement>(null);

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
  const cursorIconRef = useRef<HTMLDivElement>(null);
  const cursorPillRef = useRef<HTMLDivElement>(null);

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
    const centerpiece = centerpieceRef.current;
    const eyebrow = eyebrowRef.current;
    const selectionBox = selectionBoxRef.current;
    const topRightHandle = topRightHandleRef.current;
    const stickyRow = stickyRowRef.current;
    const scrollCue = scrollCueRef.current;
    const stackCard = stackCardRef.current;
    const stackCenter = stackCenterRef.current;
    const cursor = cursorRef.current;
    const cursorIcon = cursorIconRef.current;
    const cursorPill = cursorPillRef.current;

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
      !centerpiece ||
      !eyebrow ||
      !selectionBox ||
      !topRightHandle ||
      !stickyRow ||
      !scrollCue ||
      !stackCard ||
      !stackCenter ||
      !cursor ||
      !cursorIcon ||
      !cursorPill ||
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

    const track = (control: AnimationPlaybackControls) => {
      activeControls.push(control);
      return control;
    };

    const setElementsToRestingState = () => {
      noteMotions.forEach((el, i) => {
        if (!el) return;
        el.classList.remove("motion-safe:opacity-0");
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
      arrowStem.style.strokeDasharray = "none";
      arrowStem.style.strokeDashoffset = "0";
      arrowHead.style.strokeDasharray = "none";
      arrowHead.style.strokeDashoffset = "0";
    };

    const measureHeroGeometry = () => {
      const containerRect = container.getBoundingClientRect();
      const scaleX =
        container.offsetWidth > 0
          ? containerRect.width / container.offsetWidth
          : 1;
      const scaleY =
        container.offsetHeight > 0
          ? containerRect.height / container.offsetHeight
          : 1;

      const containerWidth = containerRect.width / scaleX;
      const containerHeight = containerRect.height / scaleY;

      const measureLocalBox = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        const left = (r.left - containerRect.left) / scaleX;
        const top = (r.top - containerRect.top) / scaleY;
        const width = r.width / scaleX;
        const height = r.height / scaleY;
        return {
          left,
          top,
          right: left + width,
          bottom: top + height,
          width,
          height,
          x: left + width / 2,
          y: top + height / 2,
        };
      };

      const cpBox = measureLocalBox(centerpiece);
      const eyebrowBox = measureLocalBox(eyebrow);
      const selectionBoxMetrics = measureLocalBox(selectionBox);
      const handlePos = measureLocalBox(topRightHandle);
      const stickyRowBox = measureLocalBox(stickyRow);
      const scrollCueBox = measureLocalBox(scrollCue);
      const stackPos = measureLocalBox(stackCenter);
      const stackCardBox = measureLocalBox(stackCard);
      const slotCenters = slots.map((slot) => measureLocalBox(slot!));

      const isMobile = window.innerWidth < 768;

      // Compute safe open-whitespace browsing waypoints tailored to desktop vs mobile
      let browseWaypoints: Array<{ x: number; y: number }>;

      if (isMobile) {
        // Scaled-down (~80%) cursor + pill is ~108px wide x ~46px tall
        const minX = 18;
        const maxX = Math.max(40, containerWidth - 126);
        const midX = minX + (maxX - minX) * 0.62;

        // Open upper canvas between fixed top nav (~92px) and eyebrow
        const upperMin = 98;
        const upperMax = Math.max(upperMin + 4, eyebrowBox.top - 54);
        const upperY = (upperMin + upperMax) / 2;

        // Open lower canvas between sticky notes + badges and bottom scroll cue
        const lowerMin = stickyRowBox.bottom + 34;
        const lowerMax = Math.max(lowerMin + 4, scrollCueBox.top - 58);
        const lowerY = (lowerMin + lowerMax) / 2;

        browseWaypoints = [
          { x: maxX - 6, y: upperY },
          { x: minX + 10, y: clampNum(upperY + 8, upperMin, upperMax) },
          { x: minX + 14, y: lowerY },
          { x: maxX - 8, y: clampNum(lowerY - 6, lowerMin, lowerMax) },
          { x: midX, y: clampNum(upperY - 6, upperMin, upperMax) },
        ];
      } else {
        // Desktop open canvas waypoints mirroring CollaboratorCursor's casual whiteboard browsing
        const safeRight = Math.max(200, containerWidth - 156);
        const safeLeft = 52;
        const upperY = clampNum(cpBox.top - 34, 108, Math.max(108, cpBox.top));
        const lowerY = clampNum(
          cpBox.bottom + 54,
          cpBox.bottom + 24,
          Math.max(cpBox.bottom + 24, scrollCueBox.top - 56)
        );

        browseWaypoints = [
          {
            x: clampNum(cpBox.right + 84, safeLeft, safeRight),
            y: upperY,
          },
          {
            x: clampNum(cpBox.left - 96, safeLeft, safeRight),
            y: clampNum(cpBox.top + 18, 108, lowerY),
          },
          {
            x: clampNum(cpBox.left - 62, safeLeft, safeRight),
            y: lowerY,
          },
          {
            x: clampNum(cpBox.right + 44, safeLeft, safeRight),
            y: clampNum(lowerY - 12, cpBox.bottom + 18, lowerY + 12),
          },
          {
            x: clampNum(cpBox.right + 120, safeLeft, safeRight),
            y: clampNum(cpBox.top + cpBox.height * 0.25, 118, lowerY),
          },
        ];
      }

      return {
        isMobile,
        containerWidth,
        containerHeight,
        selectionBoxMetrics,
        handlePos,
        stackPos,
        stackCardBox,
        slotCenters,
        browseWaypoints,
      };
    };

    const startAmbientBrowsingLoop = async (
      waypoints: Array<{ x: number; y: number }>,
      isMobile: boolean,
      isCancelled: () => boolean,
      smoothHandoff: boolean
    ) => {
      const [p0, p1, p2, p3, p4] = waypoints;

      if (smoothHandoff) {
        // Smoothly glide from ending intro coordinates into first browsing waypoint (zero teleport/blink)
        await Promise.all([
          track(
            animate(
              cursor,
              { x: p0.x, y: p0.y, opacity: 1 },
              { duration: isMobile ? 0.65 : 0.85, ease: "easeInOut" }
            )
          ),
          track(
            animate(
              cursorPill,
              { x: 0 },
              { duration: isMobile ? 0.45 : 0.3, ease: "easeInOut" }
            )
          ),
        ]);
        if (isCancelled()) return;
      } else {
        track(
          animate(cursor, { x: p0.x, y: p0.y, opacity: 1 }, { duration: 0 })
        );
        track(animate(cursorPill, { x: 0 }, { duration: 0 }));
      }
      cursor.style.opacity = "1";

      const loopDuration = isMobile ? 18 : 20;

      track(
        animate(
          cursor,
          {
            x: [p0.x, p1.x, p1.x, p2.x, p2.x, p3.x, p3.x, p4.x],
            y: [p0.y, p1.y, p1.y, p2.y, p2.y, p3.y, p3.y, p4.y],
          },
          {
            duration: loopDuration,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
            times: BROWSE_TIMES,
          }
        )
      );

      track(
        animate(
          cursorIcon,
          { rotate: [0, -5, 0, 5, 0, -2, 0, 0] },
          {
            duration: loopDuration,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
            times: BROWSE_TIMES,
          }
        )
      );
    };

    const startChoreography = (resumeBrowseOnly = false) => {
      runId += 1;
      const currentRun = runId;
      clearPending();

      const isCancelled = () => currentRun !== runId;

      const wait = (ms: number) =>
        new Promise<void>((resolve) => {
          const id = window.setTimeout(resolve, ms);
          timeouts.push(id);
        });

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      // Reduced motion: skip all animation and park Andrew (Lead) calmly in open whitespace
      if (prefersReducedMotion) {
        setElementsToRestingState();
        void (async () => {
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve())
          );
          if (isCancelled()) return;
          const { browseWaypoints } = measureHeroGeometry();
          const park = browseWaypoints[0];
          track(
            animate(
              cursor,
              { x: park.x, y: park.y, opacity: 1 },
              { duration: 0 }
            )
          );
          cursor.style.opacity = "1";
          track(animate(cursorIcon, { rotate: 0 }, { duration: 0 }));
          track(animate(cursorPill, { x: 0 }, { duration: 0 }));
        })();
        return;
      }

      // Post-intro resize: keep elements settled and resume ambient browsing cleanly
      if (resumeBrowseOnly || hasPlayedRef.current) {
        setElementsToRestingState();
        void (async () => {
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve())
          );
          if (isCancelled()) return;
          const { browseWaypoints, isMobile } = measureHeroGeometry();
          await startAmbientBrowsingLoop(
            browseWaypoints,
            isMobile,
            isCancelled,
            false
          );
        })();
        return;
      }

      // Prepare SVG arrow paths before first paint so arrow draws in smoothly
      const stemLength = arrowStem.getTotalLength();
      const headLength = arrowHead.getTotalLength();
      arrowStem.style.strokeDasharray = `${stemLength}`;
      arrowStem.style.strokeDashoffset = `${stemLength}`;
      arrowHead.style.strokeDasharray = `${headLength}`;
      arrowHead.style.strokeDashoffset = `${headLength}`;

      const drawArrow = async (stemDuration: number, headDuration: number) => {
        await track(
          animate(
            arrowStem,
            { strokeDashoffset: [stemLength, 0] },
            { duration: stemDuration, ease: "easeOut" }
          )
        );
        if (isCancelled()) return;
        await track(
          animate(
            arrowHead,
            { strokeDashoffset: [headLength, 0] },
            { duration: headDuration, ease: "easeOut" }
          )
        );
      };

      const run = async () => {
        // Wait for web fonts & layout stabilization before measuring fluid coordinates
        if (document.fonts && document.fonts.ready) {
          await Promise.race([document.fonts.ready, wait(250)]);
        }
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        );
        if (isCancelled()) return;

        // Neutral selectionBox rotation before measuring top-right handle
        selectionBox.style.transform = "rotate(0deg)";

        const {
          isMobile,
          containerWidth,
          selectionBoxMetrics,
          handlePos,
          stackPos,
          stackCardBox,
          slotCenters,
          browseWaypoints,
        } = measureHeroGeometry();

        // Exact 2D rotation arc helper for the top-right corner handle
        const getHandleArcDelta = (deg: number) => {
          const theta = (deg * Math.PI) / 180;
          const rx = selectionBoxMetrics.width / 2;
          const ry = selectionBoxMetrics.height / 2;
          return {
            dx: rx * Math.cos(theta) + ry * Math.sin(theta) - rx,
            dy: rx * Math.sin(theta) - ry * Math.cos(theta) + ry,
          };
        };

        if (isMobile) {
          // MOBILE INTRO (< 768px): Quick -1.5deg -> 0deg handle nudge + sequential note pop-in (< 0.8s)
          noteMotions.forEach((el, i) => {
            if (!el) return;
            el.classList.remove("motion-safe:opacity-0");
            track(
              animate(
                el,
                {
                  x: 0,
                  y: 0,
                  scale: 1.08,
                  rotate: RESTING_ROTATIONS[i],
                  opacity: 0,
                },
                { duration: 0 }
              )
            );
          });

          const startCursorX = clampNum(
            handlePos.x + 26,
            24,
            Math.max(40, containerWidth - 118)
          );
          const startCursorY = Math.max(96, handlePos.y - 38);

          track(
            animate(
              cursor,
              { x: startCursorX, y: startCursorY, opacity: 0 },
              { duration: 0 }
            )
          );
          track(animate(cursorIcon, { rotate: 0 }, { duration: 0 }));
          // Keep the Andrew (Lead) pill inside the right viewport edge while nudging the top-right handle
          track(animate(cursorPill, { x: -96 }, { duration: 0 }));

          const mobileNudge = getHandleArcDelta(-1.5);

          // Run handle nudge and sequential sticky note pop-in simultaneously
          const handleNudgeSequence = (async () => {
            await wait(50);
            if (isCancelled()) return;

            // Glide onto top-right #36C5F0 handle
            await track(
              animate(
                cursor,
                { x: handlePos.x, y: handlePos.y, opacity: 1 },
                { duration: 0.24, ease: SNAPPY_EASE }
              )
            );
            if (isCancelled()) return;

            // Quick subtle -1.5deg box nudge
            await Promise.all([
              track(
                animate(
                  selectionBox,
                  { rotate: -1.5 },
                  { duration: 0.16, ease: SNAPPY_EASE }
                )
              ),
              track(
                animate(
                  cursor,
                  {
                    x: handlePos.x + mobileNudge.dx,
                    y: handlePos.y + mobileNudge.dy,
                  },
                  { duration: 0.16, ease: SNAPPY_EASE }
                )
              ),
            ]);
            if (isCancelled()) return;

            await wait(100);
            if (isCancelled()) return;

            // Snap cleanly back to 0deg
            await Promise.all([
              track(
                animate(
                  selectionBox,
                  { rotate: 0 },
                  { duration: 0.14, ease: SNAPPY_EASE }
                )
              ),
              track(
                animate(
                  cursor,
                  { x: handlePos.x, y: handlePos.y },
                  { duration: 0.14, ease: SNAPPY_EASE }
                )
              ),
            ]);
          })();

          // Pop 3 sticky notes sequentially: 110ms stagger, scale 1.08 -> 1.0, opacity 0 -> 1, ~260ms ease
          const stickyPopSequence = Promise.all(
            noteMotions.map((el, i) =>
              track(
                animate(
                  el!,
                  { scale: 1, opacity: 1, rotate: RESTING_ROTATIONS[i] },
                  {
                    duration: 0.26,
                    delay: 0.08 + i * 0.11,
                    ease: SNAPPY_EASE,
                  }
                )
              )
            )
          ).then(() => {
            if (!isCancelled()) {
              return drawArrow(0.24, 0.14);
            }
          });

          await handleNudgeSequence;
          if (isCancelled()) return;

          // Mark intro complete and seamlessly hand off cursor into mobile open-whitespace browsing
          hasPlayedRef.current = true;
          void stickyPopSequence;

          await startAmbientBrowsingLoop(
            browseWaypoints,
            true,
            isCancelled,
            true
          );
          return;
        }

        // DESKTOP INTRO (>= 768px): Existing drag-from-stack choreography + seamless browsing handoff
        const desktopNudge = getHandleArcDelta(-2);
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
          el.classList.remove("motion-safe:opacity-0");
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
        track(animate(cursorIcon, { rotate: 0 }, { duration: 0 }));
        track(animate(cursorPill, { x: 0 }, { duration: 0 }));

        // Pause 0.00s -> 0.25s so initial crisp state registers
        await wait(250);
        if (isCancelled()) return;

        // 0.25s -> 1.05s: The Perfectionist Nudge
        await track(
          animate(
            cursor,
            { x: handlePos.x, y: handlePos.y, opacity: 1 },
            { duration: 0.3, ease: SNAPPY_EASE }
          )
        );
        if (isCancelled()) return;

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
              {
                x: handlePos.x + desktopNudge.dx,
                y: handlePos.y + desktopNudge.dy,
              },
              { duration: 0.2, ease: SNAPPY_EASE }
            )
          ),
        ]);
        if (isCancelled()) return;

        await wait(150);
        if (isCancelled()) return;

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

        const dragNoteFromStack = async (index: number) => {
          const slotEl = slots[index]!;
          const motionEl = noteMotions[index]!;
          const surfaceEl = noteSurfaces[index]!;
          const targetCenter = slotCenters[index];
          const targetRotate = RESTING_ROTATIONS[index];

          await track(
            animate(
              cursor,
              { x: stackPos.x, y: stackPos.y },
              { duration: 0.2, ease: SNAPPY_EASE }
            )
          );
          if (isCancelled()) return;

          slotEl.style.zIndex = "30";
          surfaceEl.style.boxShadow = STICKY_DRAG_SHADOW;
          track(animate(motionEl, { opacity: 1 }, { duration: 0.04 }));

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

          surfaceEl.style.boxShadow = STICKY_REST_SHADOW;
          slotEl.style.zIndex = RESTING_Z_INDICES[index];
          await wait(50);
        };

        // 1.05s -> 2.70s: Drag Notes 1, 2, 3 from Sticky stack
        await dragNoteFromStack(0);
        if (isCancelled()) return;
        await dragNoteFromStack(1);
        if (isCancelled()) return;
        await dragNoteFromStack(2);
        if (isCancelled()) return;

        // 2.70s -> 3.15s: Pop stickers, draw arrow, and hand off cursor directly into ambient browsing (no fade-out!)
        hasPlayedRef.current = true;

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

        const arrowDraw = drawArrow(0.28, 0.16);
        const browseHandoff = startAmbientBrowsingLoop(
          browseWaypoints,
          false,
          isCancelled,
          true
        );

        await Promise.all([
          startFlagPop,
          hurrayPop,
          pointPopAndNudge,
          arrowDraw,
          browseHandoff,
        ]);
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
        startChoreography(hasPlayedRef.current);
      }, 150);
    };

    startChoreography(false);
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
        <div className="flex-1 w-full flex items-center justify-center px-3 md:px-6 pt-20 pb-8">
          <div className="relative w-full max-w-[1550px] mx-auto flex items-center justify-center">
            {/* Inner Scaled Centerpiece Wrapper (stickers & sticky stack anchored relative to this) */}
            <div
              ref={centerpieceRef}
              className="relative inline-flex flex-col items-center text-center max-w-full"
            >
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
                ref={eyebrowRef}
                style={{ fontSize: "clamp(0.95rem, min(1.3vw, 2.2vh), 1.6rem)" }}
                className="font-handwriting leading-none text-[#6B7280] mb-[0.35em] select-none"
              >
                Portfolio of
              </p>

              {/* Main Name in Figma Selection Box (2-line stacked on < md, single line on md+) */}
              <div
                ref={selectionBoxRef}
                className="relative inline-block max-w-full border-[1.5px] border-[#36C5F0] text-[clamp(3.1rem,15.5vw,4.75rem)] md:text-[clamp(2.4rem,min(6.2vw,9.8vh),7.25rem)] px-[0.22em] py-[0.08em] md:py-[0.06em] origin-center will-change-transform"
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

                <h1 className="font-[family-name:var(--font-archivo-black)] text-[1em] leading-[0.93] md:leading-[0.95] tracking-tight uppercase text-[#111827] text-center md:whitespace-nowrap">
                  <span className="block md:inline">ANDY</span>{" "}
                  <span className="block md:inline">LEEVEY</span>
                </h1>
              </div>

              {/* Three Coded Miro Sticky Notes Row */}
              <div
                ref={stickyRowRef}
                style={{ marginTop: "clamp(12px, min(1.1vw, 1.8vh), 20px)" }}
                className="flex items-center justify-center"
              >
                {/* Left Note (-6deg, z-10) */}
                <div
                  ref={slot0Ref}
                  className="relative z-10 shrink-0 w-[clamp(108px,30vw,148px)] md:w-[clamp(104px,min(14.5vw,22vh),260px)]"
                >
                  <div
                    ref={note0MotionRef}
                    className="w-full h-full [transform:rotate(-6deg)] motion-safe:opacity-0 will-change-transform"
                  >
                    <MiroStickyNote
                      surfaceRef={note0SurfaceRef}
                      contentClassName="px-[10%] md:px-[12%] text-left"
                      reactionEmoji="👍"
                      reactionLabel="React to Lead Product Designer note"
                    >
                      <span className="font-sans font-bold text-[#111827] text-[clamp(0.88rem,3.6vw,1.1rem)] md:text-[clamp(0.8rem,min(1.45vw,2.2vh),1.8rem)] leading-[1.15] tracking-tight">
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
                  className="relative z-0 -mx-1.5 sm:-mx-2 shrink-0 w-[clamp(108px,30vw,148px)] md:w-[clamp(104px,min(14.5vw,22vh),260px)]"
                >
                  <div
                    ref={note1MotionRef}
                    className="w-full h-full motion-safe:opacity-0 will-change-transform"
                  >
                    <MiroStickyNote
                      surfaceRef={note1SurfaceRef}
                      contentClassName="items-center text-center"
                      reactionEmoji="✨"
                      reactionLabel="React to ampersand note"
                    >
                      <span className="font-sans font-bold text-[#111827] text-[clamp(2.4rem,10vw,3.4rem)] md:text-[clamp(2.2rem,min(4.4vw,6.8vh),5.2rem)] leading-none">
                        &amp;
                      </span>
                    </MiroStickyNote>
                  </div>
                </div>

                {/* Right Note (+6deg, z-10) */}
                <div
                  ref={slot2Ref}
                  className="relative z-10 shrink-0 w-[clamp(108px,30vw,148px)] md:w-[clamp(104px,min(14.5vw,22vh),260px)]"
                >
                  <div
                    ref={note2MotionRef}
                    className="w-full h-full [transform:rotate(6deg)] motion-safe:opacity-0 will-change-transform"
                  >
                    <MiroStickyNote
                      surfaceRef={note2SurfaceRef}
                      contentClassName="px-[10%] md:px-[12%] text-left"
                      reactionEmoji="🔥"
                      reactionLabel="React to CRO Specialist note"
                    >
                      <span className="font-sans font-bold text-[#111827] text-[clamp(0.88rem,3.6vw,1.1rem)] md:text-[clamp(0.8rem,min(1.45vw,2.2vh),1.8rem)] leading-[1.15] tracking-tight">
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
          ref={scrollCueRef}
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

        {/* Choreographed -> Ambient Browsing Andrew (Lead) Collaborative Cursor (Desktop + Mobile) */}
        <div
          ref={cursorRef}
          aria-hidden="true"
          className={`absolute top-0 left-0 z-50 pointer-events-none opacity-0 will-change-transform ${
            hideCursor ? "invisible" : ""
          }`}
        >
          <div className="relative -ml-[5px] -mt-[3px] scale-[0.8] md:scale-100 origin-top-left">
            <div ref={cursorIconRef} className="inline-block will-change-transform">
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
            </div>
            <div
              ref={cursorPillRef}
              className="absolute top-6 left-5 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm whitespace-nowrap will-change-transform"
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
