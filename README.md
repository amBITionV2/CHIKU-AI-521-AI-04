# Chiku Super Mart - AI-Powered Business Management System

A comprehensive Next.js application with AI-powered features for inventory management, POS, analytics, and more.

## 🚀 Quick Start

### 1. Environment Setup

**Option A: Interactive Setup (Recommended)**
```bash
npm run setup
```

**Option B: Manual Setup**
1. Copy the example environment files:
   ```bash
   cp .env.example .env.local
   cp backend/.env.example backend/.env
   ```
2. Update the values in both files with your actual credentials

### 2. Install Dependencies

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd backend
pip install -r requirements.txt
```

### 3. Start the Application

```bash
# Terminal 1: Start frontend
npm run dev

# Terminal 2: Start backend
cd backend
python app.py
```

## 🔧 Configuration

### Required Environment Variables

#### Frontend (.env.local)
```bash
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_HOST=your_database_host
DB_PORT=15738
DB_NAME=defaultdb
DB_SSL=true
GROQ_API_KEY=your_groq_api_key
```

#### Backend (backend/.env)
```bash
DB_CONN_STRING=postgresql+psycopg2://user:pass@host:port/db?sslmode=require
GROQ_API_KEY=your_groq_api_key
```

## 🛡️ Security

- **Never commit `.env*` files to version control**
- All hardcoded secrets have been removed from the codebase
- Use environment variables for all sensitive configuration
- See [SECURITY.md](SECURITY.md) for detailed security guidelines

## 📁 Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── inventory/         # Inventory management
│   ├── pos/              # Point of Sale
│   ├── analytics/        # Analytics dashboard
│   └── ...
├── backend/              # Python Flask backend
│   ├── app.py           # Main Flask application
│   ├── ocr_processor.py # OCR processing
│   ├── sql_agent.py     # SQL Agent for chat
│   └── requirements.txt # Python dependencies
├── components/          # React components
└── ...
```

## 🎯 Features

- **📦 Inventory Management**: Real-time inventory tracking with database integration
- **💳 Point of Sale**: Modern POS system with product search
- **📊 Analytics**: Real-time business analytics and insights
- **🤖 AI Integration**: Groq-powered AI for sales suggestions and OCR
- **📄 OCR Processing**: Receipt scanning and data extraction
- **💬 SQL Agent**: Natural language database queries
- **📧 Email Reports**: Automated business reports

## 🔄 Database Integration

The application connects to PostgreSQL databases with the following tables:
- `products` - Product inventory
- `sales_table` - Sales transactions
- `warehouse` - Warehouse inventory
- `called_new_bills` - OCR extracted receipts

## 🚨 Troubleshooting

### GitHub Push Issues
If you encounter "secrets detected" errors when pushing to GitHub:
1. Ensure all hardcoded credentials are removed
2. Use environment variables instead
3. Check that `.env*` files are in `.gitignore`

### Database Connection Issues
1. Verify your database credentials in environment files
2. Check network connectivity to your database host
3. Ensure SSL settings match your database configuration

## 📝 License

This project is for educational and demonstration purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure no secrets are committed
5. Submit a pull request
