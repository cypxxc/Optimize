import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import HybridLayout from "@/components/layout/HybridLayout";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Game Optimizer & Network Analyzer",
  description: "Analyze and optimize your network for gaming excellence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${mono.variable} min-h-screen bg-background text-white font-sans antialiased selection:bg-primary/30`}>
        <HybridLayout>
          {children}
        </HybridLayout>
      </body>
    </html>
  );
}
