import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CursorGlow, ScrollProgress } from "@/components/layout/ScrollEffects";
import { QuietDevWarnings } from "@/components/layout/QuietDevWarnings";
import { StoreChrome } from "@/components/layout/StoreChrome";

// Fonts are bundled with the project, so the build does not depend on Google Fonts.
const geistSans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

const unbounded = localFont({
  src: "./fonts/Unbounded-Variable.woff2",
  variable: "--font-unbounded",
  weight: "200 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SOLEVERSE | Move different. Move forward.",
    template: "%s | SOLEVERSE",
  },
  description:
    "Independent performance footwear. Explore every layer of the Aero Runner in 3D.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${unbounded.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <CartProvider>
          <QuietDevWarnings />
          <StoreChrome>
            <ScrollProgress />
            <CursorGlow />
            <SiteHeader />
          </StoreChrome>
          <main className="relative flex-1">{children}</main>
          <StoreChrome>
            <SiteFooter />
          </StoreChrome>
        </CartProvider>
      </body>
    </html>
  );
}
