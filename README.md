# 🛒 Chiku Super Mart

**AI-powered Inventory & Insights Platform for Modern Retailers**

---

## 🚀 Overview

Chiku Super Mart is a full-stack solution for smart inventory management, business insights, and automated email reporting. Built with Next.js (frontend) and Python (Flask + LangChain, backend), it leverages AI to help retailers make data-driven decisions and streamline operations.

---

## ✨ Features

- **Interactive Dashboard**: Real-time inventory, sales, and insights
- **AI Chat Agent**: Query your database in natural language
- **Automated Email Reports**: Receive business summaries and insights in your inbox
- **Multi-language Support**: English, Hindi, Kannada
- **Role-based Access**: Secure, scalable user management
- **Responsive UI**: Built with Radix UI, Tailwind CSS
- **CORS Enabled**: Seamless frontend-backend communication

---

## 🖥️ Tech Stack

- **Frontend**: Next.js, React, Radix UI, Tailwind CSS
- **Backend**: Python, Flask, LangChain, Groq AI, PostgreSQL
- **Email**: Gmail SMTP (secure app password)
- **OCR**: Extract data from receipts (optional)

---

## ⚡ Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/chiku-super-mart.git
cd chiku-super-mart
```

### 2. Setup Environment Variables

- **Frontend**: Create `.env.local` in the root (see [EMAIL_SETUP.md](EMAIL_SETUP.md))
- **Backend**: Create `.env` in `backend/` (see [README-BACKEND.md](README-BACKEND.md))

### 3. Install Dependencies

```bash
# Frontend
npm install

# Backend
cd backend
pip install -r requirements.txt
```

### 4. Start Both Servers

```bat
start-both.bat
```
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

---

## 🧑‍💻 Usage

- **Dashboard**: View inventory, sales, and insights
- **AI Chat**: Ask questions like “Show products with low stock” or “Total sales last month”
- **Email Reports**: Generate and send AI-powered business reports

---

## 📬 Email Reports Setup

See [EMAIL_SETUP.md](EMAIL_SETUP.md) for Gmail app password and SMTP configuration.

---

## 🛠️ API Endpoints

See [README-BACKEND.md](README-BACKEND.md) for backend API documentation.

---

## 🏆 Example Queries

- “How many products are in the warehouse?”
- “Show the top 5 most expensive products”
- “What is the total inventory value?”

---

## 🧩 Contributing

Pull requests and issues welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## 📄 License

MIT

---

<div align="center">
  <sub>🤖 Powered by Next.js, Python, LangChain, Groq AI, PostgreSQL</sub>
</div>
