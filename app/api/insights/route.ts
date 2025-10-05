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
    console.log("🔍 Insights API: Starting database connection...")
    const client = await pool.connect()
    console.log("✅ Insights API: Database connected successfully")
    
    // Get top selling brands
    const topBrandsQuery = `
      SELECT brand, SUM(count) as total_sold, COUNT(DISTINCT product_id) as product_count
      FROM sales_table
      WHERE date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY brand
      ORDER BY total_sold DESC
      LIMIT 5
    `
    const topBrandsResult = await client.query(topBrandsQuery)
    const topBrands = topBrandsResult.rows.map(row => ({
      brand: row.brand,
      totalSold: parseInt(row.total_sold),
      productCount: parseInt(row.product_count)
    }))

    // Get category performance
    const categoryPerformanceQuery = `
      SELECT category, 
             COUNT(DISTINCT p.product_id) as product_count,
             SUM(p.stock) as total_stock,
             AVG(p.price) as avg_price
      FROM products p
      GROUP BY category
      ORDER BY product_count DESC
      LIMIT 5
    `
    const categoryResult = await client.query(categoryPerformanceQuery)
    const categoryPerformance = categoryResult.rows.map(row => ({
      category: row.category,
      productCount: parseInt(row.product_count),
      totalStock: parseInt(row.total_stock),
      avgPrice: parseFloat(row.avg_price)
    }))

    // Get low stock categories
    const lowStockQuery = `
      SELECT category, 
             COUNT(*) as low_stock_products,
             SUM(stock) as total_remaining_stock
      FROM products 
      WHERE stock <= 10
      GROUP BY category
      ORDER BY low_stock_products DESC
      LIMIT 3
    `
    const lowStockResult = await client.query(lowStockQuery)
    const lowStockCategories = lowStockResult.rows.map(row => ({
      category: row.category,
      lowStockProducts: parseInt(row.low_stock_products),
      totalRemainingStock: parseInt(row.total_remaining_stock)
    }))

    // Get recent sales trend (last 7 days)
    const salesTrendQuery = `
      SELECT DATE(date) as sale_date, 
             SUM(price * count) as daily_revenue,
             SUM(count) as daily_units
      FROM sales_table
      WHERE date >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY DATE(date)
      ORDER BY sale_date DESC
    `
    const salesTrendResult = await client.query(salesTrendQuery)
    const salesTrend = salesTrendResult.rows.map(row => ({
      date: row.sale_date,
      revenue: parseFloat(row.daily_revenue),
      units: parseInt(row.daily_units)
    }))

    // Get high-value products
    const highValueQuery = `
      SELECT name, price, stock, (price * stock) as total_value
      FROM products
      WHERE (price * stock) > 50000
      ORDER BY total_value DESC
      LIMIT 5
    `
    const highValueResult = await client.query(highValueQuery)
    const highValueProducts = highValueResult.rows.map(row => ({
      name: row.name,
      price: parseFloat(row.price),
      stock: parseInt(row.stock),
      totalValue: parseFloat(row.total_value)
    }))

    // Calculate business metrics
    const totalProducts = await client.query('SELECT COUNT(*) as count FROM products')
    const totalProductsCount = parseInt(totalProducts.rows[0].count)

    const totalInventoryValue = await client.query(`
      SELECT SUM(price * stock) as total_value FROM products
    `)
    const inventoryValue = parseFloat(totalInventoryValue.rows[0].total_value)

    const avgProductPrice = await client.query(`
      SELECT AVG(price) as avg_price FROM products
    `)
    const averagePrice = parseFloat(avgProductPrice.rows[0].avg_price)

    client.release()

    console.log("📊 Insights API: Generated business insights successfully")

    return NextResponse.json({
      success: true,
      insights: {
        topBrands,
        categoryPerformance,
        lowStockCategories,
        salesTrend,
        highValueProducts,
        metrics: {
          totalProducts: totalProductsCount,
          inventoryValue: Math.round(inventoryValue),
          averagePrice: Math.round(averagePrice)
        }
      }
    })

  } catch (error) {
    console.error("❌ Insights API: Database error:", error)
    
    // Return fallback data if database connection fails
    return NextResponse.json({
      success: false,
      insights: {
        topBrands: [
          { brand: "Generic", totalSold: 0, productCount: 0 }
        ],
        categoryPerformance: [
          { category: "General", productCount: 0, totalStock: 0, avgPrice: 0 }
        ],
        lowStockCategories: [],
        salesTrend: [],
        highValueProducts: [],
        metrics: {
          totalProducts: 0,
          inventoryValue: 0,
          averagePrice: 0
        }
      }
    })
  }
}
