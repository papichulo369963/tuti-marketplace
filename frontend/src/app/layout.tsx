import type { Metadata } from "next";
import { Instrument_Sans, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
});

export const metadata: Metadata = {
  title: "TUTI · Tu tiendita de confianza",
  description: "Marketplace local en Bolivia con Pago protegido, Descubrir y Catálogo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${spaceGrotesk.variable} ${instrumentSans.variable} ${spaceMono.variable}`}>
      <head>
        <link rel="stylesheet" href="/art/art.css" />
      </head>
      <body className="aguayo-bg min-h-screen text-on-surface antialiased">
        <div className="tricolor-stripe sticky top-0 z-50" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
