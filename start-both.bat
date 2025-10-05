@echo off
echo Starting Both Servers...
echo.
echo This will start both the Python backend and Next.js frontend
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press Ctrl+C to stop both servers
echo.

start "Python Backend" cmd /k "cd backend && pip install -r requirements.txt && python app.py"
timeout /t 3 /nobreak > nul
start "Next.js Frontend" cmd /k "npm run dev"

echo Both servers are starting...
echo Backend should be available at http://localhost:5000
echo Frontend should be available at http://localhost:3000
echo.
echo Press any key to exit this window (servers will continue running)
pause > nul
