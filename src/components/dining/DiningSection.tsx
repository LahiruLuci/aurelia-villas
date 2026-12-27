"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Plus } from "lucide-react";
import {
  diningExperiences,
  diningIntro,
  type DiningExperience,
} from "@/data/dining";
import { unsplashLoader } from "@/lib/imageLoader";
import { EASE, gsap, registerGsap } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cx } from "@/lib/utils";
import { DiningMenu } from "./DiningMenu";
import { DiningEnquiry } from "./DiningEnquiry";

/** Original thin-line botanical: a cinnamon/palm frond in champagne. */
function Botanical({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 320"
      fill="none"
      aria-hidden
      className={className}
      stroke="currentColor"
      strokeWidth="1"
    >
      <path className="dining-botanical-path" d="M110 316 C104 220 104 120 116 8" />
      {[
        "M112 262 C70 248 44 220 34 182",
        "M111 262 C152 248 178 220 188 182",
        "M110 208 C72 196 48 170 40 134",
        "M110 208 C150 196 174 170 182 134",
        "M110 154 C78 144 58 122 50 92",
        "M110 154 C144 144 164 122 172 92",
        "M112 104 C86 96 70 78 64 54",
        "M112 104 C140 96 156 78 162 54",
        "M114 58 C96 50 86 36 82 18",
        "M114 58 C134 50 144 36 148 18",
      ].map((d) => (
        <path key={d} className="dining-botanical-path" d={d} />
      ))}
    </svg>
  );
}

/**
 * Phase 05 — THE ART OF DINING. Deep-evergreen editorial section after the
 * day-to-night experience: asymmetric intro photography, an editorial
 * accordion with synchronised photograph transitions, a parchment sample
 * menu and a private dining enquiry. Natural scrolling only — no pinning.
 */
export function DiningSection({
  onOverlayChange,
}: {
  onOverlayChange: (open: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuCategory, setMenuCategory] = useState("breakfast");
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryExperience, setEnquiryExperience] = useState(
    "private-candlelit-dinner",
  );
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const prevActive = useRef(0);
  const firstRender = useRef(true);

  useEffect(() => {
    onOverlayChange(menuOpen || enquiryOpen);
  }, [menuOpen, enquiryOpen, onOverlayChange]);

  /* Direct #dining entry: pinned sections above change page height after
     load, so re-anchor once layout settles. */
  useEffect(() => {
    if (window.location.hash !== "#dining") return;
    const t = window.setTimeout(() => {
      sectionRef.current?.scrollIntoView({
        behavior: "instant" as ScrollBehavior,
      });
    }, 650);
    return () => window.clearTimeout(t);
  }, []);

  const openMenu = useCallback((categoryId = "breakfast") => {
    setMenuCategory(categoryId);
    setEnquiryOpen(false);
    setMenuOpen(true);
  }, []);

  const openEnquiry = useCallback((experienceId = "private-candlelit-dinner") => {
    setEnquiryExperience(experienceId);
    setMenuOpen(false);
    setEnquiryOpen(true);
  }, []);

  const runAction = useCallback(
    (exp: DiningExperience) => {
      if (exp.action.kind === "menu") openMenu(exp.action.categoryId);
      else openEnquiry(exp.action.experienceId);
    },
    [openMenu, openEnquiry],
  );

  /* Preload + decode experience photographs before they are revealed. */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        diningExperiences.forEach((exp) => {
          const img = new window.Image();
          img.src = unsplashLoader({ src: exp.image, width: 1400, quality: 80 });
          img.decode?.().catch(() => undefined);
        });
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  /* Entrance, parallax and botanical stroke-draw, scoped to this section. */
  useEffect(() => {
    registerGsap();
    const section = sectionRef.current;
    if (!section || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".dining-line > span",
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.15,
          ease: EASE.expo,
          stagger: 0.12,
          scrollTrigger: { trigger: ".dining-intro", start: "top 76%", once: true },
        },
      );
      gsap.fromTo(
        ".dining-fade",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: EASE.out,
          stagger: 0.1,
          scrollTrigger: { trigger: ".dining-intro", start: "top 76%", once: true },
        },
      );
      gsap.fromTo(
        ".dining-intro-photo",
        { clipPath: "inset(12% 8% 12% 8%)", opacity: 0.4 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 1.4,
          ease: EASE.inOut,
          scrollTrigger: { trigger: ".dining-intro", start: "top 72%", once: true },
        },
      );
      gsap.fromTo(
        ".dining-detail-photo",
        { y: 44, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          delay: 0.25,
          ease: EASE.out,
          scrollTrigger: { trigger: ".dining-intro", start: "top 72%", once: true },
        },
      );
      /* Subtle photographic depth while scrolling through the intro. */
      gsap.fromTo(
        ".dining-intro-photo img",
        { yPercent: -3.5, scale: 1.09 },
        {
          yPercent: 3.5,
          scale: 1.09,
          ease: "none",
          scrollTrigger: {
            trigger: ".dining-intro",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
      gsap.fromTo(
        ".dining-detail-photo",
        { y: 26 },
        {
          y: -26,
          ease: "none",
          scrollTrigger: {
            trigger: ".dining-intro",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
      const paths = section.querySelectorAll<SVGPathElement>(
        ".dining-botanical-path",
      );
      paths.forEach((path) => {
        const len = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 1.8,
            ease: EASE.out,
            scrollTrigger: { trigger: ".dining-intro", start: "top 70%", once: true },
          },
        );
      });
      gsap.fromTo(
        ".dining-row",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: EASE.out,
          stagger: 0.12,
          scrollTrigger: {
            trigger: ".dining-experiences",
            start: "top 78%",
            once: true,
          },
        },
      );
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  /* Synchronised photograph curtain transition on selection change. */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      prevActive.current = active;
      return;
    }
    const from = prevActive.current;
    prevActive.current = active;
    const layers = layerRefs.current;
    const incoming = layers[active];
    const outgoing = layers[from];
    if (!incoming) return;
    layers.forEach((layer, i) => {
      if (!layer) return;
      gsap.killTweensOf(layer);
      const img = layer.querySelector("img");
      if (img) gsap.killTweensOf(img);
      if (i !== active && i !== from) {
        gsap.set(layer, { zIndex: 0, clipPath: "inset(0% 0% 0% 0%)" });
      }
    });
    if (reduced || from === active) {
      layers.forEach((layer, i) => {
        if (layer)
          gsap.set(layer, {
            zIndex: i === active ? 2 : 0,
            clipPath: "inset(0% 0% 0% 0%)",
          });
      });
      return;
    }
    if (outgoing) {
      gsap.set(outgoing, { zIndex: 1, clipPath: "inset(0% 0% 0% 0%)" });
      const outImg = outgoing.querySelector("img");
      if (outImg)
        gsap.to(outImg, { scale: 1.035, duration: 1.15, ease: EASE.inOut });
    }
    gsap.set(incoming, { zIndex: 2, clipPath: "inset(100% 0% 0% 0%)" });
    const inImg = incoming.querySelector("img");
    if (inImg) gsap.set(inImg, { scale: 1.07 });
    gsap.to(incoming, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.15,
      ease: EASE.inOut,
    });
    if (inImg)
      gsap.to(inImg, { scale: 1, duration: 1.3, ease: EASE.soft });
  }, [active, reduced]);

  const selectExperience = (index: number) => {
    setActive(index);
    /* On mobile keep the selected heading in view after expansion. */
    if (window.innerWidth < 1024) {
      window.setTimeout(() => {
        const row = rowRefs.current[index];
        if (!row) return;
        const rect = row.getBoundingClientRect();
        const navH = 84;
        if (rect.top < navH || rect.top > window.innerHeight * 0.55) {
          window.scrollBy({ top: rect.top - navH - 12, behavior: "smooth" });
        }
      }, 680);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="dining"
      aria-label="The art of dining"
      className="relative overflow-hidden bg-evergreen text-ivory"
    >
      {/* Soft blend from the nighttime scene above */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#101d32]/70 via-evergreen/40 to-transparent"
      />
      <Botanical className="pointer-events-none absolute -right-8 top-24 hidden h-[26rem] text-gold/25 lg:block" />

      <div className="relative px-[var(--page-pad)] pb-24 pt-24 md:pb-32 md:pt-36">
        <div className="mx-auto max-w-[1600px]">
          {/* ---------- Introduction ---------- */}
          <div className="dining-intro flex flex-col lg:grid lg:grid-cols-12 lg:gap-x-10">
            <div className="lg:col-span-6 lg:pr-8 lg:pt-10">
              <p className="dining-fade label-caps flex items-center gap-4 text-gold">
                <span className="h-px w-12 bg-gold/70" aria-hidden />
                {diningIntro.label}
              </p>
              <h2 className="mt-7 font-display font-light leading-[1.0] tracking-[-0.015em] text-[clamp(2.9rem,12.5vw,3.75rem)] md:text-[clamp(3.75rem,7vw,5.4rem)] lg:text-[clamp(4.6rem,5.6vw,7.25rem)]">
                <span className="line-mask dining-line">
                  <span>{diningIntro.heading}</span>
                </span>
                <span className="line-mask dining-line">
                  <span>{diningIntro.headingSecond}</span>
                </span>
                <span className="line-mask dining-line">
                  <span className="italic text-gold-light">
                    {diningIntro.italicPhrase}
                  </span>
                </span>
              </h2>
              <p className="dining-fade mt-7 max-w-[480px] text-[15px] leading-[1.85] text-[#d8d0be] md:text-[17px]">
                {diningIntro.description}
              </p>
            </div>

            {/* Asymmetric photography */}
            <div className="relative mt-12 lg:col-span-6 lg:row-span-2 lg:mt-0">
              <figure className="dining-intro-photo relative ml-auto aspect-[4/5] w-full overflow-hidden sm:w-[78%] lg:w-[74%]">
                <Image
                  src={diningIntro.image}
                  alt={diningIntro.imageAlt}
                  fill
                  loader={unsplashLoader}
                  sizes="(max-width: 1023px) 92vw, 38vw"
                  className="object-cover"
                  style={{ objectPosition: diningIntro.imagePosition }}
                />
              </figure>
              <figure className="dining-detail-photo absolute -bottom-10 left-0 aspect-[3/2] w-[58%] overflow-hidden shadow-2xl shadow-black/50 sm:w-[46%] lg:-bottom-14 lg:w-[52%]">
                <Image
                  src={diningIntro.detailImage}
                  alt={diningIntro.detailAlt}
                  fill
                  loader={unsplashLoader}
                  sizes="(max-width: 1023px) 55vw, 26vw"
                  className="object-cover"
                  style={{ objectPosition: diningIntro.detailPosition }}
                />
              </figure>
              <figcaption className="dining-fade mt-16 text-right text-xs italic tracking-wide text-[#d8d0be]/70 lg:mt-20">
                {diningIntro.caption}
              </figcaption>
            </div>

            <div className="dining-fade mt-10 flex flex-wrap items-center gap-5 lg:col-span-6 lg:mt-12 lg:self-start">
              <button
                type="button"
                onClick={() => openMenu("breakfast")}
                className="btn-fill group inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-[2px] border border-gold/80 px-7 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory transition-colors duration-500 hover:text-evergreen focus-visible:text-evergreen"
              >
                Explore the Menu
                <ArrowRight className="btn-arrow h-4 w-4" strokeWidth={1.25} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => openEnquiry()}
                className="link-line inline-flex min-h-12 cursor-pointer items-center gap-2 px-1 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory/85 transition-colors hover:text-ivory"
              >
                Enquire About Dining
                <ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden />
              </button>
            </div>
          </div>

          {/* ---------- Interactive experiences ---------- */}
          <div className="dining-experiences mt-28 grid gap-12 md:mt-36 lg:grid-cols-[52%_48%] lg:gap-16">
            {/* Desktop synchronised photograph */}
            <div className="relative hidden lg:block">
              <div className="sticky top-28 aspect-[4/3] overflow-hidden bg-forest">
                {diningExperiences.map((exp, i) => (
                  <div
                    key={exp.id}
                    ref={(el) => {
                      layerRefs.current[i] = el;
                    }}
                    className="absolute inset-0 overflow-hidden"
                    style={{ zIndex: i === 0 ? 2 : 0 }}
                    aria-hidden={i !== active}
                  >
                    <Image
                      src={exp.image}
                      alt={i === active ? exp.imageAlt : ""}
                      fill
                      loader={unsplashLoader}
                      sizes="50vw"
                      className="object-cover saturate-[0.92] will-change-transform"
                      style={{ objectPosition: exp.imagePosition, filter: exp.imageFilter }}
                    />
                  </div>
                ))}
                <p className="absolute bottom-5 left-6 z-[3] text-xs uppercase tracking-[0.28em] text-ivory/90 [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]">
                  {diningExperiences[active].number} —{" "}
                  {diningExperiences[active].category}
                </p>
              </div>
            </div>

            {/* Editorial accordion */}
            <div>
              {diningExperiences.map((exp, i) => {
                const expanded = i === active;
                return (
                  <div
                    key={exp.id}
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    className={cx(
                      "dining-row border-t border-ivory/15",
                      i === diningExperiences.length - 1 &&
                        "border-b border-ivory/15",
                    )}
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={`dining-panel-${exp.id}`}
                        id={`dining-button-${exp.id}`}
                        onClick={() => selectExperience(i)}
                        className="group flex min-h-12 w-full cursor-pointer items-center gap-5 py-6 text-left sm:gap-7 sm:py-7"
                      >
                        <span
                          className={cx(
                            "text-xs font-medium tracking-[0.3em] transition-colors duration-500",
                            expanded ? "text-gold" : "text-ivory/40",
                          )}
                        >
                          {exp.number}
                        </span>
                        <span
                          className={cx(
                            "flex-1 font-display text-[2rem] font-light leading-[1.05] transition-all duration-500 group-hover:translate-x-1.5 sm:text-4xl lg:text-[clamp(2.4rem,3.4vw,3.6rem)]",
                            expanded ? "text-ivory" : "text-ivory/55 group-hover:text-ivory/85",
                          )}
                        >
                          {exp.name}
                        </span>
                        <Plus
                          aria-hidden
                          strokeWidth={1.25}
                          className={cx(
                            "h-6 w-6 shrink-0 transition-all duration-500",
                            expanded
                              ? "rotate-45 text-gold"
                              : "text-ivory/50 group-hover:text-ivory",
                          )}
                        />
                      </button>
                    </h3>
                    <span
                      aria-hidden
                      className={cx(
                        "block h-px origin-left bg-gold/70 transition-transform duration-700",
                        expanded ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                    <div
                      id={`dining-panel-${exp.id}`}
                      role="region"
                      aria-labelledby={`dining-button-${exp.id}`}
                      className="grid transition-[grid-template-rows] duration-[650ms] ease-[cubic-bezier(0.65,0,0.25,1)]"
                      style={{
                        gridTemplateRows: expanded ? "1fr" : "0fr",
                      }}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <div className="pb-9 pl-0 pr-1 pt-2 sm:pl-[3.4rem]">
                          {/* Mobile photograph inside the selected chapter */}
                          <figure className="relative mb-7 aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:hidden">
                            <Image
                              src={exp.mobileImage}
                              alt={exp.imageAlt}
                              fill
                              loader={unsplashLoader}
                              sizes="92vw"
                              className="object-cover"
                              style={{ objectPosition: exp.imagePosition, filter: exp.imageFilter }}
                            />
                          </figure>
                          <p className="label-caps !text-[0.62rem] text-gold">
                            {exp.category}
                          </p>
                          <p className="mt-3 font-display text-2xl font-light italic text-gold-light">
                            {exp.phrase}
                          </p>
                          <p className="mt-4 max-w-[520px] text-[15px] leading-[1.85] text-[#d8d0be] md:text-base">
                            {exp.description}
                          </p>
                          <ul className="mt-6 grid max-w-[520px] grid-cols-1 gap-x-8 gap-y-2.5 min-[480px]:grid-cols-2">
                            {exp.highlights.map((h) => (
                              <li
                                key={h}
                                className="flex items-baseline gap-3 text-sm text-ivory/80"
                              >
                                <span
                                  aria-hidden
                                  className="h-px w-4 shrink-0 translate-y-[-3px] bg-gold/70"
                                />
                                {h}
                              </li>
                            ))}
                          </ul>
                          <button
                            type="button"
                            onClick={() => runAction(exp)}
                            className="link-line mt-8 inline-flex min-h-12 cursor-pointer items-center gap-2 py-2 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:text-gold-light"
                          >
                            {exp.action.label}
                            <ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <DiningMenu
        open={menuOpen}
        categoryId={menuCategory}
        onCategoryChange={setMenuCategory}
        onClose={() => setMenuOpen(false)}
        onEnquire={() => openEnquiry()}
      />
      <DiningEnquiry
        open={enquiryOpen}
        initialExperienceId={enquiryExperience}
        onClose={() => setEnquiryOpen(false)}
      />
    </section>
  );
}
