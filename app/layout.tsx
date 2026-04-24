import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hệ Thống Kiếm Tiền 24/7 Với Vibe Coding",
  description: "Dành cho solopreneur muốn biến AI thành sản phẩm có người trả tiền. Build nhanh bằng AI, đóng gói đúng, bán được ngay.",
  openGraph: {
    title: "Hệ Thống Kiếm Tiền 24/7 Với Vibe Coding",
    description: "Dành cho solopreneur muốn biến AI thành sản phẩm có người trả tiền.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}

