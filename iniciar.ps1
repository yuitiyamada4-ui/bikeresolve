Write-Host "==========================================" -ForegroundColor Green
Write-Host "   Iniciando Bike Shop System..." -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Green

Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"
Start-Sleep -Seconds 2
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "`nServiços iniciados com sucesso!" -ForegroundColor Yellow
Write-Host "Frontend:    http://localhost:5173" -ForegroundColor White
Write-Host "Backend API: http://localhost:3001" -ForegroundColor White
Write-Host "==========================================" -ForegroundColor Green
