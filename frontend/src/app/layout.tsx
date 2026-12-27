import React from "react";
import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { GoogleOAuthProvider } from "@react-oauth/google";
import UserHydration from "@/app/components/containers/providers/UserHydration";
import { ToastProvider } from "./components/containers/providers/ToasterProvider";
import { getCurrentUser } from "./actions/users/user-actions";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Nest & Nail — Trusted Home Services Marketplace",
    template: "%s | Nest & Nail",
  },
  description:
    "Connect with skilled, verified professionals for home maintenance, repairs, and improvement services.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#18221D] font-sans antialiased">
        <GoogleOAuthProvider
          clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}
        >
          <UserHydration user={user}>
            <ToastProvider />
            {children}
          </UserHydration>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
