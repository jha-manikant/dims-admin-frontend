import ContentMain from "@/components/layout-main/ContentMain";
import NavbarMain from "@/components/layout-main/NavbarMain";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SidebarMain from "@/components/layout-main/sidebar-main/SidebarMain";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DIMS Admin",
  description: "Admin panel for the DIMS site.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="grid grid-cols-[80px_1fr]">
          <SidebarMain />
          <div className="grid grid-rows-[56px_calc(100vh-56px)]">
            <NavbarMain />
            <ContentMain>{children}</ContentMain>
          </div>
        </div>
      </body>
    </html>
  );
}
