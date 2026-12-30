"use client";
import { siteConfig } from "@/config/site";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Minus, Plus, RotateCcw, X } from "lucide-react";
import {
  galleryCategories,
  type GalleryCategory,
  type GalleryPhoto,
} from "@/data/gallery";
import { unsplashLoader } from "@/lib/imageLoader";
import { cx, pad2 } from "@/lib/utils";

interface Props {
  photos: GalleryPhoto[];
  index: number;
  category: GalleryCategory;
  /** Chrome + contain image fade in once the FLIP expansion lands. */
  revealed: boolean;
  reduced: boolean;
  onCategory: (c: GalleryCategory) => void;
  onIndex: (i: number) => void;
  onClose: () => void;
}

export function GalleryViewer({
  photos,
  index,
  category,
  revealed,
  reduced,
  onCategory,
  onIndex,
  onClose,
}: Props) {
  const photo = photos[index];
  const total = photos.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastTapRef = useRef(0);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [chrome, setChrome] = useState(true);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [direction, setDirection] = useState(1);
  const [dragging, setDragging] = useState(false);

  const step = useCallback(
    (dir: 1 | -1) => {
      setDirection(dir);
      onIndex((index + dir + total) % total);
    },
    [index, total, onIndex],
  );

  /* Reset zoom whenever the photograph changes (render-time adjust). */
  const [zoomPhotoId, setZoomPhotoId] = useState<string | null>(null);
  if (photo && photo.id !== zoomPhotoId) {
    setZoomPhotoId(photo.id);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  /* Preload neighbours so navigation never shows a blank viewer. */
  useEffect(() => {
    [1, -1].forEach((d) => {
      const next = photos[(index + d + total) % total];
      if (next) {
        const img = new window.Image();
        img.src = next.src.replace("w=1920", "w=1200");
      }
    });
  }, [index, photos, total]);

  /* Keep the active thumbnail centred in the filmstrip. */
  useEffect(() => {
    stripRef.current
      ?.querySelector<HTMLElement>('[data-active="true"]')
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "center", block: "nearest" });
  }, [index, category, reduced]);

  useEffect(() => {
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 80);
    return () => clearTimeout(t);
  }, []);

  /* Keyboard: arrows, Escape, focus trap. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab" && rootRef.current) {
        const els = rootRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled])",
        );
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [step, onClose]);

  if (!photo) return null;
  const isLoaded = loadedId === photo.id;
  const isError = errorId === photo.id;

  const toggleZoom = () => {
    setZoom((z) => (z > 1 ? 1 : 2));
    setPan({ x: 0, y: 0 });
  };

  const onStagePointerDown = (e: React.PointerEvent) => {
    if (zoom > 1) {
      dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
      setDragging(true);
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    }
  };
  const onStagePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || zoom <= 1) return;
    const clamp = (v: number) => Math.max(-420, Math.min(420, v));
    setPan({ x: clamp(d.panX + e.clientX - d.x), y: clamp(d.panY + e.clientY - d.y) });
  };
  const onStagePointerUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY, t: Date.now() };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (zoom <= 1 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      step(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && Date.now() - start.t < 350) {
      const now = Date.now();
      if (now - lastTapRef.current < 320) {
        toggleZoom();
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
        /* Single tap toggles chrome after the double-tap window. */
        setTimeout(() => {
          if (lastTapRef.current === now) setChrome((c) => !c);
        }, 330);
      }
    }
  };

  const chromeCls = cx(
    "transition-opacity duration-500",
    revealed && chrome ? "opacity-100" : "pointer-events-none opacity-0",
  );

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${siteConfig.brand} photography gallery`}
      className="flex h-full flex-col bg-[#090e0d] text-[#f8f5ef]"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {/* Top bar */}
      <div className="relative z-20 flex items-start justify-between px-5 pt-5 sm:px-8">
        <div className={chromeCls}>
          <p className="font-display text-base uppercase tracking-[0.35em]">{siteConfig.brand}</p>
          <p className="mt-1 text-[0.58rem] uppercase tracking-[0.3em] text-[#d8d0be]/70">
            The Gallery
          </p>
        </div>
        <p className={cx("absolute left-1/2 top-6 hidden -translate-x-1/2 text-[0.65rem] uppercase tracking-[0.28em] text-[#d5be94] sm:block", chromeCls)}>
          {photo.category}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#f8f5ef]/30 transition-colors hover:bg-[#f8f5ef] hover:text-[#090e0d]"
        >
          <X size={17} strokeWidth={1.5} />
        </button>
      </div>

      {/* Stage */}
      <div
        className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 items-center justify-center px-4 sm:px-20"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onDoubleClick={toggleZoom}
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        style={{ touchAction: zoom > 1 ? "none" : "pan-y" }}
      >
        <div
          key={`${photo.id}-${retryKey}`}
          className={cx(
            "relative h-full max-h-full w-full transition-opacity duration-300",
            revealed ? "opacity-100" : "opacity-0",
          )}
          style={
            reduced
              ? undefined
              : { animation: `gallery-photo-in 0.6s cubic-bezier(0.22,1,0.36,1) both`, ["--dir" as string]: direction }
          }
        >
          {!isError ? (
            <Image
              loader={unsplashLoader}
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 768px) 100vw, 78vw"
              quality={72}
              className={cx(
                "select-none object-contain transition-opacity duration-500",
                isLoaded ? "opacity-100" : "opacity-0",
                zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
              )}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transition: dragging ? "none" : "transform 0.45s cubic-bezier(0.22,1,0.36,1), opacity 0.5s ease",
              }}
              draggable={false}
              onLoad={() => setLoadedId(photo.id)}
              onError={() => setErrorId(photo.id)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <p className="font-display text-2xl italic text-[#d8d0be]">
                This photograph could not be loaded.
              </p>
              <button
                type="button"
                onClick={() => {
                  setErrorId(null);
                  setRetryKey((k) => k + 1);
                }}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-[#f8f5ef]/40 px-5 text-[0.68rem] uppercase tracking-[0.24em] transition-colors hover:bg-[#f8f5ef] hover:text-[#090e0d]"
              >
                <RotateCcw size={13} /> Try again
              </button>
            </div>
          )}
          {!isLoaded && !isError && (
            <p className="absolute inset-0 flex items-center justify-center font-display text-xl italic text-[#d8d0be]/70">
              {photo.caption}
            </p>
          )}
        </div>

        {/* Prev / next */}
        {([
          { dir: -1 as const, label: "Previous photograph", Icon: ArrowLeft, side: "left-3 sm:left-6" },
          { dir: 1 as const, label: "Next photograph", Icon: ArrowRight, side: "right-3 sm:right-6" },
        ]).map(({ dir, label, Icon, side }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={() => step(dir)}
            className={cx(
              "absolute top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#f8f5ef]/30 bg-[#090e0d]/40 backdrop-blur-sm transition-colors hover:bg-[#f8f5ef] hover:text-[#090e0d]",
              side,
              chromeCls,
            )}
          >
            <Icon size={16} strokeWidth={1.5} />
          </button>
        ))}
      </div>

      {/* Bottom: counter, caption, zoom */}
      <div className={cx("relative z-20 px-5 sm:px-8", chromeCls)}>
        <div className="mx-auto flex max-w-[1500px] items-end justify-between gap-4 pb-3">
          <p className="font-display text-xl tabular-nums" aria-live="polite">
            {pad2(index + 1)}
            <span className="mx-1 text-[#f8f5ef]/40">/</span>
            <span className="text-[#f8f5ef]/55">{pad2(total)}</span>
          </p>
          <p key={photo.id} className="panel-item min-w-0 flex-1 text-center font-display text-lg italic text-[#d8d0be] sm:text-xl">
            {photo.caption}
          </p>
          <button
            type="button"
            onClick={toggleZoom}
            aria-label={zoom > 1 ? "Reset zoom" : "Zoom photograph"}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#f8f5ef]/30 transition-colors hover:bg-[#f8f5ef] hover:text-[#090e0d]"
          >
            {zoom > 1 ? <Minus size={15} /> : <Plus size={15} />}
          </button>
        </div>

        {/* Categories */}
        <nav aria-label="Gallery categories" className="selector-scroll -mx-5 flex gap-6 overflow-x-auto px-5 pb-3 sm:mx-0 sm:justify-center sm:px-0">
          {galleryCategories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onCategory(c)}
              aria-pressed={category === c}
              className={cx(
                "relative min-h-11 shrink-0 cursor-pointer whitespace-nowrap text-[0.65rem] uppercase tracking-[0.22em] transition-colors",
                category === c ? "text-[#d5be94]" : "text-[#f8f5ef]/55 hover:text-[#f8f5ef]",
              )}
            >
              {c}
              <span
                aria-hidden
                className={cx(
                  "absolute inset-x-0 bottom-1 h-px origin-left bg-[#b69865] transition-transform duration-500",
                  category === c ? "scale-x-100" : "scale-x-0",
                )}
              />
            </button>
          ))}
        </nav>

        {/* Filmstrip */}
        <div
          ref={stripRef}
          className="selector-scroll -mx-5 flex gap-2 overflow-x-auto px-5 pb-5 sm:mx-0 sm:px-0"
          aria-label="Photograph thumbnails"
        >
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              data-active={i === index}
              onClick={() => {
                setDirection(i > index ? 1 : -1);
                onIndex(i);
              }}
              aria-label={`View photograph ${i + 1}: ${p.caption}`}
              aria-current={i === index}
              className={cx(
                "relative h-11 w-14 shrink-0 cursor-pointer overflow-hidden transition-all duration-500 sm:h-[54px] sm:w-20",
                i === index
                  ? "opacity-100 outline outline-1 outline-offset-2 outline-[#d5be94]"
                  : "opacity-45 hover:opacity-80",
              )}
            >
              <Image
                loader={unsplashLoader}
                src={p.thumbnail}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
                style={{ objectPosition: p.objectPosition }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
