"use client";

import React, { useState } from "react";

export interface MiroStickyNoteProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  reactionEmoji?: string;
  reactionLabel?: string;
  defaultReacted?: boolean;
  surfaceRef?: React.Ref<HTMLDivElement>;
}

export const STICKY_REST_SHADOW =
  "0 14px 20px -10px rgba(0, 0, 0, 0.22), 0 4px 8px -4px rgba(0, 0, 0, 0.08)";

export const STICKY_DRAG_SHADOW =
  "0 26px 38px -10px rgba(0, 0, 0, 0.28), 0 12px 18px -6px rgba(0, 0, 0, 0.14)";

export default function MiroStickyNote({
  children,
  className = "",
  contentClassName = "",
  reactionEmoji = "👍",
  reactionLabel = "Toggle sticky note reaction",
  defaultReacted = false,
  surfaceRef,
}: MiroStickyNoteProps) {
  const [reacted, setReacted] = useState(defaultReacted);

  return (
    <div
      ref={surfaceRef}
      className={`relative aspect-square w-full bg-[#FDEA75] rounded-[1px] select-none transition-transform duration-200 hover:-translate-y-1 motion-reduce:hover:translate-y-0 ${className}`}
      style={{
        boxShadow: STICKY_REST_SHADOW,
      }}
    >
      <div
        className={`w-full h-full flex flex-col justify-center ${contentClassName}`}
      >
        {children}
      </div>

      {/* Bottom-Left Reaction Badge */}
      <button
        type="button"
        onClick={() => setReacted((prev) => !prev)}
        aria-pressed={reacted}
        aria-label={reactionLabel}
        style={{
          width: "clamp(22px, min(2vw, 3vh), 36px)",
          height: "clamp(22px, min(2vw, 3vh), 36px)",
          bottom: "calc(clamp(22px, min(2vw, 3vh), 36px) * -0.42)",
          left: "7%",
        }}
        className="absolute bg-white rounded-[6px] shadow-[0_2px_6px_rgba(0,0,0,0.14)] flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#36C5F0]"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-[58%] h-[58%] text-[#111827]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20.5 13.5A8.5 8.5 0 1 1 11.5 4.5" />
          <circle cx="9.2" cy="11.2" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.2" cy="11.2" r="0.9" fill="currentColor" stroke="none" />
          <path d="M8.8 14.8c1.1 1.4 3.7 1.4 4.8 0" />
          <path d="M17.5 3.5v5M15 6h5" />
        </svg>
      </button>

      {/* Subtle Toggled Reaction Pill */}
      {reacted && (
        <button
          type="button"
          onClick={() => setReacted(false)}
          aria-label={`Remove ${reactionEmoji} reaction`}
          style={{
            height: "clamp(22px, min(2vw, 3vh), 36px)",
            bottom: "calc(clamp(22px, min(2vw, 3vh), 36px) * -0.42)",
            left: "calc(7% + clamp(22px, min(2vw, 3vh), 36px) + 6px)",
            fontSize: "clamp(10px, min(0.85vw, 1.3vh), 13px)",
          }}
          className="absolute px-2 bg-white rounded-[6px] shadow-[0_2px_6px_rgba(0,0,0,0.14)] inline-flex items-center gap-1 font-semibold text-[#111827] leading-none transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#36C5F0]"
        >
          <span aria-hidden="true">{reactionEmoji}</span>
          <span>1</span>
        </button>
      )}
    </div>
  );
}
