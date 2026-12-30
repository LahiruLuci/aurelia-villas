"use client";
import { siteConfig } from "@/config/site";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { gsap, registerGsap, useGSAP } from "@/lib/animations";
import {
  arrivalPoints,
  bearingDeg,
  MAP_VIEWBOX,
  project,
  propertyLocation,
  routePath,
  SRI_LANKA_MAIN_PATH,
  SRI_LANKA_PATHS,
  type ArrivalPoint,
} from "@/data/locations";
import { directionsUrl } from "@/lib/directions";
import { unsplashLoader } from "@/lib/imageLoader";
import { TransferEnquiry } from "./TransferEnquiry";

registerGsap();

const DEST = project(propertyLocation.illustrativeRegion);

function Compass({ bearing, reduced }: { bearing: number; reduced: boolean }) {
  const needleRef = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!needleRef.current) return;
    if (reduced) {
      gsap.set(needleRef.current, { rotation: bearing, transformOrigin: "50% 50%" });
    } else {
      gsap.to(needleRef.current, {
        rotation: bearing,
        duration: 1.1,
        ease: "power3.out",
        transformOrigin: "50% 50%",
      });
    }
  }, [bearing, reduced]);
  const ticks = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg
      viewBox="0 0 100 100"
      className="loc-compass h-16 w-16 md:h-[110px] md:w-[110px]"
      role="img"
      aria-label="Decorative compass rose, north at the top"
    >
      <circle cx="50" cy="50" r="47" fill="none" stroke="#647D6C" strokeWidth="0.7" opacity="0.55" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#647D6C" strokeWidth="0.5" opacity="0.4" />
      {ticks.map((a) => (
        <line
          key={a}
          x1="50" y1={a % 90 === 0 ? 5 : 8} x2="50" y2="12"
          stroke="#647D6C" strokeWidth={a % 90 === 0 ? 1 : 0.5} opacity="0.7"
          transform={`rotate(${a} 50 50)`}
        />
      ))}
      <text x="50" y="24" textAnchor="middle" fontSize="9" fill="#102C2C" fontFamily="var(--font-manrope), sans-serif" letterSpacing="1">N</text>
      <text x="50" y="84" textAnchor="middle" fontSize="7" fill="#536B5E" fontFamily="var(--font-manrope), sans-serif">S</text>
      <text x="80" y="53" textAnchor="middle" fontSize="7" fill="#536B5E" fontFamily="var(--font-manrope), sans-serif">E</text>
      <text x="20" y="53" textAnchor="middle" fontSize="7" fill="#536B5E" fontFamily="var(--font-manrope), sans-serif">W</text>
      <g ref={needleRef}>
        <polygon points="50,26 54,50 50,46 46,50" fill="#AE8952" />
        <polygon points="50,74 54,50 50,54 46,50" fill="#647D6C" opacity="0.75" />
      </g>
      <circle cx="50" cy="50" r="2.4" fill="#102C2C" />
    </svg>
  );
}

export function LocationSection({
  onOverlayChange,
}: {
  onOverlayChange?: (open: boolean) => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const enteredRef = useRef(false);
  const routeTween = useRef<gsap.core.Tween | null>(null);
  const [selectedId, setSelectedId] = useState("airport");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferPickup, setTransferPickup] = useState("airport");
  const reduced = useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const selected =
    arrivalPoints.find((p) => p.id === selectedId) ?? arrivalPoints[0];
  const directions = directionsUrl(selected);

  useEffect(() => onOverlayChange?.(transferOpen), [transferOpen, onOverlayChange]);

  const animateRoute = useCallback(
    (point: ArrivalPoint, instant = false) => {
      const path = routeRef.current;
      const dot = dotRef.current;
      if (!path || !dot) return;
      routeTween.current?.kill();
      path.setAttribute("d", routePath(point));
      const len = path.getTotalLength();
      const place = (t: number) => {
        const pt = path.getPointAtLength(len * t);
        dot.setAttribute("cx", String(pt.x));
        dot.setAttribute("cy", String(pt.y));
      };
      if (instant) {
        path.style.strokeDasharray = "none";
        path.style.strokeDashoffset = "0";
        place(1);
        return;
      }
      path.style.strokeDasharray = String(len);
      path.style.strokeDashoffset = String(len);
      place(0);
      const state = { t: 0 };
      routeTween.current = gsap.to(state, {
        t: 1,
        duration: 1.9,
        ease: "power2.inOut",
        onUpdate: () => {
          path.style.strokeDashoffset = String(len * (1 - state.t));
          place(state.t);
        },
        onComplete: () => {
          path.style.strokeDasharray = "none";
          place(1);
        },
      });
    },
    [],
  );

  const select = useCallback(
    (point: ArrivalPoint) => {
      setSelectedId(point.id);
      setDropdownOpen(false);
      if (enteredRef.current) animateRoute(point, reduced);
    },
    [animateRoute, reduced],
  );

  /* Entrance choreography — once. */
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        enteredRef.current = true;
        gsap.set(root.querySelectorAll(".loc-fade,.loc-marker,.loc-label"), { opacity: 1 });
        animateRoute(selected, true);
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const coast = root.querySelector<SVGPathElement>(".loc-coast");
        const land = root.querySelectorAll(".loc-land");
        const contours = root.querySelectorAll(".loc-contour");
        gsap.set(root.querySelectorAll(".loc-fade"), { opacity: 0, y: 22 });
        gsap.set(root.querySelectorAll(".loc-head-line > span"), { yPercent: 112 });
        gsap.set(root.querySelectorAll(".loc-marker,.loc-label"), { opacity: 0 });
        gsap.set(land, { opacity: 0 });
        gsap.set(contours, { opacity: 0 });
        if (coast) {
          const len = coast.getTotalLength();
          coast.style.strokeDasharray = String(len);
          coast.style.strokeDashoffset = String(len);
        }
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top 68%", once: true },
          onStart: () => {
            enteredRef.current = true;
          },
        });
        if (coast)
          tl.to(coast, {
            strokeDashoffset: 0,
            duration: 1.9,
            ease: "power2.inOut",
          }, 0);
        tl.to(land, { opacity: 1, duration: 1, ease: "power2.out" }, 0.7)
          .to(contours, { opacity: 1, duration: 0.9, stagger: 0.15 }, 1.0)
          .to(root.querySelectorAll(".loc-head-line > span"), {
            yPercent: 0, duration: 1.05, stagger: 0.12, ease: "power4.out",
          }, 0.25)
          .to(root.querySelectorAll(".loc-fade"), {
            opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out",
          }, 0.55)
          .to(root.querySelectorAll(".loc-marker"), {
            opacity: 1, duration: 0.55, stagger: 0.09, ease: "power2.out",
          }, 1.15)
          .to(root.querySelectorAll(".loc-label"), {
            opacity: 1, duration: 0.6, stagger: 0.06,
          }, 1.3)
          .fromTo(root.querySelector(".loc-compass"),
            { rotation: -24, opacity: 0 },
            { rotation: 0, opacity: 1, duration: 1.4, ease: "power3.out" }, 0.9)
          .call(() => animateRoute(selected), undefined, 1.35);
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  /* Photo mask transition on selection change. */
  const photoRef = useRef<HTMLDivElement>(null);
  const firstPhoto = useRef(true);
  useEffect(() => {
    if (firstPhoto.current) {
      firstPhoto.current = false;
      return;
    }
    if (reduced || !photoRef.current) return;
    gsap.fromTo(
      photoRef.current,
      { clipPath: "inset(0 0 0 100%)" },
      { clipPath: "inset(0 0 0 0%)", duration: 0.85, ease: "power3.out" },
    );
    const img = photoRef.current.querySelector("img");
    if (img) gsap.fromTo(img, { scale: 1.07 }, { scale: 1, duration: 0.95, ease: "power3.out" });
  }, [selectedId, reduced]);

  const openTransfer = (pickupId: string) => {
    setTransferPickup(pickupId);
    setDropdownOpen(false);
    setTransferOpen(true);
  };

  const onDropdownKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setDropdownOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const idx = arrivalPoints.findIndex((p) => p.id === selectedId);
      const next =
        arrivalPoints[
          (idx + (e.key === "ArrowDown" ? 1 : -1) + arrivalPoints.length) %
            arrivalPoints.length
        ];
      select(next);
    }
  };

  return (
    <section
      ref={rootRef}
      id="location"
      aria-label={`The journey to ${siteConfig.brand} — location and arrival`}
      className="relative overflow-hidden bg-[#F3EFE5] text-ocean"
    >
      <div className="mx-auto grid max-w-[1550px] grid-cols-1 gap-10 px-[var(--page-pad)] py-20 md:py-28 lg:grid-cols-[55%_45%] lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:gap-y-0">
        {/* Map */}
        <div className="relative order-2 lg:order-none lg:row-span-2">
          <div className="relative mx-auto max-w-[560px] lg:max-w-none">
            <svg
              viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
              className="block h-auto w-full max-md:max-h-[460px]"
              role="img"
              aria-label={`Illustrated map of Sri Lanka showing arrival points and an illustrative journey route to the ${siteConfig.region.toLowerCase()}`}
            >
              <defs>
                <clipPath id="loc-land-clip">
                  {SRI_LANKA_PATHS.map((d, i) => (
                    <path key={i} d={d} />
                  ))}
                </clipPath>
              </defs>
              <text
                x="462" y="452" transform="rotate(-38 462 452)"
                className="loc-ocean-label"
                fill="#647D6C" opacity="0.65"
                fontFamily="var(--font-cormorant), Georgia, serif"
                fontStyle="italic" letterSpacing="3"
              >
                Indian Ocean
              </text>
              {SRI_LANKA_PATHS.map((d, i) => (
                <path key={i} d={d} className="loc-land" fill="#CBD4C3" />
              ))}
              <g clipPath="url(#loc-land-clip)" fill="none" stroke="#647D6C">
                {[0.93, 0.86, 0.78].map((s, i) => (
                  <path
                    key={s}
                    d={SRI_LANKA_MAIN_PATH}
                    className="loc-contour"
                    strokeWidth="0.7"
                    opacity={0.2 - i * 0.05}
                    transform={`translate(${260 * (1 - s)} ${330 * (1 - s)}) scale(${s})`}
                  />
                ))}
              </g>
              <path
                d={SRI_LANKA_MAIN_PATH}
                className="loc-coast"
                fill="none"
                stroke="#647D6C"
                strokeWidth="1.6"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {/* Southern coastal region highlight */}
              <ellipse
                cx={DEST.x} cy={DEST.y} rx="46" ry="17"
                fill="#AE8952" opacity="0.18" className="loc-label"
              />
              <path
                ref={routeRef}
                d={routePath(selected)}
                fill="none"
                stroke="#AE8952"
                strokeWidth="2.6"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                aria-hidden="true"
              />
              <circle ref={dotRef} r="4" fill="#AE8952" stroke="#F8F5EF" strokeWidth="1.6" aria-hidden="true" />
              {/* Leader lines + labels */}
              {arrivalPoints.map((p) => {
                const m = project(p.coordinates);
                const lx = p.label.anchor === "end" ? p.label.x + 4 : p.label.x - 4;
                return (
                  <g key={p.id} className="loc-label">
                    <line
                      x1={m.x} y1={m.y} x2={lx} y2={p.label.y - 3}
                      stroke="#647D6C" strokeWidth="0.7" opacity="0.65"
                    />
                    <text
                      x={p.label.x} y={p.label.y}
                      textAnchor={p.label.anchor}
                      className="loc-map-label"
                      fill={p.id === selectedId ? "#102C2C" : "#536B5E"}
                      fontWeight={p.id === selectedId ? 600 : 500}
                      fontFamily="var(--font-manrope), sans-serif"
                      letterSpacing="1.2"
                    >
                      {p.id === "airport" ? (
                        <>
                          <tspan x={p.label.x} dy="-7" className="max-md:hidden">INTERNATIONAL</tspan>
                          <tspan x={p.label.x} dy="14">AIRPORT</tspan>
                        </>
                      ) : (
                        p.shortName.toUpperCase()
                      )}
                    </text>
                  </g>
                );
              })}
              <g className="loc-label">
                <line x1={DEST.x} y1={DEST.y - 8} x2={DEST.x} y2="584" stroke="#AE8952" strokeWidth="0.8" />
                <text
                  x={DEST.x} y="576" textAnchor="middle"
                  className="loc-map-label"
                  fill="#102C2C" fontWeight="600"
                  fontFamily="var(--font-manrope), sans-serif" letterSpacing="2"
                >
                  {siteConfig.name}
                </text>
                <text
                  x={DEST.x} y="562" textAnchor="middle"
                  className="loc-map-sub"
                  fill="#536B5E"
                  fontFamily="var(--font-cormorant), Georgia, serif"
                  fontStyle="italic"
                >
                  {siteConfig.region}
                </text>
              </g>
            </svg>

            {/* Interactive markers (HTML overlay for real touch targets) */}
            {arrivalPoints.map((p) => {
              const m = project(p.coordinates);
              const active = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => select(p)}
                  aria-label={`Arriving from ${p.name}`}
                  aria-pressed={active}
                  title={p.name}
                  className="loc-marker group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center max-md:pointer-events-none"
                  style={{
                    left: `${(m.x / MAP_VIEWBOX.width) * 100}%`,
                    top: `${(m.y / MAP_VIEWBOX.height) * 100}%`,
                  }}
                >
                  <span
                    className={`block rounded-full border-2 border-[#F8F5EF] shadow-sm transition-all duration-300 group-hover:scale-125 ${
                      active
                        ? "h-[18px] w-[18px] bg-[#AE8952] ring-4 ring-[#AE8952]/30"
                        : "h-[13px] w-[13px] bg-[#102C2C] ring-2 ring-[#102C2C]/20"
                    }`}
                  />
                </button>
              );
            })}
            {/* Destination emblem */}
            <div
              aria-hidden="true"
              className="loc-marker pointer-events-none absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#102C2C] ring-2 ring-[#D5BE94]"
              style={{
                left: `${(DEST.x / MAP_VIEWBOX.width) * 100}%`,
                top: `${(DEST.y / MAP_VIEWBOX.height) * 100}%`,
              }}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#D5BE94" strokeWidth="1.4">
                <path d="M4 16a8 8 0 0 1 16 0" />
                <line x1="2" y1="19" x2="22" y2="19" />
                <line x1="12" y1="4" x2="12" y2="7" />
              </svg>
              {!reduced && (
                <span className="absolute inset-0 animate-ping rounded-full ring-2 ring-[#AE8952]/40 [animation-duration:2.6s]" />
              )}
            </div>
            <div className="absolute right-0 top-2 md:right-4 md:top-6">
              <Compass
                bearing={bearingDeg(selected.coordinates, propertyLocation.illustrativeRegion)}
                reduced={reduced}
              />
            </div>
          </div>
          <p className="loc-fade mt-4 text-center text-[11px] uppercase tracking-[0.18em] text-ocean/75 lg:text-left">
            {siteConfig.isDemo ? "Illustrative location for this demonstration · Illustrative journey route" : "Illustrative journey route"}
          </p>
        </div>

        {/* Editorial introduction */}
        <div className="order-1 lg:order-none lg:pl-8">
          <p className="loc-fade text-[11px] font-medium uppercase tracking-[0.24em] text-gold-deep">
            Find Your Way
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.75rem,6vw,6.5rem)] font-light leading-[1.02]">
            <span className="loc-head-line block overflow-hidden pb-1">
              <span className="block">Your journey</span>
            </span>
            <span className="loc-head-line block overflow-hidden pb-2">
              <span className="block italic text-[#536B5E]">begins here.</span>
            </span>
          </h2>
          <p className="loc-fade mt-4 max-w-md text-base leading-[1.75] text-[#56615A] md:text-[17px]">
            {siteConfig.arrivalCopy}
          </p>
          <button
            type="button"
            onClick={() =>
              document.getElementById("loc-selector")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" })
            }
            className="loc-fade group mt-6 inline-flex min-h-11 items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-ocean underline decoration-[#AE8952] underline-offset-8 transition hover:decoration-ocean"
          >
            Plan Your Arrival
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </button>

        </div>

        {/* Arrival selection + information */}
        <div className="order-3 lg:order-none lg:pl-8">
          <div id="loc-selector" className="loc-fade relative z-40 mt-2 lg:mt-12">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-ocean/75">
              Arriving From
            </p>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((o) => !o)}
              onKeyDown={onDropdownKey}
              className="mt-1 flex min-h-12 w-full items-center justify-between border-b border-ocean/35 py-2 text-left font-display text-2xl font-light text-ocean transition-colors hover:border-[#AE8952] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AE8952] md:text-[28px]"
            >
              {selected.name}
              <ChevronDown
                size={19}
                strokeWidth={1.5}
                className={`shrink-0 text-gold-deep transition-transform duration-300 ${dropdownOpen ? "rotate-180" : ""}`}
              />
            </button>
            {dropdownOpen && (
              <>
                <button
                  type="button" aria-label="Close arrival selector"
                  className="fixed inset-0 z-30 cursor-default bg-[#091C1B]/35 md:hidden"
                  onClick={() => setDropdownOpen(false)}
                />
                <ul
                  role="listbox"
                  aria-label="Arrival points"
                  className="z-40 overflow-hidden bg-[#F8F5EF] shadow-xl max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:rounded-t-2xl max-md:pb-[env(safe-area-inset-bottom)] md:absolute md:inset-x-0 md:top-full md:border md:border-[#D5CEBD]"
                >
                  {arrivalPoints.map((p) => (
                    <li key={p.id} role="option" aria-selected={p.id === selectedId}>
                      <button
                        type="button"
                        onClick={() => select(p)}
                        className={`flex min-h-12 w-full items-center justify-between px-5 py-3 text-left text-[15px] transition hover:bg-[#E9EEE9] focus-visible:bg-[#E9EEE9] focus-visible:outline-none ${
                          p.id === selectedId ? "font-semibold text-ocean" : "text-[#56615A]"
                        }`}
                      >
                        {p.name}
                        {p.id === selectedId && <span className="h-1.5 w-1.5 rounded-full bg-[#AE8952]" />}
                      </button>
                    </li>
                  ))}
                  <li className="md:hidden">
                    <button
                      type="button"
                      onClick={() => openTransfer("other")}
                      className="flex min-h-12 w-full items-center px-5 py-3 text-left text-[15px] text-[#56615A] transition hover:bg-[#E9EEE9]"
                    >
                      Other — arrange a transfer
                    </button>
                  </li>
                </ul>
              </>
            )}
          </div>

          <div className="loc-fade mt-8" aria-live="polite">
            <h3 className="font-display text-3xl font-light italic text-[#536B5E]">
              {selected.journeyTitle}
            </h3>
            <p className="mt-2 max-w-md text-[15px] leading-[1.75] text-[#56615A]">
              {selected.description}
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-5 border-y border-[#D5CEBD] py-5">
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-ocean/75">
                  Travel time
                </dt>
                <dd className="mt-1.5 text-[15px] text-ocean">
                  {selected.verifiedDurationMinutes
                    ? `${Math.floor(selected.verifiedDurationMinutes / 60)}h ${selected.verifiedDurationMinutes % 60}m`
                    : "Confirmed when planning your journey."}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-ocean/75">
                  Transfer options
                </dt>
                <dd className="mt-1.5 text-[15px] text-ocean">Available on request.</dd>
              </div>
            </dl>
          </div>

          <figure className="loc-fade mt-7">
            <div ref={photoRef} className="relative aspect-[3/2] overflow-hidden">
              <Image
                loader={unsplashLoader}
                key={selected.id}
                src={selected.image}
                alt={selected.imageAlt}
                fill
                sizes="(max-width: 1024px) 92vw, 42vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2.5 font-display text-[17px] italic text-[#536B5E]">
              {selected.imageCaption}
            </figcaption>
          </figure>

          <div className="loc-fade mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => openTransfer(selected.id)}
              className="group inline-flex min-h-12 items-center gap-2.5 bg-ocean px-7 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory transition hover:bg-[#1C3B37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AE8952]"
            >
              Arrange a Private Transfer
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            {directions && (
              <a
                href={directions}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-12 items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-ocean underline decoration-[#AE8952] underline-offset-8"
              >
                Get Directions
                <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
          </div>
          <p className="loc-fade mt-5 font-display text-lg italic text-[#536B5E]">
            The journey is part of the experience.
          </p>
        </div>
      </div>

      {transferOpen && (
      <TransferEnquiry
        open={transferOpen}
        initialPickupId={transferPickup}
        onClose={() => setTransferOpen(false)}
      />
      )}
    </section>
  );
}
