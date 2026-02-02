import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import {
  OfflineIndicator,
  PWAInstallPrompt,
  ServiceWorkerRegistration,
} from "@/components";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kash | Budget Simple",
  description: "Gérez votre budget en 2 taps. Minimaliste. Efficace.",
  keywords: ["budget", "finance", "minimaliste", "tracker"],
  authors: [{ name: "Kash" }],
  openGraph: {
    title: "Kash | Budget Simple",
    description: "Gérez votre budget en 2 taps",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Ka$h",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0d1117",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.svg" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ServiceWorkerRegistration />
        <OfflineIndicator />
        {children}
        <PWAInstallPrompt />
      </body>
    </html>
  );
}
