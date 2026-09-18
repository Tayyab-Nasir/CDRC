import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    "https://cdrc-design-studio.tayyab-nasir007.chatgpt.site",
  ),
  title: {
    default: "CDRC — Architecture & Interior Design",
    template: "%s — CDRC",
  },
  description:
    "Canadian Design Resource Center. Architecture, interior design and fit-out services in Vancouver, Dubai and London.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: "Canadian Design Resource Center",
    locale: "en_CA",
    title: "CDRC — Architecture & Interior Design",
    description:
      "Architecture, interior design and fit-out services in Vancouver, Dubai and London.",
  },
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
