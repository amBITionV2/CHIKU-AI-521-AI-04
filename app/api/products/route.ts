import { type NextRequest, NextResponse } from "next/server"
import { Pool } from "pg"

// Database connection configuration
const pool = new Pool({
  user: process.env.DB_USER || "avnadmin",
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || "15738"),
  database: process.env.DB_NAME || "defaultdb",
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false
})

type Product = {
  id: string
  name: string
  sku: string
  price: number
  stock: number
  minStock: number
  category?: string
  sold?: number
}

export async function GET() {
  try {
    console.log("🔍 Products API: Starting database connection...")
    const client = await pool.connect()
    console.log("✅ Products API: Database connected successfully")
    
    // Get all products from the products table
    const productsQuery = `
      SELECT 
        product_id as id,
        name,
        sku,
        price,
        stock,
        10 as min_stock,
        category,
        brand,
        unit
      FROM products 
      ORDER BY name ASC
    `
    
    const productsResult = await client.query(productsQuery)
    console.log(`📦 Products API: Found ${productsResult.rows.length} products`)
    
    const products = productsResult.rows.map(row => ({
      id: row.id.toString(),
      name: row.name,
      sku: row.sku,
      price: parseFloat(row.price),
      stock: parseInt(row.stock),
      minStock: row.min_stock,
      category: row.category,
      sold: 0 // We'll calculate this from sales data if needed
    }))
    
    client.release()
    
    return NextResponse.json({ items: products })

  } catch (error) {
    console.error("❌ Products API: Database error:", error)
    
    // Return fallback data if database connection fails
    return NextResponse.json({
      items: [
        {
          id: "1",
          name: "Rice 10kg",
          sku: "IN-0001",
          price: 599,
          stock: 24,
          minStock: 10,
          category: "Grocery",
          sold: 120,
        },
        {
          id: "2",
          name: "Sunflower Oil 1L",
          sku: "IN-0002",
          price: 149,
          stock: 8,
          minStock: 12,
          category: "Grocery",
          sold: 80,
        },
        {
          id: "3",
          name: "Toothpaste 200g",
          sku: "IN-0003",
          price: 89,
          stock: 30,
          minStock: 10,
          category: "Personal Care",
          sold: 64,
        }
      ]
    })
  }
}

export async function POST(req: NextRequest) {
  const body = await parseBody(req)
  const items = body.items as Partial<Product>[]
  for (const it of items) {
    PRODUCTS.push({
      id: crypto.randomUUID(),
      name: it.name || "New Item",
      sku: it.sku || crypto.randomUUID().slice(0, 8),
      price: it.price ?? 0,
      stock: it.stock ?? 0,
      minStock: it.minStock ?? 5,
      category: it.category,
      sold: 0,
    })
  }
  return NextResponse.json({ ok: true })
}

export async function PUT(req: NextRequest) {
  const body = await req.json()
  const { id, field, value } = body as { id: string; field: keyof Product; value: any }
  PRODUCTS = PRODUCTS.map((p) => (p.id === id ? ({ ...p, [field]: value } as Product) : p))
  return NextResponse.json({ ok: true })
}

async function parseBody(req: NextRequest) {
  const text = await req.text()
  try {
    return JSON.parse(text)
  } catch {
    return {}
  }
}
