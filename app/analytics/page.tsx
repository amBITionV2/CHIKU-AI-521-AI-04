"use client"

import useSWR from "swr"
import { AnalyticsCharts } from "@/components/analytics/analytics-charts"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { useLocale } from "@/components/locale-context"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function AnalyticsPage() {
  const { t } = useLocale()
  const { data, error } = useSWR("/api/analytics", fetcher, { refreshInterval: 15000 })
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="grid gap-8 p-6">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent animate-pulse mb-4">
            📊 {t("analytics.title")}
          </h1>
          <p className="text-xl text-gray-600 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            🚀 Real-time analytics with live database insights
          </p>
        </div>
        
        {error && (
          <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 shadow-xl animate-slide-in">
            <CardContent className="p-6 text-center">
              <p className="text-red-600 font-semibold">❌ Failed to load analytics data</p>
              <p className="text-sm text-red-500 mt-2">Please check your database connection</p>
            </CardContent>
          </Card>
        )}
        
        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-slide-in" style={{ animationDelay: '0.5s' }}>
          <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <span className="text-2xl">📈</span>
              Real-Time Business Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <AnalyticsCharts data={data?.data} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
