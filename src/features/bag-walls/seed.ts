import type { Bag, BagWall } from "./types";

export const demoWall: BagWall = { id: "demo-wall", slug: "demo", name: "The Demo Household" };

function items(bagId: string, owner: string, names: string[], packedCount = 0) {
  return names.map((name, i) => ({ id: `${bagId}-${i}`, bagId, name, packed: i < packedCount, addedByName: owner }));
}

const seedOwner = "seed-user";

/** Dummy bags for demo mode. No real photos are committed, so pins fall back to emoji art. */
export const seedDemoBags: Bag[] = [
  {
    id: "demo-work",
    wallId: demoWall.id,
    ownerId: seedOwner,
    ownerName: "Sam",
    name: "Office tote",
    occasion: "work",
    emoji: "💼",
    enamelColor: "navy",
    photoUrl: null,
    items: items("demo-work", "Sam", ["Laptop", "Charger", "Badge", "Headphones", "Notebook"], 3),
    createdAt: "2026-12-01T09:00:00.000Z",
    posX: 0.22,
    posY: 0.17,
    rotation: -3,
    z: 1,
    movedByName: null,
  },
  {
    id: "demo-outing",
    wallId: demoWall.id,
    ownerId: seedOwner,
    ownerName: "Priya",
    name: "Brunch crossbody",
    occasion: "outing",
    emoji: "👜",
    enamelColor: "teal",
    photoUrl: null,
    items: items("demo-outing", "Priya", ["Wallet", "Keys", "Sunglasses", "Lip balm"], 4),
    createdAt: "2026-12-02T09:00:00.000Z",
    posX: 0.72,
    posY: 0.2,
    rotation: 4,
    z: 2,
    movedByName: null,
  },
  {
    id: "demo-travel",
    wallId: demoWall.id,
    ownerId: seedOwner,
    ownerName: "Sam",
    name: "Weekend carry-on",
    occasion: "travel",
    emoji: "🧳",
    enamelColor: "indigo",
    photoUrl: null,
    items: items("demo-travel", "Sam", ["Passport", "Adapter", "Toiletries", "Earplugs", "Phone charger", "Neck pillow"], 2),
    createdAt: "2026-12-03T09:00:00.000Z",
    posX: 0.3,
    posY: 0.52,
    rotation: 2,
    z: 3,
    movedByName: null,
  },
  {
    id: "demo-family",
    wallId: demoWall.id,
    ownerId: seedOwner,
    ownerName: "Mum",
    name: "Beach day bag",
    occasion: "family",
    emoji: "🎒",
    enamelColor: "sunset",
    photoUrl: null,
    items: [
      ...items("demo-family", "Mum", ["Sunscreen", "Wipes", "Snacks"], 1),
      { id: "demo-family-dad", bagId: "demo-family", name: "Frisbee", packed: false, addedByName: "Dad" },
      { id: "demo-family-kid", bagId: "demo-family", name: "Bucket & spade", packed: true, addedByName: "Maya" },
    ],
    createdAt: "2026-12-04T09:00:00.000Z",
    posX: 0.7,
    posY: 0.58,
    rotation: -2,
    z: 4,
    movedByName: null,
  },
];
