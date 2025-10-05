# Security Configuration

## Environment Variables Setup

To run this application securely, you need to set up the following environment variables:

### 1. Create `.env.local` file in the root directory:

```bash
# Database Configuration
DB_USER=avnadmin
DB_PASSWORD=your_actual_database_password
DB_HOST=your_actual_database_host
DB_PORT=15738
DB_NAME=defaultdb
DB_SSL=true

# Groq API Key
GROQ_API_KEY=your_actual_groq_api_key

# Email Configuration (optional)
SENDER_EMAIL=your-email@gmail.com
APP_PASSWORD=your-app-password
RECEIVER_EMAIL=recipient@example.com
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=465
```

### 2. Create `backend/.env` file for Python backend:

```bash
# Database Configuration
DB_CONN_STRING=postgresql+psycopg2://avnadmin:your_actual_password@your_actual_host:15738/defaultdb?sslmode=require
TABLE_TO_VIEW=warehouse

# Groq API Key
GROQ_API_KEY=your_actual_groq_api_key

# Email Configuration
SENDER_EMAIL=your-email@gmail.com
APP_PASSWORD=your-app-password
RECEIVER_EMAIL=recipient@example.com
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=465
```

## Important Security Notes

1. **Never commit `.env.local` or `backend/.env` files to version control**
2. **Replace all placeholder values with your actual credentials**
3. **Use strong, unique passwords for all services**
4. **Regularly rotate API keys and passwords**
5. **Enable 2FA on all service accounts when possible**

## Git Configuration

If you need to push to GitHub, make sure to:

1. Remove any hardcoded secrets from your code
2. Use environment variables instead
3. Add `.env*` files to your `.gitignore`
4. Consider using GitHub Secrets for CI/CD environments

## Database Security

- Use SSL connections for production databases
- Implement proper user permissions
- Regularly backup your data
- Monitor database access logs
