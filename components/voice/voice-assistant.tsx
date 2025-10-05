"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "next/link"

export function VoiceAssistant() {
  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const transcriptRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window),
    )
  }, [])

  useEffect(() => {
    if (!supported || !listening) return
    const Rec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const rec = new Rec()
    rec.lang = "en-IN"
    rec.continuous = true
    rec.interimResults = true
    rec.onresult = (e: any) => {
      const text = Array.from(e.results)
        .map((r: any) => r[0].transcript)
        .join(" ")
      if (transcriptRef.current) transcriptRef.current.textContent = text
      // simple nav intents
      const t = text.toLowerCase()
      if (t.includes("inventory")) window.location.href = "/inventory"
      if (t.includes("billing") || t.includes("pos")) window.location.href = "/pos"
      if (t.includes("offers")) window.location.href = "/offers"
      if (t.includes("analytics")) window.location.href = "/analytics"
    }
    rec.start()
    return () => rec.stop()
  }, [supported, listening])

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => setListening((l) => !l)} disabled={!supported}>
          {listening ? "Stop Listening" : "Start Voice"}
        </Button>
        {!supported && <span className="text-sm text-muted-foreground">Voice not supported in this browser.</span>}
      </div>
      <Card className="p-3">
        <p className="text-sm text-muted-foreground">
          Try commands: "Go to inventory", "Open billing", "Show offers", "Open analytics"
        </p>
        <p ref={transcriptRef} className="mt-2 text-sm" aria-live="polite" />
        <div className="mt-3 flex gap-2 text-sm">
          <Link className="underline" href="/inventory">
            Inventory
          </Link>
          <Link className="underline" href="/pos">
            Billing
          </Link>
          <Link className="underline" href="/offers">
            Offers
          </Link>
          <Link className="underline" href="/analytics">
            Analytics
          </Link>
        </div>
      </Card>
    </div>
  )
}
