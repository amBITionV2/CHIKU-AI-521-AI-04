"use client"

import Link from "next/link"
import { ThemeToggle } from "./theme-toggle"
import { LangToggle } from "./lang-toggle"
import { useLocale } from "./locale-context"

export function SiteHeader() {
  const { t } = useLocale()
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold">
          {t("brand.name")}
        </Link>
        <nav className="hidden md:flex gap-4 text-sm">
          <Link href="/inventory" className="hover:underline">
            {t("nav.inventory")}
          </Link>
          <Link href="/pos" className="hover:underline">
            {t("nav.pos")}
          </Link>
          <Link href="/ocr" className="hover:underline">
            {t("nav.ocr")}
          </Link>
          <Link href="/analytics" className="hover:underline">
            {t("nav.analytics")}
          </Link>
          <Link href="/reports" className="hover:underline">
            Reports
          </Link>
          <Link href="/offers" className="hover:underline">
            {t("nav.offers")}
          </Link>
          <Link href="/compare" className="hover:underline">
            {t("nav.compare")}
          </Link>
          <Link href="/chat" className="hover:underline">
            {t("nav.chat")}
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
