# API Documentation - Advanced Test-Based Leave Management System

Base URL: `http://localhost:5000/api`

## Table of Contents
1. [Authentication](#authentication)
2. [Leave Management](#leave-management)
3. [Test System](#test-system)
4. [Admin Operations](#admin-operations)
5. [Error Handling](#error-handling)
6. [Status Codes](#status-codes)

---

## Authentication

All authenticated endpoints require JWT token in header:
```
Authorization: Bearer <your_jwt_token>
```

### Register User
Create a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "enrollment_number": "CS2023001",
  "department": "Computer Science",
  "semester": 5,
  "role": "student"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login
Authenticate user and receive JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student",
      "enrollment_number": "CS2023001",
      "department": "Computer Science",
      "semester": 5
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Get Profile
Get current user profile information.

**Endpoint:** `GET /auth/profile`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user_id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "enrollment_number": "CS2023001",
    "department": "Computer Science",
    "semester": 5,
    "created_at": "2026-01-16T10:00:00.000Z"
  }
}
```

### Update Profile
Update user profile information.

**Endpoint:** `PUT /auth/profile`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "John Smith",
  "department": "Information Technology",
  "semester": 6
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user_id": 1,
    "name": "John Smith",
    "email": "john@example.com",
    "department": "Information Technology",
    "semester": 6
  }
}
```

---

## Leave Management

### Create Leave Request
Submit a new leave request.

**Endpoint:** `POST /leave`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "start_date": "2026-01-20",
  "end_date": "2026-01-25",
  "leave_type": "personal",
  "reason": "Family function to attend",
  "subjects_covered": ["Data Structures", "DBMS", "Web Development"]
}
```

**Leave Types:**
- `personal`
- `sick`
- `emergency`
- `other`

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Leave request submitted successfully",
  "data": {
    "request_id": 1,
    "user_id": 1,
    "start_date": "2026-01-20",
    "end_date": "2026-01-25",
    "leave_type": "personal",
    "reason": "Family function to attend",
    "status": "pending",
    "subjects_covered": ["Data Structures", "DBMS", "Web Development"],
    "test_score": 0,
    "created_at": "2026-01-16T10:00:00.000Z"
  }
}
```

### Get My Leave Requests
Get all leave requests for current user.

**Endpoint:** `GET /leave`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "request_id": 1,
      "start_date": "2026-01-20",
      "end_date": "2026-01-25",
      "leave_type": "personal",
      "reason": "Family function",
      "status": "test_completed",
      "test_score": 75.50,
      "created_at": "2026-01-16T10:00:00.000Z",
      "TestResult": {
        "score": 75.50,
        "status": "pass",
        "completed_at": "2026-01-16T11:00:00.000Z"
      }
    }
  ]
}
```

**Status Values:**
- `pending` - Awaiting test assignment
- `test_assigned` - Test ready to take
- `test_completed` - Test submitted, awaiting admin review
- `approved` - Leave approved
- `rejected` - Leave rejected

### Get Leave Request by ID
Get details of specific leave request.

**Endpoint:** `GET /leave/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "request_id": 1,
    "user_id": 1,
    "start_date": "2026-01-20",
    "end_date": "2026-01-25",
    "leave_type": "personal",
    "reason": "Family function",
    "status": "approved",
    "subjects_covered": ["Data Structures", "DBMS"],
    "test_score": 75.50,
    "admin_remarks": "Good performance, approved",
    "created_at": "2026-01-16T10:00:00.000Z",
    "updated_at": "2026-01-16T12:00:00.000Z"
  }
}
```

### Update Leave Request
Update leave request (only if status is pending).

**Endpoint:** `PUT /leave/:id`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "start_date": "2026-01-21",
  "end_date": "2026-01-26",
  "leave_type": "sick",
  "reason": "Medical appointment",
  "subjects_covered": ["Data Structures", "Operating Systems"]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Leave request updated successfully",
  "data": {
    "request_id": 1,
    "start_date": "2026-01-21",
    "end_date": "2026-01-26",
    "leave_type": "sick",
    "reason": "Medical appointment",
    "subjects_covered": ["Data Structures", "Operating Systems"]
  }
}
```

### Delete Leave Request
Delete leave request (only if status is pending).

**Endpoint:** `DELETE /leave/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Leave request deleted successfully"
}
```

### Get Leave Statistics
Get statistics for current user's leave requests.

**Endpoint:** `GET /leave/statistics`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "total": 10,
    "approved": 7,
    "rejected": 2,
    "pending": 1
  }
}
```

---

## Test System

### Generate Test
Generate academic test for a leave request.

**Endpoint:** `GET /test/generate/:request_id`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Test generated successfully",
  "data": {
    "request_id": 1,
    "total_questions": 8,
    "time_limit": 24,
    "questions": [
      {
        "question_id": 1,
        "type": "mcq",
        "subject": "Data Structures",
        "difficulty": "medium",
        "question_text": "What is the time complexity of binary search?",
        "question_data": {
          "options": ["O(n)", "O(log n)", "O(n^2)", "O(1)"]
        },
        "points": 1
      },
      {
        "question_id": 5,
        "type": "coding",
        "subject": "Data Structures",
        "difficulty": "medium",
        "question_text": "Write a function to reverse a linked list.",
        "question_data": {
          "test_cases": [
            {
              "input": "1->2->3->4->5",
              "output": "5->4->3->2->1"
            }
          ],
          "language": "any"
        },
        "points": 2
      }
    ]
  }
}
```

### Submit Test
Submit test answers for evaluation.

**Endpoint:** `POST /test/submit/:request_id`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "answers": [
    {
      "question_id": 1,
      "selected_option": "O(log n)"
    },
    {
      "question_id": 5,
      "code": "function reverseList(head) { /* solution code */ }"
    }
  ],
  "time_taken": 1200
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Test submitted successfully",
  "data": {
    "score": 75.50,
    "status": "pass",
    "correct_answers": 6,
    "total_questions": 8,
    "pass_percentage": 60
  }
}
```

### Get Test Result
Get result of submitted test.

**Endpoint:** `GET /test/result/:request_id`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "result_id": 1,
    "request_id": 1,
    "user_id": 1,
    "total_questions": 8,
    "correct_answers": 6,
    "score": 75.50,
    "status": "pass",
    "started_at": "2026-01-16T10:30:00.000Z",
    "completed_at": "2026-01-16T10:50:00.000Z",
    "time_taken": 1200,
    "LeaveRequest": {
      "start_date": "2026-01-20",
      "end_date": "2026-01-25",
      "status": "test_completed"
    }
  }
}
```

---

## Admin Operations

All admin endpoints require admin role.

### Get All Leave Requests
Get paginated list of all leave requests.

**Endpoint:** `GET /admin/leaves`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by status
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example:** `GET /admin/leaves?status=test_completed&page=1&limit=10`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "total": 25,
    "page": 1,
    "pages": 3,
    "requests": [
      {
        "request_id": 1,
        "start_date": "2026-01-20",
        "end_date": "2026-01-25",
        "leave_type": "personal",
        "status": "test_completed",
        "test_score": 75.50,
        "User": {
          "user_id": 1,
          "name": "John Doe",
          "email": "john@example.com",
          "enrollment_number": "CS2023001",
          "department": "Computer Science"
        },
        "TestResult": {
          "score": 75.50,
          "status": "pass",
          "completed_at": "2026-01-16T10:50:00.000Z"
        }
      }
    ]
  }
}
```

### Review Leave Request
Approve or reject a leave request.

**Endpoint:** `POST /admin/leaves/:id/review`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "action": "approve",
  "admin_remarks": "Good test performance. Leave approved."
}
```

**Actions:**
- `approve` - Approve the leave request
- `reject` - Reject the leave request

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Leave request approved successfully",
  "data": {
    "request_id": 1,
    "status": "approved",
    "admin_remarks": "Good test performance. Leave approved.",
    "updated_at": "2026-01-16T12:00:00.000Z"
  }
}
```

### Get Dashboard Statistics
Get overall system statistics.

**Endpoint:** `GET /admin/dashboard/stats`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "totalRequests": 50,
    "pendingRequests": 5,
    "approvedRequests": 35,
    "rejectedRequests": 10,
    "totalStudents": 25,
    "totalQuestions": 100
  }
}
```

### Add Test Question
Add a new test question to the question bank.

**Endpoint:** `POST /admin/questions`

**Headers:** `Authorization: Bearer <token>`

**MCQ Question Body:**
```json
{
  "type": "mcq",
  "subject": "Data Structures",
  "difficulty": "medium",
  "question_text": "What is the time complexity of quicksort in average case?",
  "question_data": {
    "options": ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"]
  },
  "correct_answer": "O(n log n)",
  "points": 1
}
```

**Coding Question Body:**
```json
{
  "type": "coding",
  "subject": "Data Structures",
  "difficulty": "hard",
  "question_text": "Implement a function to find the longest palindromic substring.",
  "question_data": {
    "test_cases": [
      {
        "input": "babad",
        "output": "bab"
      },
      {
        "input": "cbbd",
        "output": "bb"
      }
    ],
    "language": "any"
  },
  "correct_answer": "function longestPalindrome(s) { /* implementation */ }",
  "points": 3
}
```

**Difficulty Levels:**
- `easy`
- `medium`
- `hard`

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Test question added successfully",
  "data": {
    "question_id": 101,
    "type": "mcq",
    "subject": "Data Structures",
    "difficulty": "medium",
    "question_text": "What is the time complexity of quicksort?",
    "points": 1,
    "created_at": "2026-01-16T10:00:00.000Z"
  }
}
```

### Get All Questions
Retrieve all test questions with optional filters.

**Endpoint:** `GET /admin/questions`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `subject` (optional): Filter by subject
- `type` (optional): Filter by type (mcq/coding)
- `difficulty` (optional): Filter by difficulty

**Example:** `GET /admin/questions?subject=Data Structures&type=mcq`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "question_id": 1,
      "type": "mcq",
      "subject": "Data Structures",
      "difficulty": "medium",
      "question_text": "What is the time complexity of binary search?",
      "question_data": {
        "options": ["O(n)", "O(log n)", "O(n^2)", "O(1)"]
      },
      "correct_answer": "O(log n)",
      "points": 1,
      "created_at": "2026-01-10T10:00:00.000Z"
    }
  ]
}
```

### Delete Question
Delete a test question from the database.

**Endpoint:** `DELETE /admin/questions/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Question deleted successfully"
}
```

### Add Subject
Add a new subject to the system.

**Endpoint:** `POST /admin/subjects`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "subject_name": "Artificial Intelligence",
  "subject_code": "CS501",
  "department": "Computer Science",
  "semester": 7,
  "description": "Introduction to AI concepts and techniques"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Subject added successfully",
  "data": {
    "subject_id": 6,
    "subject_name": "Artificial Intelligence",
    "subject_code": "CS501",
    "department": "Computer Science",
    "semester": 7,
    "description": "Introduction to AI concepts and techniques",
    "created_at": "2026-01-16T10:00:00.000Z"
  }
}
```

### Get All Subjects
Get list of all subjects.

**Endpoint:** `GET /admin/subjects`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "subject_id": 1,
      "subject_name": "Data Structures",
      "subject_code": "CS201",
      "department": "Computer Science",
      "semester": 3,
      "description": "Introduction to fundamental data structures"
    }
  ]
}
```

---

## Error Handling

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common Error Examples

**400 Bad Request:**
```json
{
  "success": false,
  "message": "End date must be after start date"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Access denied"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Leave request not found"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Detailed error message"
}
```

---

## Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server error |

---

## Rate Limiting

Currently, there is no rate limiting implemented. For production:
- Implement rate limiting middleware
- Recommended: 100 requests per 15 minutes per IP

## Authentication Flow

1. Register/Login → Receive JWT token
2. Store token in localStorage
3. Include token in Authorization header for all protected requests
4. Token expires after 7 days (configurable)
5. Re-login required after expiration

---

**Last Updated:** January 16, 2026
