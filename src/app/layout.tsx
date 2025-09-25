import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import Navigation from "@/components/Navigation";
import SessionProvider from "@/components/SessionProvider";
import "./globals.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-heebo",
});

export const metadata: Metadata = {
  title: "NettoBiz - מערכת ניהול כסף חכם לעסקים קטנים",
  description: "מערכת ניהול כסף חכם לעסקים קטנים בישראל, עם חישוב רווחיות אוטומטי כולל מע\"מ 18%",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body className={`${heebo.variable} font-hebrew antialiased`}>
        <SessionProvider>
          <Navigation />
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
