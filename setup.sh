#!/bin/bash
echo "=== Running database clearance and frontend startup ==="

# 1. Recreate PostgreSQL database
export PGPASSWORD="Venkat@4154"
echo "Dropping database DBMS_PROJ if exists..."
psql -h localhost -p 8000 -U postgres -d postgres -c "REVOKE CONNECT ON DATABASE \"DBMS_PROJ\" FROM public;" || true
psql -h localhost -p 8000 -U postgres -d postgres -c "SELECT pg_terminate_backend(pg_stat_activity.pid) FROM pg_stat_activity WHERE pg_stat_activity.datname = 'DBMS_PROJ' AND pid <> pg_backend_pid();" || true
psql -h localhost -p 8000 -U postgres -d postgres -c "DROP DATABASE IF EXISTS \"DBMS_PROJ\";"

echo "Creating database DBMS_PROJ..."
psql -h localhost -p 8000 -U postgres -d postgres -c "CREATE DATABASE \"DBMS_PROJ\";"

# 2. Start frontend in the background
echo "Starting frontend dev server..."
cd "/home/anilkumar/Documents/DBMS project/DBMS PROJECT/front end/inventory-frontend"
npm run dev > "/home/anilkumar/Documents/DBMS project/DBMS PROJECT/frontend.log" 2>&1 &

echo "=== Setup script completed ==="
