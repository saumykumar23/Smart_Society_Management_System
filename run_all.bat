@echo off
echo ========================================================
echo Starting Smart Society Full-Stack & ML Ecosystem
echo ========================================================

echo Starting Python ML Microservice (Port 5001)...
start "Smart Society - Python ML Service" cmd /k "cd ml_service && python app.py"

echo Starting Express.js Backend (Port 8080)...
start "Smart Society - Backend" cmd /k "cd smart-society-backend && npm start"

echo Starting React + Vite Frontend (Port 5173)...
start "Smart Society - Frontend" cmd /k "cd Smart-Society-Frontend && npm run dev"

echo ========================================================
echo All services launched!
echo - Frontend: http://localhost:5173
echo - Backend:  http://localhost:8080
echo - ML Service: http://localhost:5001
echo ========================================================
pause

