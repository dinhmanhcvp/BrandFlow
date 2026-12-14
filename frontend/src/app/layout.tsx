import type { Metadata } from "next";
import { Inter, Space_Grotesk, Be_Vietnam_Pro, Noto_Serif } from "next/font/google";
import { IS_TEA } from "@/lib/siteVariant";
import "./globals.css";
import LayoutWrapper from "@/components/LayoutWrapper";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
 variable: "--font-inter",
 subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
 variable: "--font-space-grotesk",
 subsets: ["latin"],
});

// Font của bản "Chè Thái Nguyên": không preload, chỉ tải khi html[data-site=tea] dùng tới
const teaSans = Be_Vietnam_Pro({ variable: "--font-tea-sans", subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700", "800"], preload: false });
const teaSerif = Noto_Serif({ variable: "--font-tea-serif", subsets: ["vietnamese", "latin"], weight: ["500", "600", "700"], preload: false });

export const metadata: Metadata = {
 title: IS_TEA ? "BrandFlow Thái Nguyên | Trợ lý marketing cho doanh nghiệp chè" : "BrandFlow | Đội trợ lý AI marketing cho doanh nghiệp B2B",
 description: IS_TEA
  ? "An automated marketing team featuring detailed planning, brand identity creation, content generation, and financial risk warnings."
  : "Đội trợ lý AI marketing cho doanh nghiệp B2B: lập kế hoạch, nhận diện thương hiệu, nội dung và cảnh báo rủi ro tài chính, có Math Engine kiểm soát ngân sách.",
};

export default function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 return (
 <html
 lang={IS_TEA ? "en" : "vi"}
 className={`${inter.variable} ${spaceGrotesk.variable} ${teaSans.variable} ${teaSerif.variable}`}
 data-site={IS_TEA ? "tea" : undefined}
 suppressHydrationWarning
 >
 <body className="antialiased font-sans min-h-screen overflow-x-hidden transition-colors duration-300">
 <ThemeProvider attribute="class" defaultTheme={IS_TEA ? "light" : "dark"} enableSystem={false} disableTransitionOnChange>
 <LanguageProvider>
 <LayoutWrapper>
 {children}
 </LayoutWrapper>
 </LanguageProvider>
 </ThemeProvider>
 </body>
 </html>
 );
}
