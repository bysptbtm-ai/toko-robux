import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { SiteChrome } from "./components/SiteChrome";

export const metadata: Metadata = {
  title: "TokoRobux — Roblox Digital Store",
  description: "TokoRobux: top up Robux cepat via QRIS / VA",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="h-full antialiased scroll-smooth">
      <body className="flex min-h-full flex-col bg-[#F5F7FB] text-[#17243C]">
        <SiteChrome header={<Navbar />} footer={<Footer />}>{children}</SiteChrome>
      </body>
    </html>
  );
}