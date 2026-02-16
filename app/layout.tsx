import type { Metadata, Viewport } from "next";
// Update baris ini:
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ramadhan 2026",
  description: "Platform untuk memudahkan ibadah Anda",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} bg-slate-950 antialiased`}>
        <Navbar />
        <div className="min-h-screen">
          {children}
        </div>
        <footer className="bg-slate-900 border-t border-white/5 py-8">
          <div className="container mx-auto px-4 text-center">
            <p className="text-slate-500 text-sm">
              &copy; 2026 <span className="text-emerald-400 font-medium">Veritas Codes</span>. All rights reserved.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}