@echo off
echo ==========================================
echo    Iniciando Bike Shop System...
echo ==========================================

start "Bike Shop - Backend API" cmd /k "cd backend && npm run dev"
timeout /t 2 /nobreak >nul
start "Bike Shop - Frontend Web" cmd /k "cd frontend && npm run dev"

echo.
echo Servicos iniciados com sucesso!
echo Frontend: http://localhost:5173
echo Backend API: http://localhost:3001
echo ==========================================
