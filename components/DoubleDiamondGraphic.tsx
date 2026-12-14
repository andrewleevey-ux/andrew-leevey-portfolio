"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

type DiamondId = "yellow" | "purple";
type LogoVariant = "standard" | "confluence" | "maze";

interface DiamondSpec {
  id: DiamondId;
  xPct: number;
  yPct: number;
  widthPct: number;
  slideFromX: number;
  flipDelay: number;
  fill: string;
  stroke: string;
  centerLogoSrc: string;
  centerLogoAlt: string;
  centerLogoWidth: number;
  centerLogoHeight: number;
  centerLogoWidthClass: string;
  centerLogoSizes: string;
}

interface LogoSpec {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  diamond: DiamondId;
  xPct: number;
  yPct: number;
  tilt: number;
  zClass: "z-0" | "z-20";
  variant: LogoVariant;
  burstDelay: number;
  floatDuration: number;
  floatY: number;
  floatRotate: number;
  floatStartDelay: number;
}

interface MilestoneSpec {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  delay: number;
}

const KNOCK_DISTANCE = 13;
const KNOCK_TILT = 5;
const KNOCK_SPRING = { stiffness: 120, damping: 15, mass: 0.9 };

const DESKTOP_ASPECT = 1024 / 500;
const MOBILE_ASPECT = 360 / 880;

const DESKTOP_DIAMONDS: Record<DiamondId, DiamondSpec> = {
  yellow: {
    id: "yellow",
    xPct: 30.1,
    yPct: 50,
    widthPct: 43.2,
    slideFromX: -72,
    flipDelay: 0.55,
    fill: "#FFDD33",
    stroke: "#F4D018",
    centerLogoSrc: "/images/mirologo_dd.png",
    centerLogoAlt: "Miro",
    centerLogoWidth: 178,
    centerLogoHeight: 178,
    centerLogoWidthClass: "w-[17.5%] h-auto",
    centerLogoSizes: "(max-width: 767px) 44px, 90px",
  },
  purple: {
    id: "purple",
    xPct: 69.9,
    yPct: 50,
    widthPct: 43.2,
    slideFromX: 72,
    flipDelay: 1.15,
    fill: "#9823F8",
    stroke: "#8622D8",
    centerLogoSrc: "/images/figmalogo_dd.png",
    centerLogoAlt: "Figma",
    centerLogoWidth: 100,
    centerLogoHeight: 150,
    centerLogoWidthClass: "w-[11.5%] h-auto",
    centerLogoSizes: "(max-width: 767px) 30px, 60px",
  },
};

const MOBILE_DIAMONDS: Record<DiamondId, DiamondSpec> = {
  yellow: {
    ...DESKTOP_DIAMONDS.yellow,
    xPct: 50,
    yPct: 30.68,
    widthPct: 100,
    slideFromX: -28,
    centerLogoSizes: "(max-width: 767px) 78px, 90px",
  },
  purple: {
    ...DESKTOP_DIAMONDS.purple,
    xPct: 50,
    yPct: 69.32,
    widthPct: 100,
    slideFromX: 28,
    centerLogoSizes: "(max-width: 767px) 52px, 60px",
  },
};

const DESKTOP_LOGOS: LogoSpec[] = [
  {
    id: "gemini",
    src: "/images/Gemini.png",
    alt: "Gemini",
    width: 500,
    height: 500,
    diamond: "yellow",
    xPct: 18.6,
    yPct: 26.0,
    tilt: -10,
    zClass: "z-20",
    variant: "standard",
    burstDelay: 0.82,
    floatDuration: 4.4,
    floatY: 5,
    floatRotate: 1.1,
    floatStartDelay: 1.48,
  },
  {
    id: "contentsquare",
    src: "/images/Contentsquare.png",
    alt: "Contentsquare",
    width: 500,
    height: 500,
    diamond: "yellow",
    xPct: 36.0,
    yPct: 15.3,
    tilt: 6,
    zClass: "z-20",
    variant: "standard",
    burstDelay: 0.875,
    floatDuration: 5.1,
    floatY: -4.5,
    floatRotate: -0.9,
    floatStartDelay: 1.56,
  },
  {
    id: "notion",
    src: "/images/Notion.png",
    alt: "Notion",
    width: 500,
    height: 500,
    diamond: "yellow",
    xPct: 21.7,
    yPct: 82.1,
    tilt: -3,
    zClass: "z-20",
    variant: "standard",
    burstDelay: 0.93,
    floatDuration: 4.7,
    floatY: 5.5,
    floatRotate: 1.0,
    floatStartDelay: 1.64,
  },
  {
    id: "confluence",
    src: "/images/Confluence.png",
    alt: "Confluence",
    width: 522,
    height: 500,
    diamond: "yellow",
    xPct: 41.1,
    yPct: 80.7,
    tilt: 9,
    zClass: "z-0",
    variant: "confluence",
    burstDelay: 0.985,
    floatDuration: 5.5,
    floatY: -4.2,
    floatRotate: -1.1,
    floatStartDelay: 1.72,
  },
  {
    id: "claude",
    src: "/images/Claude.png",
    alt: "Claude",
    width: 500,
    height: 500,
    diamond: "purple",
    xPct: 62.5,
    yPct: 17.9,
    tilt: -5,
    zClass: "z-20",
    variant: "standard",
    burstDelay: 1.42,
    floatDuration: 4.3,
    floatY: 4.8,
    floatRotate: 1.0,
    floatStartDelay: 2.08,
  },
  {
    id: "optimizely",
    src: "/images/optimisley.png",
    alt: "Optimizely",
    width: 500,
    height: 500,
    diamond: "purple",
    xPct: 84.2,
    yPct: 27.2,
    tilt: -7,
    zClass: "z-20",
    variant: "standard",
    burstDelay: 1.475,
    floatDuration: 5.7,
    floatY: -5.4,
    floatRotate: -1.0,
    floatStartDelay: 2.16,
  },
  {
    id: "maze",
    src: "/images/Maze.png",
    alt: "Maze",
    width: 202,
    height: 202,
    diamond: "purple",
    xPct: 65.5,
    yPct: 84.9,
    tilt: -12,
    zClass: "z-20",
    variant: "maze",
    burstDelay: 1.53,
    floatDuration: 4.9,
    floatY: 4.4,
    floatRotate: 1.1,
    floatStartDelay: 2.24,
  },
  {
    id: "google-slides",
    src: "/images/GoogleSlides.png",
    alt: "Google Slides",
    width: 500,
    height: 500,
    diamond: "purple",
    xPct: 83.1,
    yPct: 75.3,
    tilt: 9,
    zClass: "z-0",
    variant: "standard",
    burstDelay: 1.585,
    floatDuration: 5.3,
    floatY: -5.0,
    floatRotate: -0.9,
    floatStartDelay: 2.32,
  },
];

const MOBILE_LOGO_COORDS: Record<string, { xPct: number; yPct: number }> = {
  gemini: { xPct: 14.71, yPct: 21.02 },
  contentsquare: { xPct: 85.29, yPct: 21.02 },
  notion: { xPct: 14.71, yPct: 40.34 },
  confluence: { xPct: 80.88, yPct: 39.77 },
  claude: { xPct: 14.71, yPct: 59.66 },
  optimizely: { xPct: 85.29, yPct: 59.66 },
  maze: { xPct: 14.71, yPct: 78.98 },
  "google-slides": { xPct: 80.88, yPct: 78.41 },
};

const MOBILE_LOGOS: LogoSpec[] = DESKTOP_LOGOS.map((logo) => ({
  ...logo,
  ...MOBILE_LOGO_COORDS[logo.id],
}));

const DESKTOP_MILESTONES: MilestoneSpec[] = [
  { id: "problem", label: "Problem", xPct: 9.4, yPct: 50, delay: 1.95 },
  { id: "hypothesis", label: "Hypothesis", xPct: 50.0, yPct: 50, delay: 2.11 },
  { id: "solution", label: "Solution", xPct: 90.6, yPct: 50, delay: 2.27 },
];

const MOBILE_MILESTONES: MilestoneSpec[] = [
  { id: "problem", label: "Problem", xPct: 50, yPct: 9.66, delay: 1.95 },
  { id: "hypothesis", label: "Hypothesis", xPct: 50, yPct: 50.0, delay: 2.11 },
  { id: "solution", label: "Solution", xPct: 50, yPct: 90.34, delay: 2.27 },
];

function DiamondCard({
  spec,
  isTriggered,
  reducedMotion,
}: {
  spec: DiamondSpec;
  isTriggered: boolean;
  reducedMotion: boolean;
}) {
  return (
    // Outer wrapper keeps strict z-10 2D paint order during the 3D rotateY flip
    <div
      className="absolute z-10 aspect-square -translate-x-1/2 -translate-y-1/2 isolate"
      style={{
        left: `${spec.xPct}%`,
        top: `${spec.yPct}%`,
        width: `${spec.widthPct}%`,
      }}
    >
      <motion.div
        className="w-full h-full"
        style={{ perspective: 1000 }}
        initial={reducedMotion ? false : { opacity: 0, x: spec.slideFromX }}
        animate={
          reducedMotion || isTriggered
            ? { opacity: 1, x: 0 }
            : { opacity: 0, x: spec.slideFromX }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <motion.div
          className="relative w-full h-full flex items-center justify-center will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
          initial={reducedMotion ? false : { rotateY: 0 }}
          animate={
            !reducedMotion && isTriggered ? { rotateY: 360 } : { rotateY: 0 }
          }
          transition={
            reducedMotion
              ? { duration: 0 }
              : {
                  duration: 0.8,
                  delay: spec.flipDelay,
                  ease: [0.42, 0, 0.2, 1],
                }
          }
        >
          <svg
            viewBox="0 0 460 460"
            className="w-full h-full block"
            aria-hidden="true"
          >
            <rect
              x="78"
              y="78"
              width="304"
              height="304"
              rx="18"
              transform="rotate(45 230 230)"
              fill={spec.fill}
              stroke={spec.stroke}
              strokeWidth="16"
              strokeLinejoin="round"
            />
          </svg>
          <Image
            src={spec.centerLogoSrc}
            alt={spec.centerLogoAlt}
            width={spec.centerLogoWidth}
            height={spec.centerLogoHeight}
            sizes={spec.centerLogoSizes}
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 block ${spec.centerLogoWidthClass} object-contain select-none pointer-events-none`}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

function FloatingToolLogo({
  logo,
  diamondCenter,
  logoWidthPct,
  stageAspect,
  isTriggered,
  reducedMotion,
}: {
  logo: LogoSpec;
  diamondCenter: { xPct: number; yPct: number };
  logoWidthPct: number;
  stageAspect: number;
  isTriggered: boolean;
  reducedMotion: boolean;
}) {
  const hitAreaRef = useRef<HTMLDivElement>(null);
  const isFinePointerRef = useRef(false);

  const knockTargetX = useMotionValue(0);
  const knockTargetY = useMotionValue(0);
  const knockTargetRotate = useMotionValue(0);

  const knockX = useSpring(knockTargetX, KNOCK_SPRING);
  const knockY = useSpring(knockTargetY, KNOCK_SPRING);
  const knockRotate = useSpring(knockTargetRotate, KNOCK_SPRING);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const syncPointerCapability = () => {
      isFinePointerRef.current = media.matches;
      if (!media.matches) {
        knockTargetX.set(0);
        knockTargetY.set(0);
        knockTargetRotate.set(0);
      }
    };
    syncPointerCapability();
    media.addEventListener("change", syncPointerCapability);
    return () => media.removeEventListener("change", syncPointerCapability);
  }, [knockTargetRotate, knockTargetX, knockTargetY]);

  useEffect(() => {
    if (reducedMotion) {
      knockTargetX.set(0);
      knockTargetY.set(0);
      knockTargetRotate.set(0);
    }
  }, [reducedMotion, knockTargetRotate, knockTargetX, knockTargetY]);

  const applyKnockFromPointer = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !isFinePointerRef.current || !hitAreaRef.current) {
      return;
    }
    const rect = hitAreaRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = centerX - e.clientX;
    const dy = centerY - e.clientY;
    const dist = Math.hypot(dx, dy);

    const nx = dist < 0.001 ? 0 : dx / dist;
    const ny = dist < 0.001 ? -1 : dy / dist;

    knockTargetX.set(nx * KNOCK_DISTANCE);
    knockTargetY.set(ny * KNOCK_DISTANCE);
    knockTargetRotate.set(nx * KNOCK_TILT);
  };

  const resetKnock = () => {
    knockTargetX.set(0);
    knockTargetY.set(0);
    knockTargetRotate.set(0);
  };

  // Express burst vector in % of the logo's own square dimensions
  const burstX = `${(((diamondCenter.xPct - logo.xPct) / logoWidthPct) * 100).toFixed(2)}%`;
  const burstY = `${(((diamondCenter.yPct - logo.yPct) / (logoWidthPct * stageAspect)) * 100).toFixed(2)}%`;

  const imageClassName =
    logo.variant === "maze"
      ? "w-full h-full object-contain scale-[1.22] select-none pointer-events-none"
      : logo.variant === "confluence"
        ? "w-[104.4%] max-w-none h-auto object-contain select-none pointer-events-none drop-shadow-[0_6px_14px_rgba(15,23,42,0.13)]"
        : "w-full h-full object-contain select-none pointer-events-none drop-shadow-[0_6px_14px_rgba(15,23,42,0.13)]";

  return (
    <div
      ref={hitAreaRef}
      onMouseEnter={applyKnockFromPointer}
      onMouseMove={applyKnockFromPointer}
      onMouseLeave={resetKnock}
      className={`absolute ${logo.zClass} aspect-square -translate-x-1/2 -translate-y-1/2`}
      style={{
        left: `${logo.xPct}%`,
        top: `${logo.yPct}%`,
        width: `${logoWidthPct}%`,
      }}
    >
      {/* Screen-aligned gentle pointer knock wrapper */}
      <motion.div
        className="w-full h-full will-change-transform"
        style={
          reducedMotion
            ? undefined
            : { x: knockX, y: knockY, rotate: knockRotate }
        }
      >
        {/* Scroll-triggered burst from diamond center to resting tilt */}
        <motion.div
          className="w-full h-full will-change-transform"
          initial={
            reducedMotion
              ? false
              : { opacity: 0, scale: 0.3, x: burstX, y: burstY, rotate: 0 }
          }
          animate={
            reducedMotion || isTriggered
              ? { opacity: 1, scale: 1, x: "0%", y: "0%", rotate: logo.tilt }
              : { opacity: 0, scale: 0.3, x: burstX, y: burstY, rotate: 0 }
          }
          transition={
            reducedMotion
              ? { duration: 0 }
              : {
                  duration: 0.48,
                  delay: logo.burstDelay,
                  ease: [0.22, 1, 0.36, 1],
                }
          }
        >
          {/* Continuous asynchronous ambient floating drift */}
          <motion.div
            className="w-full h-full flex items-center justify-center will-change-transform"
            animate={
              isTriggered && !reducedMotion
                ? {
                    y: [0, -logo.floatY, 0, logo.floatY, 0],
                    rotate: [
                      0,
                      logo.floatRotate,
                      0,
                      -logo.floatRotate * 0.9,
                      0,
                    ],
                  }
                : { y: 0, rotate: 0 }
            }
            transition={
              isTriggered && !reducedMotion
                ? {
                    duration: logo.floatDuration,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: logo.floatStartDelay,
                  }
                : { duration: 0 }
            }
          >
            <Image
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              sizes="(max-width: 767px) 114px, 98px"
              className={imageClassName}
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function MilestoneCircle({
  milestone,
  widthPct,
  textClassName,
  isTriggered,
  reducedMotion,
}: {
  milestone: MilestoneSpec;
  widthPct: number;
  textClassName: string;
  isTriggered: boolean;
  reducedMotion: boolean;
}) {
  return (
    <div
      className="absolute z-40 aspect-square -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${milestone.xPct}%`,
        top: `${milestone.yPct}%`,
        width: `${widthPct}%`,
      }}
    >
      <motion.div
        className="w-full h-full rounded-full bg-[#1D2F49] flex items-center justify-center shadow-[0_6px_16px_rgba(29,47,73,0.18)] select-none will-change-transform"
        initial={reducedMotion ? false : { opacity: 0, scale: 0 }}
        animate={
          reducedMotion || isTriggered
            ? { opacity: 1, scale: 1 }
            : { opacity: 0, scale: 0 }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                type: "spring",
                stiffness: 360,
                damping: 22,
                mass: 0.75,
                delay: milestone.delay,
              }
        }
      >
        <span
          className={`font-sans font-semibold text-white tracking-tight whitespace-nowrap ${textClassName}`}
        >
          {milestone.label}
        </span>
      </motion.div>
    </div>
  );
}

export default function DoubleDiamondGraphic() {
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const mobileStageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const reducedMotion = Boolean(shouldReduceMotion);

  const isDesktopInView = useInView(desktopStageRef, {
    once: true,
    amount: 0.65,
    margin: "0px 0px -12% 0px",
  });
  const isMobileInView = useInView(mobileStageRef, {
    once: true,
    amount: 0.4,
    margin: "0px 0px -22% 0px",
  });

  const isDesktopTriggered = reducedMotion || isDesktopInView;
  const isMobileTriggered = reducedMotion || isMobileInView;

  return (
    <div
      role="region"
      aria-label="Lean Product Process Double Diamond diagram from Problem through Hypothesis to Solution"
      className="w-full"
    >
      {/* Desktop Horizontal Double Diamond Stage (>= 768px) */}
      <div className="hidden md:block w-full">
        <div
          ref={desktopStageRef}
          className="@container relative w-full aspect-[1024/500] max-w-[min(1180px,calc(100vw-3rem))] mx-auto isolate"
        >
          {DESKTOP_LOGOS.map((logo) => (
            <FloatingToolLogo
              key={`desktop-${logo.id}`}
              logo={logo}
              diamondCenter={{
                xPct: DESKTOP_DIAMONDS[logo.diamond].xPct,
                yPct: DESKTOP_DIAMONDS[logo.diamond].yPct,
              }}
              logoWidthPct={8.4}
              stageAspect={DESKTOP_ASPECT}
              isTriggered={isDesktopTriggered}
              reducedMotion={reducedMotion}
            />
          ))}

          <DiamondCard
            spec={DESKTOP_DIAMONDS.yellow}
            isTriggered={isDesktopTriggered}
            reducedMotion={reducedMotion}
          />
          <DiamondCard
            spec={DESKTOP_DIAMONDS.purple}
            isTriggered={isDesktopTriggered}
            reducedMotion={reducedMotion}
          />

          {DESKTOP_MILESTONES.map((milestone) => (
            <MilestoneCircle
              key={`desktop-${milestone.id}`}
              milestone={milestone}
              widthPct={11.5}
              textClassName="text-[1.7cqi]"
              isTriggered={isDesktopTriggered}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>

      {/* Mobile Vertical Double Diamond Stage (< 768px) */}
      <div className="block md:hidden w-full overflow-x-clip px-3">
        <div
          ref={mobileStageRef}
          className="@container relative w-full max-w-[440px] mx-auto aspect-[360/880] isolate"
        >
          {MOBILE_LOGOS.map((logo) => (
            <FloatingToolLogo
              key={`mobile-${logo.id}`}
              logo={logo}
              diamondCenter={{
                xPct: MOBILE_DIAMONDS[logo.diamond].xPct,
                yPct: MOBILE_DIAMONDS[logo.diamond].yPct,
              }}
              logoWidthPct={25.74}
              stageAspect={MOBILE_ASPECT}
              isTriggered={isMobileTriggered}
              reducedMotion={reducedMotion}
            />
          ))}

          <DiamondCard
            spec={MOBILE_DIAMONDS.yellow}
            isTriggered={isMobileTriggered}
            reducedMotion={reducedMotion}
          />
          <DiamondCard
            spec={MOBILE_DIAMONDS.purple}
            isTriggered={isMobileTriggered}
            reducedMotion={reducedMotion}
          />

          {MOBILE_MILESTONES.map((milestone) => (
            <MilestoneCircle
              key={`mobile-${milestone.id}`}
              milestone={milestone}
              widthPct={36.03}
              textClassName="text-[5.6cqi]"
              isTriggered={isMobileTriggered}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
