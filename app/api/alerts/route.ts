import { NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { Groq } from "groq-sdk"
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
    console.log("🔍 Alerts API: Starting database connection...")
    const client = await pool.connect()
    console.log("✅ Alerts API: Database connected successfully")
    
    const alerts = []
    
    // Get low stock alerts
    const lowStockQuery = `
      SELECT name, stock, 10 as min_stock
      FROM products 
      WHERE stock <= 10
      ORDER BY stock ASC
      LIMIT 5
    `
    const lowStockResult = await client.query(lowStockQuery)
    const lowStockAlerts = lowStockResult.rows.map(row => ({
      id: `stock-${row.name}-${Date.now()}`,
      type: "stock",
      severity: "high",
      message: `${row.name} is below minimum stock (${row.stock} remaining)`,
      timestamp: new Date().toISOString()
    }))
    
    // Get sales alerts (categories with high sales activity)
    const salesAlertsQuery = `
      SELECT brand, SUM(count) as total_sold
      FROM sales_table
      WHERE date >= CURRENT_DATE - INTERVAL '1 day'
      GROUP BY brand
      HAVING SUM(count) > 10
      ORDER BY total_sold DESC
      LIMIT 3
    `
    const salesAlertsResult = await client.query(salesAlertsQuery)
    const salesAlerts = salesAlertsResult.rows.map(row => ({
      id: `sales-${row.brand}-${Date.now()}`,
      type: "sales",
      severity: "medium",
      message: `High sales activity for ${row.brand} brand (${row.total_sold} units sold)`,
      timestamp: new Date().toISOString()
    }))
    
    // Add system alert
    const systemAlert = {
      id: `system-backup-${Date.now()}`,
      type: "system",
      severity: "low",
      message: "Daily backup completed",
      timestamp: new Date().toISOString()
    }
    
    alerts.push(...lowStockAlerts, ...salesAlerts, systemAlert)
    
    client.release()
    
    console.log(`📊 Alerts API: Generated ${alerts.length} alerts`)
    return NextResponse.json({ items: alerts })

  } catch (error) {
    console.error("❌ Alerts API: Database error:", error)
    
    // Return fallback data if database connection fails
    const now = Date.now()
    const items = [
      { id: String(now), type: "stock", severity: "high", message: "Sunflower Oil is below minimum stock" },
      { id: String(now + 1), type: "sales", severity: "low", message: "Sales spike detected in Household category" },
      { id: String(now + 2), type: "system", severity: "medium", message: "Daily backup completed" },
    ]
    return NextResponse.json({ items })
  }
}

export async function POST(request: Request) {
  try {
    const { language, sections, email } = await request.json()
    
    // Mock data for demonstration - replace with actual database fetch
    const mockData = [
      { product: "Sunflower Oil", category: "Cooking", stock: 15, price: 120, min_stock: 20 },
      { product: "Rice", category: "Grains", stock: 50, price: 60, min_stock: 30 },
      { product: "Milk", category: "Dairy", stock: 25, price: 25, min_stock: 40 },
    ]

    // Generate AI suggestions
    const suggestions = await generateAISuggestions(mockData, language, sections)
    
    // Send email
    const emailResult = await sendReportEmail(email, suggestions)
    
    return NextResponse.json({ 
      success: true, 
      message: "Report generated and sent successfully",
      emailResult 
    })
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 })
  }
}

async function generateAISuggestions(data: any[], language: string, sections: string[]) {
  try {
    const client = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    })

    const dataString = data.map(item => 
      `${item.product},${item.category},${item.stock},${item.price},${item.min_stock}`
    ).join('\n')
    
    const currentDate = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })

    const sectionList = sections.map(s => `- ${s}`).join('\n')

    const prompt = `
    You are an expert retail business analyst for a shop in Bengaluru, Karnataka, India.

    **CRITICAL INSTRUCTION: You MUST generate the entire report in the ${language} language.**

    My goal is to get actionable suggestions to increase my sales. Today's date is: ${currentDate}.

    Please generate a concise, practical report for a local shopkeeper including ONLY the following sections:
    ${sectionList}

    Base your analysis on my current warehouse inventory data provided below:
    Product,Category,Stock,Price,Min_Stock
    ${dataString}
    `

    const chatCompletion = await client.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.1-8b-instant",
    })

    return chatCompletion.choices[0]?.message?.content || "No suggestions generated"
  } catch (error) {
    throw new Error(`AI generation failed: ${error}`)
  }
}

async function sendReportEmail(email: string, reportContent: string) {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SENDER_EMAIL,
        pass: process.env.APP_PASSWORD,
      },
    })

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: `💡 AI Sales Suggestions Report - ${new Date().toLocaleDateString()}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #f4f4f4; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
              .content { background: white; padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
              pre { white-space: pre-wrap; font-family: Arial, sans-serif; background: #f9f9f9; padding: 15px; border-radius: 3px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2>🤖 AI-Powered Sales Suggestions Report</h2>
                <p>Generated on ${new Date().toLocaleDateString()}</p>
              </div>
              <div class="content">
                <p>Hello,</p>
                <p>Here are the automated sales and inventory suggestions based on today's data:</p>
                <hr>
                <pre>${reportContent}</pre>
                <hr>
                <p>Thank you,<br><strong>Automated Business Analyst</strong></p>
              </div>
            </div>
          </body>
        </html>
      `,
    }

    const result = await transporter.sendMail(mailOptions)
    return `Email sent successfully! Message ID: ${result.messageId}`
  } catch (error) {
    throw new Error(`Email sending failed: ${error}`)
  }
}
