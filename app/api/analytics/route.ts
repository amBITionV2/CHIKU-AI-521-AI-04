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
    console.log("🔍 Analytics API: Starting database connection...")
    const client = await pool.connect()
    console.log("✅ Analytics API: Database connected successfully")
    
    // 1. Sales Analytics (Last 30 days)
    const salesAnalyticsQuery = `
      SELECT 
        DATE(date) as sale_date,
        SUM(price * count) as daily_revenue,
        SUM(count) as daily_units,
        COUNT(DISTINCT product_id) as unique_products
      FROM sales_table 
      WHERE date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(date)
      ORDER BY sale_date ASC
    `
    const salesResult = await client.query(salesAnalyticsQuery)
    const salesData = salesResult.rows.map(row => ({
      date: new Date(row.sale_date).toISOString(),
      revenue: parseFloat(row.daily_revenue),
      units: parseInt(row.daily_units),
      products: parseInt(row.unique_products)
    }))

    // 2. Inventory Analytics
    const inventoryAnalyticsQuery = `
      SELECT 
        category,
        COUNT(*) as product_count,
        SUM(stock) as total_stock,
        SUM(price * stock) as category_value,
        AVG(price) as avg_price
      FROM products
      GROUP BY category
      ORDER BY category_value DESC
    `
    const inventoryResult = await client.query(inventoryAnalyticsQuery)
    const inventoryData = inventoryResult.rows.map(row => ({
      category: row.category,
      productCount: parseInt(row.product_count),
      totalStock: parseInt(row.total_stock),
      categoryValue: parseFloat(row.category_value),
      avgPrice: parseFloat(row.avg_price)
    }))

    // 3. Top Selling Products (Last 30 days)
    const topProductsQuery = `
      SELECT 
        name,
        brand,
        SUM(count) as total_sold,
        SUM(price * count) as total_revenue,
        AVG(price) as avg_price
      FROM sales_table
      WHERE date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY product_id, name, brand
      ORDER BY total_sold DESC
      LIMIT 10
    `
    const topProductsResult = await client.query(topProductsQuery)
    const topProducts = topProductsResult.rows.map(row => ({
      name: row.name,
      brand: row.brand,
      totalSold: parseInt(row.total_sold),
      totalRevenue: parseFloat(row.total_revenue),
      avgPrice: parseFloat(row.avg_price)
    }))

    // 4. Brand Performance
    const brandPerformanceQuery = `
      SELECT 
        brand,
        COUNT(DISTINCT product_id) as product_count,
        SUM(count) as total_sold,
        SUM(price * count) as total_revenue
      FROM sales_table
      WHERE date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY brand
      ORDER BY total_revenue DESC
      LIMIT 8
    `
    const brandResult = await client.query(brandPerformanceQuery)
    const brandData = brandResult.rows.map(row => ({
      brand: row.brand,
      productCount: parseInt(row.product_count),
      totalSold: parseInt(row.total_sold),
      totalRevenue: parseFloat(row.total_revenue)
    }))

    // 5. Sales Forecast (Simple trend analysis)
    const forecastQuery = `
      SELECT 
        AVG(daily_revenue) as avg_daily_revenue,
        STDDEV(daily_revenue) as revenue_stddev
      FROM (
        SELECT 
          DATE(date) as sale_date,
          SUM(price * count) as daily_revenue
        FROM sales_table 
        WHERE date >= CURRENT_DATE - INTERVAL '14 days'
        GROUP BY DATE(date)
      ) daily_sales
    `
    const forecastResult = await client.query(forecastQuery)
    const avgDailyRevenue = parseFloat(forecastResult.rows[0]?.avg_daily_revenue || 0)
    const forecast = {
      next7Days: Math.round(avgDailyRevenue * 7),
      next30Days: Math.round(avgDailyRevenue * 30),
      confidence: forecastResult.rows[0]?.revenue_stddev ? 'medium' : 'low'
    }

    // 6. Low Stock Analysis
    const lowStockQuery = `
      SELECT 
        name,
        category,
        stock,
        price,
        (price * stock) as stock_value
      FROM products
      WHERE stock <= 10
      ORDER BY stock ASC, stock_value DESC
      LIMIT 15
    `
    const lowStockResult = await client.query(lowStockQuery)
    const lowStockData = lowStockResult.rows.map(row => ({
      name: row.name,
      category: row.category,
      stock: parseInt(row.stock),
      price: parseFloat(row.price),
      stockValue: parseFloat(row.stock_value)
    }))

    client.release()

    return NextResponse.json({
      success: true,
      data: {
        sales: salesData,
        inventory: inventoryData,
        topProducts,
        brandPerformance: brandData,
        forecast,
        lowStock: lowStockData,
        summary: {
          totalSalesDays: salesData.length,
          totalCategories: inventoryData.length,
          totalProducts: topProducts.length,
          totalBrands: brandData.length,
          lowStockItems: lowStockData.length
        }
      }
    })

  } catch (error) {
    console.error("❌ Analytics API: Database error:", error)
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 })
  }
}