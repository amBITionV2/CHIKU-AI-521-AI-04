"use client"

import { Button } from "@/components/ui/button"
import { useLocale } from "./locale-context"

export function LangToggle() {
  const { locale, setLocale } = useLocale()
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setLocale(locale === "en" ? "kn" : "en")}
      aria-label="Toggle language"
    >
      {locale === "en" ? "EN" : "KN"}
    </Button>
  )
}
