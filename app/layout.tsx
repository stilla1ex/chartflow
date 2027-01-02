import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "ChartFlow - Trading Chart Animation Studio",
  description: "Professional trading chart animation tool for forex traders and content creators",
  icons: {
    icon: { url: "/favicon.svg", type: "image/svg+xml" },
  },
};

export default function RootLayout({ children }: any) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      style={{ backgroundColor: '#000000', height: '100%' }}
      suppressHydrationWarning
    >
      <body
        className="flex flex-col"
        style={{ backgroundColor: '#000000', color: '#ffffff', padding: '12px', height: '100%', margin: 0 }}
      >
        {children}
      </body>
    </html>
  );
}
