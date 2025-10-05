#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupEnvironment() {
  console.log('🔧 Setting up environment variables for Chiku Super Mart...\n');

  // Frontend .env.local
  console.log('📝 Setting up frontend environment (.env.local)...');
  
  const dbUser = await question('Database username (default: avnadmin): ') || 'avnadmin';
  const dbPassword = await question('Database password: ');
  const dbHost = await question('Database host: ');
  const dbPort = await question('Database port (default: 15738): ') || '15738';
  const dbName = await question('Database name (default: defaultdb): ') || 'defaultdb';
  const groqApiKey = await question('Groq API key: ');

  const frontendEnv = `# Database Configuration
DB_USER=${dbUser}
DB_PASSWORD=${dbPassword}
DB_HOST=${dbHost}
DB_PORT=${dbPort}
DB_NAME=${dbName}
DB_SSL=true

# Groq API Key
GROQ_API_KEY=${groqApiKey}

# Email Configuration (optional)
SENDER_EMAIL=your-email@gmail.com
APP_PASSWORD=your-app-password
RECEIVER_EMAIL=recipient@example.com
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=465
`;

  fs.writeFileSync('.env.local', frontendEnv);
  console.log('✅ Created .env.local\n');

  // Backend .env
  console.log('📝 Setting up backend environment (backend/.env)...');
  
  const dbConnString = `postgresql+psycopg2://${dbUser}:${dbPassword}@${dbHost}:${dbPort}/${dbName}?sslmode=require`;
  
  const backendEnv = `# Database Configuration
DB_CONN_STRING=${dbConnString}
TABLE_TO_VIEW=warehouse

# Groq API Key
GROQ_API_KEY=${groqApiKey}

# Email Configuration
SENDER_EMAIL=your-email@gmail.com
APP_PASSWORD=your-app-password
RECEIVER_EMAIL=recipient@example.com
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=465
`;

  // Ensure backend directory exists
  if (!fs.existsSync('backend')) {
    fs.mkdirSync('backend');
  }
  
  fs.writeFileSync('backend/.env', backendEnv);
  console.log('✅ Created backend/.env\n');

  console.log('🎉 Environment setup complete!');
  console.log('📋 Next steps:');
  console.log('1. Review the generated .env files');
  console.log('2. Update email configuration if needed');
  console.log('3. Run "npm run dev" to start the frontend');
  console.log('4. Run "cd backend && python app.py" to start the backend');
  console.log('\n⚠️  Remember: Never commit .env files to version control!');

  rl.close();
}

setupEnvironment().catch(console.error);
