import { ImageResponse } from "next/og";
import { fetchWallPreview } from "@/features/bag-walls/wall-preview";

export const alt = "A BagReady fridge covered in enamel bag pins";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const enamel: Record<string, string> = {
  indigo: "#34419a",
  teal: "#1f7f7c",
  red: "#b3322f",
  green: "#2f6b3a",
  navy: "#1f2f5c",
  plum: "#6b2f63",
  sunset: "#d0632b",
};

const fallbackBags = [
  { occasion: "work", enamelColor: "navy", emoji: "💼", photoUrl: null },
  { occasion: "outing", enamelColor: "teal", emoji: "👜", photoUrl: null },
  { occasion: "travel", enamelColor: "indigo", emoji: "🧳", photoUrl: null },
  { occasion: "family", enamelColor: "sunset", emoji: "🎒", photoUrl: null },
] as const;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const preview = await fetchWallPreview(slug);
  const bags = preview?.bags.length ? preview.bags.slice(0, 5) : fallbackBags;
  const title = preview?.name ?? "Our bag wall";
  const subtitle = preview
    ? `${preview.bagCount} ${preview.bagCount === 1 ? "bag" : "bags"} · ${preview.memberCount} ${preview.memberCount === 1 ? "person" : "people"} on the fridge`
    : "Snap your bag and stick it on the fridge";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(180deg, #f7f7f5 0%, #e4e5e3 55%, #d5d7d4 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 4, color: "#8a8f8a" }}>BAGREADY</div>
          <div style={{ fontSize: 72, fontWeight: 800, color: "#111", marginTop: 8, letterSpacing: -2 }}>{title}</div>
          <div style={{ fontSize: 32, color: "#6b706b", marginTop: 8 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", gap: 28, alignItems: "flex-end" }}>
          {bags.map((bag, i) => (
            <div
              key={i}
              style={{
                width: 180,
                height: 196,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: bag.occasion === "outing" ? "90px 90px 20px 20px" : bag.occasion === "travel" ? 98 : 28,
                background: "linear-gradient(135deg, #fff4b8 0%, #e9c25c 25%, #a87a22 50%, #f6dc85 70%, #6e4f17 100%)",
                boxShadow: "0 12px 24px rgba(40,25,0,0.35)",
                transform: `rotate(${[-4, 3, -2, 4, -3][i]}deg)`,
              }}
            >
              <div
                style={{
                  width: 150,
                  height: 166,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: bag.occasion === "outing" ? "75px 75px 14px 14px" : bag.occasion === "travel" ? 83 : 20,
                  background: enamel[bag.enamelColor] ?? "#34419a",
                  fontSize: 84,
                }}
              >
                {bag.photoUrl ? (
                  <img src={bag.photoUrl} width={120} height={120} style={{ objectFit: "contain" }} alt="" />
                ) : (
                  bag.emoji
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, emoji: "twemoji" },
  );
}
