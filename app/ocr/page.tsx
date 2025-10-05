"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { useLocale } from "@/components/locale-context"
import { Loader2, CheckCircle, AlertCircle, Upload } from "lucide-react"
import Image from "next/image"

type ParsedItem = { 
  item: string
  quantity: number
  price: number
  tax: number
  total_amount: number
}

export default function OCRPage() {
  const { t } = useLocale()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [parsed, setParsed] = useState<ParsedItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{ type: "success" | "error", message: string } | null>(null)

  const onSelect = (f: File | null) => {
    setFile(f)
    setParsed([])
    setResult(null)
    if (f) setPreview(URL.createObjectURL(f))
    else setPreview(null)
  }

  const extract = async () => {
    if (!file) return
    
    setIsLoading(true)
    setResult(null)
    
    try {
      const formData = new FormData()
      formData.append("file", file)
      
      const response = await fetch("http://localhost:5000/upload-receipt", {
        method: "POST",
        body: formData,
      })
      
      const data = await response.json()
      console.log("Backend response:", data)
      
      if (data.items && data.items.length > 0) {
        console.log("Received items:", data.items)
        // Ensure all numeric fields are properly converted
        const processedItems = data.items.map((item: any) => ({
          ...item,
          quantity: Number(item.quantity) || 0,
          price: Number(item.price) || 0,
          tax: Number(item.tax) || 0,
          total_amount: Number(item.total_amount) || 0
        }))
        setParsed(processedItems)
        setResult({ type: "success", message: `Successfully extracted ${data.items.length} items` })
      } else {
        setResult({ type: "error", message: data.error || "Failed to extract data" })
      }
    } catch (error) {
      setResult({ 
        type: "error", 
        message: "Network error. Please make sure the Python backend server is running on port 5000." 
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid gap-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-pulse">
          {t("ocr.title")}
        </h1>
        <p className="text-muted-foreground mt-2 animate-fade-in">
          Upload your receipt and let AI extract the data automatically
        </p>
      </div>
      
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02]">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
          <CardTitle className="text-2xl font-bold flex items-center gap-2">
            <Upload className="h-6 w-6 animate-bounce" />
            {t("ocr.uploadReceipt")}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid gap-4">
            <div className="flex items-center gap-2">
              <Input 
                type="file" 
                accept="image/*" 
                onChange={(e) => onSelect(e.target.files?.[0] || null)} 
                className="flex-1"
              />
              <Button 
                onClick={extract} 
                disabled={!file || isLoading}
                className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    <span className="animate-pulse">Processing...</span>
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-5 w-5 animate-bounce" />
                    <span className="font-semibold">Extract Data</span>
                  </>
                )}
              </Button>
            </div>

            {/* Result Alert */}
            {result && (
              <Alert 
                variant={result.type === "error" ? "destructive" : "default"}
                className={`animate-slide-in ${
                  result.type === "success" 
                    ? "bg-gradient-to-r from-green-50 to-emerald-50 border-green-200" 
                    : "bg-gradient-to-r from-red-50 to-pink-50 border-red-200"
                } shadow-lg`}
              >
                {result.type === "success" ? (
                  <CheckCircle className="h-5 w-5 text-green-600 animate-pulse" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600 animate-pulse" />
                )}
                <AlertDescription className="font-semibold">{result.message}</AlertDescription>
              </Alert>
            )}

            {preview && (
              <div className="flex items-start gap-6 animate-fade-in">
                <div className="relative group">
                  <Image
                    src={preview || "/placeholder.svg"}
                    alt="Receipt preview"
                    width={240}
                    height={320}
                    className="rounded-lg border-2 border-blue-200 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    ✨ Extracted Items (AI Powered)
                  </h3>
                  {parsed.length > 0 ? (
                    <div className="space-y-2">
                      <div className="grid gap-2">
                        {parsed.map((p, i) => (
                          <div 
                            key={i} 
                            className="bg-gradient-to-r from-white to-blue-50 border-2 border-blue-200 rounded-xl p-4 text-sm shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:border-blue-300 animate-slide-in"
                            style={{ animationDelay: `${i * 100}ms` }}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <span className="font-bold text-gray-800 text-base">{p.item}</span>
                              <span className="font-bold text-green-600 text-lg bg-green-100 px-3 py-1 rounded-full">
                                ₹{p.total_amount.toFixed(2)}
                              </span>
                            </div>
                            <div className="text-gray-600 text-xs space-y-1 bg-gray-50 p-2 rounded-lg">
                              <div className="flex justify-between">
                                <span>Quantity:</span>
                                <span className="font-semibold text-blue-600">{p.quantity}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Price:</span>
                                <span className="font-semibold text-purple-600">₹{p.price.toFixed(2)}</span>
                              </div>
                              {p.tax > 0 && (
                                <div className="flex justify-between">
                                  <span>Tax:</span>
                                  <span className="font-semibold text-orange-600">₹{p.tax.toFixed(2)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="animate-pulse">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                          <Upload className="h-8 w-8 text-white animate-bounce" />
                        </div>
                        <p className="text-lg font-semibold text-gray-600 mb-2">
                          {isLoading ? "🤖 AI is processing your receipt..." : "📄 No items extracted yet"}
                        </p>
                        <p className="text-sm text-gray-500">
                          {isLoading ? "Please wait while our AI analyzes your receipt" : "Click 'Extract Data' to process the receipt"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {!preview && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-full mx-auto mb-4 flex items-center justify-center animate-pulse">
                    <Upload className="h-10 w-10 text-white animate-bounce" />
                  </div>
                  <p className="text-lg font-semibold text-gray-700 mb-2">
                    🚀 AI-Powered Receipt Processing
                  </p>
                  <p className="text-sm text-gray-600 max-w-2xl mx-auto">
                    Upload a receipt image and let our advanced AI automatically extract items, quantities, prices, and taxes. 
                    Our system uses cutting-edge OCR technology to process your documents instantly.
                  </p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-6 bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                    <h4 className="font-bold text-yellow-800 mb-3 flex items-center gap-2">
                      <span className="text-2xl">📝</span>
                      Manual Entry Option
                    </h4>
                    <p className="text-sm text-yellow-700">
                      If OCR is not available, you can manually enter receipt data. 
                      The system will process it using AI to structure the information.
                    </p>
                  </div>
                  
                  <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                    <h4 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                      <span className="text-2xl">⚡</span>
                      Instant Processing
                    </h4>
                    <p className="text-sm text-green-700">
                      Our AI processes receipts in seconds, automatically detecting and categorizing all items with high accuracy.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
