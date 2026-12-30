"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Mail, MessageCircle, Phone } from "lucide-react";
import { hasContact } from "@/config/navigation";
import { siteConfig, sections } from "@/config/site";
import { BrandMark } from "@/components/ui/BrandLogo";
import { gsap, registerGsap, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cx } from "@/lib/utils";

/* Brand icons drawn inline (lucide no longer ships brand marks). */
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" className={className} aria-hidden>
      <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H6.5v3H9v9h3v-9h2.6l.4-3H12V6.8c0-.5.4-.8.9-.8H15Z" />
    </svg>
  );
}

const discoverLinks = ([
  { label: "Our Villas", target: "villas" },
  { label: "Dining", target: "dining" },
  { label: "Wellness", target: "wellness" },
  { label: "Experiences", target: "experiences" },
  { label: "Gallery", target: "gallery" },
] as const).filter(({ target }) => sections[target]);

/**
 * Phase 10 — signature luxury footer. Only configured contact/social
 * details render; in demonstration mode the Connect column is omitted
 * rather than filled with invented details or dead links.
 */
export function Footer({ onReserve }: { onReserve: () => void }) {
  const reduced = useReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setYear(new Date().getFullYear()), 0);
    return () => clearTimeout(t);
  }, []);

  const scrollToId = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
  };

  useGSAP(
    () => {
      registerGsap();
      if (reduced || !footerRef.current) return;
      const trigger = { trigger: footerRef.current, start: "top 82%", once: true };
      gsap.fromTo(
        "[data-footer-divider]",
        { scaleX: 0 },
        { scaleX: 1, duration: 1.15, ease: "power3.out", scrollTrigger: trigger },
      );
      gsap.fromTo(
        "[data-footer-col]",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: trigger,
        },
      );
      gsap.fromTo(
        "[data-footer-letter]",
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 1.45,
          ease: "power4.out",
          stagger: 0.07,
          scrollTrigger: { trigger: "[data-footer-wordmark]", start: "top 94%", once: true },
        },
      );
      gsap.fromTo(
        "[data-footer-legal]",
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-footer-legal]", start: "top 98%", once: true },
        },
      );
    },
    { scope: footerRef, dependencies: [reduced] },
  );

  /* Champagne light passing over the embossed wordmark (hover devices). */
  const onWordmarkPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse" || !wordmarkRef.current) return;
    const rect = wordmarkRef.current.getBoundingClientRect();
    wordmarkRef.current.style.setProperty(
      "--mx",
      `${((e.clientX - rect.left) / rect.width) * 100}%`,
    );
    wordmarkRef.current.style.setProperty(
      "--my",
      `${((e.clientY - rect.top) / rect.height) * 100}%`,
    );
    wordmarkRef.current.style.setProperty("--glow", "1");
  };

  const linkCls =
    "group inline-flex min-h-11 items-center gap-2 text-[0.95rem] text-ivory/80 transition-all duration-300 hover:translate-x-[3px] hover:text-gold-light focus-visible:text-gold-light";
  const headingCls = "label-caps !text-[0.66rem] text-gold";

  const { email, phoneDisplay, whatsappNumber } = siteConfig.contact as Record<string, string>;
  const { instagram, facebook } = siteConfig.social as Record<string, string>;
  const hasConnect = Boolean(email || phoneDisplay || whatsappNumber || instagram || facebook);

  const planLinks: { label: string; action: () => void }[] = [
    ...(sections.booking ? [{ label: siteConfig.isDemo && !hasContact ? "Plan a Stay · Demo" : "Reserve a Stay", action: onReserve }] : []),
    ...(sections.location ? [
      { label: "Getting Here", action: () => scrollToId("location") },
      { label: "Private Transfers", action: () => scrollToId("location") },
    ] : []),
    ...(hasContact ? [{ label: "Contact Us", action: () => document.getElementById("connect")?.focus() }] : []),
  ];

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative overflow-hidden bg-[#071b19] text-ivory"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto max-w-[1600px] px-[var(--page-pad)] pt-16 sm:pt-20">
        <div
          data-footer-divider
          className="h-px origin-left bg-gradient-to-r from-gold/70 via-[#354b43] to-transparent"
          aria-hidden
        />

        <div
          className={cx(
            "grid gap-12 py-14 sm:py-16 md:grid-cols-2",
            hasConnect ? "lg:grid-cols-[1.6fr_1fr_1fr_1fr]" : "lg:grid-cols-[1.8fr_1fr_1fr]",
          )}
        >
          <div data-footer-col>
            <BrandMark className="h-5 w-10 text-gold-light" />
            <p className="mt-4 font-display text-2xl font-medium uppercase leading-none tracking-[0.42em]">
              {siteConfig.name}
            </p>
            <p className="mt-2 text-[0.58rem] uppercase tracking-[0.34em] text-ivory/60">
              {siteConfig.subtitle}
            </p>
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-ivory/70">
              {siteConfig.footer.statement}
            </p>
            <p className="label-caps mt-6 !text-[0.62rem] text-gold-light/80">
              {siteConfig.footer.locationLabel}
            </p>
          </div>

          {discoverLinks.length > 0 && (
            <nav data-footer-col aria-label="Discover">
              <h3 className={headingCls}>Discover</h3>
              <ul className="mt-4">
                {discoverLinks.map((link) => (
                  <li key={link.target}>
                    <button type="button" onClick={() => scrollToId(link.target)} className={cx(linkCls, "link-line cursor-pointer")}>
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {planLinks.length > 0 && (
            <nav data-footer-col aria-label="Plan your stay">
              <h3 className={headingCls}>Plan Your Stay</h3>
              <ul className="mt-4">
                {planLinks.map((link) => (
                  <li key={link.label}>
                    <button type="button" onClick={link.action} className={cx(linkCls, "link-line cursor-pointer")}>
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {hasConnect && (
            <div data-footer-col>
              <h3 id="connect" tabIndex={-1} className={headingCls}>Connect</h3>
              <ul className="mt-4">
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className={linkCls}>
                      <Mail className="h-[1.1rem] w-[1.1rem] text-gold" strokeWidth={1.25} aria-hidden />
                      {email}
                    </a>
                  </li>
                )}
                {phoneDisplay && (
                  <li>
                    <a href={`tel:${phoneDisplay.replace(/[^\d+]/g, "")}`} className={linkCls}>
                      <Phone className="h-[1.1rem] w-[1.1rem] text-gold" strokeWidth={1.25} aria-hidden />
                      {phoneDisplay}
                    </a>
                  </li>
                )}
                {whatsappNumber && (
                  <li>
                    <a
                      href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkCls}
                    >
                      <MessageCircle className="h-[1.1rem] w-[1.1rem] text-gold" strokeWidth={1.25} aria-hidden />
                      WhatsApp
                    </a>
                  </li>
                )}
                {instagram && (
                  <li>
                    <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label={`${siteConfig.brand} on Instagram`} className={linkCls}>
                      <InstagramIcon className="h-[1.1rem] w-[1.1rem] text-gold" aria-hidden />
                      Instagram
                    </a>
                  </li>
                )}
                {facebook && (
                  <li>
                    <a href={facebook} target="_blank" rel="noopener noreferrer" aria-label={`${siteConfig.brand} on Facebook`} className={linkCls}>
                      <FacebookIcon className="h-[1.1rem] w-[1.1rem] text-gold" aria-hidden />
                      Facebook
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Oversized signature wordmark */}
        <div
          data-footer-wordmark
          ref={wordmarkRef}
          aria-hidden="true"
          onPointerMove={onWordmarkPointer}
          onPointerLeave={() => wordmarkRef.current?.style.setProperty("--glow", "0")}
          className="footer-wordmark relative select-none overflow-hidden text-center font-display font-light uppercase leading-[0.95]"
        >
          {siteConfig.name.split("").map((letter, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom">
              <span data-footer-letter className="inline-block">
                {letter}
              </span>
            </span>
          ))}
          {/* Champagne light overlay, clipped to the letterforms. */}
          <span aria-hidden className="footer-wordmark-glow">
            {siteConfig.name}
          </span>
        </div>
        <span className="sr-only">{siteConfig.name} {siteConfig.subtitle}</span>

        <div
          data-footer-legal
          className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-[#354b43] py-7"
        >
          <p className="text-xs leading-relaxed text-ivory/55">
            © {year ?? ""} {siteConfig.fullName} · {siteConfig.location}
            {siteConfig.footer.privacyUrl && (
              <>
                {" · "}
                <a href={siteConfig.footer.privacyUrl} className="underline-offset-4 hover:text-gold-light hover:underline">
                  Privacy Policy
                </a>
              </>
            )}
            {siteConfig.footer.termsUrl && (
              <>
                {" · "}
                <a href={siteConfig.footer.termsUrl} className="underline-offset-4 hover:text-gold-light hover:underline">
                  Terms &amp; Conditions
                </a>
              </>
            )}
            {siteConfig.footer.developerCredit && <> · {siteConfig.footer.developerCredit}</>}
          </p>
          <button
            type="button"
            onClick={() =>
              scrollToId("main-content")
            }
            className="group inline-flex min-h-11 cursor-pointer items-center gap-3 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ivory/75 transition-colors hover:text-gold-light"
          >
            Back to the beginning
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/30 transition-colors group-hover:border-gold">
              <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" strokeWidth={1.25} aria-hidden />
            </span>
          </button>
        </div>

        {siteConfig.isDemo && (
          <p className="max-w-3xl pb-9 text-[0.8rem] leading-relaxed text-ivory/50">
            {siteConfig.footer.disclosure}
          </p>
        )}
      </div>
    </footer>
  );
}
