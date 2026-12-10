import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "BagReady — Pack in. Stick it. Forget it.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const sticker = await readFile(join(process.cwd(), "public", "demo", "my-bag-sticker.png"));
  const stickerSrc = `data:image/png;base64,${sticker.toString("base64")}`;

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
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 56px",
            borderRadius: 28,
            border: "3px dashed rgba(255,250,240,0.75)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 4, color: "#7a6a56" }}>BAGREADY</div>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 800, color: "#2b2622", lineHeight: 1.05, marginTop: 12 }}>
              <span>Pack in.</span>
              <span>Stick it.</span>
              <span>Forget it.</span>
            </div>
            <div style={{ fontSize: 28, color: "#5e5247", marginTop: 18, maxWidth: 560 }}>
              Snap your bag, list what&apos;s inside, share the board.
            </div>
          </div>
          <img src={stickerSrc} width={430} height={400} style={{ objectFit: "contain", transform: "rotate(-6deg)" }} alt="" />
        </div>
      </div>
    ),
    size,
  );
}
