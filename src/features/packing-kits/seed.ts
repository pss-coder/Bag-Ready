import type { PackingKit } from "./types";

function items(kitId: string, names: string[], packedCount = 0) {
  return names.map((name, index) => ({ id: `${kitId}-item-${index}`, name, packed: index < packedCount }));
}

/** Dummy data shown until Supabase is connected. */
export const seedPackingKits: PackingKit[] = [
  {
    id: "kit-beach",
    name: "Beach weekend",
    travelOccasion: "Beach",
    emoji: "🏖️",
    magnetColor: "orange",
    tilt: -2,
    items: items("kit-beach", ["Sunglasses", "SPF 50", "Linen shirt", "Swimwear", "Beach towel", "Paperback"], 4),
    createdAt: "2026-11-02T09:00:00.000Z",
  },
  {
    id: "kit-cabin",
    name: "Cabin escape",
    travelOccasion: "Mountains",
    emoji: "🏔️",
    magnetColor: "teal",
    tilt: 1.5,
    items: items("kit-cabin", ["Fleece", "Hiking socks", "Headlamp", "Thermos", "Rain shell", "Trail shoes"], 2),
    createdAt: "2026-11-05T09:00:00.000Z",
  },
  {
    id: "kit-city",
    name: "Lisbon city break",
    travelOccasion: "City",
    emoji: "📷",
    magnetColor: "indigo",
    tilt: 2.5,
    items: items("kit-city", ["Camera", "Crossbody bag", "Walking shoes", "Power bank", "Notebook"], 5),
    createdAt: "2026-11-11T09:00:00.000Z",
  },
  {
    id: "kit-work",
    name: "Client offsite",
    travelOccasion: "Business",
    emoji: "💼",
    magnetColor: "green",
    tilt: -1,
    items: items("kit-work", ["Laptop", "Charger", "Blazer", "Badge", "Business cards", "Noise-cancelling headphones"], 1),
    createdAt: "2026-11-20T09:00:00.000Z",
  },
  {
    id: "kit-festival",
    name: "Summer festival",
    travelOccasion: "Festival",
    emoji: "🎪",
    magnetColor: "pink",
    tilt: 1,
    items: items("kit-festival", ["Wristband", "Earplugs", "Bucket hat", "Refillable bottle", "Glitter"]),
    createdAt: "2026-11-28T09:00:00.000Z",
  },
  {
    id: "kit-camping",
    name: "Lake camping",
    travelOccasion: "Camping",
    emoji: "⛺️",
    magnetColor: "yellow",
    tilt: -2.5,
    items: items("kit-camping", ["Tent", "Sleeping bag", "Camp stove", "Bug spray", "First-aid kit", "Lantern", "Marshmallows"], 3),
    createdAt: "2026-12-03T09:00:00.000Z",
  },
];
