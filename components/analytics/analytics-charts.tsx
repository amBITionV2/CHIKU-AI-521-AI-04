"use client"

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type SalesData = { date: string; revenue: number; units: number; products: number }
type InventoryData = { category: string; productCount: number; totalStock: number; categoryValue: number; avgPrice: number }
type TopProduct = { name: string; brand: string; totalSold: number; totalRevenue: number; avgPrice: number }
type BrandData = { brand: string; productCount: number; totalSold: number; totalRevenue: number }
type LowStockItem = { name: string; category: string; stock: number; price: number; stockValue: number }

interface AnalyticsData {
  sales: SalesData[]
  inventory: InventoryData[]
  topProducts: TopProduct[]
  brandPerformance: BrandData[]
  forecast: { next7Days: number; next30Days: number; confidence: string }
  lowStock: LowStockItem[]
  summary: {
    totalSalesDays: number
    totalCategories: number
    totalProducts: number
    totalBrands: number
    lowStockItems: number
  }
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff', '#00ffff', '#ffff00']

export function AnalyticsCharts({ data }: { data: AnalyticsData }) {
  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Loading analytics data...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{data.summary.totalSalesDays}</div>
            <div className="text-sm text-blue-600">Sales Days</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{data.summary.totalCategories}</div>
            <div className="text-sm text-green-600">Categories</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{data.summary.totalBrands}</div>
            <div className="text-sm text-purple-600">Brands</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{data.summary.lowStockItems}</div>
            <div className="text-sm text-red-600">Low Stock</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Revenue Chart */}
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-blue-800">📈 Daily Sales Revenue (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.sales}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis tickFormatter={(value) => `₹${value}`} />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Performance */}
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-green-800">📦 Category Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.inventory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="category" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis tickFormatter={(value) => `₹${value}`} />
                  <Tooltip 
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Value']}
                  />
                  <Bar dataKey="categoryValue" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Brand Performance Pie Chart */}
        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-purple-800">🏆 Brand Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.brandPerformance}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ brand, percent }) => `${brand} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="totalRevenue"
                  >
                    {data.brandPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-orange-800">🥇 Top Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.topProducts.slice(0, 5).map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      #{index + 1}
                    </Badge>
                    <div>
                      <div className="font-semibold text-gray-800">{product.name}</div>
                      <div className="text-sm text-gray-600">{product.brand}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-orange-600">{product.totalSold} units</div>
                    <div className="text-sm text-gray-600">₹{product.totalRevenue.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Forecast and Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Forecast */}
        <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-indigo-800">🔮 Sales Forecast</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-white rounded-lg">
                <span className="font-semibold">Next 7 Days</span>
                <span className="text-2xl font-bold text-indigo-600">₹{data.forecast.next7Days.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-white rounded-lg">
                <span className="font-semibold">Next 30 Days</span>
                <span className="text-2xl font-bold text-indigo-600">₹{data.forecast.next30Days.toLocaleString()}</span>
              </div>
              <div className="text-center">
                <Badge variant={data.forecast.confidence === 'high' ? 'default' : 'secondary'}>
                  Confidence: {data.forecast.confidence}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-red-800">⚠️ Low Stock Alert</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {data.lowStock.slice(0, 8).map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
                  <div>
                    <div className="font-semibold text-gray-800">{item.name}</div>
                    <div className="text-sm text-gray-600">{item.category}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-red-600">{item.stock} left</div>
                    <div className="text-sm text-gray-600">₹{item.price}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
