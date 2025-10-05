"use client"

import { Chatbot } from "@/components/chat/chatbot"
import { useLocale } from "@/components/locale-context"

export default function ChatPage() {
  const { t } = useLocale()
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="grid gap-8 p-6">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-pulse mb-4">
            💬 {t("chat.title")}
          </h1>
          <p className="text-xl text-gray-600 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            🚀 AI-powered chatbot for instant business assistance
          </p>
        </div>
        
        <div className="animate-slide-in" style={{ animationDelay: '0.5s' }}>
          <Chatbot />
        </div>
      </div>
    </div>
  )
}
