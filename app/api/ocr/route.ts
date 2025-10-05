import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  const form = await req.formData()
  const name = (form.get("fileName") as string) || "receipt.jpg"
  const seed = Array.from(name).reduce((a, c) => a + c.charCodeAt(0), 0)
  const items = [
    { name: "Bananas 1kg", qty: (seed % 3) + 1, price: 59 },
    { name: "Milk 1L", qty: (seed % 2) + 1, price: 52 },
    { name: "Bread", qty: 1, price: 45 },
  ]
  return NextResponse.json({ items })
}
