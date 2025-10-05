"use client"

import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

type Offer = { id: string; title: string; discount: number; active: boolean }

export function OffersManager() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [title, setTitle] = useState("")
  const [discount, setDiscount] = useState(10)

  useEffect(() => {
    const saved = localStorage.getItem("offers")
    if (saved) setOffers(JSON.parse(saved))
  }, [])

  useEffect(() => {
    localStorage.setItem("offers", JSON.stringify(offers))
  }, [offers])

  const add = () => {
    setOffers((o) => [...o, { id: crypto.randomUUID(), title, discount, active: true }])
    setTitle("")
    setDiscount(10)
  }

  const toggle = (id: string) => setOffers((o) => o.map((x) => (x.id === id ? { ...x, active: !x.active } : x)))
  const remove = (id: string) => setOffers((o) => o.filter((x) => x.id !== id))

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardContent className="pt-6 space-y-3">
          <Input placeholder="Offer title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input
            type="number"
            placeholder="Discount (%)"
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
          />
          <Button onClick={add} disabled={!title}>
            Create Offer
          </Button>
        </CardContent>
      </Card>
      <div className="space-y-3">
        {offers.map((o) => (
          <div key={o.id} className="flex items-center justify-between border rounded px-3 py-2">
            <div>
              <div className="font-medium">{o.title}</div>
              <div className="text-sm text-muted-foreground">
                {o.discount}% off — {o.active ? "Active" : "Inactive"}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toggle(o.id)}>
                {o.active ? "Disable" : "Enable"}
              </Button>
              <Button variant="destructive" size="sm" onClick={() => remove(o.id)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
        {!offers.length && <p className="text-sm text-muted-foreground">No offers yet</p>}
      </div>
    </div>
  )
}
