"use client"

import { POSTerminal } from "@/components/pos/pos-terminal"
import { useLocale } from "@/components/locale-context"

export default function POSPage() {
  const { t } = useLocale()
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="grid gap-8 p-6">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-green-600 to-purple-600 bg-clip-text text-transparent animate-pulse mb-4">
            💳 {t("pos.title")}
          </h1>
          <p className="text-xl text-gray-600 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            🚀 Modern Point of Sale with AI-powered features
          </p>
        </div>
        
        <div className="animate-slide-in" style={{ animationDelay: '0.5s' }}>
          <POSTerminal />
        </div>
      </div>
    </div>
  )
}
