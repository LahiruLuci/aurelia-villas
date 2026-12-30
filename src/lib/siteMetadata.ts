import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { heroSlides } from "@/data/heroSlides";

// When launching a real property, replace the demo copy, set SITE_URL to
// the HTTPS origin, then turn off isDemo. Previews remain noindex.
const demo = siteConfig.isDemo;
const origin = demo ? siteConfig.demoUrl : process.env.SITE_URL;
const url = origin ? new URL("/", origin) : undefined;
const index = !demo && url?.protocol === "https:" && process.env.VERCEL_ENV === "production";
const title = demo ? siteConfig.demoTitle : siteConfig.title;
const description = demo
  ? siteConfig.demoDescription
  : siteConfig.description;
const photo = heroSlides[0].image;
const images = [{ url: url ? new URL(photo.src, url).href : photo.src, alt: photo.alt }];

export const homeMetadata: Metadata = {
  title,
  description,
  metadataBase: url,
  alternates: url ? { canonical: url } : undefined,
  robots: { index, follow: index },
  openGraph: {
    title, description, url, images,
    siteName: siteConfig.name,
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description, images },
};

// Describe the website only. The demo has no real lodging, rates or ratings.
export const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: url?.href,
  description,
  inLanguage: "en",
};
