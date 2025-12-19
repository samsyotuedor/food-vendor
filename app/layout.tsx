import type React from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { ReduxProvider } from "@/lib/redux/provider";
import { ToastProvider } from "@/lib/toast";

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FoodHub - Order Food from Local Vendors",
  description:
    "Premier food delivery platform connecting customers with the best local food vendors",
  generator: "food-vendor.app",
  icons: {
    icon: "/favicon.png", // 👈 this is enough
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        <ReduxProvider>
          <ToastProvider>{children}</ToastProvider>
        </ReduxProvider>
        <Analytics />
      </body>
    </html>
  );
}
