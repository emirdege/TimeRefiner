import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ProfileProvider } from "@/context/ProfileContext";
import Navbar from "@/components/layout/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TimeRefiner - Zaman Yönetimi Asistanınız",
  description: "Zamanınızı analiz edin, planlayın ve optimize edin",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-bg-light min-h-screen`}
      >
        <LanguageProvider>
          <ProfileProvider>
            <div className="flex flex-col md:flex-row min-h-screen">
              <Navbar />
              <main className="flex-1 pb-20 md:pb-0 md:ml-64">
                {children}
              </main>
            </div>
          </ProfileProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
