"use client";

import React, { useEffect, useState, useRef } from "react";
import CollaborativeCursorVisual, {
  CURSOR_PILL_OFFSET_DESKTOP,
  CURSOR_PILL_OFFSET_MOBILE,
} from "./CollaborativeCursorVisual";

const COLORS = ["#22c55e", "#a855f7", "#f97316"]; // green-500, purple-500, orange-500

export default function GuestCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [color, setColor] = useState("#22c55e");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Pick random color on mount
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setColor(randomColor);
    setMounted(true);

    const updatePosition = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const cursorEl = cursorRef.current;
      if (!cursorEl) return;

      cursorEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

      const pillEl = pillRef.current;
      if (pillEl) {
        const isMobile = window.innerWidth < 768;
        const pillLeft = isMobile
          ? CURSOR_PILL_OFFSET_MOBILE.left
          : CURSOR_PILL_OFFSET_DESKTOP.left;
        const pillWidth = pillEl.offsetWidth || (isMobile ? 104 : 118);
        const overflowRight =
          e.clientX + pillLeft + pillWidth - (window.innerWidth - 10);

        if (overflowRight > 0) {
          const minShiftX = -(e.clientX + pillLeft - 10);
          const shiftX = Math.max(minShiftX, -overflowRight);
          pillEl.style.transform = `translateX(${shiftX}px)`;
        } else if (pillEl.style.transform) {
          pillEl.style.transform = "";
        }
      }
    };

    window.addEventListener("pointermove", updatePosition, { passive: true });

    return () => {
      window.removeEventListener("pointermove", updatePosition);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed z-[9999] pointer-events-none motion-safe:transition-transform motion-safe:duration-75 motion-safe:ease-out will-change-transform"
      style={{
        transform: "translate3d(-100px, -100px, 0)",
        left: 0,
        top: 0,
      }}
    >
      <CollaborativeCursorVisual
        label="Visiting Guest"
        color={color}
        pillRef={pillRef}
      />
    </div>
  );
}
