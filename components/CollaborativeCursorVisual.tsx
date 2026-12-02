"use client";

import React from "react";

export const CURSOR_PILL_OFFSET_MOBILE = { left: 15, top: 19 } as const;
export const CURSOR_PILL_OFFSET_DESKTOP = { left: 18, top: 22 } as const;

interface CollaborativeCursorVisualProps {
  label: string;
  color: string;
  iconRef?: React.Ref<HTMLDivElement>;
  pillRef?: React.Ref<HTMLDivElement>;
  renderIconWrapper?: (svg: React.ReactNode) => React.ReactNode;
}

export default function CollaborativeCursorVisual({
  label,
  color,
  iconRef,
  pillRef,
  renderIconWrapper,
}: CollaborativeCursorVisualProps) {
  // Tight 20x20 viewBox with the rotated (-15deg) arrow tip placed at (1.5, 1.5) = (7.5%, 7.5%).
  // Translating by -7.5% on both axes anchors the exact pointer tip to (0, 0) at every responsive size.
  const arrowSvg = (
    <svg
      width="25"
      height="25"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="block w-[21px] h-[21px] md:w-[25px] md:h-[25px] -translate-x-[7.5%] -translate-y-[7.5%] drop-shadow-[0_2px_4px_rgba(15,23,42,0.22)]"
    >
      <g transform="translate(1.5 1.5) rotate(-15) translate(-5.5 -3.21)">
        <path
          d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86c.15-.15.35-.22.56-.22h7.66c.45 0 .67-.54.35-.85L5.5 3.21z"
          fill={color}
          stroke="white"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );

  return (
    <div className="relative pointer-events-none select-none">
      {renderIconWrapper ? (
        renderIconWrapper(arrowSvg)
      ) : (
        <div
          ref={iconRef}
          className="inline-block will-change-transform"
          style={{ transformOrigin: "0px 0px" }}
        >
          {arrowSvg}
        </div>
      )}
      <div
        ref={pillRef}
        className="absolute top-[19px] left-[15px] md:top-[22px] md:left-[18px] font-sans text-[12px] md:text-[13.5px] font-medium leading-tight text-white px-2.5 py-0.5 md:px-3 md:py-1 rounded-full whitespace-nowrap shadow-[0_3px_10px_rgba(15,23,42,0.16)] md:shadow-[0_4px_12px_rgba(15,23,42,0.18)] will-change-transform"
        style={{ backgroundColor: color }}
      >
        {label}
      </div>
    </div>
  );
}
