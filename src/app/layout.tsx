import "~/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import { Geist } from "next/font/google";

import { TRPCReactProvider } from "~/trpc/react";
import { Toaster } from "~/components/ui/sonner";
import { AuthProvider } from "~/lib/auth";
import { ThemeProvider } from "~/lib/theme";
import { I18nProvider } from "~/lib/i18n";

export const metadata: Metadata = {
  title: "SaaS Template",
  description: "Modern SaaS Template - BuildZero",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SaaS Template",
  },
  icons: [
    { rel: "icon", url: "/favicon.ico" },
    { rel: "apple-touch-icon", url: "/icons/icon-192x192.png" },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#09090b",
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <AuthProvider>
      <html lang="pt-BR" className={`${geist.variable}`} suppressHydrationWarning>
        <body className="min-h-dvh bg-background font-sans antialiased" suppressHydrationWarning>
          <ThemeProvider>
            <I18nProvider>
              <TRPCReactProvider>
                {children}
                <Toaster />
              </TRPCReactProvider>
            </I18nProvider>
          </ThemeProvider>
        </body>
      </html>
    </AuthProvider>
  );
}
