"use client"

import useSWR from "swr"
import Link from "next/link"
import { MetricsCards } from "@/components/dashboard/metrics-cards"
import { AlertsList } from "@/components/dashboard/alerts-list"
import { TopProducts } from "@/components/dashboard/top-products"
import { EmailReports } from "@/components/email/email-reports"
import { BusinessInsights } from "@/components/dashboard/business-insights"
import { useLocale } from "@/components/locale-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function HomePage() {
  const { t } = useLocale()
  const { data: dashboardData } = useSWR("/api/dashboard", fetcher, { refreshInterval: 10000 })
  const { data: alerts } = useSWR("/api/low-stock-alerts", fetcher, { refreshInterval: 8000 })
  const { data: products } = useSWR("/api/inventory", fetcher)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="grid grid-cols-1 gap-8 p-6">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-pulse mb-4">
            {t("dashboard.title")}
          </h1>
          <p className="text-xl text-gray-600 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            🚀 Your AI-Powered Business Command Center
          </p>
        </div>
        
        <div className="flex items-center justify-between animate-slide-in" style={{ animationDelay: '0.5s' }}>
          <div className="flex gap-4">
            <Link href="/inventory">
              <Button 
                variant="secondary" 
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                📦 {t("nav.inventory")}
              </Button>
            </Link>
            <Link href="/pos">
              <Button 
                className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                💳 {t("nav.pos")}
              </Button>
            </Link>
          </div>
        </div>

        <div className="animate-fade-in" style={{ animationDelay: '0.7s' }}>
          <MetricsCards 
            salesToday={dashboardData?.metrics?.salesToday || 0}
            inventoryValue={dashboardData?.metrics?.inventoryValue || 0}
            forecast7d={dashboardData?.metrics?.forecast7d || 0}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-slide-in" style={{ animationDelay: '0.9s' }}>
          <Card className="md:col-span-2 bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02]">
            <CardHeader className="bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-t-lg">
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <span className="text-2xl">🚨</span>
                {t("dashboard.recentAlerts")}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <AlertsList alerts={alerts?.items || []} />
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02]">
            <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-t-lg">
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <span className="text-2xl">🏆</span>
                {t("dashboard.topProducts")}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <TopProducts products={dashboardData?.topProducts || products?.items || []} />
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in" style={{ animationDelay: '1.1s' }}>
          <Link href="/ocr">
            <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 cursor-pointer">
              <CardContent className="p-8 text-center">
                <div className="text-4xl mb-4">📄</div>
                <h3 className="text-xl font-bold text-blue-800 mb-2">{t("dashboard.ocrUpload")}</h3>
                <p className="text-blue-600">Upload receipts and extract data with AI</p>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/analytics">
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 cursor-pointer">
              <CardContent className="p-8 text-center">
                <div className="text-4xl mb-4">📊</div>
                <h3 className="text-xl font-bold text-green-800 mb-2">{t("nav.analytics")}</h3>
                <p className="text-green-600">View real-time business analytics</p>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/offers">
            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 cursor-pointer">
              <CardContent className="p-8 text-center">
                <div className="text-4xl mb-4">🎯</div>
                <h3 className="text-xl font-bold text-yellow-800 mb-2">{t("nav.offers")}</h3>
                <p className="text-yellow-600">Manage promotional offers</p>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/compare">
            <Card className="bg-gradient-to-br from-pink-50 to-red-50 border-2 border-pink-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 cursor-pointer">
              <CardContent className="p-8 text-center">
                <div className="text-4xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-pink-800 mb-2">{t("nav.compare")}</h3>
                <p className="text-pink-600">Compare prices and products</p>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/chat">
            <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 cursor-pointer">
              <CardContent className="p-8 text-center">
                <div className="text-4xl mb-4">💬</div>
                <h3 className="text-xl font-bold text-indigo-800 mb-2">{t("nav.chat")}</h3>
                <p className="text-indigo-600">AI-powered chat and SQL agent</p>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/inventory">
            <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-2 border-cyan-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 cursor-pointer">
              <CardContent className="p-8 text-center">
                <div className="text-4xl mb-4">📦</div>
                <h3 className="text-xl font-bold text-cyan-800 mb-2">{t("nav.inventory")}</h3>
                <p className="text-cyan-600">Manage your inventory</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Email Reports Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in" style={{ animationDelay: '1.3s' }}>
          <EmailReports />
          <BusinessInsights />
        </div>
      </div>
    </div>
  )
}
