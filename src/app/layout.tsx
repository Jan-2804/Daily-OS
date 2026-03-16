import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Daily-OS - Deine Produktivitäts-App",
  description: "Die ultimative Produktivitäts-App mit Aufgaben, Habits, Fokus-Timer, Journal und KI-Integration.",
  keywords: ["Daily-OS", "Produktivität", "Tasks", "Habits", "Timer", "Journal", "KI"],
  authors: [{ name: "Daily-OS Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Daily-OS - Deine Produktivitäts-App",
    description: "Die ultimative Produktivitäts-App mit KI-Integration",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
