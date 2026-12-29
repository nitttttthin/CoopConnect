import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CoopConnect — Tactile Paper-to-Digital Magic Desk for PACS",
  description:
    "Interactive pitch prototype powered by CoopPay Plug & Senior Express Desk. Transforming rural Indian cooperative bank paper ledgers into instant Axis Bank RBI-settled digital transactions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Kalam:wght@300;400;700&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-amber-200 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
