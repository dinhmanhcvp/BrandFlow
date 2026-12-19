import type { Metadata } from "next";
import { Inter, Space_Grotesk, Be_Vietnam_Pro, Noto_Serif, Philosopher } from "next/font/google";
import { IS_TEA, BRAND } from "@/lib/siteVariant";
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
const teaDisplay = Philosopher({ variable: "--font-tea-display", subsets: ["vietnamese", "latin"], weight: "700", preload: false }); // chữ ép kim trên hộp chè

export const metadata: Metadata = {
 title: IS_TEA ? `${BRAND} | Trợ lý marketing AI cho nhà chè Thái Nguyên` : "BrandFlow | Multi-Trợ lý AI AI Marketing Platform",
 description: IS_TEA
  ? "Người trợ lý cho hộ chè Thái Nguyên: dựng tên và bao bì, viết bài từ chính mẻ chè nhà mình, nhắc khách mua lại qua Zalo, lập kế hoạch và theo dõi chi phí."
  : "An automated marketing team featuring detailed planning, brand identity creation, content generation, and financial risk warnings.",
 ...(IS_TEA && {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  icons: { icon: "/tea/icon.svg", apple: "/tea/apple-touch-icon.png" },
  openGraph: { title: `${BRAND} | Trợ lý marketing AI cho nhà chè Thái Nguyên`, description: "Chè nhà mình ngon, để khách nhớ tên nhà chè.", locale: "vi_VN", type: "website", images: [{ url: "/tea/og.jpg", width: 1200, height: 630, alt: `${BRAND}: trợ lý marketing AI cho nhà chè Thái Nguyên` }] },
  twitter: { card: "summary_large_image" },
 }),
};

export default function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 return (
 <html
 lang={IS_TEA ? "vi" : "en"}
 className={`${inter.variable} ${spaceGrotesk.variable} ${teaSans.variable} ${teaSerif.variable} ${teaDisplay.variable}`}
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
