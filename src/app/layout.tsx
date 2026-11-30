import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Railway + Cloudflare PoC",
  description:
    "Minimal Next.js connectivity test for Railway direct and Cloudflare-proxied access.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
