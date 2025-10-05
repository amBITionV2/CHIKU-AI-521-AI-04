# Email Reports Setup Guide

This guide will help you set up the AI-powered email reports functionality in your Chiku Super Mart application.

## Environment Variables Setup

Create a `.env.local` file in your project root with the following variables:

```env
# Database Configuration
DB_CONN_STRING=postgresql+psycopg://avnadmin:AVNS_qCCigqrulUtrmu6J63J@pg-200703a-tarunr1234333-ba09.e.aivencloud.com:15738/defaultdb?sslmode=require
TABLE_TO_VIEW=warehouse

# Email Configuration
SENDER_EMAIL=your-email@gmail.com
APP_PASSWORD=your-app-password
RECEIVER_EMAIL=receiver@example.com

# Groq API Configuration
GROQ_API_KEY=your-groq-api-key

# SMTP Configuration
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=465
```

## Setup Instructions

### 1. Gmail App Password Setup
1. Go to your Google Account settings
2. Navigate to Security → 2-Step Verification
3. Enable 2-Step Verification if not already enabled
4. Go to App passwords
5. Generate a new app password for "Mail"
6. Use this password as `APP_PASSWORD` in your `.env.local`

### 2. Groq API Key Setup
1. Visit [Groq Console](https://console.groq.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and use it as `GROQ_API_KEY` in your `.env.local`

### 3. Email Configuration
- `SENDER_EMAIL`: Your Gmail address that will send the reports
- `RECEIVER_EMAIL`: The email address where reports will be sent
- `APP_PASSWORD`: The app password generated from Gmail (not your regular password)

## Features

The email reports system includes:

- **Multi-language Support**: Generate reports in English, Hindi, or Kannada
- **Customizable Sections**: Choose which insights to include:
  - Seasonal/Festival Offers
  - Stock & Inventory Insights
  - Pricing & Category Strategy
- **AI-Powered Analysis**: Uses Groq's LLM to analyze inventory data
- **Professional Email Format**: HTML-formatted reports with styling

## Usage

1. Navigate to the dashboard
2. Scroll down to the "AI-Powered Email Reports" section
3. Enter the recipient email address
4. Select the report language
5. Choose which sections to include
6. Click "Generate & Send Report"

The system will:
1. Analyze your inventory data
2. Generate AI-powered suggestions
3. Send a professionally formatted email report

## Troubleshooting

### Common Issues:

1. **"Missing credentials" error**: Ensure all environment variables are set in `.env.local`
2. **Email sending fails**: Check your Gmail app password and 2FA settings
3. **AI generation fails**: Verify your Groq API key is correct and has sufficient credits
4. **Database connection issues**: Check your database connection string

### Testing:

You can test the email functionality by:
1. Using a test email address
2. Checking the browser console for error messages
3. Verifying the API endpoint at `/api/alerts` returns success

## Security Notes

- Never commit your `.env.local` file to version control
- Use app passwords instead of your main Gmail password
- Regularly rotate your API keys
- Monitor your Groq API usage to avoid unexpected charges
