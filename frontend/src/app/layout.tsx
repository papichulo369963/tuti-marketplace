import type { Metadata } from "next";
import "./globals.css";

// Fonts load in the browser from Google Fonts. Loading them at build time
// (next/font/google) made the build fail whenever the font download hiccupped.
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap";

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
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS_URL} />
        <link rel="stylesheet" href="/art/art.css" />
      </head>
      <body className="aguayo-bg min-h-screen text-on-surface antialiased">
        <div className="tricolor-stripe sticky top-0 z-50" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
