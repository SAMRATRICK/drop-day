import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DROP DAY — Limited Drops. Zero Second Chances.",
  description:
    "Flash-sale storefront for limited-edition product drops. Live inventory. 60-second holds. Compete for the rarest items.",
  keywords: ["drop", "limited edition", "flash sale", "streetwear", "exclusive"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#080810" />
      </head>
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  );
}
