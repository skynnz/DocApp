import type { Metadata, Viewport } from "next";

import { ThemeProvider } from "@/components/theme-provider";
import { ThemedToaster } from "@/components/themed-toaster";
import { APP_NAME } from "@/lib/constants";

import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "highlight.js/styles/github.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — Documentación clara`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Un espacio simple y cuidado para crear guías, manuales y documentación.",
  applicationName: APP_NAME,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1a18" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
          storageKey="docapp-theme"
        >
          {children}
          <ThemedToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
