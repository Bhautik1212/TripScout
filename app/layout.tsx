import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TripScout",
  description: "Weather insights with search history",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
