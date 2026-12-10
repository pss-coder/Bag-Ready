"use client";

import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";
import { occasionMeta } from "../occasions";
import type { BagOccasion, EnamelColor } from "../types";
import { enamelPalette, pinPaths, pinViewBox } from "./pin-shapes";

type PinMotion = "none" | "sway" | "spin";

export type EnamelPinProps = {
  occasion: BagOccasion;
  enamelColor: EnamelColor;
  photoUrl: string | null;
  emoji: string;
  ownerName?: string;
  itemCount?: number;
  /** none: still. sway: gentle CSS rock (cheap, for grids). spin: slow idle turn (hero). */
  motion?: PinMotion;
  /** Drag to turn the pin, with flick inertia. */
  draggable?: boolean;
  className?: string;
};

const { width: W, height: H, cx, cy } = pinViewBox;
const inner = (scale: number) => `translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`;

/**
 * A die-cut gold enamel pin, inspired by Minted's struck medallions.
 * The cut-out bag photo sits on an enamel field inside a double gold rim.
 */
export function EnamelPin({
  occasion,
  enamelColor,
  photoUrl,
  emoji,
  ownerName,
  itemCount,
  motion = "none",
  draggable = false,
  className,
}: EnamelPinProps) {
  const id = useId().replace(/:/g, "");
  const meta = occasionMeta[occasion];
  const path = pinPaths[meta.shape];
  const [light, base, deep] = enamelPalette[enamelColor];
  const bodyRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<SVGRectElement>(null);
  const animated = motion === "spin" || draggable;
  usePinRotation({ bodyRef, sheenRef, enabled: animated, idleSpin: motion === "spin", draggable });

  return (
    <div
      // Keep drawer sheets from treating a pin turn as a swipe-to-dismiss.
      data-vaul-no-drag={draggable ? "" : undefined}
      className={cn("relative aspect-[200/220] select-none [perspective:900px]", draggable && "touch-pan-y cursor-grab active:cursor-grabbing", className)}
    >
      <div
        ref={bodyRef}
        className={cn("relative size-full [transform-style:preserve-3d]", motion === "sway" && "animate-pin-sway")}
        style={{ transform: "rotateX(6deg)" }}
      >
        {/* Struck edge: stacked darker gold silhouettes give the coin thickness when turned. */}
        {[3, 6].map((depth) => (
          <svg key={depth} viewBox={`0 0 ${W} ${H}`} aria-hidden className="absolute inset-0 size-full" style={{ transform: `translateZ(-${depth}px)` }}>
            <path d={path} fill="#7a5a1c" />
          </svg>
        ))}

        {/* Front face */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${meta.label} bag pin`}
          className="absolute inset-0 size-full overflow-visible [backface-visibility:hidden] drop-shadow-[0_6px_8px_rgb(40_25_0/0.35)]"
        >
          <defs>
            <linearGradient id={`gold-${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff4b8" />
              <stop offset="0.22" stopColor="#e9c25c" />
              <stop offset="0.45" stopColor="#a87a22" />
              <stop offset="0.62" stopColor="#f6dc85" />
              <stop offset="0.82" stopColor="#b8862b" />
              <stop offset="1" stopColor="#6e4f17" />
            </linearGradient>
            <linearGradient id={`goldWire-${id}`} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff1a8" />
              <stop offset="0.5" stopColor="#9c6f1e" />
              <stop offset="1" stopColor="#f2d27a" />
            </linearGradient>
            <radialGradient id={`enamel-${id}`} cx="0.45" cy="0.35" r="0.8">
              <stop offset="0" stopColor={light} />
              <stop offset="0.55" stopColor={base} />
              <stop offset="1" stopColor={deep} />
            </radialGradient>
            <linearGradient id={`sheen-${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id={`face-${id}`}>
              <path d={path} transform={inner(0.84)} />
            </clipPath>
            <clipPath id={`outer-${id}`}>
              <path d={path} />
            </clipPath>
            {/* White die-cut sticker outline around the bag cut-out. */}
            <filter id={`sticker-${id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feMorphology in="SourceAlpha" operator="dilate" radius="3.5" result="grown" />
              <feFlood floodColor="#ffffff" />
              <feComposite in2="grown" operator="in" result="outline" />
              <feDropShadow in="outline" dx="0" dy="3" stdDeviation="2.5" floodColor="#000" floodOpacity="0.35" result="shadowed" />
              <feMerge>
                <feMergeNode in="shadowed" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer gold rim */}
          <path d={path} fill={`url(#gold-${id})`} stroke="#5c410f" strokeWidth="1.5" />
          {/* Inner bevel wire */}
          <path d={path} transform={inner(0.9)} fill="none" stroke={`url(#goldWire-${id})`} strokeWidth="3.5" />
          {/* Enamel field */}
          <path d={path} transform={inner(0.84)} fill={`url(#enamel-${id})`} />

          <g clipPath={`url(#face-${id})`}>
            {/* Engraved sunburst behind the bag */}
            <g opacity="0.18" stroke="#fff3c4" strokeWidth="1.2">
              {Array.from({ length: 24 }, (_, i) => {
                const a = (i / 24) * Math.PI * 2;
                return <line key={i} x1={cx} y1={cy - 10} x2={cx + Math.cos(a) * 140} y2={cy - 10 + Math.sin(a) * 140} />;
              })}
            </g>
            {/* Gold sun accent */}
            <circle cx={cx + 46} cy={cy - 52} r="9" fill={`url(#gold-${id})`} stroke="#6e4f17" strokeWidth="1" />
            {/* Gold ground band with the occasion label */}
            <path d={`M0 ${cy + 52} Q${cx} ${cy + 40} ${W} ${cy + 52} L${W} ${H} L0 ${H} Z`} fill={`url(#gold-${id})`} />
            <path d={`M0 ${cy + 52} Q${cx} ${cy + 40} ${W} ${cy + 52}`} fill="none" stroke="#6e4f17" strokeWidth="1.5" />
            <text
              x={cx}
              y={cy + 74}
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              letterSpacing="2.5"
              fill={deep}
              style={{ fontFamily: "var(--font-rounded)" }}
            >
              {meta.label.toUpperCase()}
            </text>
          </g>

          {/* The bag: cut-out photo with sticker outline, or emoji art */}
          {photoUrl ? (
            <image
              href={photoUrl}
              x={cx - 56}
              y={cy - 70}
              width="112"
              height="112"
              preserveAspectRatio="xMidYMid meet"
              filter={`url(#sticker-${id})`}
            />
          ) : (
            <text
              x={cx}
              y={cy + 18}
              textAnchor="middle"
              fontSize="78"
              filter={`url(#sticker-${id})`}
            >
              {emoji}
            </text>
          )}

          {/* Specular sheen that sweeps as the pin turns */}
          <g clipPath={`url(#outer-${id})`} style={{ mixBlendMode: "soft-light" }}>
            <rect ref={sheenRef} x="-60" y="-20" width="70" height={H + 40} fill={`url(#sheen-${id})`} transform="translate(40 0) skewX(-18)" />
          </g>
        </svg>

        {/* Back face: textured gold with the owner's name */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden
          className="absolute inset-0 size-full [backface-visibility:hidden]"
          style={{ transform: "rotateY(180deg) translateZ(6px)" }}
        >
          <defs>
            <linearGradient id={`backGold-${id}`} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f3d98a" />
              <stop offset="0.5" stopColor="#b88a30" />
              <stop offset="1" stopColor="#7a5a1c" />
            </linearGradient>
            <filter id={`peel-${id}`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
              <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.08  0 0 0 0.35 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
          </defs>
          <path d={path} fill={`url(#backGold-${id})`} stroke="#5c410f" strokeWidth="1.5" />
          <path d={path} fill="#000" filter={`url(#peel-${id})`} />
          <path d={path} transform={inner(0.88)} fill="none" stroke="#6e4f17" strokeWidth="1" opacity="0.6" />
          <text x={cx} y={cy - 8} textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="3" fill="#4d360b">
            BAGREADY
          </text>
          {ownerName && (
            <text x={cx} y={cy + 16} textAnchor="middle" fontSize="18" fontWeight="700" fill="#3b2906">
              {ownerName}
            </text>
          )}
          {itemCount !== undefined && (
            <text x={cx} y={cy + 36} textAnchor="middle" fontSize="11" fill="#4d360b">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}

type RotationOptions = {
  bodyRef: React.RefObject<HTMLDivElement | null>;
  sheenRef: React.RefObject<SVGRectElement | null>;
  enabled: boolean;
  idleSpin: boolean;
  draggable: boolean;
};

const idlePeriodMs = 11_000;

/** rAF-driven turn: idle spin plus drag with flick inertia (Minted-style), off under reduced motion. */
function usePinRotation({ bodyRef, sheenRef, enabled, idleSpin, draggable }: RotationOptions) {
  useEffect(() => {
    const body = bodyRef.current;
    if (!enabled || !body) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let angle = 0;
    let velocity = 0; // degrees per ms
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let previous = performance.now();
    let frame = 0;

    const render = () => {
      body.style.transform = `rotateX(6deg) rotateY(${angle}deg)`;
      // Sweep the sheen across the face as the pin turns toward the light.
      const facing = ((angle % 360) + 360) % 360;
      const sweep = facing <= 180 ? facing / 180 : (facing - 180) / 180;
      sheenRef.current?.setAttribute("transform", `translate(${-40 + sweep * 280} 0) skewX(-18)`);
    };

    const tick = (now: number) => {
      const dt = Math.min(now - previous, 48);
      previous = now;
      if (!dragging) {
        if (Math.abs(velocity) > 0.002) {
          angle += velocity * dt;
          velocity *= Math.pow(0.996, dt);
        } else if (idleSpin && !reduceMotion) {
          angle += (360 / idlePeriodMs) * dt;
        }
      }
      render();
      frame = requestAnimationFrame(tick);
    };

    const onDown = (event: PointerEvent) => {
      dragging = true;
      velocity = 0;
      lastX = event.clientX;
      lastT = event.timeStamp;
      body.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dt = Math.max(event.timeStamp - lastT, 1);
      angle += dx * 0.7;
      velocity = (dx * 0.7) / dt;
      lastX = event.clientX;
      lastT = event.timeStamp;
    };
    const onUp = () => {
      dragging = false;
    };

    if (draggable) {
      body.addEventListener("pointerdown", onDown);
      body.addEventListener("pointermove", onMove);
      body.addEventListener("pointerup", onUp);
      body.addEventListener("pointercancel", onUp);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      body.removeEventListener("pointerdown", onDown);
      body.removeEventListener("pointermove", onMove);
      body.removeEventListener("pointerup", onUp);
      body.removeEventListener("pointercancel", onUp);
    };
  }, [bodyRef, sheenRef, enabled, idleSpin, draggable]);
}
