"use client"

import { PriceCompare } from "@/components/compare/price-compare"
import { useLocale } from "@/components/locale-context"

export default function ComparePage() {
  const { t } = useLocale()
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50">
      <div className="grid gap-8 p-6">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-pink-600 via-red-600 to-purple-600 bg-clip-text text-transparent animate-pulse mb-4">
            🔍 {t("compare.title")}
          </h1>
          <p className="text-xl text-gray-600 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            🚀 Compare prices and find the best deals with AI assistance
          </p>
        </div>
        
        <div className="animate-slide-in" style={{ animationDelay: '0.5s' }}>
          <PriceCompare />
        </div>
      </div>
    </div>
  )
}
