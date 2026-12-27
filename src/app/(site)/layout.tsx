import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Adriel Izoton de Faci",
  robots: { index: false },
};

export default function SiteRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
