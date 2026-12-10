export const travelOccasions = [
  "Beach",
  "Mountains",
  "City",
  "Business",
  "Festival",
  "Camping",
  "Weekend",
] as const;

export type TravelOccasion = (typeof travelOccasions)[number];

export const magnetColors = ["red", "orange", "yellow", "green", "teal", "indigo", "pink"] as const;

export type MagnetColor = (typeof magnetColors)[number];

export type BagItem = {
  id: string;
  name: string;
  packed: boolean;
};

export type PackingKit = {
  id: string;
  name: string;
  travelOccasion: TravelOccasion;
  emoji: string;
  magnetColor: MagnetColor;
  /** Degrees of rotation so each magnet looks hand-placed. */
  tilt: number;
  items: BagItem[];
  createdAt: string;
};

export type NewPackingKit = Pick<PackingKit, "name" | "travelOccasion" | "emoji" | "magnetColor"> & {
  itemNames: string[];
};
