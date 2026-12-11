import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rentado — Casas en la costa de Rocha",
  description: "Casas y apartamentos seleccionados para estancias cortas en la costa de Rocha, Uruguay.",
};

export const viewport: Viewport = {
  themeColor: "#0b1d33",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-UY" className={`${inter.variable} h-full`}>
      <body className="flex min-h-screen flex-col">
        <MotionProvider>
          {children}
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
