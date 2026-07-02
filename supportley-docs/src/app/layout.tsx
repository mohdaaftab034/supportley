import type { ReactNode } from "react";
import type { Metadata } from "next";
import { RootProvider } from "fumadocs-ui/provider";
import { SearchProvider } from "fumadocs-ui/provider";
import DefaultSearchDialog from "fumadocs-ui/components/dialog/search-default";
import { Sora, DM_Sans, JetBrains_Mono } from "next/font/google";
import type { SharedProps } from "fumadocs-ui/components/dialog/search";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | Supportley Docs",
    default: "Supportley Docs — AI-Powered Customer Support Platform",
  },
  description:
    "Comprehensive documentation for Supportley's AI-powered customer support platform. Learn how to build, deploy, and manage intelligent chatbots.",
  openGraph: {
    title: "Supportley Docs",
    description:
      "Comprehensive documentation for Supportley's AI-powered customer support platform.",
    url: "https://docs.supportley.app",
    siteName: "Supportley Docs",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Supportley Docs",
    description:
      "Comprehensive documentation for Supportley's AI-powered customer support platform.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const SearchDialogComponent: React.ComponentType<SharedProps> = DefaultSearchDialog;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <RootProvider>
          <SearchProvider SearchDialog={SearchDialogComponent}>
            {children}
          </SearchProvider>
        </RootProvider>
      </body>
    </html>
  );
}
