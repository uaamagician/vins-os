import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, LXGW_WenKai_TC } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Headlines on the public site are set in a handwritten kai face so the
// pages read like the student's own semester notes, not a product brochure.
const wenkai = LXGW_WenKai_TC({
  variable: "--font-wenkai",
  weight: ["400", "700"],
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "VINS_OS",
  description: "資安課堂遊戲。跟同學一起讀搜尋紀錄、核對權限，完成北灣小舖的調查報告。",
  // Link preview (LINE, Discord, Facebook...): the cover is public/og.jpg, 1200x630.
  openGraph: {
    type: "website",
    siteName: "VINS_OS",
    locale: "zh_TW",
    title: "VINS_OS",
    description: "打開這台電腦，開始調查。資安課堂遊戲，免註冊、手機也能玩。",
    url: "https://uaamagician.github.io/vins-os/",
    images: [{ url: "https://uaamagician.github.io/vins-os/og.jpg", width: 1200, height: 630, alt: "VINS_OS 首頁：大標題和兩個遊戲視窗" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "VINS_OS",
    description: "打開這台電腦，開始調查。資安課堂遊戲，免註冊、手機也能玩。",
    images: ["https://uaamagician.github.io/vins-os/og.jpg"],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${geistSans.variable} ${geistMono.variable} ${wenkai.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
