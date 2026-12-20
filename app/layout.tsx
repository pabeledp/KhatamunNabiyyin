import type { Metadata } from "next";
import { Amiri_Quran, Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-bangla",
  weight: ["400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
  display: "swap",
});

const amiriQuran = Amiri_Quran({
  variable: "--font-arabic",
  weight: ["400"],
  subsets: ["arabic", "latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-english-fallback",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "খাতামুন নাবিঈন — সিরাতবিষয়ক সাহিত্য ও গবেষণা ওয়েবজিন",
    template: "%s | খাতামুন নাবিঈন",
  },
  description:
    "খাতামুন নাবিঈন একটি অনলাইন সিরাতবিষয়ক সাহিত্য ও গবেষণা ওয়েবজিন। এখানে সিরাতবিষয়ক অনুবাদ, মৌলিক গবেষণা, প্রবন্ধ, সাহিত্য ও ঐতিহাসিক রচনা প্রকাশিত হয়।",
  keywords: ["সিরাত", "খাতামুন নাবিঈন", "Seerah", "Bangla Islamic Literature", "নবীজীবন"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      suppressHydrationWarning
      className={`${hindSiliguri.variable} ${amiriQuran.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink font-bangla selection:bg-gold-accent/25">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
