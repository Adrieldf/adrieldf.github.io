import type { Metadata } from "next";
import { Press_Start_2P } from "next/font/google";
import "./old/legacy.css";

const pressStart2P = Press_Start_2P({
  weight: "400",
  variable: "--font-press-start",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Adriel Izoton de Faci - Portfolio",
  description: "Game Designer & Developer Portfolio",
  robots: { index: false, follow: true },
};

export default function LegacyRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${pressStart2P.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
