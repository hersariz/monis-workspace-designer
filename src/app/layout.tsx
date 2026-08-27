import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const display = Instrument_Serif({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Workspace Designer — build your Bali desk setup",
  description:
    "Pick a desk, a chair and the screens you need, watch the setup come together, then rent it by the week. Built for people who just landed in Bali and want to be working tomorrow.",
  applicationName: "Workspace Designer",
  openGraph: {
    title: "Workspace Designer — build your Bali desk setup",
    description:
      "Configure a desk, chair, screens and extras, see the setup update as you go, then rent it by the week.",
    type: "website",
  },
  // A coding-challenge demo, not a real storefront: keep it out of search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#fbf9f6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
