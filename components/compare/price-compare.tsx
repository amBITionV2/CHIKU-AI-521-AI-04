"use client"

import useSWR from "swr"
import { Input } from "@/components/ui/input"
import { useMemo, useState } from "react"

const fetcher = (u: string) => fetch(u).then((r) => r.json())

export function PriceCompare() {
  const { data } = useSWR("/api/products", fetcher)
  const [query, setQuery] = useState("")
  const base = useMemo(() => data?.items || [], [data])
  const matches = useMemo(
    () => base.filter((p: any) => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 10),
    [base, query],
  )

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input placeholder="Search product..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <ul className="space-y-2">
        {matches.map((p: any) => {
          const competitor = Math.max(10, Math.round(p.price * (0.9 + Math.random() * 0.2)))
          const diff = competitor - p.price
          return (
            <li key={p.id} className="flex items-center justify-between border rounded px-3 py-2 text-sm">
              <div className="font-medium">{p.name}</div>
              <div className="flex items-center gap-6">
                <span>Your Price: ₹{p.price}</span>
                <span>Competitor: ₹{competitor}</span>
                <span className={diff > 0 ? "text-green-600" : "text-red-600"}>{diff > 0 ? "Cheaper" : "Higher"}</span>
              </div>
            </li>
          )
        })}
      </ul>
      {!matches.length && <p className="text-sm text-muted-foreground">Search to compare prices.</p>}
    </div>
  )
}
