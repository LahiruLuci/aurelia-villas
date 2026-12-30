import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cx } from "@/lib/utils";

/** Original minimal emblem: rising sun over an ocean horizon. */
export function BrandMark({ className }: { className?: string }) {
  if (siteConfig.logo) {
    return (
      <Image src={siteConfig.logo} alt="" width={80} height={40} unoptimized
        className={cx("h-4 w-8 object-contain", className)} />
    );
  }
  return (
    <svg
      viewBox="0 0 40 20"
      aria-hidden="true"
      className={cx("h-4 w-8", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M11 15a9 9 0 0 1 18 0" />
      <path d="M2 15h36" strokeLinecap="round" />
      <path d="M9 18.5h22" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cx("flex flex-col items-center text-center", className)}>
      <BrandMark className={compact ? "mb-1 hidden sm:block" : "mb-1.5"} />
      <span
        className={cx(
          "font-display font-medium uppercase leading-none tracking-[0.42em] [text-indent:0.42em]",
          compact
            ? "text-[1.05rem] sm:text-xl"
            : "text-[1.02rem] min-[420px]:text-[1.35rem] sm:text-2xl lg:text-[1.7rem]",
        )}
      >
        {siteConfig.name}
      </span>
      <span
        className={cx(
          "mt-1.5 uppercase leading-none tracking-[0.34em] [text-indent:0.34em] opacity-80",
          compact ? "hidden text-[0.5rem] sm:block" : "hidden text-[0.52rem] min-[420px]:block sm:text-[0.58rem]",
        )}
      >
        {siteConfig.subtitle}
      </span>
    </span>
  );
}
