"use client"

import { createContext, useContext, useMemo, useState, type ReactNode, useEffect } from "react"

type Locale = "en" | "kn"
type Dict = Record<string, string>

const STRINGS: Record<Locale, Dict> = {
  en: {
    "brand.name": "AI Powered Super Mart",
    "nav.inventory": "Inventory",
    "nav.pos": "Billing",
    "nav.ocr": "OCR",
    "nav.analytics": "Analytics",
    "nav.offers": "Offers",
    "nav.compare": "Compare",
    "nav.chat": "Chat",
    "dashboard.title": "Dashboard",
    "dashboard.recentAlerts": "Real-Time Alerts",
    "dashboard.topProducts": "Top Products",
    "dashboard.quickActions": "Quick Actions",
    "dashboard.ocrUpload": "Upload Receipt (OCR)",
    "dashboard.voiceAssistant": "Voice Assistant",
    "inventory.title": "Inventory",
    "inventory.manage": "Manage Stock",
    "inventory.bulkUpload": "Bulk Upload",
    "pos.title": "Point of Sale",
    "ocr.title": "Intelligent OCR Entry",
    "ocr.uploadReceipt": "Upload Bill / Receipt Image",
    "analytics.title": "AI Analytics & Forecasting",
    "analytics.salesInventory": "Sales & Inventory",
    "offers.title": "Seasonal Offers",
    "compare.title": "Competitor Price Compare",
    "chat.title": "Local Language Chatbot",
  },
  kn: {
    "brand.name": "ಚಿಕ್ಕು ಸೂಪರ್ ಮಾರ್ಟ್",
    "nav.inventory": "ಸಾಗಣೆ",
    "nav.pos": "ಬಿಲ್ಲಿಂಗ್",
    "nav.ocr": "ಓಸಿಆರ್",
    "nav.analytics": "ವಿಶ್ಲೇಷಣೆ",
    "nav.offers": "ಆಫರ್‌ಗಳು",
    "nav.compare": "ಹೋಲಿಕೆ",
    "nav.chat": "ಚಾಟ್",
    "dashboard.title": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    "dashboard.recentAlerts": "ರಿಯಲ್-ಟೈಮ್ ಎಚ್ಚರಿಕೆಗಳು",
    "dashboard.topProducts": "ಟಾಪ್ ಉತ್ಪನ್ನಗಳು",
    "dashboard.quickActions": "ದ್ರುತ ಕ್ರಿಯೆಗಳು",
    "dashboard.ocrUpload": "ರಶೀದಿ ಅಪ್‌ಲೋಡ್ (ಓಸಿಆರ್)",
    "dashboard.voiceAssistant": "ವಾಯ್ಸ್ ಸಹಾಯಕ",
    "inventory.title": "ಸಾಗಣೆ",
    "inventory.manage": "ಸ್ಟಾಕ್ ನಿರ್ವಹಣೆ",
    "inventory.bulkUpload": "ಬಲ್ಕ್ ಅಪ್‌ಲೋಡ್",
    "pos.title": "ಪಾಯಿಂಟ್ ಆಫ್ ಸೇಲ್",
    "ocr.title": "ಸ್ಮಾರ್ಟ್ ಓಸಿಆರ್ ಎಂಟ್ರಿ",
    "ocr.uploadReceipt": "ಬಿಲ್/ರಶೀದಿ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    "analytics.title": "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಭವಿಷ್ಯವಾಣಿ",
    "analytics.salesInventory": "ಮಾರಾಟ ಮತ್ತು ಸಾಗಣೆ",
    "offers.title": "ಋತು ಆಫರ್‌ಗಳು",
    "compare.title": "ಸ್ಪರ್ಧಿ ಬೆಲೆಯಲ್ಲಿ ಹೋಲಿಕೆ",
    "chat.title": "ಸ್ಥಳೀಯ ಭಾಷೆ ಚಾಟ್‌ಬಾಟ್",
  },
}

const LocaleCtx = createContext<{ locale: Locale; setLocale: (l: Locale) => void; t: (k: string) => string } | null>(
  null,
)

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en")

  useEffect(() => {
    const saved = localStorage.getItem("locale") as Locale | null
    if (saved) setLocale(saved)
  }, [])

  const value = useMemo(
    () => ({
      locale,
      setLocale: (l: Locale) => {
        localStorage.setItem("locale", l)
        setLocale(l)
      },
      t: (k: string) => STRINGS[locale][k] ?? k,
    }),
    [locale],
  )

  return <LocaleCtx.Provider value={value}>{children}</LocaleCtx.Provider>
}

export function useLocale() {
  const ctx = useContext(LocaleCtx)
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider")
  return ctx
}
