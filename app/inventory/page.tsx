"use client"

import useSWR, { mutate } from "swr"
import { InventoryTable } from "@/components/inventory/inventory-table"
import { BulkUpload } from "@/components/inventory/bulk-upload"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { useLocale } from "@/components/locale-context"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function InventoryPage() {
  const { t } = useLocale()
  const { data } = useSWR("/api/inventory", fetcher)

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="grid gap-8 p-6">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 bg-clip-text text-transparent animate-pulse mb-4">
            📦 {t("inventory.title")}
          </h1>
          <p className="text-xl text-gray-600 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            🚀 Manage your inventory with AI-powered insights
          </p>
        </div>
        
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-slide-in" style={{ animationDelay: '0.5s' }}>
          <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <span className="text-2xl">📋</span>
              {t("inventory.manage")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <InventoryTable products={data?.items || []} onChange={() => mutate("/api/inventory")} />
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-fade-in" style={{ animationDelay: '0.7s' }}>
          <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <span className="text-2xl">📤</span>
              {t("inventory.bulkUpload")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <BulkUpload onUploaded={() => mutate("/api/inventory")} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
