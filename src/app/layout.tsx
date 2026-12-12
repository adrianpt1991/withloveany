import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import { siteConfig } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  title: "Withlove by Any",
  description: "Seasonal decor and timeless interiors by Any.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-season={siteConfig.activeSeason} className={fontVariables}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
