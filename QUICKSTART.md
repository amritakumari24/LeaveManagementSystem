# Quick Start Guide

## ⚡ Get Started in 5 Minutes

### Prerequisites Check
```bash
node --version    # Should be v14+
npm --version     # Should be 6+
mysql --version   # Should be 8+
```

### 1. Database Setup (1 minute)
```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE leave_management;
exit;

# Import schema
mysql -u root -p leave_management < database/schema.sql
```

### 2. Backend Setup (2 minutes)
```bash
# Navigate and install
cd backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL password

# Start server
npm run dev
```

Backend running at: http://localhost:5000

### 3. Frontend Setup (2 minutes)
```bash
# Open new terminal
cd frontend
npm install

# Start development server
npm start
```

Frontend running at: http://localhost:3000

---

## 🎯 Test the Application

### Login as Admin
1. Go to http://localhost:3000
2. Login with:
   - Email: `admin@example.com`
   - Password: `admin123`
3. You're in the Admin Dashboard!

### Create Student Account
1. Click "Register here"
2. Fill the form:
   ```
   Name: Test Student
   Email: student@test.com
   Password: password123
   Enrollment: CS2024001
   Department: Computer Science
   Semester: 5
   ```
3. Submit and you're logged in!

### Submit Leave Request (as Student)
1. Click "New Request"
2. Fill dates (e.g., tomorrow to +5 days)
3. Select leave type: Personal
4. Enter reason
5. Add subjects: "Data Structures", "DBMS"
6. Submit!

### Take Test
1. Click "Take Test" button
2. Answer the questions
3. Submit test
4. View your score!

### Review as Admin
1. Logout and login as admin
2. See pending requests
3. Approve or reject with remarks

---

## 🚀 Common Commands

### Backend
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start

# Run tests
npm test
```

### Frontend
```bash
# Development server
npm start

# Production build
npm run build

# Run tests
npm test
```

### Database
```bash
# Backup database
mysqldump -u root -p leave_management > backup.sql

# Restore database
mysql -u root -p leave_management < backup.sql

# Reset database
mysql -u root -p leave_management < database/schema.sql
```

---

## 📝 Key Features to Try

### For Students:
- ✅ Register and login
- ✅ Submit leave requests
- ✅ Take academic tests
- ✅ View test results
- ✅ Track leave status
- ✅ View statistics

### For Admins:
- ✅ View all leave requests
- ✅ Review and approve/reject
- ✅ Add test questions
- ✅ Manage subjects
- ✅ View system statistics

---

## 🔧 Configuration Quick Reference

### Backend .env
```env
PORT=5000
DB_HOST=localhost
DB_NAME=leave_management
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=change_this_secret
MCQ_PASS_PERCENTAGE=60
```

### Frontend .env
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🐛 Quick Troubleshooting

### Backend won't start?
```bash
# Check if port is in use
lsof -ti:5000 | xargs kill -9

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Database connection failed?
```bash
# Check MySQL is running
sudo systemctl status mysql

# Test connection
mysql -u root -p -e "USE leave_management; SHOW TABLES;"
```

### Frontend errors?
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear browser cache
# Press F12 > Application > Clear storage
```

### CORS errors?
- Ensure backend is running
- Check frontend .env has correct API URL
- Restart both servers

---

## 📚 Next Steps

1. **Read the Docs**
   - `README.md` - Full documentation
   - `API_DOCUMENTATION.md` - API reference
   - `INSTALLATION.md` - Detailed setup

2. **Customize**
   - Add more subjects
   - Create test questions
   - Modify pass percentages

3. **Explore Features**
   - Test all user workflows
   - Try different leave types
   - Experiment with admin features

---

## 🎓 Sample Data Included

### Admin Account
- Email: admin@example.com
- Password: admin123

### Sample Subjects
- Data Structures (CS201)
- DBMS (CS301)
- Web Development (CS302)
- Operating Systems (CS303)
- Computer Networks (CS401)

### Sample Questions
- 5 MCQ questions
- 2 Coding questions
- Various difficulty levels

---

## 💡 Pro Tips

1. **Keep Both Terminals Open**
   - Terminal 1: Backend (npm run dev)
   - Terminal 2: Frontend (npm start)

2. **Use Browser DevTools**
   - F12 to open
   - Console tab for errors
   - Network tab for API calls

3. **Watch the Logs**
   - Backend logs show API requests
   - Frontend console shows React errors

4. **Test the Flow**
   - Register → Submit Leave → Take Test → Admin Review

5. **Bookmark URLs**
   - Backend: http://localhost:5000
   - Frontend: http://localhost:3000
   - Health Check: http://localhost:5000/api/health

---

## 🆘 Need Help?

1. Check error messages in:
   - Backend terminal
   - Frontend browser console
   - Network tab (F12)

2. Common issues:
   - Database not created → Run schema.sql
   - Wrong password → Check .env file
   - Port in use → Kill process or change port

3. Documentation:
   - README.md for overview
   - INSTALLATION.md for detailed setup
   - API_DOCUMENTATION.md for API reference

---

**You're all set! Happy coding! 🚀**

Remember to change default passwords in production!
