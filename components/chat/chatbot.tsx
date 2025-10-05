"use client"

import { useLocale } from "@/components/locale-context"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Database, ExternalLink, MessageSquare } from "lucide-react"

type Message = { role: "user" | "assistant"; text: string }

export function Chatbot() {
  const { locale } = useLocale()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLaunchingSQL, setIsLaunchingSQL] = useState(false)

  const reply = (q: string) => {
    const isKn = locale === "kn"
    const lower = q.toLowerCase()
    let text = isKn ? "ಕ್ಷಮಿಸಿ, ನನಗೆ ಗೊತ್ತಿಲ್ಲ." : "Sorry, I’m not sure."
    if (lower.includes("price") || lower.includes("ಬೆಲೆ"))
      text = isKn ? "ಈಗಿನ ಬೆಲೆ: ₹100-₹500 ನಡುವೆ." : "Current prices range ₹100–₹500."
    if (lower.includes("offer") || lower.includes("ಆಫರ್"))
      text = isKn ? "ಈ ವಾರದ ಆಫರ್: 10% ರಿಯಾಯಿತಿ." : "This week’s offer: 10% off."
    if (lower.includes("help") || lower.includes("ಸಹಾಯ"))
      text = isKn ? "ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ನೀವು ಏನು ಬೇಕು?" : "I can help. What do you need?"
    return text
  }

  const send = () => {
    if (!input.trim()) return
    const q = input.trim()
    setMessages((m) => [...m, { role: "user", text: q }])
    setInput("")
    const a = reply(q)
    setTimeout(() => setMessages((m) => [...m, { role: "assistant", text: a }]), 300)
  }

  const launchSQLAgent = async () => {
    setIsLaunchingSQL(true)
    try {
      const response = await fetch('http://localhost:5000/launch-sql-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Open the SQL Agent in a new tab
        window.open(data.url, '_blank')
        setMessages((prev) => [...prev, { 
          role: "assistant", 
          text: `🚀 SQL Agent launched successfully! Opening at ${data.url}` 
        }])
      } else {
        setMessages((prev) => [...prev, { 
          role: "assistant", 
          text: `❌ Failed to launch SQL Agent: ${data.error}` 
        }])
      }
    } catch (error) {
      setMessages((prev) => [...prev, { 
        role: "assistant", 
        text: `❌ Error launching SQL Agent: ${error}` 
      }])
    } finally {
      setIsLaunchingSQL(false)
    }
  }

  return (
    <div className="grid gap-6">
      {/* SQL Agent Launch Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-t-lg">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Database className="h-6 w-6 animate-bounce" />
            🗄️ Advanced SQL Agent
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-gray-700 mb-4">
            Launch an interactive SQL Agent to query your database using natural language. 
            Ask questions about sales, inventory, and get AI-powered insights.
          </p>
          <Button 
            onClick={launchSQLAgent}
            disabled={isLaunchingSQL}
            className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            {isLaunchingSQL ? (
              <>
                <Database className="mr-2 h-5 w-5 animate-spin" />
                Launching...
              </>
            ) : (
              <>
                <ExternalLink className="mr-2 h-5 w-5" />
                Launch SQL Agent
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Regular Chat Interface */}
      <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 shadow-lg hover:shadow-xl transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-t-lg">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <MessageSquare className="h-6 w-6 animate-bounce" />
            💬 Quick Chat Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid gap-4">
            <div className="border rounded min-h-48 p-4 space-y-3 bg-white shadow-inner">
              {messages.map((m, i) => (
                <div key={i} className={`text-sm p-3 rounded-lg ${
                  m.role === "assistant" 
                    ? "bg-blue-100 text-blue-800 border-l-4 border-blue-500" 
                    : "bg-gray-100 text-gray-800 border-l-4 border-gray-500"
                }`}>
                  <b className="font-semibold">{m.role === "assistant" ? "🤖 Assistant" : "👤 You"}:</b> 
                  <span className="ml-2">{m.text}</span>
                </div>
              ))}
              {!messages.length && (
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
                  <p className="text-gray-600 font-medium">Ask about offers, prices, or help (EN/KN)</p>
                  <p className="text-sm text-gray-500 mt-2">Try: "What are the current offers?" or "Show me prices"</p>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type in English or Kannada..."
                onKeyDown={(e) => (e.key === "Enter" ? send() : undefined)}
                className="flex-1 border-2 border-purple-200 focus:border-purple-400 rounded-xl px-4 py-3"
              />
              <Button 
                onClick={send}
                className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                Send
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
