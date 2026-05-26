import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Menu Facil",
  description: "Cardapio digital com pedidos por WhatsApp.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
