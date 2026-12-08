@echo off
title CortexAI Launcher
echo ========================================================
echo        Starting CortexAI Full-Stack Architecture
echo ========================================================

echo [1/7] Starting Redis & MongoDB containers...
cd backend
docker compose up -d
cd ..

echo [2/7] Starting Frontend (Port 5173)...
start "CortexAI - Frontend (:5173)" cmd /k "cd frontend && npm run dev"

echo [3/7] Starting Gateway (Port 8000)...
start "CortexAI - Gateway (:8000)" cmd /k "cd backend\gateway && npm run dev"

echo [4/7] Starting Auth Service (Port 8001)...
start "CortexAI - Auth Service (:8001)" cmd /k "cd backend\services\auth && npm run dev"

echo [5/7] Starting Chat Service (Port 8002)...
start "CortexAI - Chat Service (:8002)" cmd /k "cd backend\services\chat && npm run dev"

echo [6/7] Starting Agent Service (Port 8003)...
start "CortexAI - Agent Service (:8003)" cmd /k "cd backend\services\agent && npm run dev"

echo [7/7] Starting Billing Service (Port 8004)...
start "CortexAI - Billing Service (:8004)" cmd /k "cd backend\services\billing && npm run dev"

echo.
echo ========================================================
echo All services are running!
echo Access the web app at: http://localhost:5173
echo ========================================================
