"use client";
import { siteConfig } from "@/config/site";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, LayoutGrid, Maximize2 } from "lucide-react";
import {
  featuredPhotos,
  galleryPhotos,
  mobilePhotoIds,
  type GalleryCategory,
  type GalleryPhoto,
} from "@/data/gallery";
import { unsplashLoader } from "@/lib/imageLoader";
import { cx } from "@/lib/utils";
import { gsap, registerGsap, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { GalleryViewer } from "./GalleryViewer";

interface FlipState {
  photo: GalleryPhoto;
  rect: { left: number; top: number; width: number; height: number };
  phase: "in" | "out";
}

const DEPTH_SCROLL = [22, 38, 55];
const DEPTH_POINTER = [6, 10, 16];

function containRect(photo: GalleryPhoto) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxW = Math.min(vw * 0.86, 1400);
  const maxH = vh * 0.58;
  const width = Math.min(maxW, maxH * photo.ratio);
  const height = width / photo.ratio;
  return {
    left: (vw - width) / 2,
    top: vh * 0.15 + (maxH - height) / 2,
    width,
    height,
  };
}

export function GallerySection({
  onOverlayChange,
}: {
  onOverlayChange: (open: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const [category, setCategory] = useState<GalleryCategory>("All Moments");
  const [currentId, setCurrentId] = useState(featuredPhotos[0].id);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [closing, setClosing] = useState(false);
  const [flip, setFlip] = useState<FlipState | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const scrollYRef = useRef(0);
  const pointerSetters = useRef<Array<{ x: (v: number) => void; y: (v: number) => void; depth: number }>>([]);

  const filtered = useMemo(
    () =>
      category === "All Moments"
        ? galleryPhotos
        : galleryPhotos.filter((p) => p.category === category),
    [category],
  );
  const index = Math.max(0, filtered.findIndex((p) => p.id === currentId));

  useEffect(() => {
    onOverlayChange(viewerOpen);
  }, [viewerOpen, onOverlayChange]);

  /* Direct #gallery loads: re-anchor after pinned sections above settle. */
  useEffect(() => {
    if (window.location.hash !== "#gallery") return;
    const t = setTimeout(() => {
      rootRef.current?.scrollIntoView({
        behavior: "instant" as ScrollBehavior,
        block: "start",
      });
    }, 900);
    return () => clearTimeout(t);
  }, []);

  const openPhoto = useCallback(
    (photo: GalleryPhoto, el: HTMLElement | null) => {
      triggerRef.current = el;
      scrollYRef.current = window.scrollY;
      setCategory("All Moments");
      setCurrentId(photo.id);
      setClosing(false);
      setViewerOpen(true);
      if (reduced || !el) {
        setRevealed(true);
        setFlip(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setRevealed(false);
      setFlip({
        photo,
        rect: { left: r.left, top: r.top, width: r.width, height: r.height },
        phase: "in",
      });
    },
    [reduced],
  );

  const finishClose = useCallback(() => {
    setViewerOpen(false);
    setFlip(null);
    setClosing(false);
    setRevealed(false);
    window.scrollTo({ top: scrollYRef.current, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() =>
      triggerRef.current?.focus?.({ preventScroll: true }),
    );
  }, []);

  const closeViewer = useCallback(() => {
    if (closing) return;
    const photo = galleryPhotos.find((p) => p.id === currentId) ?? featuredPhotos[0];
    if (reduced) {
      finishClose();
      return;
    }
    /* Return to the visible preview of the current photograph, if any. */
    const candidates = rootRef.current?.querySelectorAll<HTMLElement>(
      `[data-gallery-photo="${photo.id}"]`,
    );
    let target: HTMLElement | null = null;
    candidates?.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.bottom > 0 && r.top < window.innerHeight) target = el;
    });
    setClosing(true);
    setRevealed(false);
    if (target) {
      triggerRef.current = target;
      const r = (target as HTMLElement).getBoundingClientRect();
      setFlip({
        photo,
        rect: { left: r.left, top: r.top, width: r.width, height: r.height },
        phase: "out",
      });
    } else {
      setTimeout(finishClose, 380);
    }
  }, [closing, currentId, reduced, finishClose]);

  /* FLIP expansion / return animation. */
  useEffect(() => {
    if (!flip || !flipRef.current) return;
    registerGsap();
    const layer = flipRef.current;
    if (flip.phase === "in") {
      const to = containRect(flip.photo);
      gsap.fromTo(
        layer,
        { ...flip.rect, opacity: 1 },
        {
          ...to,
          duration: 0.95,
          ease: "power3.inOut",
          onComplete: () => {
            setRevealed(true);
            gsap.to(layer, {
              opacity: 0,
              duration: 0.3,
              delay: 0.05,
              onComplete: () => setFlip(null),
            });
          },
        },
      );
    } else {
      const from = containRect(flip.photo);
      gsap.fromTo(
        layer,
        { ...from, opacity: 1 },
        {
          ...flip.rect,
          duration: 0.75,
          ease: "power3.inOut",
          onComplete: finishClose,
        },
      );
    }
  }, [flip, finishClose]);

  const onCategory = useCallback(
    (c: GalleryCategory) => {
      setCategory(c);
      const list =
        c === "All Moments"
          ? galleryPhotos
          : galleryPhotos.filter((p) => p.category === c);
      if (!list.some((p) => p.id === currentId) && list[0]) {
        setCurrentId(list[0].id);
      }
    },
    [currentId],
  );

  const onIndex = useCallback(
    (i: number) => {
      const p = filtered[i];
      if (p) setCurrentId(p.id);
    },
    [filtered],
  );

  /* Entrance, scroll parallax, pointer parallax, View cursor. */
  useGSAP(
    () => {
      if (reduced || !rootRef.current) return;
      registerGsap();
      const root = rootRef.current;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const photos = gsap.utils.toArray<HTMLElement>(".g-photo", root);
        gsap.set(".g-line", { scaleX: 0 });
        gsap.set(".g-fade", { opacity: 0, y: 18 });
        gsap.set(".g-head-line > span", { yPercent: 112 });
        photos.forEach((el, i) => {
          gsap.set(el.querySelector(".g-reveal"), {
            clipPath: "inset(14% 0% 14% 0%)",
            opacity: 0,
            y: i % 2 ? 36 : -28,
          });
          gsap.set(el.querySelector(".g-img"), { scale: 1.1 });
        });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top 68%", once: true },
          defaults: { ease: "power3.out" },
        });
        tl.to(".g-line", { scaleX: 1, duration: 1.1, ease: "expo.out" }, 0)
          .to(".g-label", { opacity: 1, y: 0, duration: 0.7 }, 0.15)
          .to(".g-head-line > span", { yPercent: 0, duration: 1.1, stagger: 0.14, ease: "power4.out" }, 0.25);
        photos.forEach((el, i) => {
          tl.to(
            el.querySelector(".g-reveal"),
            { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, y: 0, duration: 1.25 },
            0.45 + i * 0.11,
          ).to(el.querySelector(".g-img"), { scale: 1, duration: 1.4 }, 0.45 + i * 0.11);
        });
        tl.to(".g-desc, .g-action, .g-hint", { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 1.05);

        /* Scroll parallax by depth group. */
        photos.forEach((el) => {
          const depth = Number(el.dataset.depth ?? 2);
          const px = DEPTH_SCROLL[depth - 1];
          gsap.fromTo(
            el.querySelector(".g-scroll"),
            { y: -px / 2 },
            {
              y: px / 2,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.set(".g-m-fade", { opacity: 0, y: 22 });
        gsap.to(".g-m-fade", {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: { trigger: root, start: "top 75%", once: true },
        });
        gsap.utils.toArray<HTMLElement>(".g-m-photo", root).forEach((el, i) => {
          gsap.fromTo(
            el,
            { y: i % 2 ? 14 : -8 },
            {
              y: i % 2 ? -10 : 8,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  /* Pointer parallax + View cursor (hover-capable desktop only). */
  useEffect(() => {
    if (reduced || !rootRef.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches)
      return;
    registerGsap();
    const root = rootRef.current;
    const wrappers = Array.from(root.querySelectorAll<HTMLElement>(".g-pointer"));
    pointerSetters.current = wrappers.map((el) => ({
      x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
      y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
      depth: Number(el.dataset.depth ?? 2),
    }));
    const cursor = cursorRef.current;
    const cxTo = cursor ? gsap.quickTo(cursor, "x", { duration: 0.4, ease: "power3" }) : null;
    const cyTo = cursor ? gsap.quickTo(cursor, "y", { duration: 0.4, ease: "power3" }) : null;
    const move = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      pointerSetters.current.forEach((s) => {
        const max = DEPTH_POINTER[s.depth - 1];
        s.x(nx * max);
        s.y(ny * max * 0.7);
      });
      cxTo?.(e.clientX);
      cyTo?.(e.clientY);
    };
    const leave = () => {
      pointerSetters.current.forEach((s) => {
        s.x(0);
        s.y(0);
      });
    };
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, [reduced]);

  const showCursor = (show: boolean) => {
    const cursor = cursorRef.current;
    if (!cursor || reduced) return;
    gsap.to(cursor, {
      opacity: show ? 1 : 0,
      scale: show ? 1 : 0.7,
      duration: 0.35,
      ease: "power3.out",
    });
  };

  const heading = (mobile: boolean) => (
    <>
      <p className={cx("label-caps text-[#d5be94]", mobile ? "g-m-fade" : "g-fade g-label")}>
        The {siteConfig.brand} Gallery
      </p>
      <h2
        className={cx(
          "font-display font-light text-[#f8f5ef]",
          mobile && "g-m-fade mt-4 text-[clamp(2.75rem,13vw,4rem)] leading-[1.02]",
        )}
        style={
          mobile
            ? undefined
            : { fontSize: "clamp(4.2rem, 6.4vw, 7.75rem)", lineHeight: 0.98 }
        }
      >
        {mobile ? (
          <>
            A collection
            <span className="block italic text-[#d5be94]">of moments.</span>
          </>
        ) : (
          <>
            <span className="g-head-line line-mask">
              <span>A collection</span>
            </span>
            <span className="g-head-line line-mask">
              <span className="italic text-[#d5be94]">of moments.</span>
            </span>
          </>
        )}
      </h2>
      <p
        className={cx(
          "text-[#d8d0be]",
          mobile ? "g-m-fade mt-4 text-[0.95rem]" : "g-fade g-desc mx-auto mt-6 max-w-sm text-base leading-relaxed",
        )}
      >
        Some places are better felt than described.
      </p>
    </>
  );

  const viewAllButton = (mobile: boolean) => (
    <button
      type="button"
      onClick={(e) => openPhoto(featuredPhotos[0], e.currentTarget)}
      className={cx(
        "group inline-flex min-h-12 cursor-pointer items-center gap-3 border border-[#f8f5ef]/35 px-7 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-[#f8f5ef] transition-colors hover:bg-[#f8f5ef] hover:text-[#091c1b]",
        mobile ? "g-m-fade mt-8" : "g-fade g-action pointer-events-auto mt-9",
      )}
    >
      <LayoutGrid size={14} strokeWidth={1.5} />
      View Full Gallery
      <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </button>
  );

  const mobilePhotos = mobilePhotoIds
    .map((id) => galleryPhotos.find((p) => p.id === id)!)
    .filter(Boolean);

  const mobileButton = (photo: GalleryPhoto, className: string, sizes: string) => (
    <button
      key={photo.id}
      type="button"
      data-gallery-photo={photo.id}
      onClick={(e) => openPhoto(photo, e.currentTarget)}
      aria-label={`View photograph: ${photo.caption} (${photo.category})`}
      className={cx("g-m-photo group relative block cursor-pointer overflow-hidden text-left", className)}
    >
      <Image
        loader={unsplashLoader}
        src={photo.mobileSrc}
        alt={photo.alt}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-700 group-active:scale-[1.03]"
        style={{ objectPosition: photo.objectPosition }}
      />
      <span className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#f8f5ef]/50 bg-[#091c1b]/35 text-[#f8f5ef] backdrop-blur-sm">
        <Maximize2 size={12} />
      </span>
      <span className="absolute bottom-3 left-3 text-[0.58rem] uppercase tracking-[0.22em] text-[#f8f5ef]/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
        {photo.category}
      </span>
    </button>
  );

  return (
    <section
      ref={rootRef}
      id="gallery"
      aria-label={`The ${siteConfig.brand} Gallery`}
      className="relative overflow-hidden bg-[#091c1b] text-[#f8f5ef]"
    >
      {/* ——— Desktop floating exhibition ——— */}
      <div className="relative mx-auto hidden h-[118svh] max-h-[1350px] min-h-[860px] w-full max-w-[2560px] lg:block">
        <span aria-hidden className="g-line absolute left-1/2 top-[16%] h-px w-24 origin-center bg-[#b69865]/70" style={{ transform: "translateX(-50%)" }} />
        {featuredPhotos.map((photo) => (
          <button
            key={photo.id}
            type="button"
            data-gallery-photo={photo.id}
            data-depth={photo.depth}
            onClick={(e) => openPhoto(photo, e.currentTarget)}
            onMouseEnter={() => showCursor(true)}
            onMouseLeave={() => showCursor(false)}
            aria-label={`View photograph: ${photo.caption} (${photo.category})`}
            className="g-photo group absolute z-[2] block cursor-pointer text-left"
            style={{
              left: photo.placement!.left,
              top: photo.placement!.top,
              width: photo.placement!.width,
              maxWidth: "560px",
            }}
          >
            <span className="g-scroll block will-change-transform">
              <span className="g-pointer block will-change-transform" data-depth={photo.depth}>
                <span
                  className="g-reveal relative block overflow-hidden"
                  style={{ aspectRatio: photo.placement!.aspect }}
                >
                  <span className="g-img absolute inset-0 block will-change-transform">
                    <Image
                      loader={unsplashLoader}
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 1440px) 28vw, 560px"
                      className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.045] group-focus-visible:scale-[1.045]"
                      style={{ objectPosition: photo.objectPosition }}
                    />
                  </span>
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#091c1b]/75 to-transparent px-4 pb-3.5 pt-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <span className="text-[0.6rem] uppercase tracking-[0.24em] text-[#f8f5ef]">
                      {photo.category}
                    </span>
                    <span className="h-px w-10 origin-right scale-x-0 bg-[#d5be94] transition-transform duration-500 group-hover:scale-x-100" />
                  </span>
                </span>
              </span>
            </span>
          </button>
        ))}

        {/* Central protected typography */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 w-[36%] max-w-[620px] -translate-x-1/2 -translate-y-1/2 text-center">
          {heading(false)}
          {viewAllButton(false)}
          <p className="g-fade g-hint mt-6 text-[0.62rem] uppercase tracking-[0.26em] text-[#d8d0be]/60">
            Select a photograph to explore
          </p>
        </div>

        {/* View cursor */}
        <div
          ref={cursorRef}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-[80] flex h-[78px] w-[78px] items-center justify-center rounded-full border border-[#f8f5ef]/60 bg-[#0b211f]/55 text-[0.62rem] uppercase tracking-[0.22em] text-[#f8f5ef] opacity-0 backdrop-blur-sm"
          style={{ marginLeft: -39, marginTop: -39 }}
        >
          View
        </div>
      </div>

      {/* ——— Mobile / tablet magazine composition ——— */}
      <div className="mx-auto max-w-[820px] px-6 py-20 sm:px-10 lg:hidden">
        {heading(true)}
        <div className="mt-10 grid grid-cols-5 gap-3">
          {mobileButton(mobilePhotos[0], "col-span-3 aspect-[3/4]", "58vw")}
          <div className="col-span-2 grid gap-3">
            {mobileButton(mobilePhotos[1], "aspect-[4/3.1]", "38vw")}
            {mobileButton(mobilePhotos[2], "aspect-[4/3.1]", "38vw")}
          </div>
          {mobileButton(mobilePhotos[3], "col-span-5 aspect-[16/10]", "92vw")}
          {mobileButton(mobilePhotos[4], "col-span-2 aspect-[3/4]", "38vw")}
          {mobileButton(mobilePhotos[5], "col-span-3 mt-6 aspect-[4/3.4]", "58vw")}
        </div>
        <div className="text-center">
          {viewAllButton(true)}
          <p className="g-m-fade mt-5 text-[0.62rem] uppercase tracking-[0.26em] text-[#d8d0be]/60">
            Tap a photograph to explore
          </p>
        </div>
      </div>

      {/* ——— Full-screen viewer + FLIP layer ——— */}
      {viewerOpen && (
        <div
          className={cx(
            "fixed inset-0 z-[90] transition-opacity duration-[380ms]",
            closing && !flip ? "opacity-0" : "opacity-100",
          )}
          style={{ animation: reduced ? undefined : "gallery-bg-in 0.55s ease both" }}
        >
          <GalleryViewer
            photos={filtered}
            index={index}
            category={category}
            revealed={revealed}
            reduced={reduced}
            onCategory={onCategory}
            onIndex={onIndex}
            onClose={closeViewer}
          />
        </div>
      )}
      {flip && (
        <div
          ref={flipRef}
          aria-hidden
          className="pointer-events-none fixed z-[95] overflow-hidden"
          style={{ ...flip.rect }}
        >
          <Image
            loader={unsplashLoader}
            src={flip.photo.src}
            alt=""
            fill
            sizes="60vw"
            quality={72}
            className="object-cover"
            style={{ objectPosition: flip.photo.objectPosition }}
          />
        </div>
      )}
    </section>
  );
}
