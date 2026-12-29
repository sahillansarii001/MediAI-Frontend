import type { Metadata, Viewport } from "next";
import { Manrope, Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#00DCE5",
};

export const metadata: Metadata = {
  title: "MediAI — Connected Healthcare Platform",
  description:
    "MediAI connects patients, doctors, and hospitals with live consultations, OCR medical records, medicine reminders, and emergency SOS coordination.",
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} ${interTight.variable} ${jetbrainsMono.variable} h-full scroll-smooth antialiased selection:bg-[#00DCE5]/25 selection:text-[#0a0a0a]`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0a0a0a] font-sans">
        <AuthProvider>
          <Toaster
            position="top-right"
            containerStyle={{ top: 76, right: 20, zIndex: 10000 }}
            toastOptions={{
              style: {
                background: "#FFFFFF",
                color: "#0a0a0a",
                border: "1px solid rgba(10, 10, 10, 0.1)",
                borderRadius: "12px",
                boxShadow: "0 14px 32px -12px rgba(10, 10, 10, 0.14)",
                fontSize: "13.5px",
                fontWeight: 500,
                padding: "10px 14px",
              },
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
