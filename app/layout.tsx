import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "David — AI Merchant Risk Analysis",
  description: "Advanced fraud detection and policy evaluation for payment processors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
