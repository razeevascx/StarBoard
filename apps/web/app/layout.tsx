import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Toaster } from "@/components/hangry-ui/components/toast";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

const siteUrl = getSiteUrl();
const description =
  "A calm, customizable browser start page for bookmarks, quick links, and everything you need in a new tab.";

export const metadata: Metadata = {
  metadataBase: siteUrl ?? undefined,
  title: "StartBoard — Your calm browser start page",
  description,
  applicationName: "StartBoard",
  openGraph: {
    type: "website",
    siteName: "StartBoard",
    title: "StartBoard — Your calm browser start page",
    description,
    url: siteUrl?.href,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: "StartBoard — Your calm browser start page",
    description,
  },
  icons: {
    icon: [
      { url: "/icons/startboard-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icons/startboard-192.png",
    apple: [
      { url: "/icons/startboard-180.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "StartBoard",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#181825",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <RegisterServiceWorker />
        <ClerkProvider
          signInFallbackRedirectUrl="/dashboard"
          signUpFallbackRedirectUrl="/dashboard"
          appearance={{
            variables: {
              colorPrimary: "#cba6f7",
              colorPrimaryForeground: "#1e1e2e",
              colorBackground: "#181825",
              colorForeground: "#cdd6f4",
              colorMutedForeground: "#a6adc8",
              colorInput: "#1e1e2e",
              colorInputForeground: "#cdd6f4",
              fontFamily: "var(--font-geist-sans), sans-serif",
            },
          }}
        >
          {children}
          <Toaster />
          <Analytics />
          <SpeedInsights />
        </ClerkProvider>
      </body>
    </html>
  );
}
