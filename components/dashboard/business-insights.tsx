"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function BusinessInsights() {
  const { data, error } = useSWR("/api/insights", fetcher, { refreshInterval: 30000 })

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>📊 Business Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Unable to load insights</p>
        </CardContent>
      </Card>
    )
  }

  if (!data?.success) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>📊 Business Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading insights...</p>
        </CardContent>
      </Card>
    )
  }

  const { insights } = data

  return (
    <Card>
      <CardHeader>
        <CardTitle>📊 Business Insights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{insights.metrics.totalProducts}</div>
            <div className="text-xs text-muted-foreground">Total Products</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">₹{Math.round(insights.metrics.inventoryValue / 1000)}K</div>
            <div className="text-xs text-muted-foreground">Inventory Value</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">₹{insights.metrics.averagePrice}</div>
            <div className="text-xs text-muted-foreground">Avg Price</div>
          </div>
        </div>

        {/* Top Brands */}
        <div>
          <h4 className="text-sm font-semibold mb-2">🏆 Top Selling Brands</h4>
          <div className="space-y-2">
            {insights.topBrands.slice(0, 3).map((brand: any, index: number) => (
              <div key={brand.brand} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{index + 1}</Badge>
                  <span>{brand.brand}</span>
                </div>
                <div className="text-muted-foreground">
                  {brand.totalSold} units
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Performance */}
        <div>
          <h4 className="text-sm font-semibold mb-2">📈 Category Performance</h4>
          <div className="space-y-2">
            {insights.categoryPerformance.slice(0, 3).map((category: any) => (
              <div key={category.category} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{category.category}</span>
                  <span className="text-muted-foreground">{category.productCount} products</span>
                </div>
                <Progress 
                  value={(category.productCount / insights.metrics.totalProducts) * 100} 
                  className="h-2"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts */}
        {insights.lowStockCategories.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2 text-red-600">⚠️ Low Stock Categories</h4>
            <div className="space-y-1">
              {insights.lowStockCategories.map((category: any) => (
                <div key={category.category} className="flex justify-between text-sm">
                  <span>{category.category}</span>
                  <Badge variant="destructive">
                    {category.lowStockProducts} items low
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* High Value Products */}
        <div>
          <h4 className="text-sm font-semibold mb-2">💎 High Value Products</h4>
          <div className="space-y-1">
            {insights.highValueProducts.slice(0, 3).map((product: any) => (
              <div key={product.name} className="flex justify-between text-sm">
                <span className="truncate">{product.name}</span>
                <span className="text-muted-foreground">₹{Math.round(product.totalValue / 1000)}K</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sales Trend */}
        {insights.salesTrend.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2">📊 Recent Sales Trend</h4>
            <div className="space-y-1">
              {insights.salesTrend.slice(0, 3).map((day: any) => (
                <div key={day.date} className="flex justify-between text-sm">
                  <span>{new Date(day.date).toLocaleDateString()}</span>
                  <span className="text-muted-foreground">₹{Math.round(day.revenue)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
