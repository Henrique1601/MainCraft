import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://maincraft-hub.vercel.app"),
  title: "MainCraft — Hub de Projetos & Sites no Ar",
  description:
    "Vitrine interativa em 3D reunindo plataformas de IA, produtos SaaS, landing pages comerciais e projetos publicados na Vercel, Netlify, Lovable e GitHub.",
  openGraph: {
    title: "MainCraft — Hub 3D de Projetos & Sites no Ar",
    description:
      "Explore em 3D todos os projetos de IA, SaaS, landing pages comerciais e experimentos publicados no ar.",
    url: "https://maincraft-hub.vercel.app",
    siteName: "MainCraft Hub",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/previews/shots-studio.webp",
        width: 1280,
        height: 800,
        alt: "MainCraft — Hub 3D de Projetos",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MainCraft — Hub 3D de Projetos & Sites no Ar",
    description:
      "Vitrine interativa em 3D reunindo plataformas de IA, SaaS e sites comerciais publicados.",
    images: ["/previews/shots-studio.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#09090b] text-zinc-50 selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
        {process.env.VERCEL === "1" && <Analytics />}
      </body>
    </html>
  );
}
