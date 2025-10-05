"use client"

import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Package, CheckCircle, XCircle } from "lucide-react"

type Alert = { 
  id: string
  type: "stock" | "sales" | "system"
  severity: "low" | "medium" | "high"
  message: string
  timestamp?: string
  product?: {
    name: string
    category: string
    brand: string
    stock: number
    price: number
    stockValue: number
  }
}

export function AlertsList({ alerts = [] as Alert[] }) {
  if (!alerts.length) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
        <p className="text-green-600 font-semibold">All Good!</p>
        <p className="text-sm text-gray-500">No alerts at this time</p>
      </div>
    )
  }

  const getAlertIcon = (alert: Alert) => {
    if (alert.type === "stock") {
      if (alert.severity === "high") {
        return <XCircle className="h-5 w-5 text-red-500" />
      }
      return <AlertTriangle className="h-5 w-5 text-orange-500" />
    }
    if (alert.type === "system") {
      return <CheckCircle className="h-5 w-5 text-green-500" />
    }
    return <Package className="h-5 w-5 text-blue-500" />
  }

  const getAlertBgColor = (alert: Alert) => {
    if (alert.type === "stock") {
      if (alert.severity === "high") {
        return "bg-gradient-to-r from-red-50 to-pink-50 border-red-200"
      }
      return "bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200"
    }
    if (alert.type === "system") {
      return "bg-gradient-to-r from-green-50 to-emerald-50 border-green-200"
    }
    return "bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200"
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      case "medium":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {alerts.map((alert) => (
        <div 
          key={alert.id} 
          className={`flex items-start gap-3 p-4 rounded-xl border-2 shadow-sm hover:shadow-md transition-all duration-200 ${getAlertBgColor(alert)}`}
        >
          <div className="flex-shrink-0 mt-0.5">
            {getAlertIcon(alert)}
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 leading-relaxed">
              {alert.message}
            </p>
            
            {alert.product && (
              <div className="mt-2 p-2 bg-white/50 rounded-lg">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="font-semibold text-gray-600">Category:</span>
                    <span className="ml-1 text-gray-800">{alert.product.category}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Brand:</span>
                    <span className="ml-1 text-gray-800">{alert.product.brand}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Price:</span>
                    <span className="ml-1 text-gray-800">₹{alert.product.price.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Stock Value:</span>
                    <span className="ml-1 text-gray-800">₹{alert.product.stockValue.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
            
            <div className="mt-2 flex gap-2 flex-wrap">
              <Badge 
                variant="secondary" 
                className="bg-white/70 text-gray-700 border-gray-300"
              >
                {alert.type}
              </Badge>
              <Badge 
                className={`${getSeverityColor(alert.severity)} font-semibold`}
              >
                {alert.severity}
              </Badge>
              {alert.timestamp && (
                <Badge 
                  variant="outline" 
                  className="bg-white/50 text-gray-600 border-gray-300 text-xs"
                >
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </Badge>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
