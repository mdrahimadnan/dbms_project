#!/bin/bash

# Exit on error
set -e

echo "=========================================================="
echo "   INVENTORY HUB AUTOMATIC RUN SCRIPT (MONGODB ATLAS)     "
echo "=========================================================="

# 1. MongoDB Status
echo -e "\n[1/2] Connecting to MongoDB Atlas database 'Inventry_Dashboard'..."
echo "Database and collections will be auto-synchronized on startup."

# 2. Start frontend in the background
echo -e "\n[2/2] Starting Vite Frontend on http://localhost:1111..."
cd "/home/anilkumar/Documents/DBMS project/DBMS PROJECT/frontend/inventory-frontend"
npm run dev > "/home/anilkumar/Documents/DBMS project/DBMS PROJECT/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo "Frontend started (PID: $FRONTEND_PID, logging to frontend.log)"

# 3. Start backend in the foreground
echo -e "\nStarting Spring Boot Backend on http://localhost:8004..."
cd "/home/anilkumar/Documents/DBMS project/DBMS PROJECT/inventorybackend"
./mvnw spring-boot:run

# Kill frontend on exit
trap 'kill $FRONTEND_PID' EXIT
