import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ui/theme-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://musemaelectronics.com"),
  title: {
    default: "Musema Electronics",
    template: "%s | Musema Electronics",
  },
  description: "Shop genuine phones, computers, televisions, audio, networking equipment, and accessories from Musema Electronics in Kampala, Uganda.",
  applicationName: "Musema Electronics",
  authors: [{ name: "Musema Electronics" }],
  creator: "Musema Electronics",
  publisher: "Musema Electronics",
  keywords: ["electronics Kampala", "electronics Uganda", "smartphones Uganda", "laptops Kampala", "smart TVs Uganda", "networking equipment Kampala", "Musema Electronics"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_UG", url: "/", siteName: "Musema Electronics", title: "Musema Electronics | Genuine Electronics in Kampala", description: "Genuine electronics, transparent pricing, secure ordering, and dependable support in Kampala, Uganda." },
  twitter: { card: "summary_large_image", title: "Musema Electronics", description: "Genuine electronics and dependable local support in Kampala, Uganda." },
  robots: { index: true, follow: true },
  category: "electronics",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#020617" }] };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full bg-slate-50 text-slate-800">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
