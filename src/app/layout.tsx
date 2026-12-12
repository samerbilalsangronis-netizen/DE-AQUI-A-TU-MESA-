import type { Metadata, Viewport } from "next";
import { Anton, Manrope } from "next/font/google";
import { Providers } from "@/components/providers";
import { PwaSetup } from "@/components/pwa/Install";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-anton", display: "swap" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "De Aquí a Tu Mesa · Delivery en La Grita", template: "%s · De Aquí a Tu Mesa" },
  description: "Pide a los mejores negocios de La Grita, Táchira, y recíbelo en tu puerta.",
  applicationName: "De Aquí a Tu Mesa",
  appleWebApp: { capable: true, title: "De Aquí a Tu Mesa", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: { type: "website", locale: "es_VE", siteName: "De Aquí a Tu Mesa" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0F0D0B",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-VE" className={`${anton.variable} ${manrope.variable}`}>
      <body>
        <Providers>{children}</Providers>
        <PwaSetup />
      </body>
    </html>
  );
}
