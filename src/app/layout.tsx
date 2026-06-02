import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Newsreader } from "next/font/google";

import { ThemeProvider } from "@/components/providers/theme-provider";
import "pretendard/dist/web/variable/pretendardvariable.css";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const SITE_DESCRIPTION =
  "하루 1회, 미국 증시의 핵심 뉴스를 AI가 요약해 전달합니다. Fed·실적·빅테크까지 5분이면 충분합니다.";

export const metadata: Metadata = {
  title: {
    default: "WallBrief — 오늘의 미국 주식 브리핑",
    template: "%s | WallBrief",
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
  },
  openGraph: {
    type: "website",
    siteName: "WallBrief",
    title: "WallBrief — 오늘의 미국 주식 브리핑",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "WallBrief — 오늘의 미국 주식 브리핑",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WallBrief — 오늘의 미국 주식 브리핑",
    description: SITE_DESCRIPTION,
    images: ["/api/og"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${newsreader.variable} ${ibmPlexMono.variable} min-h-screen font-sans antialiased`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
