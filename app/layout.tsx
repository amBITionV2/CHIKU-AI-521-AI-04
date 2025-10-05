import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { SiteHeader } from "@/components/site-header"
import { ThemeScript } from "@/components/theme-script"
import { LocaleProvider } from "@/components/locale-context"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "v0 App",
  description: "Created with v0",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <ThemeScript />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <LocaleProvider>
          <Suspense fallback={<div>Loading...</div>}>
            <SiteHeader />
            <main className="max-w-7xl mx-auto px-4 md:px-6 py-6">{children}</main>
          </Suspense>
        </LocaleProvider>
        <Analytics />
      </body>
    </html>
  )
}
