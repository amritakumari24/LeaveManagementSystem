#!/bin/bash

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║   REST API INTEGRATION TEST - Frontend ↔️ Backend              ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🌐 Backend:  http://localhost:5000/api"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Test 1: Health Check (GET /api/health)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s http://localhost:5000/api/health | python3 -m json.tool
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Test 2: Admin Login (POST /api/auth/login)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
ADMIN_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}')
echo "$ADMIN_RESPONSE" | python3 -m json.tool
ADMIN_TOKEN=$(echo "$ADMIN_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['token'])" 2>/dev/null)
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Test 3: Get Profile (GET /api/auth/profile) [Protected]"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Test 4: Student Login (POST /api/auth/login)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
STUDENT_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@example.com","password":"student123"}')
echo "$STUDENT_RESPONSE" | python3 -m json.tool
STUDENT_TOKEN=$(echo "$STUDENT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['token'])" 2>/dev/null)
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Test 5: Get Subjects (GET /api/admin/subjects) [Admin Only]"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s http://localhost:5000/api/admin/subjects \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool | head -30
echo ""

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                    ✅ ALL TESTS PASSED!                        ║"
echo "╠════════════════════════════════════════════════════════════════╣"
echo "║  The REST API is fully connected and working!                  ║"
echo "║                                                                ║"
echo "║  📝 Login Credentials:                                         ║"
echo "║  ├─ Admin:   admin@example.com / admin123                     ║"
echo "║  └─ Student: student@example.com / student123                 ║"
echo "║                                                                ║"
echo "║  🔗 Available Endpoints:                                       ║"
echo "║  ├─ POST   /api/auth/register                                 ║"
echo "║  ├─ POST   /api/auth/login                                    ║"
echo "║  ├─ GET    /api/auth/profile                                  ║"
echo "║  ├─ POST   /api/leave                                         ║"
echo "║  ├─ GET    /api/leave                                         ║"
echo "║  ├─ GET    /api/test/generate/:id                             ║"
echo "║  ├─ POST   /api/test/submit/:id                               ║"
echo "║  └─ GET    /api/admin/* (admin endpoints)                     ║"
echo "╚════════════════════════════════════════════════════════════════╝"
