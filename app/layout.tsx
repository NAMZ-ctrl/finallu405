import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "@/app/globals.css";
import { ToggleProvider } from "@/components/providers/toggle";
import { CurrencyProvider } from "@/context/currency-context";
import { Toaster } from "@/components/ui/sonner";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/app/api/uploadthing/core";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.405rewritetheworld.xyz/"), // set once
  title: "405",
  description: "405.rewritetheworld",
  openGraph: {
    title: "405",
    description: "405.rewritetheworld",
    url: "/",
    siteName: "405",
    images: [{ url: "/thumbnail.png", width: 1200, height: 630 }],
    locale: "en_NG",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "405",
    description: "405.rewritetheworld",
    images: ["/thumbnail.png"],
  },
};

export default function LandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col relative">
        <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
        <Toaster position="top-center" />
        <div className="absolute z-20 min-h-full"></div>
        <CurrencyProvider>
          <ToggleProvider>{children}</ToggleProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}