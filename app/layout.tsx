// app/layout.tsx

import type { Metadata } from "next";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";
import "./globals.css";

const displayFont = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const bodyFont = Public_Sans({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://calculator-bmr-tdee.vercel.app/"),
  title: "BMR TDEE Calculator | Rata metabolică și necesar caloric",
  description:
    "Calculator simplu pentru estimarea BMR, TDEE, calorii țintă, macro-uri și hidratare în funcție de activitate zilnică, pași, job, antrenamente și obiectiv.",
  keywords: [
    "BMR TDEE Calculator",
    "Alexandru Mihai",
    "calculator BMR",
    "calculator TDEE",
    "calculator calorii",
    "macro-uri",
    "hidratare",
    "slăbire",
    "menținere",
    "masă musculară",
    "fitness",
    "nutriție",
  ],
  authors: [
    {
      name: "Alexandru Mihai",
    },
  ],
  creator: "Alexandru Mihai",
  icons: {
    icon: [
      {
        url: "/icon.png",
        type: "image/png",
        sizes: "512x512",
      },
    ],
    shortcut: [
      {
        url: "/favicon.ico",
      },
    ],
    apple: [
      {
        url: "/apple-icon.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
  openGraph: {
    title: "BMR TDEE Calculator | Rata metabolică și necesar caloric",
    description:
      "Estimează BMR, TDEE, calorii țintă, macro-uri și hidratare pe baza activității zilnice, pașilor, jobului și antrenamentelor.",
    type: "website",
    locale: "ro_RO",
    url: "https://calculator-bmr-tdee.vercel.app/",
    siteName: "BMR TDEE Calculator",
  },
  twitter: {
    card: "summary_large_image",
    title: "BMR TDEE Calculator | Rata metabolică și necesar caloric",
    description:
      "Estimează BMR, TDEE, calorii țintă, macro-uri și hidratare pe baza activității zilnice, pașilor, jobului și antrenamentelor.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro">
      <body
        className={`${displayFont.variable} ${bodyFont.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
