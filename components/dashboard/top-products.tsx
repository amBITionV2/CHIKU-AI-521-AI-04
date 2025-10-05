"use client"

type Product = { id: string; name: string; price: number; stock: number; sold?: number }

export function TopProducts({ products = [] as Product[] }) {
  const top = [...products].sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0)).slice(0, 5)
  return (
    <div className="space-y-3">
      {top.map((p) => (
        <div key={p.id} className="flex items-center justify-between border rounded-md p-3">
          <div className="text-sm font-medium">{p.name}</div>
          <div className="text-sm text-muted-foreground">₹{p.price.toFixed(2)}</div>
        </div>
      ))}
      {!top.length && <p className="text-sm text-muted-foreground">No products yet</p>}
    </div>
  )
}
