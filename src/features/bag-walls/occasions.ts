import type { BagOccasion, EnamelColor, PinShape } from "./types";

type OccasionMeta = {
  label: string;
  tagline: string;
  shape: PinShape;
  emoji: string;
  defaultColor: EnamelColor;
  suggestions: string[];
};

/** Everyday contexts a bag is packed for; each mints a differently shaped pin. */
export const occasionMeta: Record<BagOccasion, OccasionMeta> = {
  work: {
    label: "Work",
    tagline: "The bag that goes to the office",
    shape: "shield",
    emoji: "💼",
    defaultColor: "navy",
    suggestions: ["Laptop", "Charger", "Badge", "Headphones", "Notebook", "Water bottle", "Lunch box", "Umbrella"],
  },
  outing: {
    label: "Outing",
    tagline: "Park, café, a day out",
    shape: "arch",
    emoji: "👜",
    defaultColor: "teal",
    suggestions: ["Wallet", "Keys", "Sunglasses", "Lip balm", "Power bank", "Tissues", "Snacks", "Hand cream"],
  },
  travel: {
    label: "Travel",
    tagline: "Trips, flights and weekends away",
    shape: "seal",
    emoji: "🧳",
    defaultColor: "indigo",
    suggestions: ["Passport", "Boarding pass", "Adapter", "Toiletries", "Neck pillow", "Earplugs", "Meds", "Phone charger"],
  },
  family: {
    label: "Family",
    tagline: "One bag, packed by everyone",
    shape: "house",
    emoji: "🎒",
    defaultColor: "sunset",
    suggestions: ["Wipes", "Snacks", "First-aid kit", "Sunscreen", "Spare clothes", "Water bottles", "Hats", "Toys"],
  },
};

export function parseItemNames(text: string): string[] {
  const seen = new Set<string>();
  return text
    .split(/[\n,]/)
    .map((item) => item.trim().replace(/\s+/g, " "))
    .filter((item) => {
      const key = item.toLowerCase();
      if (!item || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
