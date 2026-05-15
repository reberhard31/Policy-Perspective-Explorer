import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Policy Perspective Explorer",
  description: "A legal-policy research tool for viewing policy proposals from multiple perspectives.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
