import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "BagReady — Pack in. Stick it. Forget it.",
  description: "Snap your bag, add what's inside and build a shared wall of ready-to-go kits for work, outings, travel and family.",
  appleWebApp: { capable: true, title: "BagReady", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#d6cbbb" },
    { media: "(prefers-color-scheme: dark)", color: "#3b3632" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
