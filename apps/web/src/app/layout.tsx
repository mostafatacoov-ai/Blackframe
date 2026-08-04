import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: {
    default: "Black Frame | Where Creative Meets Control",
    template: "%s | Black Frame Agency",
  },
  description: "The unified operating platform and premier digital production powerhouse for high-impact brand marketing, VFX, Unreal Engine world-building, and cloud application engineering.",
  keywords: ["Creative Agency", "VFX Production", "Unreal Engine 5", "Next.js Development", "Brand Evolution", "Event Production", "Media Production"],
  authors: [{ name: "Black Frame Engineering & Production" }],
  openGraph: {
    title: "Black Frame | Where Creative Meets Control",
    description: "Premium digital presence and operational platform for modern global production.",
    url: "https://blackframe.agency",
    siteName: "Black Frame",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Black Frame Agency | Creative Meets Control",
    description: "Full-service marketing, media, VFX and creative agency platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${outfit.variable}`}>
        <Navbar />
        <main style={{ minHeight: "100vh", position: "relative", paddingTop: "5rem" }}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
