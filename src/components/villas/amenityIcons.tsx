"use client";

import {
  Bath,
  BedDouble,
  Sunset,
  Trees,
  Umbrella,
  Users,
  Utensils,
  Waves,
  Wifi,
} from "lucide-react";
import type { AmenityIcon as AmenityIconName } from "@/types/villa";

const icons = {
  users: Users,
  bed: BedDouble,
  waves: Waves,
  trees: Trees,
  sunset: Sunset,
  wifi: Wifi,
  bath: Bath,
  utensils: Utensils,
  terrace: Umbrella,
} as const;

export function AmenityIcon({
  name,
  className,
}: {
  name: AmenityIconName;
  className?: string;
}) {
  const Icon = icons[name];
  return <Icon className={className} strokeWidth={1.25} aria-hidden />;
}
