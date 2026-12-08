Write-Host "Starting Redis and MongoDB..."
cd backend
docker compose up -d
cd ..

Write-Host "Starting Frontend..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm install; npm run dev"

Write-Host "Starting API Gateway..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend\gateway; npm install; npm run dev"

Write-Host "Starting Auth Service..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend\services\auth; npm install; npm run dev"

Write-Host "Starting Agent Service..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend\services\agent; npm install; npm run dev"

Write-Host "Starting Billing Service..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend\services\billing; npm install; npm run dev"

Write-Host "Starting Chat Service..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend\services\chat; npm install; npm run dev"

Write-Host "All services started! Check the newly opened PowerShell windows for logs."
