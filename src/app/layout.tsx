import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "./components/Navigation";
import ServiceWorkerProvider from "./components/ServiceWorkerProvider";
import ErrorBoundary from "../components/ErrorBoundary";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Bet Group Global - Revolutionary Gift Card Gaming Platform",
  description: "Transform gift cards into dynamic gaming assets. Join betting groups, win rewards, and experience the future of social commerce.",
  keywords: ["gift cards", "betting", "gaming", "social commerce", "blockchain", "rewards"],
  authors: [{ name: "Bet Group Global" }],
  creator: "Bet Group Global",
  publisher: "Bet Group Global",
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  openGraph: {
    title: "Bet Group Global - Revolutionary Gift Card Gaming Platform",
    description: "Transform gift cards into dynamic gaming assets. Join betting groups, win rewards, and experience the future of social commerce.",
    type: "website",
    url: "https://betgroupglobal.vercel.app",
    siteName: "Bet Group Global",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bet Group Global - Revolutionary Gift Card Gaming Platform",
    description: "Transform gift cards into dynamic gaming assets. Join betting groups, win rewards, and experience the future of social commerce.",
    creator: "@BetGroupGlobal",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://betgroupglobal.vercel.app",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  colorScheme: "dark",
  themeColor: "#ed6b2b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`} suppressHydrationWarning>
      <head>
        {/* Resource hints for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.paymentwall.com" />
        <link rel="dns-prefetch" href="https://secure.paymentwall.com" />
        
        {/* App icons & branding */}
        <link rel="icon" type="image/svg+xml" href="/file.svg" sizes="any" />
        <link rel="apple-touch-icon" href="/file.svg" />
        <link rel="manifest" href="/manifest.json" />
        
        {/* Meta tags */}
        <meta name="theme-color" content="#ed6b2b" />
        <meta name="color-scheme" content="dark" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="BetGroupGlobal" />
        <meta name="msapplication-TileImage" content="/file.svg" />
        <meta name="msapplication-TileColor" content="#ed6b2b" />
      </head>
      <body className="antialiased font-sans bg-black text-white min-h-screen flex flex-col">
        <ErrorBoundary level="critical">
          <ServiceWorkerProvider>
            <ErrorBoundary level="component">
              <Navigation />
            </ErrorBoundary>
            <main className="relative z-10 flex-1">
              <ErrorBoundary level="page">
                {children}
              </ErrorBoundary>
            </main>
          </ServiceWorkerProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}