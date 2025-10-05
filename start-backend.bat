@echo off
echo Starting Python Backend Server...
cd backend
echo Installing Python dependencies...
pip install -r requirements.txt
echo.
echo Starting Flask server on http://localhost:5000
echo Make sure to configure your .env file with:
echo - GROQ_API_KEY
echo - SENDER_EMAIL
echo - APP_PASSWORD
echo.
python app.py
pause
