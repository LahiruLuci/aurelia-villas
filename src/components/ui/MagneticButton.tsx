"use client";

import { useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { gsap, registerGsap } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Subtle magnetic pull (max ~6px) on fine-pointer desktop devices.
 * The real clickable area never moves away from the cursor.
 */
export function MagneticButton({
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || reduced || !window.matchMedia("(pointer: fine)").matches) return;
    registerGsap();
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 12;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
    gsap.to(el, { x, y, duration: 0.5, ease: "power3.out", overwrite: "auto" });
  };
  const onLeave = () => {
    if (!ref.current || reduced) return;
    registerGsap();
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" });
  };

  return (
    <button ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} {...props}>
      {children}
    </button>
  );
}
