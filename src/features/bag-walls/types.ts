export const bagOccasions = ["work", "outing", "travel", "family"] as const;
export type BagOccasion = (typeof bagOccasions)[number];

export const enamelColors = ["indigo", "teal", "red", "green", "navy", "plum", "sunset"] as const;
export type EnamelColor = (typeof enamelColors)[number];

export type PinShape = "shield" | "arch" | "seal" | "house";

export type BagWall = {
  id: string;
  slug: string;
  name: string;
};

export type WallMember = {
  userId: string;
  displayName: string;
};

export type BagItem = {
  id: string;
  bagId: string;
  name: string;
  packed: boolean;
  addedByName: string | null;
};

export type Bag = {
  id: string;
  wallId: string;
  ownerId: string;
  ownerName: string;
  name: string;
  occasion: BagOccasion;
  emoji: string;
  enamelColor: EnamelColor;
  /** Displayable URL for the cut-out bag photo (signed URL, object URL or data URL). */
  photoUrl: string | null;
  items: BagItem[];
  createdAt: string;
};

export type NewBag = {
  name: string;
  occasion: BagOccasion;
  emoji: string;
  enamelColor: EnamelColor;
  /** Transparent PNG of the cut-out bag. */
  photo: Blob | null;
  itemNames: string[];
};

export type WallSnapshot = {
  wall: BagWall;
  bags: Bag[];
  members: WallMember[];
  currentUserId: string;
};
