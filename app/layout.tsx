import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "CDRC — Architecture & Interior Design",
  description:
    "Canadian Design Resource Center. Architecture, interior design and fit-out services in Vancouver, Dubai and London.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
