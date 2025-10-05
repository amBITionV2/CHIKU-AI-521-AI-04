"use client"

import Papa from "papaparse"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

type Row = { name: string; sku: string; price: number; stock: number; minStock: number; category?: string }

export function BulkUpload({ onUploaded }: { onUploaded: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const { toast } = useToast()

  const submit = () => {
    if (!file) return
    Papa.parse<Row>(file, {
      header: true,
      complete: async (results) => {
        const rows = results.data.filter((r) => r.name && r.sku)
        const res = await fetch("/api/inventory", { method: "POST", body: JSON.stringify({ items: rows }) })
        if (res.ok) {
          toast({ title: "Uploaded", description: `Added ${rows.length} products` })
          onUploaded()
        } else {
          toast({ title: "Error", description: "Upload failed", variant: "destructive" })
        }
      },
    })
  }

  return (
    <div className="flex items-center gap-2">
      <Input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} aria-label="Upload CSV" />
      <Button onClick={submit} disabled={!file}>
        Import CSV
      </Button>
      <a
        href="data:text/csv,name,sku,price,stock,minStock,category"
        download="template.csv"
        className="text-sm underline"
      >
        Download template
      </a>
    </div>
  )
}
