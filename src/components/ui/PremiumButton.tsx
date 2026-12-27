"use client";

import { ArrowRight } from "lucide-react";
import { MagneticButton } from "./MagneticButton";
import { cx } from "@/lib/utils";

type Variant = "light" | "dark" | "solid";

const styles: Record<Variant, string> = {
  light:
    "btn-fill border-ivory/70 text-ivory hover:text-ocean focus-visible:text-ocean",
  dark: "btn-fill btn-fill-dark border-ocean/60 text-ocean hover:text-ivory focus-visible:text-ivory",
  solid:
    "btn-fill btn-fill-dark border-ocean bg-ocean text-ivory hover:text-ivory",
};

export function PremiumButton({
  children,
  variant = "light",
  className,
  magnetic = true,
  arrow = true,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  magnetic?: boolean;
  arrow?: boolean;
}) {
  const classes = cx(
    "group inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 border px-6 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] transition-colors duration-500 sm:px-7",
    "rounded-[2px]",
    styles[variant],
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <ArrowRight className="btn-arrow h-4 w-4 shrink-0" strokeWidth={1.25} aria-hidden />
      )}
    </>
  );
  if (!magnetic) {
    return (
      <button className={classes} {...props}>
        {content}
      </button>
    );
  }
  return (
    <MagneticButton className={classes} {...props}>
      {content}
    </MagneticButton>
  );
}
