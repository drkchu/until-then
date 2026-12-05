import type { Metadata } from "next";
import { Inter, Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const pixel = Press_Start_2P({ variable: "--font-press-start", weight: "400", subsets: ["latin"] });
const term = VT323({ variable: "--font-vt323", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Until Then",
  description: "A shared advent calendar for two friends: hit your goals to open the doors your friend made you.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${pixel.variable} ${term.variable} h-full antialiased`}>
      <body className="snow-bg flex min-h-full flex-col font-sans text-cream">{children}</body>
    </html>
  );
}
