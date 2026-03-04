import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TimeThemeProvider, TimeBackground, WeatherProvider, AmbientEffects } from "@/components/providers";
import { Header } from "@/components/layout";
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
  title: "Daily Briefing",
  description: "Your personal morning and evening briefing with news, stocks, and personal growth tools",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen transition-colors duration-500`}
      >
        <TimeThemeProvider>
          <WeatherProvider>
            <TimeBackground />
            <AmbientEffects />
            <Header />
            <main className="relative z-10 container mx-auto max-w-5xl px-4 py-6">
              {children}
            </main>
          </WeatherProvider>
        </TimeThemeProvider>
      </body>
    </html>
  );
}
