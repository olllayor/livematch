import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Fraunces,
  IBM_Plex_Mono,
} from "next/font/google";

import { Header } from "@/components/layout/header";
import { FavoritesProvider } from "@/components/favorites/favorites-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { createDefaultMetadata } from "@/lib/seo/metadata";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = createDefaultMetadata();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${bricolage.variable} ${fraunces.variable} ${plexMono.variable} antialiased`}
      >
        <QueryProvider>
          <FavoritesProvider>
            <div className="relative min-h-screen">
              <a
                href="#main-content"
                className="skip-link"
              >
                Skip to main content
              </a>
              <Header />
              <main
                id="main-content"
                className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-8"
              >
                {children}
              </main>
              <footer className="mx-auto mt-12 w-full max-w-7xl border-t border-[var(--border)] px-4 py-8 text-sm text-[var(--muted)] sm:px-6 lg:px-8">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <p>LiveMatch Relay is a typed frontend for SportSRC-backed football discovery.</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em]">
                    No restreaming. Embed URLs stay vendor-hosted.
                  </p>
                </div>
              </footer>
            </div>
          </FavoritesProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
