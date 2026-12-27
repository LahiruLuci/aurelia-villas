"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

let registered = false;

/** Register GSAP plugins exactly once, on the client only. */
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  registered = true;
}

export { gsap, ScrollTrigger, useGSAP };

/** Shared motion language: calm, expensive, precisely timed. */
export const EASE = {
  out: "power3.out",
  soft: "power4.out",
  expo: "expo.out",
  inOut: "power3.inOut",
} as const;
