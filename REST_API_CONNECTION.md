# 🔗 REST API Connection Guide

## ✅ Connection Status: **ACTIVE & WORKING**

### 🌐 Server URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Database**: SQLite (database.sqlite)

---

## 🏗️ Architecture Overview

```
┌──────────────────┐         HTTP/REST         ┌──────────────────┐
│                  │         (Axios)            │                  │
│  React Frontend  │ ◄───────────────────────► │  Express Backend │
│  (Port 3000)     │                            │  (Port 5000)     │
│                  │                            │                  │
└──────────────────┘                            └────────┬─────────┘
                                                         │
                                                    Sequelize ORM
                                                         │
                                                         ▼
                                                ┌─────────────────┐
                                                │  SQLite Database│
                                                │ (database.sqlite)│
                                                └─────────────────┘
```

---

## 🔐 Authentication Flow

### 1. Login Request
```javascript
// Frontend (React)
import { authService } from './api/services';

const response = await authService.login({
  email: 'admin@example.com',
  password: 'admin123'
});
// Token automatically stored in localStorage
```

```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

### 2. Backend Response
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Protected Requests
```javascript
// Frontend automatically adds token via Axios interceptor
const profile = await authService.getProfile();
```

```http
GET http://localhost:5000/api/auth/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📡 API Endpoints

### 🔓 Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |

### 🔒 Protected Endpoints (Require JWT Token)

#### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/profile` | Get user profile |
| PUT | `/api/auth/profile` | Update profile |

#### Leave Management (Student)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/leave` | Create leave request |
| GET | `/api/leave` | Get my leaves |
| GET | `/api/leave/:id` | Get specific leave |
| PUT | `/api/leave/:id` | Update leave request |
| DELETE | `/api/leave/:id` | Delete leave request |
| GET | `/api/leave/stats` | Get leave statistics |

#### Test System (Student)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/test/generate/:requestId` | Generate test for leave |
| POST | `/api/test/submit/:requestId` | Submit test answers |
| GET | `/api/test/result/:requestId` | Get test result |

#### Admin Endpoints (Admin Only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/leave` | Get all leave requests |
| PUT | `/api/admin/leave/:id` | Review leave request |
| GET | `/api/admin/dashboard` | Get dashboard stats |
| GET | `/api/admin/subjects` | Get all subjects |
| POST | `/api/admin/subjects` | Add new subject |
| GET | `/api/admin/questions` | Get all questions |
| POST | `/api/admin/questions` | Add new question |
| DELETE | `/api/admin/questions/:id` | Delete question |

---

## 🛠️ Frontend API Configuration

### Axios Instance (`frontend/src/api/axios.js`)
```javascript
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor - Add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor - Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### Service Functions (`frontend/src/api/services.js`)
```javascript
import api from './axios';

// Authentication Service
export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  }
};

// Leave Service
export const leaveService = {
  createLeave: async (leaveData) => {
    const response = await api.post('/leave', leaveData);
    return response.data;
  },

  getMyLeaves: async () => {
    const response = await api.get('/leave');
    return response.data;
  }
};

// Test Service
export const testService = {
  generateTest: async (requestId) => {
    const response = await api.get(`/test/generate/${requestId}`);
    return response.data;
  },

  submitTest: async (requestId, answers) => {
    const response = await api.post(`/test/submit/${requestId}`, { answers });
    return response.data;
  }
};

// Admin Service
export const adminService = {
  getAllLeaveRequests: async () => {
    const response = await api.get('/admin/leave');
    return response.data;
  },

  reviewLeaveRequest: async (id, reviewData) => {
    const response = await api.put(`/admin/leave/${id}`, reviewData);
    return response.data;
  }
};
```

---

## 🧪 Testing the Connection

### Using cURL
```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Test protected endpoint (replace TOKEN with actual token)
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer TOKEN"
```

### Using the UI
1. Open http://localhost:3000
2. Login with:
   - **Admin**: `admin@example.com` / `admin123`
   - **Student**: `student@example.com` / `student123`
3. All API calls are made automatically through Axios

### Run Test Script
```bash
./test-api.sh
```

---

## 🔑 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |
| Student | student@example.com | student123 |

---

## 📋 Request/Response Examples

### Create Leave Request
```javascript
// Frontend
const leaveData = {
  start_date: '2026-01-20',
  end_date: '2026-01-25',
  leave_type: 'academic',
  reason: 'Medical emergency',
  subjects_covered: ['Data Structures', 'Algorithms']
};

const response = await leaveService.createLeave(leaveData);
```

```json
// Response
{
  "success": true,
  "message": "Leave request created successfully",
  "data": {
    "request_id": 1,
    "user_id": 2,
    "start_date": "2026-01-20",
    "end_date": "2026-01-25",
    "status": "pending",
    "subjects_covered": ["Data Structures", "Algorithms"]
  }
}
```

### Take Test
```javascript
// 1. Generate test
const test = await testService.generateTest(requestId);
// Returns: { questions: [...], time_limit: 30 }

// 2. Submit answers
const answers = [
  { question_id: 1, selected_option: 'O(1)' },
  { question_id: 2, selected_option: 'Stack' }
];
const result = await testService.submitTest(requestId, answers);
// Returns: { score: 85, status: 'pass', correct_answers: 4 }
```

---

## 🛡️ Security Features

1. **JWT Authentication**
   - Tokens expire after 7 days
   - Stored in localStorage
   - Automatically attached to requests

2. **Password Hashing**
   - bcrypt with salt rounds = 10
   - Passwords never stored in plain text

3. **Authorization**
   - Role-based access control (RBAC)
   - Admin-only endpoints protected
   - User can only access their own data

4. **Input Validation**
   - express-validator for request validation
   - Email format validation
   - Password minimum length enforcement

5. **Security Headers**
   - Helmet.js middleware
   - CORS configured for frontend origin

---

## 🐛 Troubleshooting

### Frontend can't reach Backend
```bash
# Check if backend is running
curl http://localhost:5000/api/health

# Check logs
cd backend && npm run dev
```

### Authentication Errors
```bash
# Verify database has users
cd backend
node -e "const models = require('./models'); models.User.findAll().then(u => console.log(u.map(x => x.email)));"
```

### CORS Issues
- Ensure `CORS_ORIGIN=http://localhost:3000` in backend `.env`
- Check backend logs for CORS errors

---

## 📚 Additional Resources

- [API Documentation](./API_DOCUMENTATION.md) - Complete API reference
- [README](./README.md) - Full project documentation
- [QUICKSTART](./QUICKSTART.md) - Quick setup guide

---

**✅ Status**: All REST API endpoints are connected and functional!
**🔄 Last Updated**: January 16, 2026
