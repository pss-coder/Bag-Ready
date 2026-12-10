import type { MagnetColor } from "./types";

/** Pastel card background + saturated iOS system color for the magnet pin. */
export const magnetStyles: Record<MagnetColor, { card: string; pin: string; label: string }> = {
  red: { card: "bg-magnet-red", pin: "text-[#ff3b30]", label: "Red" },
  orange: { card: "bg-magnet-orange", pin: "text-[#ff9500]", label: "Orange" },
  yellow: { card: "bg-magnet-yellow", pin: "text-[#ffcc00]", label: "Yellow" },
  green: { card: "bg-magnet-green", pin: "text-[#34c759]", label: "Green" },
  teal: { card: "bg-magnet-teal", pin: "text-[#30b0c7]", label: "Teal" },
  indigo: { card: "bg-magnet-indigo", pin: "text-[#5856d6]", label: "Indigo" },
  pink: { card: "bg-magnet-pink", pin: "text-[#ff2d55]", label: "Pink" },
};
