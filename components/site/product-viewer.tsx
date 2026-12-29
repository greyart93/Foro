"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Crosshair, Minus, Pause, Play, Plus, RotateCcw, Sparkles } from "lucide-react";
import { SmartImage } from "@/components/site/smart-image";
import { cn } from "@/lib/utils";
import type { ListingDTO } from "@/lib/types";

export function ProductViewer({ listing, className }: { listing: ListingDTO; className?: string }) {
  const images = listing.images.length > 0 ? listing.images : ["/products/vanta-gt.png"];
  const frames = listing.spinFrames ?? [];
  const hotspots = listing.hotspots ?? [];
  const isSpin = frames.length >= 2;
  const reduceMotion = useReducedMotion();

  const [imageIndex, setImageIndex] = useState(0);
  const [frame, setFrame] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showHotspots, setShowHotspots] = useState(true);
  const [active, setActive] = useState<number | null>(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; frame: number; panX: number; panY: number } | null>(null);

  // Pointer tilt springs for the still-image stage.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-11, 11]), { stiffness: 110, damping: 18, mass: 0.4 });
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [7, -7]), { stiffness: 110, damping: 18, mass: 0.4 });
  const glideX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-14, 14]), { stiffness: 90, damping: 20 });
  const glideY = useSpring(useTransform(pointerY, [-0.5, 0.5], [-8, 8]), { stiffness: 90, damping: 20 });

  // Preload spin frames so drag rotation feels instant.
  useEffect(() => {
    if (!isSpin) return;
    frames.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [frames, isSpin]);

  // Optional auto-rotate.
  useEffect(() => {
    if (!autoSpin || !isSpin) return;
    const id = window.setInterval(() => setFrame((value) => (value + 1) % frames.length), 150);
    return () => window.clearInterval(id);
  }, [autoSpin, frames.length, isSpin]);

  const reset = useCallback(() => {
    setFrame(0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActive(null);
    setAutoSpin(false);
    setShowHotspots(true);
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  function frameFromDrag(startFrame: number, dx: number, width: number) {
    const perFrame = Math.max(16, width / (frames.length * 1.7));
    return ((Math.round(startFrame + dx / perFrame) % frames.length) + frames.length) % frames.length;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("[data-hotspot]")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, frame, panX: pan.x, panY: pan.y };
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (!reduceMotion) {
      pointerX.set(Math.min(0.5, Math.max(-0.5, (event.clientX - rect.left) / rect.width - 0.5)));
      pointerY.set(Math.min(0.5, Math.max(-0.5, (event.clientY - rect.top) / rect.height - 0.5)));
    }

    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;

    if (isSpin) {
      if (!autoSpin) setFrame(frameFromDrag(drag.frame, dx, rect.width));
      return;
    }

    if (zoom > 1) {
      const maxX = ((zoom - 1) * rect.width) / 2;
      const maxY = ((zoom - 1) * rect.height) / 2;
      setPan({
        x: Math.min(maxX, Math.max(-maxX, drag.panX + dx)),
        y: Math.min(maxY, Math.max(-maxY, drag.panY + dy)),
      });
    }
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handlePointerLeave() {
    if (!dragRef.current) {
      pointerX.set(0);
      pointerY.set(0);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (isSpin && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
      event.preventDefault();
      setAutoSpin(false);
      setFrame((value) => (value + (event.key === "ArrowRight" ? 1 : -1) + frames.length) % frames.length);
    }
    if (event.key === "+" || event.key === "=") setZoom((value) => Math.min(1.8, +(value + 0.2).toFixed(2)));
    if (event.key === "-") setZoom((value) => Math.max(1, +(value - 0.2).toFixed(2)));
    if (event.key === "Escape") setActive(null);
  }

  function changeZoom(delta: number) {
    setZoom((value) => {
      const next = Math.min(1.8, Math.max(1, +(value + delta).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }

  const currentImage = images[Math.min(imageIndex, images.length - 1)];
  const activeHotspot = active !== null ? hotspots[active] : null;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div
        ref={stageRef}
        role="application"
        tabIndex={0}
        aria-label={`Interactive view of ${listing.title}. Drag to explore. Use plus and minus to zoom.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative aspect-[4/3] w-full touch-none overflow-hidden rounded-4xl border border-line-2 bg-panel outline-none select-none focus-visible:ring-2 focus-visible:ring-gold/70",
          dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ perspective: 1400 }}
      >
        {/* Ambient backdrop */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-1/3 left-1/2 h-[80%] w-[75%] -translate-x-1/2 rounded-full bg-grape/45 blur-[110px]" />
          <div className="absolute -right-24 -bottom-24 size-72 rounded-full bg-plum/30 blur-[90px]" />
          <div className="absolute inset-0 dotted-grid opacity-20" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/85 to-transparent" />
        </div>

        {/* Stage */}
        {isSpin ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              className="relative h-full w-full"
              animate={{ scale: zoom }}
              transition={{ type: "spring", stiffness: 170, damping: 22 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={frames[frame]}
                alt={`${listing.title} — view ${frame + 1} of ${frames.length}`}
                className="absolute inset-0 h-full w-full object-cover"
                draggable={false}
              />
            </motion.div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              className="relative h-full w-full"
              style={{ rotateX, rotateY, x: glideX, y: glideY, transformStyle: "preserve-3d" }}
            >
              <motion.div
                className="absolute inset-0"
                animate={{
                  scale: zoom,
                  x: pan.x,
                  y: pan.y,
                  transition: { type: "spring", stiffness: 180, damping: 24 },
                }}
              >
                <SmartImage
                  key={currentImage}
                  src={currentImage}
                  alt={listing.title}
                  priority
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover"
                />
              </motion.div>
              {/* Specular light sweep that follows the pointer */}
              {!reduceMotion ? (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                  style={{
                    x: glideX,
                    y: glideY,
                    background:
                      "radial-gradient(45% 45% at 50% 50%, rgba(255,255,255,0.4), rgba(255,255,255,0) 70%)",
                  }}
                />
              ) : null}
            </motion.div>
          </div>
        )}

        {/* Hotspots (still-image mode) */}
        {!isSpin && showHotspots && hotspots.length > 0 ? (
          <div className="pointer-events-none absolute inset-0 z-20">
            {hotspots.map((hotspot, index) => {
              const isActive = active === index;
              return (
                <div
                  key={`${hotspot.label}-${index}`}
                  className="pointer-events-auto absolute"
                  style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                >
                  <button
                    type="button"
                    data-hotspot
                    onClick={(event) => {
                      event.stopPropagation();
                      setActive(isActive ? null : index);
                    }}
                    onPointerDown={(event) => event.stopPropagation()}
                    aria-label={`${hotspot.label}: ${hotspot.detail}`}
                    aria-expanded={isActive}
                    className="relative flex size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full"
                  >
                    <span className="absolute inset-0 rounded-full border border-gold/70 animate-pulse-ring" />
                    <span
                      className={cn(
                        "relative flex size-6 items-center justify-center rounded-full border transition duration-300",
                        isActive
                          ? "scale-110 border-gold bg-gold text-ink"
                          : "border-gold/80 bg-ink/70 text-gold backdrop-blur hover:bg-gold hover:text-ink",
                      )}
                    >
                      <Plus className={cn("size-3.5 transition duration-300", isActive && "rotate-45")} />
                    </span>
                  </button>

                  <AnimatePresence>
                    {isActive ? (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className={cn(
                          "glass absolute z-30 w-60 rounded-2xl p-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]",
                          hotspot.x > 60 ? "right-4" : "left-4",
                          hotspot.y < 38 ? "top-5" : "bottom-5",
                        )}
                        onPointerDown={(event) => event.stopPropagation()}
                      >
                        <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-accent uppercase">
                          <Sparkles className="size-3.5" /> Detail {String(index + 1).padStart(2, "0")}
                        </div>
                        <div className="mt-2 text-sm font-semibold">{hotspot.label}</div>
                        <p className="mt-1.5 text-xs leading-relaxed text-fog">{hotspot.detail}</p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* Top chips */}
        <div className="pointer-events-none absolute top-4 left-4 z-30 flex items-center gap-2">
          <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[10px] font-semibold tracking-[0.18em] text-fg uppercase">
            <span className="size-1.5 rounded-full bg-gold shadow-[0_0_10px_2px_rgba(250,206,109,0.9)]" />
            {isSpin ? "360° interactive" : "Interactive view"}
          </span>
          <AnimatePresence>
            {activeHotspot ? (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="glass hidden rounded-full px-3.5 py-2 text-[10px] font-medium text-accent sm:inline-flex"
              >
                {activeHotspot.label}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="pointer-events-none absolute top-4 right-4 z-30">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              reset();
            }}
            onPointerDown={(event) => event.stopPropagation()}
            className="glass pointer-events-auto flex size-10 cursor-pointer items-center justify-center rounded-full text-fg/80 transition hover:border-gold/60 hover:text-accent"
            aria-label="Reset viewer"
            title="Reset view"
          >
            <RotateCcw className="size-4" />
          </button>
        </div>

        {/* Bottom hint */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 p-5">
          <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[10px] font-medium tracking-[0.14em] text-fg/80 uppercase">
            <Crosshair className="size-3.5 text-accent" />
            {isSpin ? "Drag to rotate" : zoom > 1 ? "Drag to pan" : "Drag to explore"}
          </span>
          {isSpin ? (
            <span className="glass rounded-full px-3.5 py-2 text-[10px] font-semibold tracking-[0.18em] text-accent tabular-nums uppercase">
              {String(frame + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
            </span>
          ) : zoom > 1.01 ? (
            <span className="glass rounded-full px-3.5 py-2 text-[10px] font-semibold tracking-[0.18em] text-accent tabular-nums uppercase">
              {zoom.toFixed(1)}×
            </span>
          ) : null}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {isSpin ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setAutoSpin((value) => !value);
                  if (!autoSpin) setActive(null);
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line-2 bg-ghost px-4 text-xs font-semibold transition hover:border-gold/50 hover:text-accent"
                aria-pressed={autoSpin}
              >
                {autoSpin ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                {autoSpin ? "Pause spin" : "Auto spin"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoSpin(false);
                  setFrame((value) => (value - 1 + frames.length) % frames.length);
                }}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-2 bg-ghost text-sm transition hover:border-gold/50 hover:text-accent"
                aria-label="Previous frame"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoSpin(false);
                  setFrame((value) => (value + 1) % frames.length);
                }}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-2 bg-ghost text-sm transition hover:border-gold/50 hover:text-accent"
                aria-label="Next frame"
              >
                →
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => changeZoom(-0.2)}
                disabled={zoom <= 1}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-2 bg-ghost transition hover:border-gold/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Zoom out"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-12 text-center text-xs font-semibold text-fg/80 tabular-nums">{zoom.toFixed(1)}×</span>
              <button
                type="button"
                onClick={() => changeZoom(0.2)}
                disabled={zoom >= 1.8}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-2 bg-ghost transition hover:border-gold/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Zoom in"
              >
                <Plus className="size-4" />
              </button>
              {hotspots.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowHotspots((value) => !value)}
                  aria-pressed={showHotspots}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition",
                    showHotspots
                      ? "border-gold/50 bg-gold/10 text-accent"
                      : "border-line-2 bg-ghost text-fg/75 hover:border-gold/50 hover:text-accent",
                  )}
                >
                  <Crosshair className="size-3.5" />
                  Details
                </button>
              ) : null}
            </>
          )}
        </div>

        {images.length > 1 ? (
          <div className="flex items-center gap-2">
            {images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => {
                  setImageIndex(index);
                  setActive(null);
                }}
                aria-label={`Show photo ${index + 1}`}
                aria-current={imageIndex === index}
                className={cn(
                  "relative h-14 w-20 cursor-pointer overflow-hidden rounded-xl border transition",
                  imageIndex === index ? "border-gold" : "border-line-2 opacity-60 hover:opacity-100",
                )}
              >
                <SmartImage src={image} alt="" sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] tracking-[0.16em] text-fog uppercase">
            {isSpin ? "Every angle, one drag" : "Photo gallery"}
          </span>
        )}
      </div>

      {/* Hotspot quick chips */}
      {!isSpin && hotspots.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] font-semibold tracking-[0.2em] text-fog uppercase">Explore</span>
          {hotspots.map((hotspot, index) => (
            <button
              key={`${hotspot.label}-${index}`}
              type="button"
              onClick={() => {
                setShowHotspots(true);
                setActive(active === index ? null : index);
              }}
              className={cn(
                "cursor-pointer rounded-full border px-3.5 py-2 text-xs font-medium transition",
                active === index
                  ? "border-gold bg-gold text-ink"
                  : "border-line-2 bg-ghost text-fg/80 hover:border-gold/50 hover:text-accent",
              )}
            >
              {hotspot.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
