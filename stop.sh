#!/bin/bash

# Stop Leave Management System servers

echo "🛑 Stopping Leave Management System..."
echo ""

# Stop Backend (port 5000)
BACKEND_PID=$(lsof -ti:5000)
if [ ! -z "$BACKEND_PID" ]; then
    kill $BACKEND_PID 2>/dev/null
    echo "✅ Backend stopped (port 5000)"
else
    echo "ℹ️  Backend was not running"
fi

# Stop Frontend (port 3000)
FRONTEND_PID=$(lsof -ti:3000)
if [ ! -z "$FRONTEND_PID" ]; then
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Frontend stopped (port 3000)"
else
    echo "ℹ️  Frontend was not running"
fi

echo ""
echo "✨ All servers stopped!"
