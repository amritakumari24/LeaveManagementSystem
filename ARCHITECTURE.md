# System Architecture & Diagrams

## 📐 Advanced Test-Based Leave Management System - Visual Guide

---

## 🏗️ System Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                            │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐           │
│  │   Student   │  │    Admin    │  │   Browser   │           │
│  │  Interface  │  │  Interface  │  │   (React)   │           │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘           │
│         │                 │                 │                   │
│         └─────────────────┴─────────────────┘                   │
│                          │                                       │
│                    HTTP/HTTPS                                   │
│                          │                                       │
└──────────────────────────┼───────────────────────────────────┘
                           │
                           │
┌──────────────────────────┼───────────────────────────────────┐
│                          │  APPLICATION LAYER                  │
│                          ▼                                      │
│  ┌────────────────────────────────────────────────────────┐   │
│  │            Express.js Server (Node.js)                  │   │
│  │                                                          │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │   │
│  │  │   Auth   │  │  Leave   │  │   Test   │  │ Admin  │ │   │
│  │  │  Routes  │  │  Routes  │  │  Routes  │  │ Routes │ │   │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───┬────┘ │   │
│  │       │             │              │             │       │   │
│  │       ▼             ▼              ▼             ▼       │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │              Middleware Layer                     │  │   │
│  │  │  • JWT Verification                              │  │   │
│  │  │  • Authorization                                 │  │   │
│  │  │  • Input Validation                              │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  │       │             │              │             │       │   │
│  │       ▼             ▼              ▼             ▼       │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │             Controller Layer                     │  │   │
│  │  │  • Business Logic                               │  │   │
│  │  │  • Data Processing                              │  │   │
│  │  │  • Response Formatting                          │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  │       │             │              │             │       │   │
│  │       └─────────────┴──────────────┴─────────────┘       │   │
│  │                          │                                │   │
│  └──────────────────────────┼────────────────────────────────┘   │
│                             │                                    │
│                      Sequelize ORM                               │
│                             │                                    │
└─────────────────────────────┼────────────────────────────────┘
                              │
                              │
┌─────────────────────────────┼────────────────────────────────┐
│                             │  DATA LAYER                      │
│                             ▼                                  │
│  ┌───────────────────────────────────────────────────────┐   │
│  │               MySQL Database Server                    │   │
│  │                                                         │   │
│  │  ┌─────────┐  ┌──────────────┐  ┌──────────────┐     │   │
│  │  │  Users  │  │    Leave     │  │    Test      │     │   │
│  │  │  Table  │  │   Requests   │  │  Questions   │     │   │
│  │  └────┬────┘  └──────┬───────┘  └──────┬───────┘     │   │
│  │       │              │                   │             │   │
│  │       └──────────────┼───────────────────┘             │   │
│  │                      │                                 │   │
│  │  ┌──────────────┐  ┌┴──────────┐  ┌──────────────┐   │   │
│  │  │ Test Results │  │ Subjects  │  │   Indexes    │   │   │
│  │  └──────────────┘  └───────────┘  └──────────────┘   │   │
│  │                                                         │   │
│  └───────────────────────────────────────────────────────┘   │
│                                                               │
└───────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagram

### Student Leave Request Flow

```
┌─────────────┐
│   Student   │
│   Browser   │
└──────┬──────┘
       │ 1. Submit Leave Request
       ▼
┌─────────────────────┐
│  Leave Request API  │
│  POST /api/leave    │
└──────┬──────────────┘
       │ 2. Validate & Save
       ▼
┌─────────────────────┐
│  Leave Requests DB  │
│  Status: pending    │
└──────┬──────────────┘
       │
       │ 3. Generate Test
       ▼
┌─────────────────────┐
│  Test Generator     │
│  GET /api/test/     │
│     generate/:id    │
└──────┬──────────────┘
       │ 4. Fetch Questions
       ▼
┌─────────────────────┐
│ Test Questions DB   │
│ Random Selection    │
└──────┬──────────────┘
       │ 5. Return Test
       ▼
┌─────────────────────┐
│   Student Takes     │
│      Test           │
└──────┬──────────────┘
       │ 6. Submit Answers
       ▼
┌─────────────────────┐
│  Test Evaluation    │
│  POST /api/test/    │
│     submit/:id      │
└──────┬──────────────┘
       │ 7. Calculate Score
       ▼
┌─────────────────────┐
│  Test Results DB    │
│  Store Score        │
└──────┬──────────────┘
       │ 8. Update Status
       ▼
┌─────────────────────┐
│  Leave Request      │
│  Status: test_      │
│      completed      │
└──────┬──────────────┘
       │
       │ 9. Admin Review
       ▼
┌─────────────────────┐
│  Admin Dashboard    │
│  View & Decide      │
└──────┬──────────────┘
       │ 10. Final Decision
       ▼
┌─────────────────────┐
│  Leave Request      │
│  Status: approved   │
│     or rejected     │
└─────────────────────┘
```

---

## 👤 User Authentication Flow

```
┌──────────────┐
│  User Opens  │
│  Application │
└───────┬──────┘
        │
        ▼
   ┌─────────┐
   │Logged In?│
   └────┬────┘
        │
    ┌───┴───┐
   No       Yes
    │        │
    ▼        ▼
┌────────┐ ┌──────────┐
│ Login/ │ │Dashboard │
│Register│ └──────────┘
└───┬────┘
    │
    ▼
┌────────────────┐
│ Submit         │
│ Credentials    │
└───┬────────────┘
    │
    ▼
┌────────────────┐
│ POST /api/auth/│
│     login      │
└───┬────────────┘
    │
    ▼
┌────────────────┐
│ Verify         │
│ Credentials    │
└───┬────────────┘
    │
┌───┴────┐
│ Valid? │
└───┬────┘
    │
┌───┴───┐
No      Yes
│        │
│        ▼
│   ┌──────────────┐
│   │ Generate JWT │
│   │    Token     │
│   └───┬──────────┘
│       │
│       ▼
│   ┌──────────────┐
│   │ Store Token  │
│   │  in Browser  │
│   └───┬──────────┘
│       │
│       ▼
│   ┌──────────────┐
│   │  Redirect to │
│   │  Dashboard   │
│   └──────────────┘
│
▼
┌──────────────┐
│ Show Error   │
│   Message    │
└──────────────┘
```

---

## 🗄️ Database Entity Relationship Diagram

```
┌─────────────────────────────────────────┐
│              USERS                       │
│─────────────────────────────────────────│
│ PK  user_id          INT                │
│     name             VARCHAR(100)       │
│     email            VARCHAR(100) UQ    │
│     password_hash    VARCHAR(255)       │
│     role             ENUM               │
│     enrollment_num   VARCHAR(50) UQ     │
│     department       VARCHAR(100)       │
│     semester         INT                │
│     created_at       TIMESTAMP          │
└──────────┬──────────────────────────────┘
           │
           │ 1:N
           │
┌──────────▼──────────────────────────────┐
│         LEAVE_REQUESTS                   │
│─────────────────────────────────────────│
│ PK  request_id       INT                │
│ FK  user_id          INT                │
│     start_date       DATE               │
│     end_date         DATE               │
│     leave_type       ENUM               │
│     reason           TEXT               │
│     status           ENUM               │
│     subjects_covered JSON               │
│     test_score       DECIMAL(5,2)       │
│     admin_remarks    TEXT               │
│     created_at       TIMESTAMP          │
│     updated_at       TIMESTAMP          │
└──────────┬──────────────────────────────┘
           │
           │ 1:1
           │
┌──────────▼──────────────────────────────┐
│         TEST_RESULTS                     │
│─────────────────────────────────────────│
│ PK  result_id        INT                │
│ FK  request_id       INT                │
│ FK  user_id          INT                │
│     total_questions  INT                │
│     correct_answers  INT                │
│     score            DECIMAL(5,2)       │
│     status           ENUM               │
│     test_data        JSON               │
│     started_at       TIMESTAMP          │
│     completed_at     TIMESTAMP          │
│     time_taken       INT                │
└─────────────────────────────────────────┘


┌─────────────────────────────────────────┐
│         TEST_QUESTIONS                   │
│─────────────────────────────────────────│
│ PK  question_id      INT                │
│     type             ENUM               │
│     subject          VARCHAR(100)       │
│     difficulty       ENUM               │
│     question_text    TEXT               │
│     question_data    JSON               │
│     correct_answer   TEXT               │
│     points           INT                │
│     created_at       TIMESTAMP          │
└─────────────────────────────────────────┘


┌─────────────────────────────────────────┐
│            SUBJECTS                      │
│─────────────────────────────────────────│
│ PK  subject_id       INT                │
│     subject_name     VARCHAR(100) UQ    │
│     subject_code     VARCHAR(20) UQ     │
│     department       VARCHAR(100)       │
│     semester         INT                │
│     description      TEXT               │
│     created_at       TIMESTAMP          │
└─────────────────────────────────────────┘

Legend:
PK = Primary Key
FK = Foreign Key
UQ = Unique Constraint
```

---

## 🎯 Component Interaction Diagram

```
Frontend (React)
┌────────────────────────────────────────────────────────────┐
│                                                             │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐          │
│  │  Login   │────▶│ Student  │────▶│  Leave   │          │
│  │  Page    │     │Dashboard │     │ Request  │          │
│  └──────────┘     └──────────┘     └────┬─────┘          │
│                                          │                 │
│  ┌──────────┐     ┌──────────┐          ▼                │
│  │ Register │     │  Admin   │     ┌──────────┐          │
│  │  Page    │     │Dashboard │     │Take Test │          │
│  └──────────┘     └──────────┘     └────┬─────┘          │
│                                          │                 │
│  ┌──────────┐                            ▼                │
│  │  Navbar  │                       ┌──────────┐          │
│  │Component │                       │  Test    │          │
│  └──────────┘                       │ Result   │          │
│       ▲                             └──────────┘          │
│       │                                                    │
│       │                                                    │
└───────┼────────────────────────────────────────────────────┘
        │
        │ API Calls (Axios)
        │
        ▼
┌────────────────────────────────────────────────────────────┐
│                      API Layer                              │
│                                                             │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐          │
│  │   Auth     │  │   Leave    │  │    Test    │          │
│  │  Service   │  │  Service   │  │  Service   │          │
│  └──────┬─────┘  └──────┬─────┘  └──────┬─────┘          │
│         │               │                │                 │
│         └───────────────┼────────────────┘                 │
│                         │                                  │
└─────────────────────────┼──────────────────────────────────┘
                          │
                          │ HTTP/JSON
                          │
┌─────────────────────────▼──────────────────────────────────┐
│                   Backend (Express)                         │
│                                                             │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐          │
│  │   Auth     │  │   Leave    │  │    Test    │          │
│  │  Routes    │  │  Routes    │  │  Routes    │          │
│  └──────┬─────┘  └──────┬─────┘  └──────┬─────┘          │
│         │               │                │                 │
│         ▼               ▼                ▼                 │
│  ┌────────────────────────────────────────────┐           │
│  │         Middleware (JWT, Validation)        │           │
│  └──────────────────┬─────────────────────────┘           │
│                     │                                      │
│                     ▼                                      │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐          │
│  │   Auth     │  │   Leave    │  │    Test    │          │
│  │Controller  │  │ Controller │  │ Controller │          │
│  └──────┬─────┘  └──────┬─────┘  └──────┬─────┘          │
│         │               │                │                 │
│         └───────────────┼────────────────┘                 │
│                         │                                  │
│                         ▼                                  │
│  ┌─────────────────────────────────────────────┐          │
│  │            Sequelize Models                  │          │
│  └──────────────────┬──────────────────────────┘          │
│                     │                                      │
└─────────────────────┼──────────────────────────────────────┘
                      │
                      │ SQL Queries
                      │
┌─────────────────────▼──────────────────────────────────────┐
│                    MySQL Database                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Security Layers                       │
└─────────────────────────────────────────────────────────┘

Layer 1: Client Side
┌─────────────────────────────────────┐
│ • HTTPS (in production)             │
│ • Input Validation (forms)          │
│ • XSS Prevention                    │
│ • Token Storage (localStorage)      │
└────────────┬────────────────────────┘
             │
             ▼
Layer 2: Transport
┌─────────────────────────────────────┐
│ • CORS Configuration                │
│ • Security Headers (Helmet)         │
│ • Request Rate Limiting (optional)  │
└────────────┬────────────────────────┘
             │
             ▼
Layer 3: Application
┌─────────────────────────────────────┐
│ • JWT Token Verification            │
│ • Role-Based Access Control         │
│ • Express Validator                 │
│ • SQL Injection Prevention (ORM)    │
└────────────┬────────────────────────┘
             │
             ▼
Layer 4: Business Logic
┌─────────────────────────────────────┐
│ • Authorization Checks              │
│ • Data Sanitization                 │
│ • Business Rule Validation          │
└────────────┬────────────────────────┘
             │
             ▼
Layer 5: Data Access
┌─────────────────────────────────────┐
│ • Parameterized Queries (Sequelize) │
│ • Password Hashing (bcrypt)         │
│ • Database Access Control           │
└────────────┬────────────────────────┘
             │
             ▼
Layer 6: Database
┌─────────────────────────────────────┐
│ • MySQL User Permissions            │
│ • Database Encryption (optional)    │
│ • Backup & Recovery                 │
└─────────────────────────────────────┘
```

---

## 📊 Request/Response Flow

### Example: Submit Leave Request

```
Client                    Server                   Database
  │                         │                         │
  │ 1. POST /api/leave      │                         │
  ├────────────────────────▶│                         │
  │   + JWT Token           │                         │
  │   + Leave Data          │                         │
  │                         │                         │
  │                         │ 2. Verify JWT           │
  │                         ├─────────┐               │
  │                         │         │               │
  │                         │◀────────┘               │
  │                         │                         │
  │                         │ 3. Validate Data        │
  │                         ├─────────┐               │
  │                         │         │               │
  │                         │◀────────┘               │
  │                         │                         │
  │                         │ 4. Save to DB           │
  │                         ├────────────────────────▶│
  │                         │                         │
  │                         │ 5. Return Record        │
  │                         │◀────────────────────────┤
  │                         │                         │
  │ 6. JSON Response        │                         │
  │◀────────────────────────┤                         │
  │   { success: true,      │                         │
  │     data: {...} }       │                         │
  │                         │                         │
  ▼                         ▼                         ▼

Response Time: ~100-300ms
```

---

## 🎯 State Management Flow

### Frontend State Management

```
┌──────────────────────────────────────────────────────┐
│                  React Application                    │
│                                                       │
│  ┌────────────────────────────────────────────────┐ │
│  │              App Component                      │ │
│  │  • Router Configuration                         │ │
│  │  • Protected Routes                             │ │
│  └──────────┬─────────────────────────────────────┘ │
│             │                                        │
│             ▼                                        │
│  ┌─────────────────┐     ┌─────────────────┐      │
│  │ Page Components │────▶│  API Services   │      │
│  │  • Login        │     │  • authService  │      │
│  │  • Dashboard    │     │  • leaveService │      │
│  │  • Leave Form   │     │  • testService  │      │
│  │  • Test Page    │     │  • adminService │      │
│  └────────┬────────┘     └────────┬────────┘      │
│           │                       │                 │
│           ▼                       ▼                 │
│  ┌─────────────────┐     ┌─────────────────┐      │
│  │  useState Hooks │     │  Axios Client   │      │
│  │  • User Data    │     │  • JWT Header   │      │
│  │  • Leave Data   │     │  • Interceptors │      │
│  │  • Test Data    │     └─────────────────┘      │
│  │  • UI State     │                               │
│  └─────────────────┘                               │
│           │                                         │
│           ▼                                         │
│  ┌─────────────────┐                               │
│  │  localStorage   │                               │
│  │  • JWT Token    │                               │
│  │  • User Info    │                               │
│  └─────────────────┘                               │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Production Setup                      │
└─────────────────────────────────────────────────────────┘

                        Internet
                            │
                            ▼
                    ┌───────────────┐
                    │  Load Balancer│
                    │   (Optional)  │
                    └───────┬───────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
        ┌───────────────┐       ┌───────────────┐
        │  Web Server 1 │       │  Web Server 2 │
        │    (nginx)    │       │    (nginx)    │
        └───────┬───────┘       └───────┬───────┘
                │                       │
                │ Reverse Proxy         │
                │                       │
        ┌───────▼───────┐       ┌───────▼───────┐
        │  Node.js App  │       │  Node.js App  │
        │    (PM2)      │       │    (PM2)      │
        └───────┬───────┘       └───────┬───────┘
                │                       │
                └───────────┬───────────┘
                            │
                            ▼
                    ┌───────────────┐
                    │  MySQL Server │
                    │  (Primary +   │
                    │   Replica)    │
                    └───────────────┘
                            │
                            ▼
                    ┌───────────────┐
                    │ Backup Server │
                    └───────────────┘
```

---

## 📱 Responsive Design Breakpoints

```
Desktop (1200px+)
┌────────────────────────────────────────┐
│  Navbar  [Logo] [Links...] [User]     │
├────────────────────────────────────────┤
│                                        │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│  │ Card 1  │ │ Card 2  │ │ Card 3  │ │
│  │         │ │         │ │         │ │
│  └─────────┘ └─────────┘ └─────────┘ │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │          Data Table              │ │
│  └──────────────────────────────────┘ │
└────────────────────────────────────────┘

Tablet (768px-1199px)
┌──────────────────────────────┐
│  Navbar  [☰]  [Logo] [User]  │
├──────────────────────────────┤
│                              │
│  ┌───────────┐ ┌───────────┐│
│  │  Card 1   │ │  Card 2   ││
│  └───────────┘ └───────────┘│
│                              │
│  ┌──────────────────────────┐│
│  │      Data Table          ││
│  └──────────────────────────┘│
└──────────────────────────────┘

Mobile (<768px)
┌────────────────┐
│  [☰] [Logo]    │
├────────────────┤
│                │
│ ┌────────────┐ │
│ │  Card 1    │ │
│ └────────────┘ │
│                │
│ ┌────────────┐ │
│ │  Card 2    │ │
│ └────────────┘ │
│                │
│ ┌────────────┐ │
│ │ Data List  │ │
│ └────────────┘ │
└────────────────┘
```

---

**End of Architecture & Diagrams Document**

For more information, see:
- [INDEX.md](./INDEX.md) - Main navigation
- [README.md](./README.md) - Full documentation
- [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Project details
