import type { Metadata, Viewport } from "next";
import { Pixelify_Sans, Press_Start_2P } from "next/font/google";
import { site } from "@/content/site";
import { GameProvider } from "@/components/rpg/game";
import { Hud } from "@/components/rpg/hud";
import { Credits } from "@/components/rpg/credits";
import "./globals.css";

const pixel = Press_Start_2P({
  variable: "--font-px",
  subsets: ["latin"],
  weight: "400",
});

const text = Pixelify_Sans({
  variable: "--font-tx",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0d0816",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pixel.variable} ${text.variable}`}>
      <body>
        <GameProvider>
          <Hud />
          <main>{children}</main>
          <Credits />
        </GameProvider>
      </body>
    </html>
  );
}
