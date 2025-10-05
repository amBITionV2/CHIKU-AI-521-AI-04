"use client"

import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"

type Product = {
  id: string
  name: string
  sku: string
  price: number
  stock: number
  minStock: number
  category?: string
}

export function InventoryTable({ products, onChange }: { products: Product[]; onChange: () => void }) {
  const [query, setQuery] = useState("")
  const [sortKey, setSortKey] = useState<keyof Product>("name")
  const [ascending, setAscending] = useState(true)
  const { toast } = useToast()

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    const rows = products.filter((p) => [p.name, p.sku, p.category].join(" ").toLowerCase().includes(q))
    return rows.sort((a, b) => {
      const av = a[sortKey] as any,
        bv = b[sortKey] as any
      return (av > bv ? 1 : av < bv ? -1 : 0) * (ascending ? 1 : -1)
    })
  }, [products, query, sortKey, ascending])

  const updateField = async (id: string, field: keyof Product, value: any) => {
    const res = await fetch("/api/inventory", { method: "PUT", body: JSON.stringify({ id, field, value }) })
    if (res.ok) {
      toast({ title: "Updated", description: "Product updated successfully" })
      onChange()
    } else {
      toast({ title: "Error", description: "Failed to update", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input placeholder="Search products..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button
          variant="outline"
          onClick={() => {
            setAscending((a) => !a)
          }}
        >
          {ascending ? "Asc" : "Desc"}
        </Button>
      </div>
      <div className="overflow-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-secondary">
            <tr>
              {["name", "sku", "category", "price", "stock", "minStock"].map((k) => (
                <th key={k} className="text-left p-2 cursor-pointer" onClick={() => setSortKey(k as keyof Product)}>
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">
                  <InlineEdit value={p.name} onSave={(v) => updateField(p.id, "name", v)} />
                </td>
                <td className="p-2">{p.sku}</td>
                <td className="p-2">
                  <InlineEdit value={p.category || ""} onSave={(v) => updateField(p.id, "category", v)} />
                </td>
                <td className="p-2">
                  <InlineEdit
                    type="number"
                    value={String(p.price)}
                    onSave={(v) => updateField(p.id, "price", Number(v))}
                  />
                </td>
                <td className="p-2">
                  <div className="flex items-center gap-2">
                    <InlineEdit
                      type="number"
                      value={String(p.stock)}
                      onSave={(v) => updateField(p.id, "stock", Number(v))}
                    />
                    <div className="min-w-24 grow">
                      <Progress value={Math.min(100, Math.round((p.stock / Math.max(1, p.minStock)) * 100))} />
                    </div>
                  </div>
                </td>
                <td className="p-2">
                  <InlineEdit
                    type="number"
                    value={String(p.minStock)}
                    onSave={(v) => updateField(p.id, "minStock", Number(v))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function InlineEdit({
  value,
  onSave,
  type = "text",
}: { value: string; onSave: (v: string) => void; type?: "text" | "number" }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(value)
  return editing ? (
    <div className="flex items-center gap-2">
      <input
        className="w-full bg-transparent border rounded px-2 py-1"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        type={type}
      />
      <button
        className="text-primary text-xs"
        onClick={() => {
          onSave(val)
          setEditing(false)
        }}
      >
        Save
      </button>
    </div>
  ) : (
    <button className="text-left w-full hover:underline" onClick={() => setEditing(true)}>
      {value || <span className="text-muted-foreground">—</span>}
    </button>
  )
}
