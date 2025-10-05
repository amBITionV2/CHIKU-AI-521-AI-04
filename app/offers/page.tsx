"use client"

import { OffersManager } from "@/components/offers/offers-manager"
import { useLocale } from "@/components/locale-context"

export default function OffersPage() {
  const { t } = useLocale()
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-orange-50">
      <div className="grid gap-8 p-6">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 bg-clip-text text-transparent animate-pulse mb-4">
            🎯 {t("offers.title")}
          </h1>
          <p className="text-xl text-gray-600 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            🚀 Create and manage promotional offers with AI optimization
          </p>
        </div>
        
        <div className="animate-slide-in" style={{ animationDelay: '0.5s' }}>
          <OffersManager />
        </div>
      </div>
    </div>
  )
}
