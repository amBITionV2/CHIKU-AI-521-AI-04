#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const envContent = `# Database Configuration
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
`;

const envPath = path.join(process.cwd(), '.env.local');

if (fs.existsSync(envPath)) {
  console.log('⚠️  .env.local already exists. Please update it manually with the required variables.');
  console.log('📋 Required variables:');
  console.log('   - SENDER_EMAIL');
  console.log('   - APP_PASSWORD');
  console.log('   - RECEIVER_EMAIL');
  console.log('   - GROQ_API_KEY');
} else {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env.local file with template variables.');
  console.log('📝 Please update the following variables:');
  console.log('   - SENDER_EMAIL: Your Gmail address');
  console.log('   - APP_PASSWORD: Gmail app password');
  console.log('   - RECEIVER_EMAIL: Email to receive reports');
  console.log('   - GROQ_API_KEY: Your Groq API key');
  console.log('');
  console.log('📖 See EMAIL_SETUP.md for detailed instructions.');
}
