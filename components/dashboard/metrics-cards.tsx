"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { TrendingUp, Package, BarChart3 } from "lucide-react"

interface MetricsCardsProps {
  salesToday?: number
  inventoryValue?: number
  forecast7d?: number
}

export function MetricsCards({ 
  salesToday = 0, 
  inventoryValue = 0, 
  forecast7d = 0 
}: MetricsCardsProps) {

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 animate-fade-in">
        <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-t-lg">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="h-6 w-6 animate-bounce" />
            Sales Today
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="text-4xl font-bold text-green-600 mb-2 animate-pulse">
            ₹{salesToday.toLocaleString()}
          </div>
          <p className="text-sm text-green-600 font-semibold">💰 Revenue Generated</p>
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-t-lg">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Package className="h-6 w-6 animate-bounce" />
            Inventory Value
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="text-4xl font-bold text-blue-600 mb-2 animate-pulse">
            ₹{inventoryValue.toLocaleString()}
          </div>
          <p className="text-sm text-blue-600 font-semibold">📦 Total Stock Value</p>
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-t-lg">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 animate-bounce" />
            Forecast (7d)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="text-4xl font-bold text-purple-600 mb-2 animate-pulse">
            ₹{forecast7d.toLocaleString()}
          </div>
          <p className="text-sm text-purple-600 font-semibold">🔮 Predicted Revenue</p>
        </CardContent>
      </Card>
    </div>
  )
}
