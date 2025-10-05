# Email Reports Backend

This is a Python Flask backend server that handles AI-powered email report generation and sending.

## Setup Instructions

### 1. Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# Database Configuration
DB_CONN_STRING=postgresql+psycopg://avnadmin:AVNS_qCCigqrulUtrmu6J63J@pg-200703a-tarunr1234333-ba09.e.aivencloud.com:15738/defaultdb?sslmode=require
TABLE_TO_VIEW=warehouse

# Email Configuration
SENDER_EMAIL=vimalraj18.7.10.6@gmail.com
APP_PASSWORD=your-gmail-app-password
RECEIVER_EMAIL=vimalraj18.7.10.6@gmail.com

# Groq API Configuration
GROQ_API_KEY=your-groq-api-key

# SMTP Configuration
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=465
```

### 3. Start the Backend Server

```bash
cd backend
python app.py
```

The server will start on `http://localhost:5000`

## API Endpoints

### Health Check
- **GET** `/health` - Check if the server is running

### Generate Report
- **POST** `/generate-report` - Generate and send AI-powered email report

**Request Body:**
```json
{
  "email": "recipient@example.com",
  "language": "English",
  "sections": ["Seasonal/Festival Offers", "Stock & Inventory Insights"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Report generated and sent successfully",
  "email_result": "Email sent successfully!",
  "report_preview": "AI-generated report preview..."
}
```

## Features

- **Database Integration**: Fetches data from PostgreSQL database
- **AI Analysis**: Uses Groq LLM for intelligent business insights
- **Multi-language Support**: English, Hindi, Kannada
- **Email Delivery**: Professional HTML email formatting
- **CORS Enabled**: Frontend can communicate with backend

## Troubleshooting

### Common Issues:

1. **Database Connection Error**: Check your `DB_CONN_STRING`
2. **Groq API Error**: Verify your `GROQ_API_KEY`
3. **Email Sending Failed**: Check Gmail app password and 2FA settings
4. **CORS Issues**: Make sure Flask-CORS is installed

### Testing the Backend:

```bash
# Health check
curl http://localhost:5000/health

# Test report generation
curl -X POST http://localhost:5000/generate-report \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","language":"English","sections":["Stock & Inventory Insights"]}'
```

## Development

The backend runs in debug mode by default. For production, set `debug=False` in `app.py`.
