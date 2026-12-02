import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Sprite } from "@/components/Icon";
import { CartDrawer, Cursor, Footer, GlobalEffects, Header, Intro, MobileNav, SearchOverlay, Toast, WhatsAppWidget } from "@/components/Shell";
import { ShopProvider } from "@/lib/store";
import "./globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Bonnemamankasugu · Maison de senteurs à Bamako", template: "%s · Bonnemamankasugu" },
  description: "Bonnemamankasugu, maison de senteurs à Bamako : thiouraye, wusulan, oud, musc, encens et parfums. Le parfum de la maison, depuis grand-mère.",
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#141110" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <ShopProvider>
          <Sprite />
          <Intro />
          <GlobalEffects />
          <Header />
          <MobileNav />
          <main id="app" tabIndex={-1}>{children}</main>
          <Footer />
          <SearchOverlay />
          <CartDrawer />
          <WhatsAppWidget />
          <Toast />
          <Cursor />
        </ShopProvider>
      </body>
    </html>
  );
}
