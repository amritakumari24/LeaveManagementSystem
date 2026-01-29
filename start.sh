#!/bin/bash

# Start Leave Management System
# Run this script to start both frontend and backend servers

echo "╔════════════════════════════════════════════════════════════╗"
echo "║     Starting Leave Management System                      ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check if already running
if lsof -Pi :5000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Backend already running on port 5000"
else
    echo "🚀 Starting Backend Server..."
    cd backend && npm run dev > /dev/null 2>&1 &
    BACKEND_PID=$!
    echo "✅ Backend started (PID: $BACKEND_PID)"
fi

if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Frontend already running on port 3000"
else
    echo "🚀 Starting Frontend Server..."
    cd frontend && BROWSER=none npm start > /dev/null 2>&1 &
    FRONTEND_PID=$!
    echo "✅ Frontend started (PID: $FRONTEND_PID)"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🌐 Application URLs:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "   Frontend:  http://localhost:3000"
echo "   Backend:   http://localhost:5000"
echo ""
echo "🔑 Login Credentials:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "   Admin:    admin@example.com / admin123"
echo "   Student:  student@example.com / student123"
echo ""
echo "📋 To stop servers:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "   ./stop.sh"
echo ""
echo "✨ System is ready! Open http://localhost:3000 in your browser"
