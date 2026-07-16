import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Talaria — Words to Gold",
  description:
    "Kuyumcular için gömülebilir AI tasarım motoru. Hayalinizi vitrine taşıyın.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Dark default — karanlık-öncelikli lüks marka
    <html lang="tr" className={`dark ${playfair.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
