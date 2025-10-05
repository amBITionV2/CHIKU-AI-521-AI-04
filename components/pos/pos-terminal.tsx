"use client"

import useSWR from "swr"
import { useEffect, useMemo, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Product = { id: string; name: string; sku: string; price: number; stock: number }

const fetcher = (u: string) => fetch(u).then((r) => r.json())

export function POSTerminal() {
  const { data } = useSWR("/api/products", fetcher)
  const [query, setQuery] = useState("")
  const [cart, setCart] = useState<{ id: string; name: string; qty: number; price: number }[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const matches = useMemo(() => {
    const q = query.toLowerCase()
    return (data?.items || []).filter((p: Product) => [p.name, p.sku].join(" ").toLowerCase().includes(q)).slice(0, 10)
  }, [data, query])

  const addToCart = (p: Product, qty = 1) => {
    setCart((prev) => {
      const ex = prev.find((i) => i.id === p.id)
      if (ex) return prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + qty } : i))
      return [...prev, { id: p.id, name: p.name, qty, price: p.price }]
    })
    setQuery("")
    inputRef.current?.focus()
  }

  useEffect(() => {
    let active = true
    async function tryBarcode() {
      if (typeof window === "undefined") return
      // @ts-ignore
      if (!("BarcodeDetector" in window)) return
      // @ts-ignore
      const detector = new window.BarcodeDetector({ formats: ["ean_13", "upc_a", "code_128"] })
      const video = document.createElement("video")
      video.playsInline = true
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        video.srcObject = stream
        await video.play()
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")!
        const loop = async () => {
          if (!active) return
          canvas.width = video.videoWidth
          canvas.height = video.videoHeight
          ctx.drawImage(video, 0, 0)
          const bitmap = await createImageBitmap(canvas)
          const codes = await detector.detect(bitmap)
          if (codes?.[0]?.rawValue) {
            const code = codes[0].rawValue
            const p = (data?.items || []).find((x: Product) => x.sku === code)
            if (p) addToCart(p, 1)
          }
          requestAnimationFrame(loop)
        }
        loop()
      } catch {
        // ignore
      }
    }
    tryBarcode()
    return () => {
      active = false
    }
  }, [data])

  const subtotal = cart.reduce((a, i) => a + i.price * i.qty, 0)
  const tax = Math.round(subtotal * 0.05 * 100) / 100
  const discount = subtotal > 1000 ? Math.round(subtotal * 0.03 * 100) / 100 : 0
  const total = Math.round((subtotal + tax - discount) * 100) / 100

  const checkout = () => {
    window.print()
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Search / Scan</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            ref={inputRef}
            placeholder="Search product or scan barcode..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul className="mt-3 space-y-1">
            {matches.map((m: Product) => (
              <li key={m.id} className="flex items-center justify-between border rounded px-2 py-1">
                <div className="text-sm">{m.name}</div>
                <Button size="sm" onClick={() => addToCart(m)}>
                  Add
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Cart</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {cart.map((i) => (
              <li key={i.id} className="flex items-center justify-between">
                <div className="text-sm">
                  {i.name} × {i.qty}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() =>
                      setCart((c) => c.map((x) => (x.id === i.id ? { ...x, qty: Math.max(1, x.qty - 1) } : x)))
                    }
                  >
                    -
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => setCart((c) => c.map((x) => (x.id === i.id ? { ...x, qty: x.qty + 1 } : x)))}
                  >
                    +
                  </Button>
                  <div className="w-16 text-right">₹{(i.price * i.qty).toFixed(2)}</div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t pt-3 text-sm space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (5%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount</span>
              <span>₹{discount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            <Button className="w-full mt-2" onClick={checkout}>
              Generate Bill
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
