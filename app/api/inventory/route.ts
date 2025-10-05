import { NextResponse } from "next/server"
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

export async function GET() {
  try {
    console.log("🔍 Inventory API: Starting database connection...")
    const client = await pool.connect()
    console.log("✅ Inventory API: Database connected successfully")
    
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
        unit,
        created_at
      FROM products 
      ORDER BY name ASC
    `
    
    const productsResult = await client.query(productsQuery)
    console.log(`📦 Inventory API: Found ${productsResult.rows.length} products`)
    
    const products = productsResult.rows.map(row => ({
      id: row.id.toString(),
      name: row.name,
      sku: row.sku,
      price: parseFloat(row.price),
      stock: parseInt(row.stock),
      minStock: row.min_stock,
      category: row.category,
      brand: row.brand,
      unit: row.unit,
      createdAt: row.created_at
    }))
    
    client.release()
    
    return NextResponse.json({ 
      items: products,
      total: products.length 
    })

  } catch (error) {
    console.error("❌ Inventory API: Database error:", error)
    console.error("❌ Inventory API: Error details:", error.message)
    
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
          brand: "Generic",
          unit: "kg"
        },
        {
          id: "2", 
          name: "Sunflower Oil 1L",
          sku: "IN-0002",
          price: 149,
          stock: 8,
          minStock: 12,
          category: "Grocery",
          brand: "Generic",
          unit: "L"
        },
        {
          id: "3",
          name: "Toothpaste 200g",
          sku: "IN-0003", 
          price: 89,
          stock: 30,
          minStock: 10,
          category: "Personal Care",
          brand: "Generic",
          unit: "g"
        }
      ],
      total: 3
    })
  }
}

export async function PUT(req: Request) {
  try {
    const { id, field, value } = await req.json()
    console.log(`🔧 Inventory API: Updating product ${id}, field: ${field}, value: ${value}`)
    
    const client = await pool.connect()
    
    // Map frontend field names to database column names
    const fieldMap: { [key: string]: string } = {
      'name': 'name',
      'sku': 'sku', 
      'price': 'price',
      'stock': 'stock',
      'minStock': 'min_stock',
      'category': 'category',
      'brand': 'brand',
      'unit': 'unit'
    }
    
    const dbField = fieldMap[field]
    if (!dbField) {
      throw new Error(`Unknown field: ${field}`)
    }
    
    // Update the product in the database
    const updateQuery = `
      UPDATE products 
      SET ${dbField} = $1 
      WHERE product_id = $2
    `
    
    await client.query(updateQuery, [value, parseInt(id)])
    
    client.release()
    
    console.log(`✅ Inventory API: Successfully updated product ${id}`)
    return NextResponse.json({ success: true })

  } catch (error) {
    console.error("❌ Inventory API: Update error:", error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { items } = await req.json()
    console.log(`📥 Inventory API: Bulk uploading ${items.length} items`)
    
    const client = await pool.connect()
    
    // Insert new products
    for (const item of items) {
      const insertQuery = `
        INSERT INTO products (name, sku, price, stock, category, brand, unit)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `
      
      await client.query(insertQuery, [
        item.name || "New Item",
        item.sku || `SKU-${Date.now()}`,
        item.price || 0,
        item.stock || 0,
        item.category || "General",
        item.brand || "Generic",
        item.unit || "pcs"
      ])
    }
    
    client.release()
    
    console.log(`✅ Inventory API: Successfully uploaded ${items.length} items`)
    return NextResponse.json({ success: true })

  } catch (error) {
    console.error("❌ Inventory API: Upload error:", error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}
