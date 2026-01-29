# Installation Guide - Advanced Test-Based Leave Management System

## Prerequisites

Before starting the installation, ensure you have the following installed on your system:

- **Node.js** (v14.0.0 or higher)
  - Download from: https://nodejs.org/
  - Verify: `node --version`
  
- **npm** (comes with Node.js)
  - Verify: `npm --version`
  
- **MySQL** (v8.0 or higher)
  - Download from: https://dev.mysql.com/downloads/
  - Verify: `mysql --version`

- **Git** (optional, for version control)
  - Download from: https://git-scm.com/

## Step 1: Database Setup

### 1.1 Start MySQL Server

**Linux:**
```bash
sudo systemctl start mysql
sudo systemctl status mysql
```

**Windows:**
- Start MySQL from Services or MySQL Workbench

**Mac:**
```bash
mysql.server start
```

### 1.2 Create Database

1. Login to MySQL:
```bash
mysql -u root -p
```

2. Create the database:
```sql
CREATE DATABASE leave_management;
```

3. Exit MySQL:
```sql
exit;
```

### 1.3 Import Database Schema

From the project root directory:
```bash
mysql -u root -p leave_management < database/schema.sql
```

This will:
- Create all necessary tables
- Set up relationships and indexes
- Insert sample subjects and questions
- Create an admin user account

## Step 2: Backend Installation

### 2.1 Navigate to Backend Directory
```bash
cd backend
```

### 2.2 Install Dependencies
```bash
npm install
```

This will install:
- express (Web framework)
- sequelize (ORM)
- mysql2 (MySQL driver)
- jsonwebtoken (JWT authentication)
- bcrypt (Password hashing)
- dotenv (Environment variables)
- cors (Cross-origin resource sharing)
- helmet (Security headers)
- morgan (HTTP logger)
- express-validator (Input validation)
- multer (File uploads)

### 2.3 Configure Environment Variables

1. Create `.env` file:
```bash
cp .env.example .env
```

2. Edit `.env` with your settings:
```bash
nano .env
```

3. Configure the following:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=leave_management
DB_USER=root
DB_PASSWORD=your_mysql_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d

# Test Configuration
MCQ_PASS_PERCENTAGE=60
CODING_PASS_PERCENTAGE=50
MIN_TEST_QUESTIONS=5
MAX_TEST_QUESTIONS=10

# Admin Configuration
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

**Important Security Notes:**
- Change `JWT_SECRET` to a strong random string
- Change default `ADMIN_PASSWORD` after first login
- Never commit `.env` file to version control

### 2.4 Test Backend Connection

Start the server:
```bash
npm run dev
```

You should see:
```
🚀 Server running on port 5000
📍 Environment: development
✅ Database connected successfully
✅ Database synchronized
```

Test the health endpoint:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{"status":"OK","message":"Server is running"}
```

## Step 3: Frontend Installation

### 3.1 Open New Terminal

Keep the backend running and open a new terminal window.

### 3.2 Navigate to Frontend Directory
```bash
cd frontend
```

### 3.3 Install Dependencies
```bash
npm install
```

This will install:
- react (UI library)
- react-dom (React DOM renderer)
- react-router-dom (Routing)
- axios (HTTP client)
- react-scripts (Build tools)

### 3.4 Configure Environment

The `.env` file should already exist with:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

If you changed the backend port, update this URL accordingly.

### 3.5 Start Frontend Development Server
```bash
npm start
```

The application will automatically open in your browser at:
```
http://localhost:3000
```

## Step 4: Verify Installation

### 4.1 Check Backend (Terminal 1)
You should see:
```
🚀 Server running on port 5000
GET /api/auth/login 200
POST /api/auth/register 201
```

### 4.2 Check Frontend (Terminal 2)
You should see:
```
Compiled successfully!

You can now view leave-management-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

### 4.3 Test the Application

1. Open browser to `http://localhost:3000`
2. You should see the login page
3. Try logging in with admin credentials:
   - Email: `admin@example.com`
   - Password: `admin123`

## Step 5: Create First Student Account

### 5.1 Register a Student

1. Click "Register here" on login page
2. Fill in the form:
   - Name: Test Student
   - Email: student@test.com
   - Password: password123
   - Enrollment Number: CS2024001
   - Department: Computer Science
   - Semester: 5

3. Click "Register"

### 5.2 Verify Registration

1. You should be redirected to Student Dashboard
2. You should see statistics (all zeros initially)
3. Navigation menu should show student options

## Troubleshooting

### Database Connection Failed

**Error:** `ER_ACCESS_DENIED_ERROR`
- **Solution:** Check MySQL username and password in `.env`
- Verify: `mysql -u root -p` works

**Error:** `ER_BAD_DB_ERROR`
- **Solution:** Database doesn't exist
- Create it: `mysql -u root -p -e "CREATE DATABASE leave_management;"`

### Backend Won't Start

**Error:** `Port 5000 already in use`
- **Solution:** Change PORT in `.env` to another port (e.g., 5001)
- Or kill process: `lsof -ti:5000 | xargs kill -9`

**Error:** `Cannot find module`
- **Solution:** Reinstall dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

### Frontend Won't Start

**Error:** `Port 3000 already in use`
- **Solution:** Choose different port when prompted, or
- Set port: `PORT=3001 npm start`

**Error:** `Module not found: Can't resolve`
- **Solution:** Reinstall dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

### CORS Errors in Browser

**Error:** `Access-Control-Allow-Origin`
- **Solution:** Verify backend CORS is configured
- Check `server.js` has: `app.use(cors());`
- Restart backend server

### JWT Token Issues

**Error:** `Invalid token` or `No token provided`
- **Solution:** Clear browser localStorage
- Open browser console (F12)
- Type: `localStorage.clear()`
- Refresh page and login again

## Development Tips

### Running Both Servers

**Option 1: Two Terminals**
- Terminal 1: `cd backend && npm run dev`
- Terminal 2: `cd frontend && npm start`

**Option 2: Use tmux (Linux/Mac)**
```bash
# Start tmux
tmux

# Split window
Ctrl+b then "

# Switch panes
Ctrl+b then arrow keys

# Run backend in one pane
cd backend && npm run dev

# Run frontend in other pane
cd frontend && npm start
```

### Hot Reload

Both frontend and backend support hot reload:
- **Frontend:** Changes auto-refresh browser
- **Backend:** Uses nodemon to auto-restart server

### Checking Logs

**Backend logs:**
- All requests logged by morgan
- Errors logged to console

**Frontend logs:**
- Open browser DevTools (F12)
- Check Console tab for errors
- Check Network tab for API calls

## Next Steps

After successful installation:

1. **Explore the Application**
   - Login as admin
   - Create test questions
   - Add subjects

2. **Test Student Flow**
   - Register as student
   - Submit leave request
   - Take a test
   - View results

3. **Customize Configuration**
   - Adjust pass percentages
   - Modify test question counts
   - Change JWT expiration

4. **Add Sample Data**
   - Create more subjects
   - Add more test questions
   - Register multiple students

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in backend `.env`
2. Build frontend: `cd frontend && npm run build`
3. Serve built files with nginx or Apache
4. Use process manager (PM2) for backend
5. Set up SSL certificates
6. Configure firewall rules
7. Set up database backups
8. Enable proper logging

## Support

If you encounter issues not covered here:

1. Check the main README.md
2. Review error messages carefully
3. Check backend and frontend logs
4. Verify all prerequisites are installed
5. Ensure all configuration files are correct

---

**Installation Complete!** 🎉

You now have a fully functional Leave Management System running locally.
