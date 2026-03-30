import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "WriteAI — AI Writing Assistant",
  description:
    "Generate high-quality content instantly with Claude AI. Blog posts, emails, social media, and more.",
  keywords: "AI writing, content generation, Claude AI, artificial intelligence",
  openGraph: {
    title: "WriteAI — AI Writing Assistant",
    description: "Generate high-quality content instantly with Claude AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
