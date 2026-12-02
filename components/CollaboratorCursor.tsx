"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import CollaborativeCursorVisual, {
  CURSOR_PILL_OFFSET_DESKTOP,
  CURSOR_PILL_OFFSET_MOBILE,
} from "./CollaborativeCursorVisual";

interface CursorPosition {
  top: string | number;
  left: string | number;
}

interface CursorPath {
  x: number[];
  y: number[];
}

interface CollaboratorCursorProps {
  name: string;
  role: string;
  color: string;
  pathCoordinates: CursorPath;
  mobilePathCoordinates?: CursorPath;
  delay?: number;
  initialPosition?: CursorPosition;
  mobileInitialPosition?: CursorPosition;
}

interface MeasuredState {
  isMobile: boolean;
  clampedX: number[];
  ready: boolean;
  layoutKey: string;
}

const DEFAULT_TIMES_8 = [0, 0.2, 0.25, 0.45, 0.5, 0.7, 0.75, 1];
const DEFAULT_ROTATE_8 = [0, -5, 0, 5, 0, -2, 0, 0];
const FALLBACK_ROTATE_PATTERN = [0, -4, 3, -3, 2, 0];

const clampNum = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

function buildTiming(length: number) {
  if (length === 8) {
    return { times: DEFAULT_TIMES_8, rotate: DEFAULT_ROTATE_8 };
  }
  if (length <= 1) {
    return { times: [0], rotate: [0] };
  }
  const times = Array.from({ length }, (_, i) => i / (length - 1));
  const rotate = Array.from({ length }, (_, i) =>
    i === 0 || i === length - 1
      ? 0
      : FALLBACK_ROTATE_PATTERN[i % FALLBACK_ROTATE_PATTERN.length]
  );
  return { times, rotate };
}

export default function CollaboratorCursor({
  name,
  role,
  color,
  pathCoordinates,
  mobilePathCoordinates,
  delay = 0,
  initialPosition = { top: 0, left: 0 },
  mobileInitialPosition,
}: CollaboratorCursorProps) {
  const shouldReduceMotion = useReducedMotion();
  const anchorRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [measured, setMeasured] = useState<MeasuredState | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    setIsMobileViewport(window.innerWidth < 768);
  }, []);

  const activeInitialPosition =
    isMobileViewport && mobileInitialPosition
      ? mobileInitialPosition
      : initialPosition;
  const activePath =
    isMobileViewport && mobilePathCoordinates
      ? mobilePathCoordinates
      : pathCoordinates;

  useEffect(() => {
    if (!mounted) return;

    let rafId: number | null = null;
    let resizeTimer: number | null = null;

    const measureAndClamp = () => {
      const mobileNow = window.innerWidth < 768;
      if (mobileNow !== isMobileViewport) {
        setIsMobileViewport(mobileNow);
        return;
      }

      const anchorEl = anchorRef.current;
      const pillEl = pillRef.current;
      if (!anchorEl || !pillEl) return;

      const pathToUse =
        mobileNow && mobilePathCoordinates
          ? mobilePathCoordinates
          : pathCoordinates;

      const anchorRect = anchorEl.getBoundingClientRect();
      const offsetParent = anchorEl.offsetParent as HTMLElement | null;
      const scaleX =
        offsetParent && offsetParent.offsetWidth > 0
          ? offsetParent.getBoundingClientRect().width /
            offsetParent.offsetWidth
          : 1;

      const pillLeftOffset = mobileNow
        ? CURSOR_PILL_OFFSET_MOBILE.left
        : CURSOR_PILL_OFFSET_DESKTOP.left;
      const pillWidth = pillEl.offsetWidth || (mobileNow ? 116 : 136);
      const cursorRightExtent = pillLeftOffset + pillWidth;

      const viewportWidth = window.innerWidth;
      const leftMargin = mobileNow ? 12 : 14;
      const rightMargin = mobileNow ? 14 : 16;

      const minLocalX = (leftMargin - anchorRect.left) / scaleX;
      const maxLocalX =
        (viewportWidth - rightMargin - anchorRect.left) / scaleX -
        cursorRightExtent;

      const safeMin = Math.min(minLocalX, maxLocalX);
      const safeMax = Math.max(minLocalX, maxLocalX);

      const clampedX = pathToUse.x.map((x) =>
        Math.round(clampNum(x, safeMin, safeMax))
      );

      const nextLayoutKey = `${mobileNow ? "m" : "d"}-${clampedX.join(",")}`;
      setMeasured((prev) =>
        prev &&
        prev.isMobile === mobileNow &&
        prev.layoutKey === nextLayoutKey
          ? prev
          : {
              isMobile: mobileNow,
              clampedX,
              ready: true,
              layoutKey: nextLayoutKey,
            }
      );
    };

    const scheduleMeasure = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measureAndClamp();
      });
    };

    scheduleMeasure();

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(scheduleMeasure);
    }

    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        scheduleMeasure();
      }, 120);
    };

    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
    };
  }, [
    mounted,
    isMobileViewport,
    pathCoordinates,
    mobilePathCoordinates,
    initialPosition,
    mobileInitialPosition,
  ]);

  if (!mounted) return null;

  const isMeasuredCurrent = measured !== null && measured.isMobile === isMobileViewport;
  const resolvedX = isMeasuredCurrent ? measured.clampedX : activePath.x;
  const resolvedY = activePath.y;
  const { times, rotate } = buildTiming(resolvedX.length);
  const loopDuration = isMobileViewport ? 18 : 20;
  const label = `${name} (${role})`;

  return (
    <>
      <div
        ref={anchorRef}
        aria-hidden="true"
        className="absolute w-0 h-0 pointer-events-none"
        style={activeInitialPosition}
      />
      <motion.div
        key={
          shouldReduceMotion
            ? `reduced-${isMobileViewport ? "m" : "d"}`
            : isMeasuredCurrent
              ? measured.layoutKey
              : `init-${isMobileViewport ? "m" : "d"}`
        }
        aria-hidden="true"
        className="absolute z-40 pointer-events-none will-change-transform"
        initial={{
          x: resolvedX[0] ?? 0,
          y: resolvedY[0] ?? 0,
          opacity: isMeasuredCurrent ? 1 : 0,
        }}
        animate={
          shouldReduceMotion
            ? {
                x: resolvedX[0] ?? 0,
                y: resolvedY[0] ?? 0,
                opacity: isMeasuredCurrent ? 1 : 0,
              }
            : {
                x: resolvedX,
                y: resolvedY,
                opacity: isMeasuredCurrent ? 1 : 0,
              }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : {
                x: {
                  duration: loopDuration,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                  times,
                  delay,
                },
                y: {
                  duration: loopDuration,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                  times,
                  delay,
                },
                opacity: { duration: 0.2 },
              }
        }
        style={activeInitialPosition}
      >
        <CollaborativeCursorVisual
          label={label}
          color={color}
          pillRef={pillRef}
          renderIconWrapper={(svg) =>
            shouldReduceMotion ? (
              <div
                className="inline-block"
                style={{ transformOrigin: "0px 0px" }}
              >
                {svg}
              </div>
            ) : (
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate }}
                transition={{
                  duration: loopDuration,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                  times,
                  delay,
                }}
                className="inline-block will-change-transform"
                style={{ transformOrigin: "0px 0px" }}
              >
                {svg}
              </motion.div>
            )
          }
        />
      </motion.div>
    </>
  );
}
