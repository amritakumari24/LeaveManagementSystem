# Advanced Test-Based Leave Management System

A comprehensive full-stack web application that integrates leave management with **AI-powered** automated academic assessment for educational institutions.

## 📋 Overview

This system addresses the challenge of managing student leave requests by introducing **AI-driven** automated academic evaluation into the approval process. Students must pass subject-based tests covering material missed during their leave period before approval can be granted.

**🤖 Powered by OpenAI GPT-4** for intelligent question generation, code evaluation, and personalized learning recommendations.

## 🎯 Key Features

### Core Features
- **JWT-based Authentication** - Secure login system for students and administrators
- **Leave Request Management** - Students can submit, track, and manage leave applications
- **Automated Test Generation** - Dynamic creation of subject-specific tests based on leave duration
- **Real-time Test Evaluation** - Instant scoring for MCQ and coding assessments
- **Admin Dashboard** - Comprehensive interface for reviewing and managing leave requests
- **Performance Analytics** - Statistics and insights on leave patterns and test scores
- **Responsive Design** - Mobile-friendly interface using modern CSS

### 🤖 AI-Powered Features (NEW!)
- **AI Question Generation** - GPT-4 generates contextually relevant questions dynamically
- **Intelligent Code Evaluation** - AI analyzes code quality, efficiency, and correctness
- **Adaptive Difficulty** - ML algorithms adjust test difficulty based on student performance
- **AI Chatbot Assistant** - 24/7 intelligent support for students
- **Personalized Study Plans** - AI-generated recommendations based on weak areas
- **Smart Feedback** - Detailed, constructive feedback on all submissions

## 🛠️ Technology Stack

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **SQLite** - Lightweight relational database
- **Sequelize ORM** - Database abstraction layer
- **JWT** - Token-based authentication
- **bcrypt** - Password encryption
- **OpenAI GPT-4** - AI/ML integration for intelligent features

### Frontend
- **React.js** - Component-based UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **CSS3** - Modern styling and animations

## 📁 Project Structure

```
project1(jan)/
├── backend/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── leaveController.js   # Leave management
│   │   ├── testController.js    # Test generation & evaluation (AI-enhanced)
│   │   └── adminController.js   # Admin operations
│   ├── services/
│   │   └── aiService.js         # AI/ML services (OpenAI integration)
│   ├── middleware/
│   │   └── auth.js               # JWT verification
│   ├── models/
│   │   ├── User.js               # User model
│   │   ├── LeaveRequest.js       # Leave request model
│   │   ├── TestQuestion.js       # Test question model
│   │   ├── TestResult.js         # Test result model
│   │   ├── Subject.js            # Subject model
│   │   └── index.js              # Model relationships
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── leaveRoutes.js        # Leave endpoints
│   │   ├── testRoutes.js         # Test endpoints
│   │   └── adminRoutes.js        # Admin endpoints
│   ├── .env.example              # Environment variables template
│   ├── package.json              # Dependencies
│   └── server.js                 # Application entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html            # HTML template
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js          # Axios configuration
│   │   │   └── services.js       # API service functions
│   │   ├── components/
│   │   │   ├── Navbar.js         # Navigation component
│   │   │   └── Navbar.css
│   │   ├── pages/
│   │   │   ├── Login.js          # Login page
│   │   │   ├── Register.js       # Registration page
│   │   │   ├── StudentDashboard.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── LeaveRequest.js   # Leave application form
│   │   │   ├── MyLeaves.js       # Leave history
│   │   │   ├── TakeTest.js       # Test interface
│   │   │   ├── TestResult.js     # Result display
│   │   │   └── *.css             # Component styles
│   │   ├── App.js                # Main app component
│   │   ├── App.css               # Global styles
│   │   └── index.js              # React entry point
│   ├── .env                      # Environment variables
│   └── package.json              # Dependencies
│
└── database/
    └── schema.sql                # Database schema & sample data
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- SQLite (or MySQL v8 or higher)
- npm or yarn
- **OpenAI API Key** (for AI features)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. **Configure OpenAI API Key** (Required for AI features):
```bash
# Edit .env file and add:
OPENAI_API_KEY=sk-your-openai-api-key-here
AI_ENABLED=true
```

**Get your OpenAI API key:**
- Visit https://platform.openai.com/
- Create account or sign in
- Go to API Keys section
- Generate new secret key
```

4. Configure `.env` file with your database credentials:
```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=leave_management
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
```

5. Create and initialize database:
```bash
mysql -u root -p < ../database/schema.sql
```

6. Start the backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure API URL in `.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm start
```

Frontend will run on `http://localhost:3000`

## 📖 API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Body: {
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "enrollment_number": "CS2023001",
  "department": "Computer Science",
  "semester": 5
}
```

#### Login
```
POST /api/auth/login
Body: {
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Profile
```
GET /api/auth/profile
Headers: { "Authorization": "Bearer <token>" }
```

### Leave Management Endpoints

#### Create Leave Request
```
POST /api/leave
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "start_date": "2026-01-20",
  "end_date": "2026-01-25",
  "leave_type": "personal",
  "reason": "Family function",
  "subjects_covered": ["Data Structures", "DBMS"]
}
```

#### Get My Leaves
```
GET /api/leave
Headers: { "Authorization": "Bearer <token>" }
```

#### Get Leave Statistics
```
GET /api/leave/statistics
Headers: { "Authorization": "Bearer <token>" }
```

### Test Endpoints

#### Generate Test
```
GET /api/test/generate/:request_id
Headers: { "Authorization": "Bearer <token>" }
```

#### Submit Test
```
POST /api/test/submit/:request_id
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "answers": [
    {
      "question_id": 1,
      "selected_option": "Stack"
    },
    {
      "question_id": 2,
      "code": "function solution() { ... }"
    }
  ],
  "time_taken": 450
}
```

#### Get Test Result
```
GET /api/test/result/:request_id
Headers: { "Authorization": "Bearer <token>" }
```

### Admin Endpoints

#### Get All Leave Requests
```
GET /api/admin/leaves?status=test_completed&page=1&limit=10
Headers: { "Authorization": "Bearer <token>" }
```

#### Review Leave Request
```
POST /api/admin/leaves/:id/review
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "action": "approve",
  "admin_remarks": "Good performance"
}
```

#### Add Test Question
```
POST /api/admin/questions
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "type": "mcq",
  "subject": "Data Structures",
  "difficulty": "medium",
  "question_text": "What is the time complexity of quicksort?",
  "question_data": {
    "options": ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"]
  },
  "correct_answer": "O(n log n)",
  "points": 1
}
```

## 🔐 Default Credentials

**Admin Account:**
- Email: admin@example.com
- Password: admin123

## 🎯 User Workflows

### Student Workflow
1. Register/Login to the system
2. Submit a leave request with dates, reason, and subjects
3. Take the automatically generated test
4. View test results and leave status
5. Track all leave requests in dashboard

### Admin Workflow
1. Login to admin panel
2. View dashboard with statistics
3. Review leave requests with test scores
4. Approve or reject requests with remarks
5. Manage test questions and subjects

## 🧪 Testing

### Test the Backend API
```bash
# Using curl
curl http://localhost:5000/api/health

# Expected response
{"status":"OK","message":"Server is running"}
```

### Run Backend Tests
```bash
cd backend
npm test
```

## 🔧 Configuration Options

### Test Evaluation Settings
Configure in backend `.env`:
```
MCQ_PASS_PERCENTAGE=60
CODING_PASS_PERCENTAGE=50
MIN_TEST_QUESTIONS=5
MAX_TEST_QUESTIONS=10
```

### JWT Configuration
```
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
```

## 📊 Database Schema

### Key Tables
- **users** - Student and admin accounts
- **leave_requests** - Leave applications and status
- **test_questions** - MCQ and coding questions
- **test_results** - Test scores and performance
- **subjects** - Academic subjects catalog

## 🌟 Future Enhancements

- AI-based adaptive testing
- Webcam proctoring integration
- Mobile application (React Native)
- Email notifications
- Advanced analytics dashboard
- Integration with LMS platforms
- Multi-language support
- Question bank management
- Bulk question upload
- Report generation

## 🐛 Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database `leave_management` exists

### CORS Errors
- Verify backend CORS configuration
- Check frontend API URL in `.env`

### JWT Token Errors
- Clear browser localStorage
- Re-login to get new token
- Verify JWT_SECRET matches on backend

## 📝 License

This project is created for educational purposes.

## 👥 Contributors

- Developer: Project Team

## 📞 Support

For issues and questions, please open an issue in the repository.

---

**Note:** This system is designed for educational institutions. Ensure proper security measures are implemented before deploying to production.
