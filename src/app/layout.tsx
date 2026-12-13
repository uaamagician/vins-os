import type { Metadata } from "next";
import { Geist, Geist_Mono, LXGW_WenKai_TC, Noto_Serif_TC } from "next/font/google";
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

const serifTc = Noto_Serif_TC({
  variable: "--font-serif-tc",
  weight: ["500", "700"],
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "VINS_OS",
  description: "在一台假的電腦上學 SQL Injection 的資安敘事遊戲",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${geistSans.variable} ${geistMono.variable} ${wenkai.variable} ${serifTc.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
