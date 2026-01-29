import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { authService } from './api/services';
import './App.css';

// Components
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import LeaveRequest from './pages/LeaveRequest';
import MyLeaves from './pages/MyLeaves';
import TakeTest from './pages/TakeTest';
import TestResult from './pages/TestResult';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getCurrentUser();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route
            path="/"
            element={
              <ProtectedRoute>
                {authService.getCurrentUser()?.role === 'admin' ? (
                  <AdminDashboard />
                ) : (
                  <StudentDashboard />
                )}
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/student/leave-request"
            element={
              <ProtectedRoute requiredRole="student">
                <LeaveRequest />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/student/my-leaves"
            element={
              <ProtectedRoute requiredRole="student">
                <MyLeaves />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/student/test/:requestId"
            element={
              <ProtectedRoute requiredRole="student">
                <TakeTest />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/student/test-result/:requestId"
            element={
              <ProtectedRoute requiredRole="student">
                <TestResult />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
