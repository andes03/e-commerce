import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ANDES PROJECT ECOMMERCE — Air Jordan 1 Retro High OG",
  description: "Jelajahi Air Jordan 1 dalam pengalaman e-commerce 3D interaktif dari Andes Project Ecommerce.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
