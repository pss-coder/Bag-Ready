import { ImageResponse } from "next/og";
import { fetchWallPreview } from "@/features/bag-walls/wall-preview";

export const alt = "A BagReady wool board covered in bag stickers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fallbackBags = [
  { emoji: "💼", photoUrl: null },
  { emoji: "👜", photoUrl: null },
  { emoji: "🧳", photoUrl: null },
  { emoji: "🎒", photoUrl: null },
];

const tilts = [-6, 4, -3, 5, -4];
const lifts = [0, 30, 8, 36, 12];

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const preview = await fetchWallPreview(slug);
  const bags = preview?.bags.length ? preview.bags.slice(0, 5) : fallbackBags;
  const title = preview?.name ?? "Our bag board";
  const subtitle = preview
    ? `${preview.bagCount} ${preview.bagCount === 1 ? "bag" : "bags"} · ${preview.memberCount} ${preview.memberCount === 1 ? "person" : "people"} on the board`
    : "Snap your bag and stick it on the board";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 28,
          background: "radial-gradient(120% 90% at 50% 0%, #ddd3c4, #cfc3b2 55%, #b8ab98)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 44,
            borderRadius: 28,
            border: "3px dashed rgba(255,250,240,0.75)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 4, color: "#7a6a56" }}>BAGREADY</div>
            <div style={{ fontSize: 70, fontWeight: 800, color: "#2b2622", marginTop: 6, letterSpacing: -2 }}>{title}</div>
            <div style={{ fontSize: 30, color: "#5e5247", marginTop: 6 }}>{subtitle}</div>
          </div>
          <div style={{ display: "flex", gap: 34, alignItems: "flex-end" }}>
            {bags.map((bag, i) => (
              <div
                key={i}
                style={{
                  width: 170,
                  height: 170,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: lifts[i],
                  transform: `rotate(${tilts[i]}deg)`,
                }}
              >
                {bag.photoUrl ? (
                  <img
                    src={bag.photoUrl}
                    width={170}
                    height={170}
                    style={{ objectFit: "contain", filter: "drop-shadow(0 8px 8px rgba(40,28,10,0.35))" }}
                    alt=""
                  />
                ) : (
                  <div
                    style={{
                      width: 150,
                      height: 150,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 40,
                      background: "#fffdf7",
                      boxShadow: "0 8px 14px rgba(40,28,10,0.3)",
                      fontSize: 96,
                    }}
                  >
                    {bag.emoji}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, emoji: "twemoji" },
  );
}
