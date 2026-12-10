import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BagReady — Ready for wherever",
  description: "Build visual packing kits for every kind of trip.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
